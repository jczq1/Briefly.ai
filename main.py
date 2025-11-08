from pipeline import Pipeline
from email_handling import EmailHandler
from data_handling import DataHandler

data_handler = DataHandler()
user_topics = data_handler.fetch_user_category_arrays()
print(user_topics)

# pipeline = Pipeline("user_test", user_topics)
# email_handler = EmailHandler()

# print(pipeline.run())