# TaskFlow AI – Autonomous Personal Productivity Agent

An AI-powered personal productivity assistant designed to help college students and working professionals manage tasks, academic schedules, deadlines, meetings, and daily activities through an intelligent conversational interface.

## Overview

TaskFlow AI brings task management, timetable organisation, and AI-powered productivity assistance into one platform.

Instead of manually organising every activity, students can interact with an AI assistant to understand their schedules, prioritise pending tasks, identify available study periods, and plan their day.

The application uses a Python backend, a persistent SQLite database, and the Google Gemini API to provide context-aware AI assistance based on stored student information.

## Key Features

### 1. Dashboard
- Overview of tasks and productivity.
- Pending and completed task summaries.
- Upcoming deadlines and scheduled activities.
- Daily schedule overview.

### 2. Task Management
- Create, view, update, and delete tasks.
- Set task priorities and deadlines.
- Track task completion status.
- Organise academic and personal activities.

### 3. Timetable Management
- Maintain a weekly college timetable.
- Store subjects, class timings, and locations.
- View scheduled academic activities.
- Identify available periods for study planning.

### 4. AI Productivity Assistant
- Conversational AI-powered assistance using Google Gemini.
- Answer questions about stored tasks and deadlines.
- Retrieve relevant timetable information.
- Help prioritise pending assignments.
- Suggest study schedules based on available time.
- Maintain conversational context.

### 5. Events and Meetings
- Organise meetings and personal events.
- Track upcoming activities.
- Manage scheduled commitments.

### 6. Productivity Analytics
- Monitor task completion.
- View productivity trends.
- Understand task distribution and progress.

*Note: Feature availability depends on the implementation and backend integration status.*

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Charts | Recharts |
| Backend | Python, FastAPI |
| Database | SQLite |
| ORM | SQLAlchemy |
| AI Integration | Google Gemini API |
| AI SDK | Google GenAI Python SDK |
| API Communication | REST API |

## System Architecture

```text
             STUDENT
                |
                v
       REACT + VITE FRONTEND
                |
                v
          FASTAPI BACKEND
                |
       +--------+---------+
       |                  |
       v                  v
  SQLITE DATABASE     GEMINI API
       |                  |
       |             AI RESPONSE
       |                  |
       +--------+---------+
                |
                v
       CONTEXT-AWARE RESPONSE
                |
                v
          REACT FRONTEND
```

The backend retrieves relevant student information from SQLite and provides it as context to Gemini before generating responses.

The Gemini API key is stored securely in the backend environment and is never exposed to the frontend.

## Project Structure

```text
TaskFlow-AI/
│
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── database.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── config.py
│   │   ├── routers/
│   │   └── services/
│   │
│   ├── tests/
│   ├── .env
│   ├── .env.example
│   ├── .gitignore
│   ├── requirements.txt
│   └── taskflow.db
│
├── src/
│   ├── components/
│   ├── pages/
│   ├── services/
│   └── ...
│
├── public/
├── package.json
├── vite.config.js
└── README.md
```

*The structure above is illustrative. Adjust it to match the actual project files.*

## Getting Started

### Prerequisites

- Python 3.10 or later (compatible with the installed dependencies).
- Node.js and npm.
- Google Gemini API key.

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd TaskFlow-AI
```

### 2. Backend Setup

Navigate to the backend directory:

```powershell
cd backend
```

Create a virtual environment:

```powershell
python -m venv .venv
```

Activate it:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```powershell
python -m pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file inside the backend directory.

Add:

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_supported_gemini_model
DATABASE_URL=sqlite:///./taskflow.db
```

Obtain your API key from:

https://aistudio.google.com/apikey

Never commit your actual `.env` file or API key to GitHub.

### 4. Run the Backend

From the backend directory:

```powershell
python -m uvicorn app.main:app --reload
```

Backend URL:

http://localhost:8000

Interactive API documentation:

http://localhost:8000/docs

### 5. Run the Frontend

Open a second terminal and navigate to the project root:

```powershell
cd "D:\PROJECTS\TaskFlow AI"
```

Install dependencies:

```powershell
npm install
```

Start the development server:

```powershell
npm run dev
```

Frontend URL:

http://localhost:5173

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Backend health check |
| GET | `/api/tasks` | Retrieve tasks |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/{task_id}` | Update a task |
| DELETE | `/api/tasks/{task_id}` | Delete a task |
| GET | `/api/timetable` | Retrieve timetable |
| POST | `/api/timetable` | Add timetable entry |
| POST | `/api/chat` | Send a message to the AI assistant |

Additional event and preference endpoints may be available depending on the implemented backend routes.

## AI Integration

TaskFlow AI uses the Google Gemini API to provide conversational productivity assistance.

The backend prepares relevant student context, including saved tasks, timetable entries, events, and preferences, before sending a request to Gemini.

This approach allows the assistant to generate responses based on the student's stored information rather than relying only on generic chatbot responses.

## Security

- API keys are stored in backend environment variables.
- Sensitive environment files are excluded from Git.
- Frontend requests communicate with the backend through REST APIs.
- Database operations are handled by the backend.

## Future Enhancements

- Google Calendar integration.
- Gmail integration for academic notifications.
- Intelligent timetable optimisation.
- Automated assignment deadline reminders.
- Advanced productivity analytics.
- Document-based timetable extraction.
- Personalised study recommendations.

## Project Status

Under active development.

## Author

Developed as a personal AI-powered productivity application project.

