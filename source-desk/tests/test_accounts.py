"""Real PostgreSQL account/authorization checks with synthetic people and sources."""
import json
import concurrent.futures
import os
from pathlib import Path
import sys
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient
from psycopg.types.json import Jsonb
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import app

PASSWORD = 'synthetic-test-password'


class Accounts(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        if not os.environ.get('PGDATABASE', '').endswith('_test'):
            raise RuntimeError('Use an isolated database ending in _test.')
        app.initialize()

    def setUp(self):
        os.environ['EDITOR_ACCOUNTS_JSON'] = json.dumps({'jec87': app.password_hash(PASSWORD)})
        with app.connect() as db:
            db.execute('TRUNCATE events,guides,sources,sessions,quota,login_attempts,accounts,account_events,writer_quota RESTART IDENTITY CASCADE')
            db.execute('''INSERT INTO sources(id,title,url,section,text,hash,accessed,permission,embedding)
                VALUES ('fixture','Fixture source','https://example.test/source','Test',
                'Human review is required.','fixture-hash','2026-12-15','Synthetic fixture',%s::vector)''', (str([1.0] + [0.0] * 767),))
            self.source = app.source_snapshot(db.execute('SELECT * FROM sources').fetchone())
        self.anonymous = self.client()

    def client(self):
        return TestClient(app.app, base_url=app.PUBLIC_ORIGIN)

    def registration(self, username, **extra):
        return {'username': username, 'password': PASSWORD, 'password_confirmation': PASSWORD} | extra

    def registered(self, username):
        client = self.client()
        response = client.post('/team/api/register', json=self.registration(username))
        self.assertEqual(response.status_code, 200, response.text)
        return client

    def owner(self):
        client = self.client()
        self.assertEqual(client.post('/team/api/login', json={'username': 'jec87', 'password': PASSWORD}).status_code, 200)
        return client

    def fixture(self, actor, identifier='guide'):
        with app.connect() as db:
            db.execute('''INSERT INTO guides(id,title,summary,claims,sources,state,created_by,last_editor)
                VALUES (%s,'Fixture guide','Synthetic summary',%s,%s,'draft',%s,%s)''',
                (identifier, Jsonb([{'text': 'Human review is required.', 'source_id': 'fixture'}]), Jsonb([self.source]), actor, actor))

    def decision(self, client, identifier='guide', version=1):
        return client.post('/team/api/guides/' + identifier + '/review', json={
            'version': version, 'decision': 'approve', 'note': 'Checked against the synthetic source.', 'current_sources_checked': True})

    def grant(self, client, username, role='reviewer'):
        return client.post('/team/api/accounts/' + username + '/role', json={'role': role})

    def test_registration_is_writer_only_and_password_is_hashed(self):
        response = self.anonymous.post('/team/api/register', json=self.registration('M', role='admin'))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {'username': 'M', 'role': 'writer'})
        cookie = response.headers['set-cookie'].lower()
        for setting in ('secure', 'httponly', 'samesite=strict', 'path=/team'):
            self.assertIn(setting, cookie)
        with app.connect() as db:
            user = db.execute('SELECT * FROM accounts').fetchone()
        self.assertNotEqual(user['password_hash'], PASSWORD)
        self.assertEqual(app.password_hash(PASSWORD, user['password_hash'].split('$')[0]), user['password_hash'])
        self.assertNotIn(PASSWORD, response.text)

    def test_reserved_and_case_duplicate_usernames_cannot_be_taken(self):
        self.assertEqual(self.anonymous.post('/team/api/register', json=self.registration('JEC87')).status_code, 409)
        self.registered('M')
        self.assertEqual(self.anonymous.post('/team/api/register', json=self.registration('m')).status_code, 409)

    def test_password_confirmation_strength_and_username_validation(self):
        for extra in ({'password': 'short'}, {'password_confirmation': 'different-confirmation'}, {'username': '<script>'}, {'username': 'x'*33}):
            response = self.anonymous.post('/team/api/register', json=self.registration('Alice') | extra)
            self.assertEqual(response.status_code, 422)
            self.assertNotIn('"input"', response.text)
            self.assertNotIn(PASSWORD, response.text)
        with app.connect() as db:
            self.assertEqual(db.execute('SELECT count(*) AS n FROM accounts').fetchone()['n'], 0)

    def test_registered_login_logout_and_case_handling(self):
        client = self.registered('M')
        client.post('/team/api/logout', json={})
        self.assertIsNone(client.get('/team/api/session').json()['username'])
        self.assertEqual(client.post('/team/api/login', json={'username': 'm', 'password': 'wrong'}).status_code, 401)
        result = client.post('/team/api/login', json={'username': 'm', 'password': PASSWORD})
        self.assertEqual(result.json(), {'username': 'M', 'role': 'writer'})

    def test_writer_cannot_read_or_edit_another_private_guide(self):
        alice, bob = self.registered('Alice'), self.registered('Bob')
        self.fixture('Alice', 'alice-guide')
        self.fixture('Bob', 'bob-guide')
        self.assertEqual([g['id'] for g in alice.get('/team/api/queue').json()], ['alice-guide'])
        self.assertEqual(alice.get('/team/api/guides/bob-guide').status_code, 404)
        self.assertEqual(alice.get('/team/api/guides/alice-guide').status_code, 200)
        self.assertEqual(alice.post('/team/api/guides/bob-guide/revision', json={
            'version': 1, 'title': 'Changed title', 'summary': 'Changed summary',
            'claims': [{'text': 'Human review is required.', 'source_id': 'fixture'}]}).status_code, 403)
        self.assertEqual(self.decision(bob, 'bob-guide').status_code, 403)

    def test_only_owner_can_list_users_or_grant_access(self):
        m = self.registered('M')
        self.assertEqual(self.anonymous.get('/team/api/accounts').status_code, 401)
        self.assertEqual(m.get('/team/api/accounts').status_code, 403)
        self.assertEqual(self.grant(m, 'M').status_code, 403)
        owner = self.owner()
        self.assertEqual(self.grant(owner, 'M').status_code, 200)
        listing = owner.get('/team/api/accounts')
        self.assertEqual(listing.json()[0]['role'], 'reviewer')
        self.assertNotIn('password', listing.text)
        self.assertEqual(m.get('/team/api/session').json()['role'], 'reviewer')
        self.assertEqual(self.grant(m, 'M', 'writer').status_code, 403)
        self.assertEqual(self.grant(owner, 'jec87', 'writer').status_code, 403)

    def test_independent_reviewer_can_publish_and_revocation_is_immediate(self):
        m = self.registered('M')
        self.fixture('jec87')
        self.assertEqual(self.decision(m).status_code, 403)
        owner = self.owner()
        self.grant(owner, 'M')
        self.assertEqual(self.decision(m).status_code, 200)
        self.assertEqual(self.anonymous.get('/team/api/guides/guide').status_code, 200)
        self.grant(owner, 'M', 'writer')
        self.fixture('jec87', 'second')
        self.assertEqual(self.decision(m, 'second').status_code, 403)
        self.assertEqual(m.get('/team/api/guides/second').status_code, 404)
        with app.connect() as db:
            self.assertEqual(db.execute('SELECT count(*) AS n FROM account_events').fetchone()['n'], 2)

    def test_promoted_author_still_cannot_approve_own_latest_edit(self):
        m = self.registered('M')
        self.fixture('M')
        self.grant(self.owner(), 'M')
        self.assertEqual(self.decision(m).status_code, 403)
        self.assertEqual(self.anonymous.get('/team/api/guides').json(), [])

    def test_own_revision_clears_publication_and_requires_independent_review(self):
        m = self.registered('M')
        self.fixture('M')
        owner = self.owner()
        self.assertEqual(self.decision(owner).status_code, 200)
        response = m.post('/team/api/guides/guide/revision', json={
            'version': 2, 'title': 'Revised guide', 'summary': 'Revised synthetic summary',
            'claims': [{'text': 'Human review is required before publishing.', 'source_id': 'fixture'}]})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['state'], 'draft')
        self.assertIsNone(response.json()['reviewer'])
        self.assertEqual(self.anonymous.get('/team/api/guides').json(), [])
        self.assertEqual(self.decision(m, version=3).status_code, 403)

    def test_accounts_roles_and_existing_guides_survive_initialization(self):
        m = self.registered('M')
        self.grant(self.owner(), 'M')
        self.fixture('jec87')
        app.initialize()
        self.assertEqual(m.get('/team/api/session').json()['role'], 'reviewer')
        self.assertEqual(m.get('/team/api/guides/guide').status_code, 200)
        self.assertEqual(self.anonymous.get('/team/api/guides/guide').status_code, 404)

    def test_registration_rate_limit_and_cross_origin_boundary(self):
        self.assertEqual(self.anonymous.post('/team/api/register', json=self.registration('M'), headers={'Origin': 'https://evil.example'}).status_code, 403)
        for _ in range(10):
            result = self.anonymous.post('/team/api/register', json=self.registration('M', password_confirmation='does-not-match'))
            self.assertEqual(result.status_code, 422)
        self.assertEqual(self.anonymous.post('/team/api/register', json=self.registration('M')).status_code, 429)

    def test_concurrent_registration_cannot_claim_same_username_twice(self):
        def attempt(_):
            return self.client().post('/team/api/register', json=self.registration('M')).status_code
        with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
            self.assertEqual(sorted(pool.map(attempt, range(2))), [200, 409])

    def test_registration_capacity_limit(self):
        with app.connect() as db:
            for number in range(100):
                db.execute('INSERT INTO accounts(username,password_hash) VALUES (%s,%s)', ('fixture' + str(number), 'unused-fixture-hash'))
        self.assertEqual(self.anonymous.post('/team/api/register', json=self.registration('M')).status_code, 429)

    def test_registered_authors_have_per_user_model_request_limit(self):
        m = self.registered('M')
        def fake_model(kind, body):
            if kind == 'embedding':
                return {'data': [{'embedding': [1.0] + [0.0] * 767}]}
            return {'choices': [{'message': {'content': json.dumps({'title': 'Fixture title', 'summary': 'Synthetic summary',
                'claims': [{'text': 'Human review is required.', 'source_id': 'fixture'}]})}}]}
        with patch.object(app, 'model_call', side_effect=fake_model) as model:
            for _ in range(5):
                self.assertEqual(m.post('/team/api/drafts', json={'prompt': 'Synthetic question'}).status_code, 200)
            self.assertEqual(m.post('/team/api/drafts', json={'prompt': 'Synthetic question'}).status_code, 429)
            self.assertEqual(model.call_count, 10)
