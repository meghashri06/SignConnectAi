from fastapi import APIRouter

router = APIRouter(prefix="/health", tags=["Health"])


@router.get("")
def health_check() -> dict[str, str | bool]:
    return {
        "status": "ok",
        "service": "signconnect-backend",
        "ai_model_loaded": False,
    }
