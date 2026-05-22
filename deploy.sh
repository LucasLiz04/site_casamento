#!/bin/bash

set -euo pipefail

REMOTE_HOST="ubuntu@lucasliz.com.br"
REMOTE_BASE_DIR="/home/ubuntu/sites/rafaela"
REMOTE_APP_DIR="$REMOTE_BASE_DIR/app"
REMOTE_ENV_FILE="$REMOTE_APP_DIR/.env.guestbook"
LEGACY_SERVICE_NAME="site-casamento"
SWARM_SERVICE_NAME="site-casamento_web"
TRAEFIK_NETWORK="traefik-public"
NODE_IMAGE="node:22-alpine"
PUBLIC_SITE_ORIGIN="https://rafaela.lucasliz.com.br"
GUESTBOOK_BASE_PATH="/casamento/"
GUESTBOOK_API_PORT="8787"
OG_IMAGE_RELATIVE_PATH="public/images/og-casamento-v2.jpg"
MAX_OG_IMAGE_BYTES="614400"
TEST_INVITATION_PATH="/casamento/convite/wanderlei-coutinho-esposa"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OG_IMAGE_PATH="$SCRIPT_DIR/$OG_IMAGE_RELATIVE_PATH"
LOCAL_ENV_FILE="$SCRIPT_DIR/.env.guestbook"

log() {
  echo
  echo "==> $1"
}

require_local_command() {
  if ! command -v "$1" >/dev/null 2>&1; then
    echo "Missing required local command: $1" >&2
    exit 1
  fi
}

validate_og_image() {
  require_local_command file
  require_local_command identify
  require_local_command stat

  if [ ! -f "$OG_IMAGE_PATH" ]; then
    echo "Missing OG image: $OG_IMAGE_PATH" >&2
    exit 1
  fi

  local image_type
  image_type="$(file "$OG_IMAGE_PATH")"
  if [[ "$image_type" != *"JPEG image data"* ]]; then
    echo "OG image must be a JPG file. Actual: $image_type" >&2
    exit 1
  fi

  local dimensions
  dimensions="$(identify -format '%wx%h' "$OG_IMAGE_PATH")"
  if [ "$dimensions" != "1200x630" ]; then
    echo "OG image must be 1200x630. Actual: $dimensions" >&2
    exit 1
  fi

  local size_bytes
  size_bytes="$(stat -c%s "$OG_IMAGE_PATH")"
  if [ "$size_bytes" -ge "$MAX_OG_IMAGE_BYTES" ]; then
    echo "OG image must be smaller than $MAX_OG_IMAGE_BYTES bytes. Actual: $size_bytes" >&2
    exit 1
  fi

  echo "OG image OK: $dimensions, $size_bytes bytes"
}

assert_http_status_200() {
  local label="$1"
  local url="$2"
  local header="${3:-}"
  local status

  if [ -n "$header" ]; then
    status="$(curl -sS -o /dev/null -w '%{http_code}' -I -H "$header" "$url")"
  else
    status="$(curl -sS -o /dev/null -w '%{http_code}' -I "$url")"
  fi

  if [ "$status" != "200" ]; then
    echo "$label returned HTTP $status, expected 200: $url" >&2
    exit 1
  fi

  echo "$label OK: HTTP $status"
}

ensure_remote_env() {
  log "Checking remote environment file"
  ssh "$REMOTE_HOST" "mkdir -p '$REMOTE_APP_DIR'"

  if [ -f "$LOCAL_ENV_FILE" ]; then
    echo "Uploading local .env.guestbook to $REMOTE_ENV_FILE"
    scp "$LOCAL_ENV_FILE" "$REMOTE_HOST:$REMOTE_ENV_FILE.tmp"
    ssh "$REMOTE_HOST" "mv '$REMOTE_ENV_FILE.tmp' '$REMOTE_ENV_FILE' && chmod 600 '$REMOTE_ENV_FILE'"
    return
  fi

  if ssh "$REMOTE_HOST" "test -f '$REMOTE_ENV_FILE'"; then
    echo "Remote env exists: $REMOTE_ENV_FILE"
    return
  fi

  ssh "$REMOTE_HOST" "cat > '$REMOTE_ENV_FILE.example'" <<'ENV_EXAMPLE'
GUESTBOOK_ALLOWED_ORIGINS=https://rafaela.lucasliz.com.br
GUESTBOOK_SMTP_HOST=
GUESTBOOK_SMTP_PORT=465
GUESTBOOK_SMTP_USER=
GUESTBOOK_SMTP_PASS=
GUESTBOOK_SMTP_FROM=
GUESTBOOK_SMTP_TO=
EVENT_LOG_POSTGREST_URL=
EVENT_LOG_POSTGREST_AUTH_TOKEN=
ENV_EXAMPLE

  cat >&2 <<EOF
Remote env file not found: $REMOTE_ENV_FILE
Created example file: $REMOTE_ENV_FILE.example

Fill $REMOTE_ENV_FILE on the server with the SMTP variables, then run this deploy again.
EOF
  exit 1
}

