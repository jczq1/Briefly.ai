import json
import os

# --------- Generate API Key ---------

openrouter_api_key_file = open("OPENROUTER_API_KEY.txt", 'r')
openrouter_api_key = openrouter_api_key_file.read() # This is your API key to use in requests
openrouter_api_key_file.close()

# --------- Find Sources ---------

def find_sources(user_email):
    pass

# --------- Scraper ---------

def scrape_articles(user_email):
    pass

# --------- LLM Summarizer ---------

from llm_summary.summarizer import llm_Summarizer

def generate_summaries(user_email):
    summaries = dict()
    summarizer = llm_Summarizer(openrouter_api_key)

    script_dir = os.path.dirname(os.path.abspath(__file__))
    dirname = os.path.join(script_dir, 'scraped_data', user_email)

    for filename in os.listdir(dirname):
        if not filename.endswith(".txt"):
            continue

        topic_name = filename.split(".txt")[0]
        
        with open(os.path.join(dirname, filename), "r") as f:
            topic_content = f.read()

        # topic_summary = summarizer.summarize(topic_name, topic_content)
        # summaries[topic_name] = topic_summary

    out = json.dumps(summaries, indent=4)

    return out

# --------- Define Pipeline ---------

class Pipeline:
    def __init__(self, user_email):
        self.user_email = user_email

    def run(self):
        generate_summaries(self.user_email)