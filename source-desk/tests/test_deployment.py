"""Provider requests use synthetic keys and responses, never live model calls."""
import importlib.util
import json
import os
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

import httpx
from fastapi import HTTPException

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import providers

spec = importlib.util.spec_from_file_location('configuration', Path(__file__).resolve().parents[1] / 'deployment/configure.py')
configuration = importlib.util.module_from_spec(spec)
spec.loader.exec_module(configuration)


class ProviderTests(unittest.TestCase):
    def test_gemini_request_and_response(self):
        body = {'model': 'gemini-2.5-flash-lite', 'messages': [
            {'role': 'system', 'content': 'Cite sources.'},
            {'role': 'user', 'content': 'Fixture request'}]}
        response = httpx.Response(200, request=httpx.Request('POST', 'https://example.test'), json={
            'candidates': [{'finishReason': 'STOP', 'content': {'parts': [{'text': '{"title":"Fixture"}'}]}}]})
        with patch.dict(os.environ, {'GEMINI_API_KEY': 'synthetic-key'}), patch('providers.httpx.post', return_value=response) as post:
            result = providers.call('generation', body)
        self.assertEqual(json.loads(result['choices'][0]['message']['content'])['title'], 'Fixture')
        args, kwargs = post.call_args
        self.assertIn('gemini-2.5-flash-lite:generateContent', args[0])
        self.assertEqual(kwargs['headers']['x-goog-api-key'], 'synthetic-key')
        self.assertEqual(kwargs['json']['generationConfig']['responseMimeType'], 'application/json')
        self.assertEqual(kwargs['json']['systemInstruction']['parts'][0]['text'], 'Cite sources.')
        self.assertNotIn('groq', args[0])

    def test_quota_failure_has_no_fallback_or_secret_in_error(self):
        response = httpx.Response(429, request=httpx.Request('POST', 'https://example.test'), json={'error': 'fixture'})
        with patch.dict(os.environ, {'GEMINI_API_KEY': 'synthetic-key'}), patch('providers.httpx.post', return_value=response) as post:
            with self.assertRaises(HTTPException) as error:
                providers.call('generation', {'model': 'gemini-2.5-flash-lite', 'messages': []})
        self.assertEqual(post.call_count, 1)
        self.assertEqual(error.exception.status_code, 503)
        self.assertNotIn('synthetic-key', error.exception.detail)

    def test_blocked_or_incomplete_result_is_not_a_draft(self):
        for result in ({'candidates': []}, {'candidates': [{'finishReason': 'MAX_TOKENS'}]}, {'promptFeedback': {'blockReason': 'SAFETY'}}):
            response = httpx.Response(200, request=httpx.Request('POST', 'https://example.test'), json=result)
            with patch.dict(os.environ, {'GEMINI_API_KEY': 'synthetic-key'}), patch('providers.httpx.post', return_value=response):
                with self.assertRaises(HTTPException):
                    providers.call('generation', {'model': 'gemini-2.5-flash-lite', 'messages': []})

    def test_missing_key_does_not_call_provider(self):
        with patch.dict(os.environ, {}, clear=True), patch('providers.httpx.post') as post:
            with self.assertRaises(HTTPException):
                providers.call('embedding', {})
        post.assert_not_called()

    def test_configuration_preserves_database_and_other_editors(self):
        data = {'JINA_API_KEY': 'fixture-jina', 'GEMINI_API_KEY': 'fixture-gemini', 'SOURCE_DESK_EDITOR_PASSWORD': 'fixture-editor-password'}
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / '.env').write_text("PGPASSWORD='existing-database-password'\nEDITOR_ACCOUNTS_JSON='" + json.dumps({'reviewer': 'existing-hash'}) + "'\n")
            configuration.configure(root, data)
            content = (root / '.env').read_text()
            self.assertIn("PGPASSWORD='existing-database-password'", content)
            self.assertIn('existing-hash', content)
            self.assertIn('jec87', content)
            self.assertNotIn('fixture-editor-password', content)
            self.assertEqual((root / '.env').stat().st_mode & 0o777, 0o600)
