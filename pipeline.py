import json
import os
import shutil
import requests
from newspaper import Article


# --------- Generate API Key ---------


openrouter_api_key_file = open("OPENROUTER_API_KEY.txt", 'r')
openrouter_api_key = openrouter_api_key_file.read()
openrouter_api_key_file.close()


brave_api_key_file = open("BRAVE_API_KEY.txt", 'r')
BRAVE_API_KEY = brave_api_key_file.read()
brave_api_key_file.close()


# --------- Find Sources ---------  
def find_sources(user_email, topic, count=10):
    url = "https://api.search.brave.com/res/v1/web/search"
    headers = {"Accept": "application/json", "X-Subscription-Token": BRAVE_API_KEY}
    params = {"q": f'latest news in {topic.upper()}', "count": count}
    r = requests.get(url, headers=headers, params=params)
    r.raise_for_status()
    data = r.json()
    # extract URLs and titles
    results = [
        item["url"]
        for item in data.get("web", {}).get("results", [])
    ]
   
    return results


# --------- Scraper ---------


def scrape_articles(user_email, topic, sources):
    script_dir = os.path.dirname(os.path.abspath(__file__))
    dirname = os.path.join(script_dir, 'scraped_data', user_email)
    os.makedirs(dirname, exist_ok=True)
    filename = f"{topic}.txt"
    file = os.path.join(dirname, filename)
   
    for url in sources:
        try:
            article = Article(url)
            article.download()
            article.parse()
            with open(file, "a", encoding="utf-8") as f:
                f.write(article.text)
        except Exception as e:
            print(f"Failed to parse {url}: {e}")
   
# --------- LLM Summarizer ---------


from llm_summary.summarizer import llm_Summarizer


def generate_summaries(user_email):
    content = dict()
    summarizer = llm_Summarizer(openrouter_api_key)


    script_dir = os.path.dirname(os.path.abspath(__file__))
    dirname = os.path.join(script_dir, 'scraped_data', user_email)


    for filename in os.listdir(dirname):
        if not filename.endswith(".txt"):
            continue


        topic_name = filename.split(".txt")[0]
       
        with open(os.path.join(dirname, filename), encoding="utf-8") as f:
            topic_content = f.read()


        topic_summary = summarizer.summarize(topic_name, topic_content)
        content[topic_name] = topic_summary


    content = clean(content)


    content_summary = summarizer.summary_overview(content)
    try:
        content_summary = clean_overview(content_summary)
    except:
        content_summary = "Overview generation failed."


    delete(dirname)


    return content, content_summary


def delete(dirname):
    if os.path.exists(dirname) and os.path.isdir(dirname):
        shutil.rmtree(dirname)


def clean(summaries):
    cleaned_output = {}


    for topic, value_str in summaries.items():
        value_dict = json.loads(value_str)
        cleaned_output[topic] = value_dict["summary"]


    return cleaned_output


def clean_overview(overview_str):
    value_dict = json.loads(overview_str)
    cleaned_output = value_dict["summary"]


    return cleaned_output


# --------- Define Pipeline ---------


class Pipeline:    
    def __init__(self, user_email, user_topics):
        self.user_email = user_email
        self.user_topics = user_topics


    def run(self):
        for topic in self.user_topics:
            topic_sources = find_sources(self.user_email, topic, count = 10)
            scrape_articles(self.user_email, topic, topic_sources)
        content, content_summary = generate_summaries(self.user_email)
        return content, content_summary