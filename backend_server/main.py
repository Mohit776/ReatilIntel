# main.py
import uuid
from fastapi import FastAPI, Depends
from pydantic import BaseModel
from contextlib import asynccontextmanager
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session, select
from datetime import datetime
from typing import List, Optional

# Import database
from database import create_db_and_tables, get_session, Customer

# AI Utils
import face_recognition_utils as face_ai
import cltv_utils as cltv


# --- FASTAPI LIFESPAN ---
@asynccontextmanager
async def lifespan(app: FastAPI):
    print("Server starting up...")
    create_db_and_tables()
    yield
    print("Server shutting down...")

app = FastAPI(lifespan=lifespan)

# --- CORS ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- REQUEST MODELS ---
class ImageRequest(BaseModel):
    image_base64: str


class TransactionRequest(BaseModel):
    customer_id: str
    amount: float
    mobile_number: str | None = None


class CartItem(BaseModel):
    id: int
    name: str
    price: float
    quantity: int
    unit: str
    category: str
    subtotal: float


class CartRequest(BaseModel):
    phoneNumber: str
    items: List[CartItem]
    totalItems: int
    totalPrice: float
    timestamp: str


class OrderRequest(BaseModel):
    phoneNumber: str
    items: List[CartItem]
    totalItems: int
    totalPrice: float
    orderDate: str
    status: str


# --- ENDPOINTS ---

@app.get("/")
def read_root():
    return {"Hello": "RetailIntel API"}


# --- DETECT CUSTOMER ---
@app.post("/detect_customer")
async def detect_customer(req: ImageRequest, session: Session = Depends(get_session)):
    
    embedding = face_ai.get_face_embedding_from_base64(req.image_base64)
    if embedding is None:
        return {"error": "No face found in image"}

    # Load all customers for similarity search
    customers = session.exec(select(Customer)).all()

    db_dict = {
        str(c.id): {"embedding": c.embedding}
        for c in customers
    }

    customer_id_str = face_ai.find_match_in_db(embedding, db_dict)

    if customer_id_str:
        # Returning customer
        customer = session.get(Customer, uuid.UUID(customer_id_str))
        customer.visits += 1
        session.add(customer)
        session.commit()
        session.refresh(customer)

        return {
            "customer_id": str(customer.id),
            "is_new": False,
            "visits": customer.visits,
            "tier": customer.tier,
            "mobile_number": customer.mobile_number
        }

    else:
        # New customer
        new_customer = Customer(
            embedding=embedding,
            visits=1,
            total_spent=0,
            cltv=0,
            tier="Low Value"
        )
        session.add(new_customer)
        session.commit()
        session.refresh(new_customer)

        return {
            "customer_id": str(new_customer.id),
            "is_new": True,
            "visits": new_customer.visits,
            "tier": new_customer.tier,
            "mobile_number": None
        }


# --- ADD TRANSACTION ---
@app.post("/transaction")
async def add_transaction(req: TransactionRequest, session: Session = Depends(get_session)):

    try:
        cust_id = uuid.UUID(req.customer_id)
    except ValueError:
        return {"error": "Invalid customer_id format"}

    customer = session.get(Customer, cust_id)
    if not customer:
        return {"error": "Customer not found"}

    # Update spending
    customer.total_spent += req.amount

    # Update mobile if provided
    if req.mobile_number:
        customer.mobile_number = req.mobile_number

    # Recalculate CLTV
    all_scores = session.exec(select(Customer.cltv)).all()

    new_cltv = cltv.calculate_cltv(
        total_spent=customer.total_spent,
        visits=customer.visits
    )

    new_tier = cltv.get_customer_tier(new_cltv, all_scores)

    customer.cltv = new_cltv
    customer.tier = new_tier

    session.add(customer)
    session.commit()
    session.refresh(customer)

    return {
        "status": "success",
        "customer_id": str(customer.id),
        "new_cltv": new_cltv,
        "new_tier": new_tier
    }


# --- POS CART UPDATE ---
@app.post("/api/cart")
async def update_cart(req: CartRequest, session: Session = Depends(get_session)):
    """
    Update customer's cart in real-time.
    Uses phone number as primary key to track cart state.
    """
    try:
        # Find customer by mobile number
        customer = session.exec(
            select(Customer).where(Customer.mobile_number == req.phoneNumber)
        ).first()

        if not customer:
            # Create new customer if not found
            customer = Customer(
                mobile_number=req.phoneNumber,
                visits=0,
                total_spent=0,
                cltv=0,
                tier="Low Value",
                embedding=None  # No face embedding yet
            )
            session.add(customer)
            session.commit()
            session.refresh(customer)

        # Store cart data (you can add a cart field to Customer model if needed)
        # For now, just acknowledge the update
        
        return {
            "status": "success",
            "customer_id": str(customer.id) if customer.id else None,
            "phoneNumber": req.phoneNumber,
            "totalItems": req.totalItems,
            "totalPrice": req.totalPrice,
            "timestamp": req.timestamp
        }

    except Exception as e:
        return {"error": str(e)}


# --- POS ORDER PLACEMENT ---
@app.post("/api/orders")
async def place_order(req: OrderRequest, session: Session = Depends(get_session)):
    """
    Process order from POS system.
    Creates or updates customer and processes the transaction.
    """
    try:
        # Find or create customer by mobile number
        customer = session.exec(
            select(Customer).where(Customer.mobile_number == req.phoneNumber)
        ).first()

        if not customer:
            # Create new customer
            customer = Customer(
                mobile_number=req.phoneNumber,
                visits=1,
                total_spent=req.totalPrice,
                cltv=0,
                tier="Low Value",
                embedding=None
            )
        else:
            # Update existing customer
            customer.visits += 1
            customer.total_spent += req.totalPrice

        # Recalculate CLTV
        all_scores = session.exec(select(Customer.cltv)).all()
        
        new_cltv = cltv.calculate_cltv(
            total_spent=customer.total_spent,
            visits=customer.visits
        )
        
        new_tier = cltv.get_customer_tier(new_cltv, all_scores)
        
        customer.cltv = new_cltv
        customer.tier = new_tier

        session.add(customer)
        session.commit()
        session.refresh(customer)

        return {
            "status": "success",
            "order_id": str(uuid.uuid4()),  # Generate unique order ID
            "customer_id": str(customer.id),
            "phoneNumber": req.phoneNumber,
            "totalItems": req.totalItems,
            "totalPrice": req.totalPrice,
            "orderDate": req.orderDate,
            "customer_tier": customer.tier,
            "customer_cltv": customer.cltv,
            "total_visits": customer.visits,
            "total_spent": customer.total_spent
        }

    except Exception as e:
        return {"error": str(e), "status": "failed"}


# --- GET CUSTOMER BY PHONE ---
@app.get("/api/customer/{phone_number}")
async def get_customer_by_phone(phone_number: str, session: Session = Depends(get_session)):
    """
    Retrieve customer information by phone number.
    """
    customer = session.exec(
        select(Customer).where(Customer.mobile_number == phone_number)
    ).first()

    if not customer:
        return {"error": "Customer not found"}

    return {
        "customer_id": str(customer.id),
        "mobile_number": customer.mobile_number,
        "visits": customer.visits,
        "total_spent": customer.total_spent,
        "cltv": customer.cltv,
        "tier": customer.tier
    }


# --- ANALYTICS ---
@app.get("/analytics")
async def get_analytics(session: Session = Depends(get_session)):
    customers = session.exec(select(Customer)).all()
    return customers