upload_app_files() {
  log "Uploading dist and server files"
  ssh "$REMOTE_HOST" "rm -rf '$REMOTE_APP_DIR/dist' '$REMOTE_APP_DIR/server' && mkdir -p '$REMOTE_APP_DIR'"
  scp -r "$SCRIPT_DIR/dist" "$SCRIPT_DIR/server" "$REMOTE_HOST:$REMOTE_APP_DIR/"
}

stop_legacy_systemd_service() {
  log "Stopping legacy host systemd service if present"
  ssh "$REMOTE_HOST" "LEGACY_SERVICE_NAME='$LEGACY_SERVICE_NAME' bash -s" <<'REMOTE_SCRIPT'
set -euo pipefail

if systemctl list-unit-files "$LEGACY_SERVICE_NAME.service" >/dev/null 2>&1; then
  sudo systemctl disable --now "$LEGACY_SERVICE_NAME" || true
fi
REMOTE_SCRIPT
}

deploy_swarm_service() {
  log "Deploying Docker Swarm service behind Traefik"
  ssh "$REMOTE_HOST" \
    "SWARM_SERVICE_NAME='$SWARM_SERVICE_NAME' TRAEFIK_NETWORK='$TRAEFIK_NETWORK' NODE_IMAGE='$NODE_IMAGE' REMOTE_BASE_DIR='$REMOTE_BASE_DIR' REMOTE_APP_DIR='$REMOTE_APP_DIR' GUESTBOOK_API_PORT='$GUESTBOOK_API_PORT' GUESTBOOK_BASE_PATH='$GUESTBOOK_BASE_PATH' PUBLIC_SITE_ORIGIN='$PUBLIC_SITE_ORIGIN' bash -s" <<'REMOTE_SCRIPT'
set -euo pipefail

if ! docker network inspect "$TRAEFIK_NETWORK" >/dev/null 2>&1; then
  echo "Docker network not found: $TRAEFIK_NETWORK" >&2
  exit 1
fi

mkdir -p "$REMOTE_BASE_DIR/swarm-backups"

if docker service inspect "$SWARM_SERVICE_NAME" >/dev/null 2>&1; then
  backup_file="$REMOTE_BASE_DIR/swarm-backups/$SWARM_SERVICE_NAME.$(date +%Y%m%d%H%M%S).json"
  docker service inspect "$SWARM_SERVICE_NAME" > "$backup_file"
  echo "Existing service backup: $backup_file"
  docker service rm "$SWARM_SERVICE_NAME"

  for _ in $(seq 1 30); do
    if ! docker service inspect "$SWARM_SERVICE_NAME" >/dev/null 2>&1; then
      break
    fi
    sleep 1
  done
fi

docker service create \
  --name "$SWARM_SERVICE_NAME" \
  --network "$TRAEFIK_NETWORK" \
  --replicas 1 \
  --restart-condition any \
  --restart-delay 5s \
  --label "com.docker.stack.image=$NODE_IMAGE" \
  --label "com.docker.stack.namespace=site-casamento" \
  --label "traefik.enable=true" \
  --label 'traefik.http.routers.rafaela.rule=Host(`rafaela.lucasliz.com.br`) && PathPrefix(`/casamento`)' \
  --label "traefik.http.routers.rafaela.entrypoints=websecure" \
  --label "traefik.http.routers.rafaela.tls.certresolver=myresolver" \
  --label "traefik.http.services.rafaela.loadbalancer.server.port=$GUESTBOOK_API_PORT" \
  --env "NODE_ENV=production" \
  --env "GUESTBOOK_API_HOST=0.0.0.0" \
  --env "GUESTBOOK_API_PORT=$GUESTBOOK_API_PORT" \
  --env "GUESTBOOK_BASE_PATH=$GUESTBOOK_BASE_PATH" \
  --env "PUBLIC_SITE_ORIGIN=$PUBLIC_SITE_ORIGIN" \
  --mount "type=bind,src=$REMOTE_APP_DIR,dst=/app,readonly" \
  --workdir /app \
  "$NODE_IMAGE" \
  node /app/server/guestbook-api.mjs

echo "Waiting for $SWARM_SERVICE_NAME to start..."
for _ in $(seq 1 60); do
  if docker service ps "$SWARM_SERVICE_NAME" --filter desired-state=running --format '{{.CurrentState}}' | grep -q '^Running'; then
    docker service ps "$SWARM_SERVICE_NAME"
    exit 0
  fi
  sleep 2
done

docker service ps "$SWARM_SERVICE_NAME"
echo "Service did not reach Running state." >&2
exit 1
REMOTE_SCRIPT
}

