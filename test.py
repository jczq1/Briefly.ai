openrouter_api_key_file = open("OPENROUTER_API_KEY.txt", 'r')
openrouter_api_key = openrouter_api_key_file.read() # This is your API key to use in requests
openrouter_api_key_file.close()

print("OpenRouter API Key:", openrouter_api_key)