# SignConnect AI — Project Architecture

## 1. System Overview

**SignConnect AI** is a modular, multi-platform Indian Sign Language (ISL) translation system that captures hand gestures via camera, extracts spatial-temporal landmarks using **MediaPipe**, classifies gestures using a **PyTorch LSTM** model, and outputs **English** and **Tamil** text and speech.

## 2. High-Level Architecture

```
+-------------------+       REST API (JSON)       +-------------------+
|   Web Frontend    | <-------------------------> |                   |
| (React + TS/Vite) |                             |   FastAPI Backend |
+-------------------+                             |   (Python REST)   |
                                                  |                   |
+-------------------+       REST API (JSON)       |  - Auth / Health  |
|  Android Mobile   | <-------------------------> |  - Translation    |
| (React Native/Expo)|                            |  - TTS / History  |
+-------------------+                             +---------+---------+
                                                            |
                              +-----------------------------+-----------------------------+
                              |                                                           |
                              v                                                           v
                    +-------------------+                                       +-------------------+
                    |  AI Model Module  |                                       |    PostgreSQL     |
                    | (OpenCV/MediaPipe |                                       |     Database      |
                    |  + PyTorch LSTM)  |                                       | (Users, Logs,     |
                    +-------------------+                                       |  Gesture Labels)  |
                                                                                +-------------------+
```

## 3. Module Responsibilities & Communication

### 3.1 Frontend (`frontend/`)
- **Tech:** React.js, TypeScript, Vite, Tailwind CSS.
- **Role:** Captures webcam video frames or landmark sequences, sends inference requests to the FastAPI backend, displays recognized English & Tamil text, and plays synthesized speech (TTS).
- **Separation of Concerns:** UI components (`src/components/`), pages (`src/pages/`), and API communication (`src/services/`) are strictly separated.

### 3.2 Backend (`backend/`)
- **Tech:** Python, FastAPI, Pydantic, SQLAlchemy.
- **Role:** Acts as the central orchestrator. Exposes versioned REST endpoints (`/api/v1/...`), validates payloads, invokes the AI inference service, maps recognized gesture classes to English and Tamil translations, logs translation history to PostgreSQL, and serves TTS audio or text responses.

### 3.3 AI Model (`ai-model/`)
- **Tech:** Python, OpenCV, MediaPipe, PyTorch (LSTM).
- **Role:** Completely decoupled from web/API logic.
  - `preprocessing/`: Extracts 21-point hand landmarks (and optional pose/face keypoints) from video frames using MediaPipe.
  - `training/`: Trains the PyTorch LSTM sequence classifier on normalized landmark sequences.
  - `inference/`: Loads trained `.pt` weights and runs real-time sequence prediction, returning the gesture label and confidence score.

### 3.4 Database (`PostgreSQL`)
- **Role:** Persists user profiles (optional/future), supported ISL gesture vocabulary (English & Tamil mappings), translation history logs, and model metadata.

### 3.5 Mobile (`mobile/`)
- **Tech:** React Native, Expo (Android).
- **Role:** Shares the same backend REST API contract as the web frontend, providing camera-based ISL translation on Android devices.

## 4. Security & Configuration
- All secrets, database credentials, and API URLs are managed via environment variables (`.env`, templated in `.env.example`).
- No credentials or API keys are hardcoded in source files.
