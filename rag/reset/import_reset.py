import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from core import catalog, text, version

def import_reset():
    import chromadb
    base = Path(__file__).resolve().parents[1]
    collection = chromadb.PersistentClient(path=str(base / "data")).get_or_create_collection("reset")
    rows = catalog()
    collection.upsert(
        ids=[r["id"] for r in rows],
        documents=[text(r) for r in rows],
        metadatas=[{"version": version(), "id": r["id"]} for r in rows],
    )
    print(f"Reset import complete: {len(rows)} original activity records; {collection.count()} total stored.")
if __name__ == "__main__":
    import_reset()