run_remote_checks() {
  log "Running remote checks"
  ssh "$REMOTE_HOST" "SWARM_SERVICE_NAME='$SWARM_SERVICE_NAME' GUESTBOOK_API_PORT='$GUESTBOOK_API_PORT' TEST_INVITATION_PATH='$TEST_INVITATION_PATH' bash -s" <<'REMOTE_SCRIPT'
set -euo pipefail

container_id="$(docker ps -q --filter "label=com.docker.swarm.service.name=$SWARM_SERVICE_NAME" | head -n 1)"
if [ -z "$container_id" ]; then
  echo "No running container found for $SWARM_SERVICE_NAME" >&2
  docker service ps "$SWARM_SERVICE_NAME" >&2
  exit 1
fi

docker_exec_node_check() {
  local label="$1"
  local url="$2"
  local header="${3:-}"

  docker exec "$container_id" node -e '
    const [label, url, header] = process.argv.slice(1);
    const headers = header ? { Range: "bytes=0-100" } : {};
    fetch(url, { method: "HEAD", headers })
      .then((response) => {
        if (response.status !== 200) {
          console.error(`${label} returned HTTP ${response.status}, expected 200: ${url}`);
          process.exit(1);
        }
        console.log(`${label} OK: HTTP ${response.status}`);
      })
      .catch((error) => {
        console.error(error);
        process.exit(1);
      });
  ' "$label" "$url" "$header"
}

docker_exec_node_check "Remote OG image" "http://127.0.0.1:$GUESTBOOK_API_PORT/casamento/images/og-casamento-v2.jpg"
docker_exec_node_check "Remote OG image with Range" "http://127.0.0.1:$GUESTBOOK_API_PORT/casamento/images/og-casamento-v2.jpg" "Range: bytes=0-100"
docker exec "$container_id" node -e '
  const [url] = process.argv.slice(1);
  fetch(url)
    .then((response) => response.text())
    .then((html) => {
      const expected = "og:url";
      if (!html.includes(expected)) {
        console.error(`Missing ${expected} in invitation HTML`);
        process.exit(1);
      }
      console.log(html.split("\n").find((line) => line.includes(expected)).trim());
    })
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
' "http://127.0.0.1:$GUESTBOOK_API_PORT$TEST_INVITATION_PATH"
REMOTE_SCRIPT
}

run_public_checks() {
  log "Running public checks"
  assert_http_status_200 "Public OG image" "$PUBLIC_SITE_ORIGIN/casamento/images/og-casamento-v2.jpg"
  assert_http_status_200 "Public OG image with Range" "$PUBLIC_SITE_ORIGIN/casamento/images/og-casamento-v2.jpg" "Range: bytes=0-100"
  curl -fsS "$PUBLIC_SITE_ORIGIN$TEST_INVITATION_PATH" | grep 'og:url'
}

require_local_command npm
require_local_command ssh
require_local_command scp
require_local_command curl

log "Building project"
npm run build

log "Validating Open Graph image"
validate_og_image

ensure_remote_env
upload_app_files
stop_legacy_systemd_service
deploy_swarm_service
run_remote_checks
run_public_checks

log "Deployment complete"
