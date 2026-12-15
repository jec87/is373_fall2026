"""Jina retrieval embeddings and Gemini draft generation. No paid fallback."""
import os
import httpx
from fastapi import HTTPException


def call(kind, body):
    if kind == 'embedding':
        key = os.environ.get('JINA_API_KEY')
        url = 'https://api.jina.ai/v1/embeddings'
        headers = {'Authorization': 'Bearer ' + (key or '')}
        payload = body
    elif kind == 'generation':
        key = os.environ.get('GEMINI_API_KEY')
        model = body['model']
        if not model.startswith('gemini-') or any(c not in 'abcdefghijklmnopqrstuvwxyz0123456789-.' for c in model):
            raise HTTPException(503, 'Invalid Gemini model setting.')
        url = 'https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent'
        headers = {'x-goog-api-key': key or ''}
        messages = body['messages']
        payload = {
            'systemInstruction': {'parts': [{'text': m['content']} for m in messages if m['role'] == 'system']},
            'contents': [{'role': 'model' if m['role'] == 'assistant' else 'user', 'parts': [{'text': m['content']}]} for m in messages if m['role'] != 'system'],
            'generationConfig': {'temperature': 0, 'maxOutputTokens': 2048, 'responseMimeType': 'application/json'},
        }
    else:
        raise ValueError('Unknown model operation')
    provider = 'Jina' if kind == 'embedding' else 'Gemini'
    if not key:
        raise HTTPException(503, provider + ' API key is missing from the server configuration.')
    try:
        response = httpx.post(url, headers=headers, json=payload, timeout=45)
        response.raise_for_status()
        data = response.json()
        if kind == 'generation':
            candidate = data['candidates'][0]
            if candidate.get('finishReason') == 'MAX_TOKENS':
                raise HTTPException(503, 'Gemini stopped before completing the draft (output token limit). No draft was saved.')
            if candidate.get('finishReason') != 'STOP':
                raise HTTPException(503, 'Gemini did not return a completed draft. The response may have been blocked. No draft was saved.')
            content = ''.join(part.get('text', '') for part in candidate['content']['parts'] if not part.get('thought'))
            if not content:
                raise ValueError('Empty draft')
            return {'choices': [{'message': {'content': content}}]}
        return data
    except httpx.HTTPStatusError as exc:
        code = exc.response.status_code
        reasons = {
            400: 'rejected the request. Check the configured model and API key restrictions.',
            401: 'rejected authentication. Check that the correct API key is saved.',
            403: 'denied access. Check account eligibility, project access and API key restrictions.',
            404: 'could not find the configured model or endpoint.',
            429: 'rate limit or quota reached. Check this project’s model quota before retrying. The key alone does not guarantee free quota.',
        }
        reason = reasons.get(code, 'could not complete the request. The provider may be temporarily unavailable.')
        raise HTTPException(503, provider + ' HTTP ' + str(code) + ': ' + reason + ' No fallback was used.') from exc
    except httpx.TimeoutException as exc:
        raise HTTPException(503, provider + ' did not respond within 45 seconds. No fallback was used.') from exc
    except httpx.HTTPError as exc:
        raise HTTPException(503, provider + ' could not be reached from the server. No fallback was used.') from exc
    except (ValueError, KeyError, IndexError, TypeError) as exc:
        raise HTTPException(503, provider + ' returned an empty or unexpected response. No draft was saved.') from exc
