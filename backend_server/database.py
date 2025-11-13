# database.py
from sqlmodel import Field, SQLModel, create_engine, Session, JSON, Column
from typing import Optional, List
import uuid

# ---- MySQL CONNECTION ----
mysql_url = "mysql+pymysql://root:123456@localhost:3306/retail"
engine = create_engine(mysql_url, echo=True)


# ---- Models ----
class Customer(SQLModel, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    embedding: List[float] = Field(sa_column=Column(JSON))
    visits: int = Field(default=1)
    total_spent: float = Field(default=0.0)
    cltv: float = Field(default=0.0)
    tier: str = Field(default="Low Value")
    mobile_number: str = Field(default=None)


# ---- Create tables ----
def create_db_and_tables():
    SQLModel.metadata.create_all(engine)


# ---- Session generator ----
def get_session():
    with Session(engine) as session:
        yield session
