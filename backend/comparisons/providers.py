import os
import requests


def call_groq(prompt):
    api_key = os.environ.get('GROQ_API_KEY')
    url = "https://api.groq.com/openai/v1/chat/completions"
    headers = {"Authorization": f"Bearer {api_key}"}
    payload = {
        "model": "llama-3.3-70b-versatile",
        "messages": [{"role": "user", "content": prompt}],
    }
    response = requests.post(url, headers=headers, json=payload, timeout=15)
    response.raise_for_status()
    data = response.json()
    return {
        "provider": "groq",
        "model": "llama-3.3-70b-versatile",
        "response": data["choices"][0]["message"]["content"],
    }

def call_gemini(prompt):
    api_key = os.environ.get('GEMINI_API_KEY')
    url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent"
    headers = {"x-goog-api-key": api_key}
    payload = {"contents": [{"parts": [{"text": prompt}]}]}
    response = requests.post(url, headers=headers, json=payload, timeout=15)
    response.raise_for_status()
    data = response.json()
    return {
        "provider": "gemini",
        "model": "gemini-flash-latest",
        "response": data["candidates"][0]["content"]["parts"][0]["text"],
    }

def call_mistral(prompt):
    api_key = os.environ.get('MISTRAL_API_KEY')
    url = "https://api.mistral.ai/v1/chat/completions"
    headers = {"Authorization": f"Bearer {api_key}"}
    payload = {
        "model": "mistral-small-latest",
        "messages": [{"role": "user", "content": prompt}],
    }
    response = requests.post(url, headers=headers, json=payload, timeout=15)
    response.raise_for_status()
    data = response.json()
    return {
        "provider": "mistral",
        "model": "mistral-small-latest",
        "response": data["choices"][0]["message"]["content"],
    }

def call_openrouter(prompt):
    api_key = os.environ.get('OPENROUTER_API_KEY')
    url = "https://openrouter.ai/api/v1/chat/completions"
    headers = {"Authorization": f"Bearer {api_key}"}
    payload = {
        "model": "nvidia/nemotron-3-ultra-550b-a55b:free",
        "messages": [{"role": "user", "content": prompt}],
    }
    response = requests.post(url, headers=headers, json=payload, timeout=15)
    response.raise_for_status()
    data = response.json()
    return {
        "provider": "openrouter",
        "model": data.get("model", "nvidia/nemotron-3-ultra-550b-a55b:free"),
        "response": data["choices"][0]["message"]["content"],
    }
