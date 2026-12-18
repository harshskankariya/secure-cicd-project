
from secureops import create_app


def make_test_app():

    return create_app({
        "TESTING": True,
        "SQLALCHEMY_DATABASE_URI": "sqlite:///:memory:"
    })


# Test backend health
def test_health_endpoint():

    app = make_test_app()

    client = app.test_client()

    response = client.get("/api/health")

    assert response.status_code == 200

    data = response.get_json()

    assert data["application"] == "SecureOps"
    assert data["service"] == "Backend API"
    assert data["status"] == "healthy"


# Test database health
def test_database_health_endpoint():

    app = make_test_app()

    client = app.test_client()

    response = client.get("/api/health/database")

    assert response.status_code == 200

    data = response.get_json()

    assert data["database"] == "connected"
    assert data["status"] == "healthy"
