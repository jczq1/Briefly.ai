import json
import os
import requests

# --------- Generate API Key ---------

openrouter_api_key_file = open("OPENROUTER_API_KEY.txt", 'r')
openrouter_api_key = openrouter_api_key_file.read() # This is your API key to use in requests
openrouter_api_key_file.close()

brave_api_key_file = open("BRAVE_API_KEY.txt", 'r')
BRAVE_API_KEY = brave_api_key_file.read() # This is your API key to use in requests
brave_api_key_file.close()

# --------- Find Sources ---------
def main():
    find_sources("sopie.soppy", "brain")
    
def find_sources(user_email, query, count=10):
    url = "https://api.search.brave.com/res/v1/web/search"
    headers = {"Accept": "application/json", "X-Subscription-Token": BRAVE_API_KEY}
    params = {"q": query, "count": count}
    r = requests.get(url, headers=headers, params=params)
    r.raise_for_status()
    data = r.json()
    # extract URLs and titles
    results = [
        {"url": item["url"], "title": item["title"], "snippet": item.get("snippet", "")}
        for item in data.get("web", {}).get("results", [])
    ]
    
    script_dir = os.path.dirname(os.path.abspath(__file__))
    dirname = os.path.join(script_dir, 'scraped_data', user_email)
    os.makedirs(dirname, exist_ok=True)
    filename = query
    file_path = os.path.join(dirname, filename)
    
    with open(file_path, "w") as f:
        for item in results:
            f.write(str(item) + '\n') 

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
        
if __name__ == "__main__":
    main()