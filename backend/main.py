"""Portable FastAPI service with an independently provisioned PostgreSQL database."""
import hashlib
import json
import os
import subprocess
import time
import uuid
from pathlib import Path
from typing import Literal

from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field, StringConstraints
from typing_extensions import Annotated
from sqlalchemy import create_engine, text

from backend.rag import router as rag_router, enabled as rag_enabled
from backend.accounts import TEAM, router as accounts_router


ROOT = Path(__file__).resolve().parents[1]
engine = create_engine(os.environ["DATABASE_URL"], pool_pre_ping=True)
app = FastAPI(title="ResolveHub", version="0.1.0")
app.include_router(accounts_router)
app.include_router(rag_router)
DAY = 86_400_000


def now():
    return time.time_ns() // 1_000_000


def compute(op, *args):
    proc = subprocess.run(["node", str(ROOT / "backend/compute.mjs")],
                          input=json.dumps({"op": op, "args": args}), text=True,
                          capture_output=True, timeout=4, check=True)
    result = json.loads(proc.stdout)
    if "error" in result:
        raise HTTPException(result["status"], result["error"])
    return result["data"]


def session(conn, req):
    token = req.cookies.get("rh", "")
    sid = hashlib.sha256(token.encode()).hexdigest()
    return conn.execute(text("SELECT * FROM sessions WHERE id=:s AND expires>:n"),
                        {"s": sid, "n": now()}).mappings().first()


def require(conn, req):
    s = session(conn, req)
    if not s:
        raise HTTPException(401, "Start a demo session.")
    return s


def workspace_id(s):
    return TEAM if s.get("account_name") else s["id"]


def actor(s):
    return s.get("account_name") or "Demo "+s["role"]


def visible(conn, s):
    records = conn.execute(text("SELECT version,data FROM tickets WHERE sid=:s ORDER BY id"),
                           {"s": workspace_id(s)}).mappings()
    rows = [dict(json.loads(r["data"]), version=r["version"]) for r in records]
    return [r for r in rows if s["role"] != "employee" or r["reporter"] == actor(s)]


def articles(conn, s):
    overrides=[json.loads(r[0]) for r in conn.execute(text("SELECT data FROM articles WHERE sid=:s"),{"s":workspace_id(s)})]
    return compute("mergeArticles",overrides)


def insert(conn, sid, record):
    conn.execute(text("INSERT INTO tickets(id,sid,version,data) VALUES (:id,:sid,1,:d)"),
                 {"id": sid + record["id"], "sid": sid, "d": json.dumps(record)})


@app.middleware("http")
async def guard(req: Request, call_next):
    if req.method == "POST" and (req.headers.get("x-resolvehub") != "1" or
            req.headers.get("origin", str(req.base_url).rstrip("/")) != str(req.base_url).rstrip("/")):
        return JSONResponse({"error": "Same-origin request required."}, status_code=403)
    response = await call_next(req)
    response.headers["cache-control"] = "no-store"
    response.headers["x-content-type-options"] = "nosniff"
    response.headers["x-request-id"] = str(uuid.uuid4())
    return response


@app.exception_handler(HTTPException)
async def handle_error(req, exc):
    return JSONResponse({"error": exc.detail}, status_code=exc.status_code)


class Demo(BaseModel):
    role: Literal["employee", "engineer"] = "engineer"


class Report(BaseModel):
    title: Annotated[str, StringConstraints(strip_whitespace=True, min_length=4, max_length=120)]
    description: Annotated[str, StringConstraints(strip_whitespace=True, min_length=8, max_length=1400)]


class Action(BaseModel):
    action: Literal["assign", "status", "comment", "review", "group", "check", "confirm", "reopen"]
    version: int = Field(ge=1)
    value: str | None = Field(None, max_length=100)
    note: str | None = Field(None, max_length=800)
    index: int | None = Field(None, ge=0)


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/ready")
def ready():
    with engine.connect() as conn:
        conn.execute(text("SELECT id FROM sessions LIMIT 1"))
    return {"status": "ready"}


@app.post("/api/demo", status_code=201)
def demo(body: Demo, req: Request, response: Response):
    with engine.begin() as conn:
        old = session(conn, req)
        if old:
            response.status_code = 200
            return {"role": old["role"]}
        conn.execute(text("DELETE FROM sessions WHERE expires<=:n"), {"n": now()})
        if conn.scalar(text("SELECT count(*) FROM sessions")) >= 1000:
            raise HTTPException(429, "Demo is at capacity.")
        token = str(uuid.uuid4())
        sid = hashlib.sha256(token.encode()).hexdigest()
        start = now()
        conn.execute(text("INSERT INTO sessions(id,expires,role) VALUES (:s,:e,:r)"),
                     {"s": sid, "e": start + DAY, "r": body.role})
        for i, row in enumerate(compute("seed", start)):
            if i == 0 and body.role == "employee":
                row["reporter"] = "Demo employee"
            insert(conn, sid, row)
    response.set_cookie("rh", token, max_age=86400, httponly=True, secure=req.url.scheme=="https", samesite="strict")
    return {"role": body.role}


