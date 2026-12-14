import json
import sys
from pathlib import Path
from core import catalog, text, version, preferences, eligible, checked_answer

def recommend(request):
    import chromadb
    prefs = preferences(request)
    rows = [r for r in catalog() if eligible(r, prefs)]
    if not rows:
        return {"items": [], "message": "No activities fit all your choices. Try more time, any energy, or another setting.", "version": version()}
    collection = chromadb.PersistentClient(path=str(Path(__file__).resolve().parents[1] / "data")).get_collection("reset")
    stored = collection.get(ids=[r["id"] for r in rows], include=["metadatas"])
    if len(stored["ids"]) != len(rows) or any(m.get("version") != version() for m in stored["metadatas"]):
        raise RuntimeError("Reset source index needs importing.")
    query = f"A {prefs['mood']} student wants a {prefs['energy']} energy study break. {prefs['note']}"
    result = collection.query(query_texts=[query], where={"id": {"$in": [r["id"] for r in rows]}}, n_results=min(6, len(rows)))
    lookup = {r["id"]: r for r in rows}
    items = [{**lookup[id], "passage": text(lookup[id])} for id in result["ids"][0]]
    if request.get("action") != "answer":
        return {"items": items, "version": version()}
    id = request.get("id")
    if id not in [r["id"] for r in items]:
        raise ValueError("Choose a recommendation from your current results.")
    row = lookup[id]
    passage = text(row)
    import torch
    from transformers import AutoTokenizer, AutoModelForCausalLM
    torch.set_num_threads(1)
    name = "HuggingFaceTB/SmolLM2-135M-Instruct"
    tokenizer = AutoTokenizer.from_pretrained(name)
    model = AutoModelForCausalLM.from_pretrained(name)
    model.eval()
    messages = [{"role": "system", "content": "Return the source paragraph exactly. Add no claims."},
                {"role": "user", "content": passage}]
    prompt = tokenizer.apply_chat_template(messages, tokenize=False, add_generation_prompt=True)
    tokens = tokenizer(prompt, return_tensors="pt")
    with torch.inference_mode():
        output = model.generate(**tokens, max_new_tokens=160, do_sample=False, pad_token_id=tokenizer.eos_token_id)
    raw = tokenizer.decode(output[0][tokens["input_ids"].shape[1]:], skip_special_tokens=True)
    answer, mode = checked_answer(raw, passage)
    return {"item": row, "answer": answer, "mode": mode, "model": name, "raw_model_output": raw, "version": version()}

if __name__ == "__main__":
    try:
        print(json.dumps(recommend(json.loads(sys.argv[1]))))
    except ValueError as exc:
        print(json.dumps({"error": str(exc)}))
        sys.exit(2)
