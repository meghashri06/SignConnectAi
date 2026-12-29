<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:2563eb,100:4f46e5&height=200&section=header&text=SignConnect%20AI&fontSize=52&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Breaking%20Communication%20Barriers%20Through%20AI-Powered%20Gesture%20Translation&descAlignY=58&descSize=16" width="100%" alt="SignConnect AI Banner" />

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-Try_SignConnect_AI-blueviolet?style=for-the-badge)](https://signconnectai.netlify.app)

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5%2F7-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-Python_3.10-009688?style=flat-square&logo=fastapi&logoColor=white)
![MediaPipe](https://img.shields.io/badge/MediaPipe-Tasks_Vision-007F8B?style=flat-square)

</div>

---

## 🚀 Live Demo

Explore **SignConnect AI** directly in your browser. **No login or registration required.**

👉 **[Launch SignConnect AI](https://signconnectai.netlify.app)**

### ✨ Try SignConnect AI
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

## 💡 About the Project

**Problem & Motivation:** Communication between sign-language users and non-signers often faces barriers in everyday interactions, especially across regional languages like Tamil.

**Solution:** SignConnect AI provides an accessible browser-based interface where users can open the app immediately, perform hand gestures in front of their webcam, view 21-point hand landmark tracking, and receive instant English and Tamil translations with Text-to-Speech (TTS) output, sentence construction, and guided practice.

---

## 🖐️ Supported Demo Gestures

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

## 🛠️ Technology Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS 4, React Router DOM 7, Lucide React
- **AI / Computer Vision:** `@mediapipe/tasks-vision` (MediaPipe Hand Landmarker, 21 3D hand landmarks)
- **Speech:** Browser Web Speech API (`window.speechSynthesis`) with Tamil `HTMLAudioElement` fallback
- **Backend:** Python 3.10, FastAPI, Uvicorn, SQLAlchemy, Pydantic Settings
- **Database:** SQLite (`signconnect_dev.db` for local development) / PostgreSQL-ready SQLAlchemy configuration

---

## 🏗️ System Architecture

```mermaid
flowchart LR
    A[User Webcam] --> B[React Frontend]
    B --> C[MediaPipe Hand Landmarker]
    C --> D[Rule-Based Gesture Classifier + Smoother]
    D --> E[English & Tamil Translation]
    E --> F[Web Speech API / Audio Output]
```

---

## 📁 Project Folder Structure

```text
SignConnectAi/
├── backend/
│   ├── app/
│   │   ├── api/v1/          # health.py, translations.py, users.py
│   │   ├── core/            # config.py, security.py
│   │   ├── db/              # base.py, session.py
│   │   ├── models/          # user.py, translation.py, feedback.py
│   │   ├── schemas/         # translation.py, user.py
│   │   └── main.py
│   ├── tests/               # test_api.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/      # AppShell, Navbar, StatCard, EmptyState
│   │   ├── pages/           # LandingPage, DashboardPage, LiveTranslatorPage, LearningPage, TranslationHistoryPage, ProfilePage
│   │   ├── types/           # index.ts
│   │   └── utils/           # gestureClassifier.ts, translationHistory.ts, learningProgress.ts
│   ├── tests/               # gestureClassifier.test.ts
│   └── package.json
├── docs/                    # Architecture, API, Database, Roadmap, Screenshots
├── .env.example
├── .gitignore
├── netlify.toml
└── README.md
```

---

## ⚙️ Installation and Setup (Windows)

### 1. Clone the Repository
```powershell
git clone https://github.com/meghashri06/SignConnectAi.git
cd SignConnectAi
```

### 2. Backend Setup
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Start the backend server:
```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

### 3. Frontend Setup
```powershell
cd frontend
npm install
```

Start the frontend dev server:
```powershell
npm run dev
```

Open `http://localhost:5173/dashboard` in your browser.

---

## 📸 Application Screenshots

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

## 📡 API Documentation

When the backend is running, interactive Swagger docs are available at:
- **Swagger UI:** `http://127.0.0.1:8000/docs`
- **ReDoc:** `http://127.0.0.1:8000/redoc`

Key endpoints:
- `GET /api/v1/health` — Service health check
- `GET /api/v1/translations`, `POST /api/v1/translations`, `DELETE /api/v1/translations/{id}` — Translation history endpoints

---

## 🧪 Testing

### Automated Tests & Build
- **Frontend Gesture Classifier Tests** (`node --test --experimental-strip-types tests/gestureClassifier.test.ts`): **13/13 passed**
- **Backend API Tests** (`.\.venv\Scripts\python.exe -m pytest`): **5/5 passed**
- **Frontend Production Build** (`npm run build`): **Passed** (`tsc -b && vite build`)

### Manual Browser Testing
Live webcam hand tracking and Tamil/English speech playback require manual testing in a browser with a webcam.

---

## 🚀 Future Improvements

- Validated, standardized Indian Sign Language (ISL) dataset and LSTM/PyTorch model training.
- Expanded dynamic (motion-based) gesture vocabulary.
- Full-sentence grammar translation and additional regional languages.
- React Native (Expo) mobile application (`mobile/`).
- PostgreSQL persistence for cross-device translation history and learning progress.

---

## 🤝 Contribution, License & Acknowledgements

- **Contributions:** Fork the repository, create a feature branch, run all frontend and backend tests, and open a pull request.
- **License:** No `LICENSE` file is currently included in this repository. A license decision is required before formal open-source distribution.
- **Acknowledgements:** Built with [MediaPipe Tasks Vision](https://developers.google.com/mediapipe), [FastAPI](https://fastapi.tiangolo.com/), [React](https://react.dev/), and [Tailwind CSS](https://tailwindcss.com/).
