# TaskFlow AI Backend

FastAPI + SQLite + Google Gemini AI backend for the TaskFlow AI personal productivity assistant.

## Local URLs

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8000`
- Swagger UI: `http://localhost:8000/docs`

## Setup & Run (Windows PowerShell)

### Backend

```powershell
cd "D:\PROJECTS\TaskFlow AI\backend"
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

If using the existing virtual environment (`backend\.venv`):

```powershell
cd "D:\PROJECTS\TaskFlow AI\backend"
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

Configure `backend\.env` before starting:

```env
GEMINI_API_KEY=your_actual_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
DATABASE_URL=sqlite:///./taskflow.db
CORS_ORIGINS=http://localhost:5173
```

### Frontend

```powershell
cd "D:\PROJECTS\TaskFlow AI"
npm install
npm run dev
```

## Run Backend Tests

```powershell
cd "D:\PROJECTS\TaskFlow AI\backend"
.\.venv\Scripts\pytest.exe -v
```
