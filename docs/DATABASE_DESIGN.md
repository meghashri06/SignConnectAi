# SignConnect AI — Database Design (PostgreSQL)

## 1. Overview
PostgreSQL stores gesture vocabulary mappings (ISL → English & Tamil), translation logs, and optional user accounts.

## 2. Core Tables

### 2.1 `gestures`
Stores the supported Indian Sign Language gesture classes and their translations.
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `SERIAL` | `PRIMARY KEY` | Unique gesture ID |
| `label` | `VARCHAR(100)` | `UNIQUE, NOT NULL` | Model class label (e.g., `hello`, `thank_you`) |
| `english_text` | `VARCHAR(255)` | `NOT NULL` | English translation |
| `tamil_text` | `VARCHAR(255)` | `NOT NULL` | Tamil translation (UTF-8) |
| `category` | `VARCHAR(50)` | `NULL` | Optional category (e.g., `greeting`, `number`) |
| `created_at` | `TIMESTAMP` | `DEFAULT NOW()` | Record creation timestamp |

### 2.2 `translation_logs`
Records each recognized gesture translation for history and analytics.
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `SERIAL` | `PRIMARY KEY` | Unique log ID |
| `gesture_id` | `INTEGER` | `REFERENCES gestures(id)` | Matched gesture |
| `confidence` | `FLOAT` | `NOT NULL` | Model confidence score (0.0 – 1.0) |
| `platform` | `VARCHAR(20)` | `NOT NULL` | Source platform (`web` or `android`) |
| `created_at` | `TIMESTAMP` | `DEFAULT NOW()` | Timestamp of translation |

### 2.3 `users` (Future / Optional)
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `SERIAL` | `PRIMARY KEY` | Unique user ID |
| `username` | `VARCHAR(50)` | `UNIQUE, NOT NULL` | Username |
| `email` | `VARCHAR(255)` | `UNIQUE, NOT NULL` | Email address |
| `hashed_password` | `VARCHAR(255)` | `NOT NULL` | Bcrypt/Argon2 password hash |
| `created_at` | `TIMESTAMP` | `DEFAULT NOW()` | Account creation timestamp |
