from pathlib import Path
import chromadb

base = Path(__file__).resolve().parent
source = base / "sources" / "portfolio.txt"

client = chromadb.PersistentClient(path=str(base / "data"))
collection = client.get_or_create_collection("portfolio")

chunks = [
    text.strip()
    for text in source.read_text().split("\n\n")
    if text.strip()
]

collection.upsert(
    ids=[f"portfolio-{i+1}" for i in range(len(chunks))],
    documents=chunks,
    metadatas=[
        {"source": source.name, "chunk": i+1}
        for i in range(len(chunks))
    ],
)

print("Imported source:", source.name)
print("Stored chunks:", collection.count())

for i, chunk in enumerate(chunks):
    print(f"Chunk {i+1}: {chunk}")

# Keep the Reset collection separate from the portfolio collection.
import sys
sys.path.insert(0, str(base / "reset"))
from import_reset import import_reset
import_reset()
