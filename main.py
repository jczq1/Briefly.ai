from pipeline import Pipeline
import firebase_admin
from firebase_admin import credentials
from firebase_admin import db 


pipeline = Pipeline("user_test")
email_handler = EmailHandler()

print(pipeline.run())