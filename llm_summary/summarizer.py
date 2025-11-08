import requests
import json
import re


class llm_Summarizer:
    def __init__(self, api_key):
        self.api_key = api_key
        self.model = "openai/gpt-4o-mini"


    def summarize(self, topic_name, topic_content):


        messages = [
            {"role": "system", "content": f"""You are a helpful summarizer bot.
            You provide concise summaries to recent news articles about {topic_name.upper()},
            which are provided by the user. Keep your summaries brief and to the point."""},
            {"role": "user", "content": topic_content},
        ]


        topic_name = re.sub(r'[^a-zA-Z0-9_-]', '_', topic_name)


        response = requests.post(
        "https://openrouter.ai/api/v1/chat/completions",
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        },
        json = {
            "model": f"{self.model}",
            "messages": messages,
            "response_format": {
            "type": "json_schema",
            "json_schema": {
                "name": f"{topic_name}_summary",
                "strict": True,
                "schema": {
                "type": "object",
                "properties": {
                    "summary": {
                    "type": "string",
                    "description": "Summary of the article content",
                    },
                },
                "required": ["summary"],
                "additionalProperties": False,
                },
            },
            },
        },
        )
        data = response.json()
        doc_summary = data["choices"][0]["message"]["content"]


        return doc_summary
   
    def summary_overview(self, content_dict):
        topics = content_dict.keys()


        all_summaries = ("Here are summaries of recent world events by topic:\n\n"
               + "\n\n".join(f"{topic}: {summary}" for topic, summary in content_dict.items())
               + "\n\nPlease write an overall overview of these events.")


        messages = [
            {"role": "system", "content": f"""You are a helpful summarizer bot.
            You have summarized current the current world news for the following topics:
             {', '.join([topic.upper() for topic in topics])}.
           
            Now, create an overall summary of all the summaries. Keep your summary brief and to the point."""},
            {"role": "user", "content": all_summaries},
        ]


        response = requests.post(
        "https://openrouter.ai/api/v1/chat/completions",
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        },
        json = {
            "model": f"{self.model}",
            "messages": messages,
            "response_format": {
            "type": "json_schema",
            "json_schema": {
                "name": "overview",
                "strict": True,
                "schema": {
                "type": "object",
                "properties": {
                    "summary": {
                    "type": "string",
                    "description": "Overview summary of all the topic summaries",
                    },
                },
                "required": ["summary"],
                "additionalProperties": False,
                },
            },
            },
        },
        )
        data = response.json()
        overview = data["choices"][0]["message"]["content"]


        return overview