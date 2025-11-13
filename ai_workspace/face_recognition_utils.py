# face_recognition_utils.py
import cv2
import numpy as np
import base64
from deepface import DeepFace 

# --- Config ---
MODEL_NAME = 'Facenet'
SIMILARITY_THRESHOLD = 0.80 # Same as before

def get_face_embedding_from_base64(image_base64):
    """
    Takes a base64 image string and returns a DeepFace embedding vector.
    This is the main function Mohit's backend will call.

    Returns:
        - A 128-dimension embedding list, OR
        - None if no face is found.
    """
    try:
        # 1. Decode the base64 string
        # Check if the header 'data:image/jpeg;base64,' is present and split it
        if ',' in image_base64:
            header, b64_string = image_base64.split(',', 1)
        else:
            b64_string = image_base64

        img_data = base64.b64decode(b64_string)

        # 2. Convert to a numpy array
        nparr = np.frombuffer(img_data, np.uint8)

        # 3. Read the image using OpenCV
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if img is None:
            print("Error: Could not decode image.")
            return None

        # 4. Get the embedding
        # We use extract_faces directly as it's cleaner
        embedding_objs = DeepFace.represent(
            img, 
            model_name=MODEL_NAME,
            enforce_detection=True # Make sure a face is found
        )

        # 'represent' returns a list of dicts, we want the embedding from the first face
        embedding = embedding_objs[0]['embedding']
        return embedding

    except ValueError as e:
        # This is raised by DeepFace if enforce_detection=True and no face is found
        print(f"No face detected in image: {e}")
        return None
    except Exception as e:
        print(f"Error in get_face_embedding_from_base64: {e}")
        return None


def find_match_in_db(new_embedding, database):
    """
    Compares a new embedding to all embeddings in the database (passed as a dict).

    Args:
        - new_embedding (list): The embedding from the new image.
        - database (dict): The DB dict, e.g. {"cust_123": {"embedding": [...]}}

    Returns:
        - The matching customer_id (str) or None.
    """
    best_match_id = None
    highest_similarity = 0.0

    new_vec = np.array(new_embedding)

    for customer_id, data in database.items():
        # Ensure the embedding exists and is a list/np.array
        if 'embedding' not in data or not data['embedding']:
            continue 

        existing_vec = np.array(data['embedding'])

        # Calculate Cosine Similarity
        similarity = np.dot(new_vec, existing_vec) / (np.linalg.norm(new_vec) * np.linalg.norm(existing_vec))

        if similarity > highest_similarity and similarity >= SIMILARITY_THRESHOLD:
            highest_similarity = similarity
            best_match_id = customer_id

    return best_match_id