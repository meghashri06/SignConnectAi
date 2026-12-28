import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.db.base import Base
from app.db.session import get_db
from app.main import app

SQLALCHEMY_TEST_URL = "sqlite://"
engine = create_engine(
    SQLALCHEMY_TEST_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(autouse=True)
def setup_database():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


client = TestClient(app)


def test_health_check():
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert data["service"] == "signconnect-backend"
    assert data["ai_model_loaded"] is False


def test_register_and_duplicate_email():
    payload = {
        "full_name": "Meghashri",
        "email": "meghashri@example.com",
        "password": "securepassword123",
    }
    res1 = client.post("/api/v1/auth/register", json=payload)
    assert res1.status_code == 201
    data = res1.json()
    assert data["email"] == "meghashri@example.com"
    assert "hashed_password" not in data

    # Duplicate email should return 409 Conflict
    res2 = client.post("/api/v1/auth/register", json=payload)
    assert res2.status_code == 409


def test_register_validation_error():
    res = client.post(
        "/api/v1/auth/register",
        json={"full_name": "A", "email": "not-an-email", "password": "123"},
    )
    assert res.status_code == 422


def test_google_auth_new_and_existing_user(monkeypatch):
    from app.core.config import get_settings
    from app.api.v1 import auth as auth_module

    monkeypatch.setattr(get_settings(), "GOOGLE_CLIENT_ID", "test-google-client-id")

    def fake_verify(token, request, audience):
        assert audience == "test-google-client-id"
        if token.startswith("bad-token"):
            raise ValueError("Invalid token")
        return {
            "sub": "google-sub-123",
            "email": "googleuser@example.com",
            "email_verified": True,
            "name": "Google User",
            "picture": "https://example.com/avatar.png",
        }

    monkeypatch.setattr(auth_module.google_id_token, "verify_oauth2_token", fake_verify)

    # Invalid token -> 401
    bad_res = client.post("/api/v1/auth/google", json={"id_token": "bad-token-12345"})
    assert bad_res.status_code == 401

    # Valid token -> creates user & returns JWT
    res1 = client.post("/api/v1/auth/google", json={"id_token": "valid-token-12345"})
    assert res1.status_code == 200
    token1 = res1.json()["access_token"]
    me_res = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token1}"})
    assert me_res.status_code == 200
    assert me_res.json()["email"] == "googleuser@example.com"
    assert me_res.json()["avatar_url"] == "https://example.com/avatar.png"

    # Second login with same Google account -> logs in without duplicate
    res2 = client.post("/api/v1/auth/google", json={"id_token": "valid-token-12345"})
    assert res2.status_code == 200


def test_login_and_protected_routes():

    client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Test User",
            "email": "test@example.com",
            "password": "password123",
        },
    )

    # Wrong password -> 401
    bad_login = client.post(
        "/api/v1/auth/login",
        json={"email": "test@example.com", "password": "wrongpassword"},
    )
    assert bad_login.status_code == 401

    # Valid login -> JWT
    good_login = client.post(
        "/api/v1/auth/login",
        json={"email": "test@example.com", "password": "password123"},
    )
    assert good_login.status_code == 200
    token = good_login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Unauthenticated access to protected route -> 401
    unauth = client.get("/api/v1/auth/me")
    assert unauth.status_code == 401

    # Authenticated access to /me
    me = client.get("/api/v1/auth/me", headers=headers)
    assert me.status_code == 200
    assert me.json()["email"] == "test@example.com"

    # Update profile
    updated = client.patch(
        "/api/v1/users/profile",
        json={"preferred_language": "Tamil"},
        headers=headers,
    )
    assert updated.status_code == 200
    assert updated.json()["preferred_language"] == "Tamil"
