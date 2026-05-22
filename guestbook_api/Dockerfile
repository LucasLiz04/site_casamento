FROM python:3.12-slim

WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app.py .
COPY test_smtp.py .

EXPOSE 8000

CMD ["sh", "-c", "uvicorn app:app --host ${GUESTBOOK_API_HOST:-0.0.0.0} --port ${GUESTBOOK_API_PORT:-8000}"]
