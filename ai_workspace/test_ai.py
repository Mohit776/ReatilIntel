# test_ai.py
# This is your personal test script to make sure your utils work!

import json
import os
import base64
import uuid

# --- Import your new "tool" files ---
import face_recognition_utils as face_ai
import cltv_utils as cltv # (We aren't testing this one, but it's good to import)

# --- Config ---
DB_PATH = 'face_db.json'
IMAGE_PATH = 'test_img.jpg' # Use the same image as before

# --- Database Helper Functions (copied from before) ---
def load_database(path):
    if not os.path.exists(path):
        return {}
    with open(path, 'r') as f:
        return json.load(f)

def save_database(path, db):
    with open(path, 'w') as f:
        json.dump(db, f, indent=2)

# --- Main Test Logic ---
def main():
    print(f"--- TESTING UTILS on '{IMAGE_PATH}' ---")
    
    # 1. Load the database
    db = load_database(DB_PATH)
    print(f"Loaded {len(db)} customers from database.")

    # 2. Get the embedding from the image
    # We need to read the image and convert to base64, 
    # just like the frontend will do!
    try:
        with open(IMAGE_PATH, "rb") as f:
            image_base64 = base64.b64encode(f.read()).decode('utf-8')
        
        # --- CALLING YOUR NEW UTIL FUNCTION ---
        new_embedding = face_ai.get_face_embedding_from_base64(image_base64)
        
        if new_embedding is None:
            print("--- ERROR! ---")
            print("Your util function couldn't find a face (returned None).")
            return
            
        print("Successfully got embedding from face_ai.get_face_embedding_from_base64()")
        
    except Exception as e:
        print(f"--- ERROR! ---")
        print(f"Could not process image: {e}")
        return

    # 3. Try to find a match
    # --- CALLING YOUR NEW UTIL FUNCTION ---
    customer_id = face_ai.find_match_in_db(new_embedding, db)

    # 4. Handle the result
    if customer_id:
        # --- MATCH FOUND ---
        db[customer_id]['visits'] += 1
        print(f"--- SUCCESS! ---")
        print(f"Welcome back, Customer {customer_id}!")
        print(f"This is visit number: {db[customer_id]['visits']}")
        
    else:
        # --- NO MATCH FOUND (NEW CUSTOMER) ---
        new_customer_id = str(uuid.uuid4())
        db[new_customer_id] = {
            "embedding": new_embedding,
            "visits": 1,
            "total_spent": 0 # Add a new field
        }
        print(f"--- SUCCESS! ---")
        print(f"New customer detected. Assigning ID: {new_customer_id}")

    # 5. Save the updated database
    save_database(DB_PATH, db)
    print("Database saved.")

# This makes the script runnable
if __name__ == "__main__":
    main()