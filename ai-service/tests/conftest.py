"""Pytest fixtures for MiuLearn AI Service tests."""

from __future__ import annotations

import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

AI_SERVICE_DIR = Path(__file__).resolve().parent.parent
if str(AI_SERVICE_DIR) not in sys.path:
    sys.path.insert(0, str(AI_SERVICE_DIR))

from app.config import get_settings
from app.main import app
from app.services.vector_store import get_vector_store


@pytest.fixture(autouse=True)
def reset_memory_vector_store():
    store = get_vector_store()
    store.clear_memory()
    yield
    store.clear_memory()


@pytest.fixture()
def client() -> TestClient:
    return TestClient(app)


@pytest.fixture()
def internal_headers() -> dict:
    return {"x-internal-api-key": get_settings().internal_api_key}
