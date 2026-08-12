import json
from concurrent.futures import ThreadPoolExecutor, as_completed
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from .providers import call_groq, call_mistral, call_gemini, call_openrouter


def health_check(request):
    return JsonResponse({"status": "ok"})


@csrf_exempt
def compare_view(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST request required"}, status=405)

    try:
        body = json.loads(request.body)
        prompt = body.get("prompt", "").strip()
    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON"}, status=400)

    if not prompt:
        return JsonResponse({"error": "prompt is required"}, status=400)

    providers = {
        "groq": call_groq,
        "gemini": call_gemini,
        "mistral": call_mistral,
        "openrouter": call_openrouter,
    }

    results = {}
    with ThreadPoolExecutor(max_workers=len(providers)) as executor:
        future_to_name = {
            executor.submit(func, prompt): name
            for name, func in providers.items()
        }
        for future in as_completed(future_to_name):
            name = future_to_name[future]
            try:
                results[name] = future.result()
            except Exception as e:
                results[name] = {"provider": name, "error": str(e)}

    return JsonResponse({"results": results})