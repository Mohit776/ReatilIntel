### API Contract

**1. Detect Customer**
`POST /detect_customer`
* Request Body: `{ "image_base64": "data:image/jpeg;base64,..." }`
* Response Body: `{ "customer_id": "cust_123", "is_new": false }`

**2. Submit Transaction**
`POST /transaction`
* Request Body: `{ "customer_id": "cust_123", "amount": 150.00 }`
* Response Body: `{ "status": "success", "new_cltv": 45.8 }`

**3. Get Analytics**
`GET /analytics`
* Response Body:
    `{ "customers": [
        { "id": "cust_123", "tier": "Medium", "cltv": 45.8, "visits": 2 },
        { "id": "cust_222", "tier": "High", "cltv": 190.2, "visits": 5 }
      ]
    }`


# --- The "Hackathon-Safe" AI Stack ---

# Core AI: Pinning versions known to work together
tensorflow==2.15.0
keras==2.15.0
deepface==0.0.82

# Dependencies for TensorFlow 2.15
numpy<2.0,>=1.23.5
ml-dtypes==0.2.0
protobuf<5.0

# Your other tools
opencv-python