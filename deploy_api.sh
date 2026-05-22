#!/bin/bash

set -euo pipefail

REMOTE_HOST="ubuntu@lucasliz.com.br"
REMOTE_BASE_DIR="/home/ubuntu/sites/rafaela"
LOCAL_API_DIR="/home/lucasliz/dev/site_casamento/guestbook_api"
LOCAL_STACK_FILE="/home/lucasliz/dev/site_casamento/docker-compose.guestbook-api.portainer.yml"

echo "Preparing remote directories..."
ssh "$REMOTE_HOST" "mkdir -p $REMOTE_BASE_DIR/guestbook_api"

echo "Uploading Python API..."
scp "$LOCAL_API_DIR/app.py" "$LOCAL_API_DIR/test_smtp.py" "$LOCAL_API_DIR/requirements.txt" "$LOCAL_API_DIR/Dockerfile" "$REMOTE_HOST:$REMOTE_BASE_DIR/guestbook_api/"

echo "Uploading Portainer stack..."
scp "$LOCAL_STACK_FILE" "$REMOTE_HOST:$REMOTE_BASE_DIR/"

echo "Ensuring env example is available..."
scp "$LOCAL_API_DIR/.env.example" "$REMOTE_HOST:$REMOTE_BASE_DIR/guestbook_api/.env.example"

echo "Building Docker image on the server..."
ssh "$REMOTE_HOST" "docker build -t guestbook-api:latest $REMOTE_BASE_DIR/guestbook_api"

echo "API files uploaded."
echo "Remote API directory: $REMOTE_BASE_DIR/guestbook_api"
echo "Remote stack file: $REMOTE_BASE_DIR/docker-compose.guestbook-api.portainer.yml"
echo "Configure the SMTP variables in the Stack environment variables section in Portainer."
