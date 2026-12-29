# SignConnect AI

> **Breaking Communication Barriers Through AI-Powered Gesture Translation.**

SignConnect AI is a full-stack web application that detects hand gestures via webcam using MediaPipe Hand Landmarker, classifies 10 static demo gestures in real time, translates them into **English** and **Tamil** text with speech output, and provides an interactive **ISL Learning Module** and **User Dashboard** protected by **Google OAuth** and **JWT** authentication.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5%2F7-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-Python_3.10-009688?logo=fastapi&logoColor=white)
![MediaPipe](https://img.shields.io/badge/MediaPipe-Tasks_Vision-007F8B)

---

## 🚀 Live Demo

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-Try_SignConnect_AI-blueviolet?style=for-the-badge)](https://signconnectai.netlify.app)

Explore SignConnect AI directly in your browser. No login or registration required.

### Try SignConnect AI
- **Live Gesture Translator** — Real-time webcam hand tracking with 21 MediaPipe landmarks
- **10 Gesture Recognition Classes** — Rule-based static gesture classification
- **English and Tamil Translation** — Instant dual-language output
- **English and Tamil Text-to-Speech** — Browser speech synthesis with Tamil audio fallback
- **Continuous Gesture-to-Speech** — Auto-speak newly recognized gestures without repetition
- **Advanced Sentence Builder** — Build, edit, punctuate, copy, and save sentences
- **ISL Learning Module** — 10 interactive demo gesture lessons with progress tracking
- **Practice Mode** — Live webcam practice with instant feedback and score tracking
- **Translation History** — Searchable local history of recognized gestures and sentences
- **Dashboard** — Real-time overview of translations, saved sentences, and learning progress

---

## About the Project

**Problem & Motivation:** Communication between sign-language users and non-signers often faces barriers in everyday interactions, especially across regional languages like Tamil.

**Solution:** SignConnect AI provides an accessible browser-based interface where users can sign in with Google, perform hand gestures in front of their webcam, view 21-point hand landmark tracking, and receive instant English and Tamil translations with Text-to-Speech (TTS) output, sentence construction, and guided practice.

---

## Key Features

- **Google Authentication:** Sign in with Google Identity Services (`@react`/GSI) verified on the FastAPI backend using `google-auth`, issuing JWT sessions.
- **Protected User Routes:** `/dashboard`, `/translator`, `/learn`, `/history`, and `/profile` require authentication.
- **Real-Time Webcam Hand Tracking:** Browser `getUserMedia` webcam preview with 21-point MediaPipe Hand Landmarker detection and mirrored canvas skeleton overlay.
- **10 Demo Gesture Classifications:** Rule-based geometric classification with `GestureSmoother` (`Detecting` → `Stable` → `Unknown` states).
- **English & Tamil Translation + TTS:** Instant English (`en-IN`) and Tamil (`ta-IN` with browser audio fallback) speech output, plus Pause, Resume, Stop, and Auto-Speak (`Auto: Off / EN / TA`) modes.
- **Advanced Sentence Builder:** Appends recognized words in sequence with manual editing, `Backspace`, `Space`, `.`, `?`, `Copy`, `Save`, and `Clear Sentence`.
- **ISL Learning Module & Practice Mode:** 10 interactive gesture lesson cards with `localStorage` progress tracking and a live webcam Practice Mode with score tracking.
- **User Dashboard & Translation History:** Real-time `localStorage` metrics, recent translations, frequently used gestures, and per-user data isolation.

---

## Supported Demo Gestures

> **Note:** These are initial **demo gesture mappings** for prototype demonstration and are **not** a validated, standardized Indian Sign Language (ISL) vocabulary.

| Gesture | English | Tamil |
| --- | --- | --- |
| Open Palm | Hello | வணக்கம் |
| Closed Fist | Stop | நிறுத்து |
| Thumbs Up | Yes | ஆம் |
| Thumbs Down | No | இல்லை |
| Index Finger Up | One | ஒன்று |
| V Sign | Two | இரண்டு |
| Three Fingers | Three | மூன்று |
| Four Fingers | Four | நான்கு |
| OK Sign | Okay | சரி |
| Pinch | Help | உதவி |

---

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS 4, React Router DOM 7, Lucide React
- **AI / Computer Vision:** `@mediapipe/tasks-vision` (MediaPipe Hand Landmarker, 21 3D hand landmarks)
- **Speech:** Browser Web Speech API (`window.speechSynthesis`) with Tamil `HTMLAudioElement` fallback
- **Backend:** Python 3.10, FastAPI, Uvicorn, SQLAlchemy, Pydantic Settings
- **Authentication:** Google Identity Services (Frontend), `google-auth` + JWT (`python-jose` / `passlib`) (Backend)
- **Database:** SQLite (`signconnect_dev.db` for local development) / PostgreSQL-ready SQLAlchemy configuration

---

## System Architecture

### Gesture Translation Pipeline
```mermaid
flowchart LR
    A[User Webcam] --> B[React Frontend]
    B --> C[MediaPipe Hand Landmarker]
    C --> D[Rule-Based Gesture Classifier + Smoother]
    D --> E[English & Tamil Translation]
    E --> F[Web Speech API / Audio Output]
```

### Authentication Flow
```mermaid
flowchart LR
    A[Google Sign-In] --> B[Google ID Token]
    B --> C[FastAPI /api/v1/auth/google]
    C --> D[google-auth Token Verification]
    D --> E[JWT Session Token]
    E --> F[Protected Dashboard & Routes]
```

---

## Project Folder Structure

```text
SignConnectAi/
├── backend/
│   ├── app/
│   │   ├── api/v1/          # auth.py, health.py, translations.py, users.py
│   │   ├── core/            # config.py, security.py
│   │   ├── db/              # base.py, session.py
│   │   ├── models/          # user.py, translation.py, feedback.py
│   │   ├── schemas/         # auth.py, user.py, translation.py
│   │   └── main.py
│   ├── tests/               # test_api.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/      # AppShell, Navbar, ProtectedRoute, StatCard, EmptyState
│   │   ├── context/         # AuthContext.tsx
│   │   ├── pages/           # LoginPage, DashboardPage, LiveTranslatorPage, LearningPage, TranslationHistoryPage, etc.
│   │   ├── types/           # index.ts
│   │   └── utils/           # gestureClassifier.ts, translationHistory.ts, learningProgress.ts
│   ├── tests/               # gestureClassifier.test.ts
│   └── package.json
├── docs/                    # Architecture, API, Database, Roadmap, Google Auth Setup
├── .env.example
├── .gitignore
└── README.md
```

---


## Application Screenshots

### User Dashboard
Overview of completed lessons, translation records, recent translations, and frequently used gestures.

![SignConnect AI Dashboard](docs/screenshots/dashboard.png)

### ISL Learning Module
Interactive demo gesture lessons with English/Tamil meanings, step-by-step instructions, and completion tracking.

![ISL Learning Module](docs/screenshots/learning-module.png)

### Practice Mode
Live webcam Practice Mode with MediaPipe hand tracking, target gesture prompts, and instant feedback.

![Practice Mode](docs/screenshots/practice-mode.png)

---

## API Documentation

When the backend is running, interactive Swagger docs are available at:
- **Swagger UI:** `http://127.0.0.1:8000/docs`
- **ReDoc:** `http://127.0.0.1:8000/redoc`

Key endpoints:
- `GET /api/v1/health` — Service health check
- `POST /api/v1/auth/google` — Verify Google ID token & issue JWT
- `POST /api/v1/auth/register` — Register email/password user
- `POST /api/v1/auth/login` — Login email/password user
- `GET /api/v1/auth/me` — Get current authenticated user
- `GET /api/v1/translations`, `POST /api/v1/translations`, `DELETE /api/v1/translations/{id}` — Translation history endpoints

---

## Testing

### Automated Tests & Build
- **Frontend Gesture Classifier Tests** (`node --test --experimental-strip-types tests/gestureClassifier.test.ts`): **13/13 passed**
- **Backend API Tests** (`.\.venv\Scripts\python.exe -m pytest`): **5/5 passed**
- **Frontend Production Build** (`npm run build`): **Passed** (`tsc -b && vite build`)

### Manual Browser Testing
Live webcam hand tracking, Tamil/English speech playback, and Google Sign-In UI flows require manual testing in a browser with a webcam.

---

## Future Improvements

- Validated, standardized Indian Sign Language (ISL) dataset and LSTM/PyTorch model training.
- Expanded dynamic (motion-based) gesture vocabulary.
- Full-sentence grammar translation and additional regional languages.
- React Native (Expo) mobile application (`mobile/`).
- PostgreSQL persistence for cross-device translation history and learning progress.

---

## Contribution, License & Acknowledgements

- **Contributions:** Fork the repository, create a feature branch, run all frontend and backend tests, and open a pull request.
- **License:** No `LICENSE` file is currently included in this repository. A license decision is required before formal open-source distribution.
- **Acknowledgements:** Built with [MediaPipe Tasks Vision](https://developers.google.com/mediapipe), [FastAPI](https://fastapi.tiangolo.com/), [React](https://react.dev/), and [Tailwind CSS](https://tailwindcss.com/).
