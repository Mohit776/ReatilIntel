### API Contract

 **1. Detect Customer**
 `POST /detect_customer`
 * Request Body: `{ "image_base64": "data:image/jpeg;base64,..." }`
 * Response Body: `{ "customer_id": "<uuid>", "is_new": false, "visits": 2, "tier": "Medium", "mobile_number": "<optional>" }`

# RetailIntel

A mono-repo for a real-time retail intelligence system combining:
- FastAPI backend for face-based customer recognition, CLTV scoring, and POS integrations
- React + Vite dashboard frontend
- Optional AI workspace for experimentation

---

## Repository Structure
- **backend_server/**
  FastAPI app exposing customer detection, transactions, POS cart/order updates, and analytics.
- **frontend_dashboard/**
  React + Vite dashboard (dev server on 5173 by default).
- **ai_workspace/**
  Optional Python workspace for AI utilities and experiments. 

---

## Tech Stack
- **Backend**: FastAPI, SQLModel, Uvicorn
- **AI utils**: face-recognition utilities, CLTV scoring logic
- **Frontend**: React, Vite

See per-folder `requirements.txt` or `package.json` for exact dependencies.

---

## Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+

### Backend setup (FastAPI)
1. Create a virtual environment and install deps:
  - Windows (PowerShell):
    ```powershell
    python -m venv backend_server\venv
    backend_server\venv\Scripts\Activate.ps1
    pip install -r backend_server\requirements.txt
    ```
2. Run the API server (default http://127.0.0.1:8000):
  ```powershell
  uvicorn main:app --reload --port 8000 --host 0.0.0.0
  ```
  Run this from the `backend_server` directory.

3. API docs will be available at:
  - Swagger UI: http://127.0.0.1:8000/docs
  - ReDoc: http://127.0.0.1:8000/redoc

Note: CORS is configured for `http://localhost:5173` and `:5174` by default.

### Frontend setup (React + Vite)
1. Install dependencies:
  ```bash
  cd frontend_dashboard
  npm install
  ```
2. Start the dev server:
  ```bash
  npm run dev
  ```
  Vite runs on http://localhost:5173 by default.

### Optional: AI workspace
If you plan to run experiments in `ai_workspace`:
```powershell
python -m venv ai_workspace\venv
ai_workspace\venv\Scripts\Activate.ps1
pip install -r ai_workspace\requirements.txt
```

---

## Running Locally
- Open two terminals:
  - Terminal A: start FastAPI in `backend_server`
  - Terminal B: start Vite in `frontend_dashboard`
- Ensure frontend API base URL points to `http://127.0.0.1:8000` if needed.

---

## API Reference
Base URL: `http://127.0.0.1:8000`

- **GET /**
  Health check. Returns `{ "Hello": "RetailIntel API" }`.

- **POST /detect_customer**
  Detect or create a customer based on a face image.
  - Request: `{ image_base64: "data:image/jpeg;base64,..." }`
  - Response (existing): `{ customer_id, is_new: false, visits, tier, mobile_number }`
  - Response (new): `{ customer_id, is_new: true, visits, tier, mobile_number: null }`

- **POST /transaction**
  Add a transaction for a customer and update CLTV and tier.
  - Request: `{ customer_id: "<uuid>", amount: <number>, mobile_number?: "<string>" }`
  - Response: `{ status: "success", customer_id, new_cltv, new_tier }`

- **POST /api/cart**
  Real-time cart updates from POS, keyed by `phoneNumber`.
  - Request: `{ phoneNumber, items: CartItem[], totalItems, totalPrice, timestamp }`
  - Response: `{ status: "success", customer_id, phoneNumber, totalItems, totalPrice, timestamp }`

- **POST /api/orders**
  Place an order from POS; updates visits, total_spent, CLTV, and tier.
  - Request: `{ phoneNumber, items: CartItem[], totalItems, totalPrice, orderDate, status }`
  - Response: `{ status: "success", order_id, customer_id, phoneNumber, totalItems, totalPrice, orderDate, customer_tier, customer_cltv, total_visits, total_spent }`

- **GET /api/customer/{phone_number}**
  Fetch customer profile by phone number.
  - Response: `{ customer_id, mobile_number, visits, total_spent, cltv, tier }`

- **GET /analytics**
  Returns the list of customers (for analytics).

---

## Data Notes
- Customer creation can occur via face detection or via POS phone number during cart/order flows.
- CLTV and tier are updated on transactions and orders.

---

## Development Tips
- Use `http://127.0.0.1:8000/docs` for quick testing.
- Frontend CORS: ensure the frontend dev URL matches the allowed origins.
- Large AI dependencies (TensorFlow, DeepFace) are pinned in `requirements.txt` files.

---

## License
Add your license of choice here.