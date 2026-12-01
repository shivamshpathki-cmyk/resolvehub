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


def test_team_roles_and_shared_reports(client):
    import uuid
    from backend.accounts import create_account
    from backend.main import engine, now
    from fastapi.testclient import TestClient
    root="admin_"+uuid.uuid4().hex[:8]
    employee="user_"+uuid.uuid4().hex[:8]
    other="user_"+uuid.uuid4().hex[:8]
    password=uuid.uuid4().hex
    with engine.begin() as conn:
        create_account(conn,root,password,"admin","test",now())
    def signin(c,name):
        return c.post("/api/login",json={"name":name,"password":password})
    with TestClient(client.app,headers={"x-resolvehub":"1"}) as admin, TestClient(client.app,headers={"x-resolvehub":"1"}) as member:
        assert signin(admin,root).status_code==200
        for name in [employee,other]:
            assert admin.post("/api/admin/accounts",json={"name":name,"password":password,"role":"employee"}).status_code==201
        assert signin(member,employee).status_code==200
        t=member.post("/api/tickets",json={"title":"VPN in team account","description":"VPN disconnects after login."}).json()["id"]
        assert member.get("/api/admin/accounts").status_code==403
        assert any(r["id"]==t for r in admin.get("/api/workspace").json()["tickets"])
        member.post("/api/logout",json={})
        assert signin(member,other).status_code==200
        assert not any(r["id"]==t for r in member.get("/api/workspace").json()["tickets"])


def test_postgres_article_revision(client):
    client.post("/api/logout",json={})
    client.post("/api/demo",json={})
    article={"id":"KB-101","version":0,"title":"VPN test article","category":"Network","steps":["Connect a test device"]}
    assert client.post("/api/articles",json=article).status_code==200
    assert client.post("/api/articles",json=article).status_code==409
    assert any(a["title"]==article["title"] for a in client.get("/api/workspace").json()["articles"])
