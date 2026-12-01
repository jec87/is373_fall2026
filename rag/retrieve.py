from pathlib import Path
import chromadb
import sys

base = Path(__file__).resolve().parent

client = chromadb.PersistentClient(path=str(base / "data"))
collection = client.get_collection("portfolio")

question = " ".join(sys.argv[1:])

if not question.strip():
    raise SystemExit("Please enter a question.")

results = collection.query(
    query_texts=[question],
    n_results=2
)

print("Question:", question)

for i, document in enumerate(results["documents"][0]):
    print("\nRetrieved passage:", document)
    print("Chunk ID:", results["ids"][0][i])
    print("Source:", results["metadatas"][0][i]["source"])
    print("Distance:", results["distances"][0][i])
