#!/usr/bin/env bash
set -euo pipefail
cd "$HOME/.local/share/jiyeon-source-desk"
trap 'rm -f private-input.json' EXIT
python3 - <<'PY'
import shutil
from pathlib import Path
if shutil.disk_usage('/var/lib/docker').free < 1024**3:
    raise SystemExit('Less than 1 GiB of Docker disk space is free. Deployment stopped before starting services.')
memory = dict(line.split(':', 1) for line in Path('/proc/meminfo').read_text().splitlines())
if int(memory['MemAvailable'].split()[0]) < 256 * 1024:
    raise SystemExit('Less than 256 MiB of memory is available. Deployment stopped before starting services.')
PY
python3 deployment/configure.py < private-input.json
rm -f private-input.json
sudo -n docker network inspect hosting-web >/dev/null
sudo -n docker compose --env-file .env -f deployment/compose.yaml config --quiet
sudo -n docker compose --env-file .env -f deployment/compose.yaml up -d --wait db
sudo -n docker compose --env-file .env -f deployment/compose.yaml build web
sudo -n docker compose --env-file .env -f deployment/compose.yaml run --rm --no-deps web python manage.py init
sudo -n docker compose --env-file .env -f deployment/compose.yaml run --rm --no-deps web python manage.py import
# Do not invent, approve, or publish content during deployment.
sudo -n docker compose --env-file .env -f deployment/compose.yaml up -d --no-deps --force-recreate web
for attempt in $(seq 1 20); do
  if curl --fail --silent --show-error --max-time 10 --output /dev/null https://jiyeonchoi.xyz/team/api/health; then
    echo 'Source Desk is reachable at https://jiyeonchoi.xyz/team/ . Sign in as jec87 with your chosen password.'
    exit 0
  fi
  sleep 3
done
echo 'The new Source Desk copy failed its public health check. Your portfolio container was not changed.' >&2
exit 1
