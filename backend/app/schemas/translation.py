from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field


class TranslationCreateRequest(BaseModel):
    gesture_label: str = Field(..., min_length=1, max_length=100)
    english_text: str = Field(..., min_length=1, max_length=255)
    tamil_text: str = Field(..., min_length=1, max_length=255)
    confidence: float | None = Field(default=None, ge=0.0, le=1.0)
    platform: Literal["web", "android"] = "web"


class TranslationResponse(BaseModel):
    id: int
    user_id: int
    gesture_label: str
    english_text: str
    tamil_text: str
    confidence: float | None
    platform: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
