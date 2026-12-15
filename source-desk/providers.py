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
    if not key:
        raise HTTPException(503, 'Model access is not configured.')
    try:
        response = httpx.post(url, headers=headers, json=payload, timeout=45)
        response.raise_for_status()
        data = response.json()
        if kind == 'generation':
            candidate = data['candidates'][0]
            if candidate.get('finishReason') != 'STOP':
                raise ValueError('Incomplete or blocked draft')
            content = ''.join(part.get('text', '') for part in candidate['content']['parts'] if not part.get('thought'))
            if not content:
                raise ValueError('Empty draft')
            return {'choices': [{'message': {'content': content}}]}
        return data
    except (httpx.HTTPError, ValueError, KeyError, IndexError, TypeError) as exc:
        raise HTTPException(503, 'Model service unavailable, response incomplete, or free allowance exhausted. No fallback was used.') from exc
