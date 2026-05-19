import pytest
from app_init import create_app
from dotenv import load_dotenv

load_dotenv()
import os


@pytest.fixture(scope="module")
def app():
    app = create_app()
    app.config["TESTING"] = True

    yield app


@pytest.fixture(scope="module")
def client(app):
    return app.test_client()


@pytest.fixture(scope="module")
def runner(app):
    return app.test_cli_runner()
