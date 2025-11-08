import firebase_admin
from firebase_admin import credentials, firestore
import os

def get_all_user_category_arrays():
    try:
        # --- Initialize Firebase ---
        if not firebase_admin._apps:
            cred_path = os.path.join(os.path.dirname(__file__), 'cred.json')
            if not os.path.exists(cred_path):
                print(f"Error: File not found at {cred_path}")
                return None

            cred = credentials.Certificate(cred_path)
            firebase_admin.initialize_app(cred)

        db = firestore.client()

        # --- Fetch users ---
        print("Fetching user category data...")
        users_ref = db.collection('users')
        users_stream = users_ref.stream()

        all_user_category_data = []

        for user_doc in users_stream:
            data = user_doc.to_dict()
            user_id = user_doc.id
            categories = data.get('categories', [])

            if categories:
                all_user_category_data.append({
                    'userId': user_id,
                    'categories': categories
                })
                print(f"User {user_id} has categories: {categories}")
            else:
                print(f"User {user_id} has no categories.")

        # --- Display results ---
        if not all_user_category_data:
            print("No user category data found.")
        else:
            print("\n--- All User Category Data ---")
            for user_data in all_user_category_data:
                print(f"User ID: {user_data['userId']}")
                for category in user_data['categories']:
                    print(f"  - {category}")

        return all_user_category_data

    except Exception as e:
        print(f"An error occurred: {e}")
        return None

if __name__ == "__main__":
    user_category_arrays = get_all_user_category_arrays()


# class DataHandler:
#     def __init__(self):
#         pass
#     def fetch_user_category_arrays(self):
#         return get_all_user_category_arrays()