@app.post("/api/logout")
def logout(req: Request, response: Response):
    with engine.begin() as conn:
        s = require(conn, req)
        conn.execute(text("DELETE FROM sessions WHERE id=:s"), {"s": s["id"]})
    response.delete_cookie("rh")
    return {"ended": True}


@app.get("/api/workspace")
def workspace(req: Request):
    with engine.connect() as conn:
        s = require(conn, req)
        result = compute("workspace", "engineer" if s["role"]=="admin" else s["role"], visible(conn, s), s["expires"]-DAY, [])
        result["articles"]=articles(conn,s)
        if s.get("account_name"):
            result.update(role=s["role"],account=s["account_name"],deployments=[],rag=rag_enabled())
        return result


class Article(BaseModel):
    id: str | None = Field(None,max_length=64)
    version:int=Field(ge=0)
    title:str=Field(min_length=4,max_length=120)
    category:str=Field(min_length=2,max_length=60)
    steps:list[str]=Field(min_length=1,max_length=5)


@app.post("/api/articles")
def edit_article(body:Article,req:Request):
    with engine.begin() as conn:
        s=require(conn,req)
        if s["role"]=="employee":
            raise HTTPException(403,"Engineer access required.")
        scope=workspace_id(s)
        conn.execute(text("SELECT id FROM sessions WHERE id=:s FOR UPDATE"),{"s":scope})
        records=articles(conn,s)
        previous=next((a for a in records if a["id"]==body.id),None)
        if body.id and not previous:
            raise HTTPException(404,"Article unavailable.")
        if not previous and len(records)>=35:
            raise HTTPException(429,"Article limit reached.")
        a=compute("reviseArticle",body.model_dump(),previous,actor(s),now())
        conn.execute(text("INSERT INTO articles(key,sid,data,version) VALUES (:k,:s,:d,:v) ON CONFLICT(key) DO UPDATE SET data=excluded.data,version=excluded.version"),
                     {"k":scope+a["id"],"s":scope,"d":json.dumps(a),"v":a["version"]})
        return {"id":a["id"],"version":a["version"]}


@app.post("/api/tickets", status_code=201)
def create(body: Report, req: Request):
    with engine.begin() as conn:
        s = require(conn, req)
        conn.execute(text("SELECT id FROM sessions WHERE id=:s FOR UPDATE"), {"s": workspace_id(s)})
        if conn.scalar(text("SELECT count(*) FROM tickets WHERE sid=:s"), {"s":workspace_id(s)}) >= 75 and not s.get("account_name"):
            raise HTTPException(429, "Demo ticket limit reached.")
        row = compute("ticket", "RH-"+uuid.uuid4().hex[:8], body.title, body.description, now(), actor(s))
        source=next((a for a in articles(conn,s) if a["id"]==row["advice"]["source"]),None)
        if source:
            row["advice"]["steps"]=source["steps"]
            row["checks"]=[{"label":label,"state":"Pending","note":""} for label in source["steps"]]
        insert(conn, workspace_id(s), row)
        return {"id": row["id"]}


@app.post("/api/tickets/{ticket_id}")
def update(ticket_id: str, body: Action, req: Request):
    with engine.begin() as conn:
        s = require(conn, req)
        conn.execute(text("SELECT id FROM sessions WHERE id=:s FOR UPDATE"), {"s":workspace_id(s)})
        rows = visible(conn, s)
        ticket = next((t for t in rows if t["id"] == ticket_id), None)
        if not ticket:
            raise HTTPException(404, "Ticket unavailable.")
        if ticket.pop("version") != body.version:
            raise HTTPException(409, "The ticket changed. Refresh and try again.")
        changed = compute("mutate", ticket, body.model_dump(exclude_none=True), rows, s["role"], now(),actor(s))
        conn.execute(text("UPDATE tickets SET data=:d,version=version+1 WHERE id=:i AND sid=:s"),
                     {"d": json.dumps(changed), "i": workspace_id(s)+ticket_id, "s":workspace_id(s)})
        return {"id": ticket_id, "version": body.version+1}


@app.get("/login", include_in_schema=False)
def login_page():
    return FileResponse(ROOT / "dist/client/account.html")


@app.get("/", include_in_schema=False)
def landing():
    return FileResponse(ROOT / "dist/client/landing.html")


@app.get("/demo", include_in_schema=False)
def demo_workspace():
    return FileResponse(ROOT / "dist/client/demo.html")


app.mount("/", StaticFiles(directory=ROOT / "dist/client", html=True), name="frontend")
