import os
import subprocess
import tempfile
from pathlib import Path

import pytest
from fastapi.testclient import TestClient


@pytest.fixture(scope="module")
def client():
    if not os.environ.get("DATABASE_URL"):
        import pgserver
        server = pgserver.get_server(Path(tempfile.mkdtemp(prefix="resolvehub-pg-")))
        os.environ["DATABASE_URL"] = server.get_uri().replace("postgresql://", "postgresql+psycopg://")
    subprocess.run(["alembic","upgrade","head"],check=True)
    from backend.main import app
    with TestClient(app,headers={"x-resolvehub":"1"}) as client:
        yield client


def test_real_postgres_lifecycle(client):
    assert client.get("/api/ready").status_code == 200
    assert client.post("/api/demo",json={}).status_code == 201
    row=client.get("/api/workspace").json()["tickets"][0]
    res=client.post("/api/tickets",json={"title":"VPN unavailable","description":"The VPN disconnects after login"})
    assert res.status_code == 201
    target=res.json()["id"]
    version=1
    for action in [{"action":"status","value":"In progress"},{"action":"status","value":"Pending verification"},
                   {"action":"check","index":0,"value":"Pass","note":"Reconnected on a second network"},
                   {"action":"check","index":1,"value":"Pass","note":"Reached internal resource"},
                   {"action":"status","value":"Resolved","note":"Both checks passed"}]:
        r=client.post("/api/tickets/"+target,json=dict(action,version=version))
        assert r.status_code==200,r.text
        version+=1
    assert client.post("/api/tickets/"+target,json={"action":"comment","version":1,"note":"Stale edit"}).status_code==409
    with TestClient(client.app,cookies=client.cookies) as same:
        assert next(r for r in same.get("/api/workspace").json()["tickets"] if r["id"]==target)["status"]=="Resolved"
    assert row["id"]!=target


def test_postgres_employee(client):
    client.post("/api/logout",json={})
    client.post("/api/demo",json={"role":"employee"})
    rows=client.get("/api/workspace").json()["tickets"]
    assert len(rows)==1
    assert client.post("/api/tickets/"+rows[0]["id"],json={"action":"assign","value":"Self","version":1}).status_code==403
