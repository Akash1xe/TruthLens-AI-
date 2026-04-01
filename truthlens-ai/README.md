# TruthLens AI

TruthLens AI is a three-service fake-news detection demo with a React frontend, an Express API gateway, and a FastAPI AI engine. It accepts pasted text and returns a verdict, confidence score, explanation, extracted claims, and supporting sources.

## Services

- `frontend` on port `5173`
- `express-api` on port `3000`
- `fastapi-ai` on port `8000`

## Local Run

### FastAPI

```bash
cd fastapi-ai
python -m venv .venv
.venv\Scripts\python -m pip install torch==2.6.0 --index-url https://download.pytorch.org/whl/cpu
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m uvicorn src.main:app --host 127.0.0.1 --port 8000
```

### Express API

```bash
cd express-api
npm install
$env:FASTAPI_URL='http://127.0.0.1:8000'
$env:PORT='3000'
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

## Docker Compose

Create `fastapi-ai/.env` from `fastapi-ai/.env.example`, then run:

```bash
docker-compose up --build
```

## Current Behavior

- With valid Gemini or OpenAI keys, the FastAPI engine will attempt live claim extraction and judgement.
- The FastAPI engine now also loads the Hugging Face fake-news classifier `hamzab/roberta-fake-news-classification` on CPU and uses it as an additional verdict signal.
- Without LLM/search API keys, the pipeline degrades safely to `UNVERIFIED` instead of crashing.
- Express caches repeated text inputs for one hour and returns `cached: true` on repeated requests.
