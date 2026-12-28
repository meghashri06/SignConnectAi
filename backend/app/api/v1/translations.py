from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.translation import TranslationHistory
from app.models.user import User
from app.schemas.translation import TranslationCreateRequest, TranslationResponse

router = APIRouter(prefix="/translations", tags=["Translations"])


@router.post("", response_model=TranslationResponse, status_code=status.HTTP_201_CREATED)
def create_translation(
    payload: TranslationCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> TranslationHistory:
    record = TranslationHistory(
        user_id=current_user.id,
        gesture_label=payload.gesture_label,
        english_text=payload.english_text,
        tamil_text=payload.tamil_text,
        confidence=payload.confidence,
        platform=payload.platform,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


@router.get("", response_model=list[TranslationResponse])
def list_translations(
    limit: int = Query(default=20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[TranslationHistory]:
    return (
        db.query(TranslationHistory)
        .filter(TranslationHistory.user_id == current_user.id)
        .order_by(TranslationHistory.created_at.desc())
        .limit(limit)
        .all()
    )


@router.delete("/{translation_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_translation(
    translation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    record = (
        db.query(TranslationHistory)
        .filter(
            TranslationHistory.id == translation_id,
            TranslationHistory.user_id == current_user.id,
        )
        .first()
    )
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Translation record not found.",
        )
    db.delete(record)
    db.commit()
