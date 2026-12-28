# SignConnect AI — Development Roadmap

## Phase 1: Project Initialization (Current)
- Define system architecture, database schema, and REST API contract.
- Create modular monorepo structure (`frontend/`, `backend/`, `ai-model/`, `mobile/`, `docs/`).
- Set up root configuration files (`.gitignore`, `.env.example`, `README.md`).

## Phase 2: Backend & Database Foundation
- Initialize FastAPI project with health check and configuration management.
- Set up PostgreSQL connection, SQLAlchemy models, and Alembic migrations.
- Seed initial ISL gesture-to-English/Tamil vocabulary mappings.

## Phase 3: AI Model Pipeline (Data & Training)
- Build MediaPipe landmark extraction scripts (`ai-model/preprocessing/`).
- Collect/curate ISL gesture dataset (landmark sequences).
- Implement and train the PyTorch LSTM sequence model (`ai-model/training/`).
- Evaluate accuracy, confusion matrix, and inference latency (`ai-model/evaluation/`).

## Phase 4: AI Inference Integration & TTS
- Wrap the trained PyTorch LSTM model in a clean inference service (`ai-model/inference/`).
- Connect FastAPI `/api/v1/translate` endpoint to the inference service.
- Integrate English and Tamil Text-to-Speech (TTS) output.

## Phase 5: Web Frontend (`frontend/`)
- Scaffold React + TypeScript + Vite + Tailwind CSS application.
- Implement webcam capture, live translation display (English & Tamil), and audio playback.
- Add translation history view connected to the backend API.

## Phase 6: Android Mobile App (`mobile/`)
- Scaffold React Native + Expo application.
- Implement mobile camera capture and connect to FastAPI REST API.
- Test end-to-end translation on Android device/emulator.

## Phase 7: Testing, Optimization & Deployment
- Write unit and integration tests across `backend/`, `ai-model/`, `frontend/`, and `mobile/`.
- Optimize inference speed and UI responsiveness.
- Prepare deployment documentation.
