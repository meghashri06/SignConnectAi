# SignConnect AI — REST API Design

Base URL: `/api/v1`

## 1. Health Check
- **GET** `/api/v1/health`
- **Description:** Verifies backend and AI model readiness.
- **Response (`200 OK`):**
```json
{
  "status": "ok",
  "service": "signconnect-backend",
  "model_loaded": false
}
```

## 2. Gesture Translation (Landmark Sequence)
- **POST** `/api/v1/translate`
- **Description:** Accepts a sequence of extracted hand landmarks (e.g., 30 frames × 63 coordinates) and returns the predicted ISL gesture in English and Tamil.
- **Request Body:**
```json
{
  "landmarks": [[[0.5, 0.4, 0.0], ...]],
  "platform": "web"
}
```
- **Response (`200 OK`):**
```json
{
  "gesture_label": "hello",
  "english_text": "Hello",
  "tamil_text": "வணக்கம்",
  "confidence": 0.94
}
```

## 3. Supported Gestures
- **GET** `/api/v1/gestures`
- **Description:** Lists all supported ISL gestures with English and Tamil translations.

## 4. Translation History
- **GET** `/api/v1/history?limit=20`
- **Description:** Retrieves recent translation logs from PostgreSQL.

## 5. Error Responses
Standardized JSON error format:
```json
{
  "detail": "Descriptive error message"
}
```
- `400 Bad Request` — Invalid landmark dimensions or payload.
- `422 Unprocessable Entity` — Schema validation failure.
- `503 Service Unavailable` — AI model not loaded or database unreachable.
