from pipeline import Pipeline
from email_handling import EmailHandler
from data_handling import DataHandler

data_handler = DataHandler()
user_data = data_handler.fetch_user_category_arrays()

for user in user_data:
    user_name = user['firstName']
    user_email = user['email']
    user_topics = user['categories']

    pipeline = Pipeline(user_email, user_topics)
    email_handler = EmailHandler(user_email, user_name)

    content, content_summary = pipeline.run()
    print(content, content_summary)
    email_handler.send(content, content_summary)