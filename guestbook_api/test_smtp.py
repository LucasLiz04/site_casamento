import os
import smtplib
import sys
from email.message import EmailMessage
from pathlib import Path


BASE_DIR = Path(__file__).resolve().parent


def load_env_file(file_path: Path) -> None:
    if not file_path.exists():
        return

    for raw_line in file_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue

        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


def env(name: str) -> str:
    value = os.getenv(name, "").strip()
    if not value:
      raise RuntimeError(f"Missing required environment variable: {name}")
    return value


def env_list(name: str) -> list[str]:
    return [item.strip() for item in os.getenv(name, "").split(",") if item.strip()]


def main() -> int:
    load_env_file(BASE_DIR / ".env")

    host = env("GUESTBOOK_SMTP_HOST")
    port = int(env("GUESTBOOK_SMTP_PORT"))
    user = env("GUESTBOOK_SMTP_USER")
    password = env("GUESTBOOK_SMTP_PASS")
    sender = env("GUESTBOOK_SMTP_FROM")
    recipients = env_list("GUESTBOOK_SMTP_TO")

    if not recipients:
        raise RuntimeError("Missing required environment variable: GUESTBOOK_SMTP_TO")

    print(f"Connecting to {host}:{port} as {user}")

    with smtplib.SMTP_SSL(host, port, timeout=20) as server:
        server.set_debuglevel(1)
        server.login(user, password)
        print("SMTP login OK")

        if "--send" not in sys.argv:
            return 0

        message = EmailMessage()
        message["Subject"] = "Teste SMTP Livro de Visitas"
        message["From"] = sender
        message["To"] = ", ".join(recipients)
        message.set_content("Teste manual do backend Python do Livro de Visitas.")

        server.send_message(message)
        print("SMTP send OK")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
