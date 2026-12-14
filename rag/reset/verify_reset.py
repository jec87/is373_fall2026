"""Run from the repository root with the existing RAG Python environment."""
from pathlib import Path
import json
from datetime import datetime, timezone
from import_reset import import_reset
from recommend import recommend
from core import preferences, eligible
import_reset()
import_reset()
prefs=dict(action="browse",mood="creative",minutes=10,energy="low",place="desk",note="drawing")
result=recommend(prefs)
assert result["items"],"No supported match found."
assert all(eligible(r,preferences(prefs)) for r in result["items"])
id=result["items"][0]["id"]
answer=recommend({**prefs,"action":"answer","id":id})
assert answer["item"]["id"]==id
assert answer["mode"] in ("model","source")
assert answer["answer"]
none=recommend(dict(action="browse",mood="tired",minutes=5,energy="high",place="outdoors",note=""))
assert none["items"]==[]
data=dict(timestamp=datetime.now(timezone.utc).isoformat(),browse=result,receipt=answer,no_match=none)
path=Path("docs/evidence/reset-local.json")
path.parent.mkdir(exist_ok=True)
path.write_text(json.dumps(data,indent=2)+"\n")
print(json.dumps(data,indent=2))
print("Passed imports, filter checks, selected source, model execution and no-match response.")
