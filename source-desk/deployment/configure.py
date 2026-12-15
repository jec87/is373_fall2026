"""Read private deployment input on stdin and write only this copy's .env."""
import hashlib
import json
import os
from pathlib import Path
import secrets
import sys


def configure(root, data):
    for key in ('JINA_API_KEY', 'GEMINI_API_KEY', 'SOURCE_DESK_EDITOR_PASSWORD'):
        value = data.get(key, '')
        if not value or any(c in value for c in "\r\n'\x00"):
            raise ValueError('Missing or invalid secret: ' + key)
    password = data['SOURCE_DESK_EDITOR_PASSWORD']
    if len(password) < 16:
        raise ValueError('Choose an editor password with at least 16 characters.')
    path = root / '.env'
    old = {}
    if path.exists():
        for line in path.read_text().splitlines():
            key, _, value = line.partition('=')
            old[key] = value.strip("'")
    db_password = old.get('PGPASSWORD') or secrets.token_hex(32)
    accounts = json.loads(old.get('EDITOR_ACCOUNTS_JSON', '{}'))
    salt = secrets.token_hex(16)
    accounts['jec87'] = salt + '$' + hashlib.pbkdf2_hmac('sha256', password.encode(), salt.encode(), 210000).hex()
    values = {
        'PGPASSWORD': db_password,
        'JINA_API_KEY': data['JINA_API_KEY'],
        'GEMINI_API_KEY': data['GEMINI_API_KEY'],
        'GEMINI_MODEL': 'gemini-3.1-flash-lite',
        'PUBLIC_ORIGIN': 'https://jiyeonchoi.xyz',
        'EDITOR_ACCOUNTS_JSON': json.dumps(accounts, separators=(',', ':')),
    }
    temp = root / '.env.new'
    fd = os.open(temp, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    with os.fdopen(fd, 'w') as stream:
        stream.write(''.join(key + "='" + value + "'\n" for key, value in values.items()))
    temp.replace(path)
    os.chmod(path, 0o600)
    print('Private settings saved. Account: jec87. Password and API keys are not displayed.')


if __name__ == '__main__':
    configure(Path(__file__).resolve().parents[1], json.load(sys.stdin))
