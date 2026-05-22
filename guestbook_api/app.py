import os
import smtplib
import logging
import html
from datetime import datetime
from email.message import EmailMessage
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field


BASE_DIR = Path(__file__).resolve().parent
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger("guestbook_api")


def load_env_file(file_path: Path) -> None:
    if not file_path.exists():
        return

    for raw_line in file_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue

        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        os.environ.setdefault(key, value)


load_env_file(BASE_DIR / ".env")


def env(name: str, default: str | None = None) -> str:
    value = os.getenv(name, default)
    if value is None or value == "":
        raise RuntimeError(f"Missing required environment variable: {name}")
    return value


def env_list(name: str, default: str = "") -> list[str]:
    value = os.getenv(name, default)
    return [item.strip() for item in value.split(",") if item.strip()]


SMTP_HOST = env("GUESTBOOK_SMTP_HOST")
SMTP_PORT = int(env("GUESTBOOK_SMTP_PORT", "465"))
SMTP_USER = env("GUESTBOOK_SMTP_USER")
SMTP_PASS = env("GUESTBOOK_SMTP_PASS")
SMTP_FROM = env("GUESTBOOK_SMTP_FROM")
SMTP_TO = env_list("GUESTBOOK_SMTP_TO")
ALLOWED_ORIGINS = env_list("GUESTBOOK_ALLOWED_ORIGINS")

if not SMTP_TO:
    raise RuntimeError("Missing required environment variable: GUESTBOOK_SMTP_TO")


app = FastAPI(title="Guestbook API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS or ["*"],
    allow_credentials=False,
    allow_methods=["POST", "OPTIONS", "GET"],
    allow_headers=["*"],
)


class GuestbookMessage(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(min_length=1, max_length=120)
    message: str = Field(min_length=1, max_length=3000)


@app.get("/api/health")
def healthcheck() -> dict[str, bool]:
    return {"ok": True}


@app.post("/api/guestbook")
async def create_guestbook_message(payload: GuestbookMessage, request: Request) -> dict[str, bool]:
    logger.info(
        "Received guestbook request from origin=%s host=%s",
        request.headers.get("origin", "sem-origin"),
        request.headers.get("host", "sem-host"),
    )
    try:
        send_guestbook_email(
            name=payload.name,
            message=payload.message,
            remote_address=request.client.host if request.client else "desconhecido",
            user_agent=request.headers.get("user-agent", "não informado"),
        )
    except smtplib.SMTPException as exc:
        logger.exception("SMTP error while sending guestbook message")
        raise HTTPException(status_code=502, detail="Falha ao enviar a mensagem.") from exc
    except OSError as exc:
        logger.exception("Network error while connecting to SMTP server")
        raise HTTPException(status_code=502, detail="Não foi possível conectar ao servidor de email.") from exc

    return {"ok": True}


def send_guestbook_email(*, name: str, message: str, remote_address: str, user_agent: str) -> None:
    submitted_at = datetime.now().astimezone()
    logger.info(
        "Sending guestbook email via host=%s port=%s user=%s from=%s to=%s",
        SMTP_HOST,
        SMTP_PORT,
        SMTP_USER,
        SMTP_FROM,
        ",".join(SMTP_TO),
    )

    formatted_date = submitted_at.strftime("%d/%m/%Y às %H:%M")
    safe_name = html.escape(name)
    safe_message = html.escape(message).replace("\n", "<br>")

    email_message = EmailMessage()
    email_message["Subject"] = f"{name} enviou um recado para Rafaela & Lucas Liz"
    email_message["From"] = f"Livro de Visitas <{SMTP_FROM}>"
    email_message["To"] = ", ".join(SMTP_TO)
    email_message.set_content(
        "\n".join(
            [
                "Livro de Visitas de Rafaela & Lucas Liz",
                "",
                f"{name} enviou um recado para Rafaela & Lucas Liz.",
                "",
                f"Recebida em {formatted_date}",
                "",
                "Mensagem:",
                message,
            ]
        )
    )
    email_message.add_alternative(
        f"""\
<!DOCTYPE html>
<html lang="pt-BR">
  <body style="margin:0;padding:0;background:#f6efe7;font-family:Georgia,serif;color:#2d211c;">
    <div style="padding:32px 14px;">
      <div style="max-width:680px;margin:0 auto;background:#fffdfa;border:1px solid #ebdcc9;border-radius:28px;overflow:hidden;box-shadow:0 24px 70px rgba(86,57,33,0.10);">
        <div style="padding:18px 22px;background:#2d211c;text-align:center;">
          <span style="display:inline-block;color:#f1d9b6;font-size:11px;font-weight:700;letter-spacing:0.28em;text-transform:uppercase;">
            Rafaela &amp; Lucas Liz
          </span>
        </div>

        <div style="padding:42px 42px 18px;background:linear-gradient(180deg,#fcf5ec 0%,#fffdfa 100%);">
          <p style="margin:0 0 12px;color:#ad7a4d;font-size:12px;font-weight:700;letter-spacing:0.24em;text-transform:uppercase;">
            Livro de Visitas
          </p>
          <h1 style="margin:0;font-size:38px;line-height:1.02;font-weight:600;color:#2d211c;">
            Um recado cheio de carinho chegou
          </h1>
          <p style="margin:18px 0 0;font-size:19px;line-height:1.7;color:#5b4a40;">
            <strong style="color:#2d211c;">{safe_name}</strong> deixou uma mensagem especial para os anfitriões.
          </p>
        </div>

        <div style="padding:0 42px 36px;">
          <div style="margin:0 0 28px;padding:28px 30px;border:1px solid #efdfcf;border-radius:24px;background:#fffaf4;">
            <div style="margin-bottom:14px;color:#b6875b;font-size:12px;font-weight:700;letter-spacing:0.22em;text-transform:uppercase;">
              Mensagem
            </div>
            <div style="font-size:22px;line-height:1.9;color:#342823;">
              {safe_message}
            </div>
          </div>

          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
            <tr>
              <td style="padding:0 0 10px;font-size:12px;font-weight:700;letter-spacing:0.22em;text-transform:uppercase;color:#b6875b;">
                Enviado por
              </td>
            </tr>
            <tr>
              <td style="padding:0 0 22px;font-size:20px;color:#2d211c;">
                {safe_name}
              </td>
            </tr>
            <tr>
              <td style="padding:0 0 10px;font-size:12px;font-weight:700;letter-spacing:0.22em;text-transform:uppercase;color:#b6875b;">
                Recebido em
              </td>
            </tr>
            <tr>
              <td style="padding:0;font-size:16px;color:#5b4a40;">
                {formatted_date}
              </td>
            </tr>
          </table>
        </div>
      </div>
    </div>
  </body>
</html>
""",
        subtype="html",
    )

    with smtplib.SMTP_SSL(SMTP_HOST, SMTP_PORT, timeout=20) as server:
        server.login(SMTP_USER, SMTP_PASS)
        server.send_message(email_message)
    logger.info("Guestbook email sent successfully")
