"""Account administration for the portable service. Demo sessions never enter the shared team."""
import getpass
import hashlib
import re
import sys
import uuid

from fastapi import APIRouter, HTTPException, Request, Response
from pwdlib import PasswordHash
from pydantic import BaseModel, Field
from sqlalchemy import text
from typing import Literal

router=APIRouter()
hashes=PasswordHash.recommended()
DUMMY=hashes.hash(str(uuid.uuid4()))
TEAM="team-workspace"


class Credentials(BaseModel):
    name:str=Field(pattern=r"^[a-z][a-z0-9_-]{2,39}$")
    password:str=Field(min_length=12,max_length=128)


class TeamMember(Credentials):
    role:Literal["employee","engineer","admin"]="employee"


def create_account(conn, name, password, role, actor, ts):
    row=conn.execute(text("INSERT INTO accounts(name,password_hash,role) VALUES (:n,:h,:r) ON CONFLICT DO NOTHING RETURNING name"),
                     {"n":name,"h":hashes.hash(password),"r":role}).first()
    if not row:
        raise HTTPException(409,"Account already exists.")
    conn.execute(text("INSERT INTO admin_audit(actor,detail,at_ms) VALUES (:a,:d,:t)"),
                 {"a":actor,"d":"Created "+role+" account "+name,"t":ts})


@router.post("/api/login")
def login(body:Credentials,req:Request,response:Response):
    from backend.main import engine,now,DAY
    ts=now()
    key=hashlib.sha256((req.client.host if req.client else "local").encode()).hexdigest()
    with engine.begin() as conn:
        conn.execute(text("DELETE FROM login_attempts WHERE until_ms<=:t"),{"t":ts})
        n=conn.scalar(text("INSERT INTO login_attempts(key,attempts,until_ms) VALUES (:k,1,:t) ON CONFLICT(key) DO UPDATE SET attempts=login_attempts.attempts+1 RETURNING attempts"),{"k":key,"t":ts+600000})
        if n>20:
            raise HTTPException(429,"Too many login attempts. Try again later.")
    with engine.begin() as conn:
        row=conn.execute(text("SELECT * FROM accounts WHERE name=:n"),{"n":body.name}).mappings().first()
        if not hashes.verify(body.password,row["password_hash"] if row else DUMMY) or not row:
            raise HTTPException(401,"Login unsuccessful.")
        token=str(uuid.uuid4())
        conn.execute(text("INSERT INTO sessions(id,expires,role,account_name) VALUES (:i,:e,:r,:n)"),
                     {"i":hashlib.sha256(token.encode()).hexdigest(),"e":ts+DAY,"r":row["role"],"n":row["name"]})
    response.set_cookie("rh",token,max_age=86400,httponly=True,secure=req.url.scheme=="https",samesite="strict")
    return {"role":row["role"]}


@router.post("/api/admin/accounts",status_code=201)
def add_member(body:TeamMember,req:Request):
    from backend.main import engine,require,now
    with engine.begin() as conn:
        s=require(conn,req)
        if s["role"]!="admin" or not s.get("account_name"):
            raise HTTPException(403,"Administrator access required.")
        create_account(conn,body.name,body.password,body.role,s["account_name"],now())
    return {"name":body.name,"role":body.role}


@router.get("/api/admin/accounts")
def list_members(req:Request):
    from backend.main import engine,require
    with engine.connect() as conn:
        s=require(conn,req)
        if s["role"]!="admin" or not s.get("account_name"):
            raise HTTPException(403,"Administrator access required.")
        return {"members":[dict(r) for r in conn.execute(text("SELECT name,role FROM accounts ORDER BY name")).mappings()],
                "audit":[dict(r) for r in conn.execute(text("SELECT actor,detail,at_ms FROM admin_audit ORDER BY id DESC LIMIT 50")).mappings()]}


if __name__=="__main__":
    from backend.main import engine,now
    if len(sys.argv)!=2 or not re.fullmatch(r"[a-z][a-z0-9_-]{2,39}",sys.argv[1]):
        raise SystemExit("Use python -m backend.accounts administrator_name")
    member=TeamMember(name=sys.argv[1],password=getpass.getpass("New administrator password (12+ characters): "),role="admin")
    with engine.begin() as conn:
        create_account(conn,member.name,member.password,member.role,"console",now())
    print("Administrator created.")
