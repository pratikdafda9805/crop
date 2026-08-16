FROM python:3.11-slim

WORKDIR /app

COPY api/requirements.txt api/requirements.txt
RUN pip install --no-cache-dir -r api/requirements.txt

COPY api/main.py api/main.py
COPY crop_disease_model.keras crop_disease_model.keras

EXPOSE 8000

CMD ["python", "api/main.py"]
