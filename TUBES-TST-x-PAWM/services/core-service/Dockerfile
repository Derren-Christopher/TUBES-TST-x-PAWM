# Image multi-arsitektur: python:3.12-slim tersedia untuk arm64 (STB Armbian) dan amd64.
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    DATABASE_PATH=/data/lokacerita.db

WORKDIR /srv
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app
COPY migrations ./migrations
COPY seeds ./seeds

# chmod: file yang disalin dari Windows (scp) bisa berizin 700, sehingga user non-root tidak bisa membacanya.
RUN chmod -R a+rX /srv \
 && useradd --create-home --uid 10001 lokacerita && mkdir -p /data && chown lokacerita /data
USER lokacerita
VOLUME ["/data"]
EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD python -c "import urllib.request,sys; sys.exit(0 if urllib.request.urlopen('http://127.0.0.1:8000/api/health', timeout=4).status == 200 else 1)"

# Satu proses aplikasi untuk MVP (SQLite + transaksi tulis berurutan).
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "1", "--proxy-headers", "--forwarded-allow-ips", "*"]
