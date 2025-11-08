import requests

brave_api_key_file = open("BRAVE_API_KEY.txt", 'r')
BRAVE_API_KEY = brave_api_key_file.read() # This is your API key to use in requests
brave_api_key_file.close()

def brave_search(query, count=5):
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
    return results

if __name__ == "__main__":
    for res in brave_search("soccer"):
        print(res)
