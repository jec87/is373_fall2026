from pathlib import Path
import chromadb
import torch
torch.set_num_threads(1)
import sys
import json
from transformers import AutoTokenizer, AutoModelForCausalLM

base = Path(__file__).resolve().parent
question = " ".join(sys.argv[1:]).strip()

if not question:
    raise SystemExit("Please enter a question.")

client = chromadb.PersistentClient(path=str(base / "data"))
collection = client.get_collection("portfolio")

results = collection.query(
    query_texts=[question],
    n_results=1
)

passage = results["documents"][0][0]
chunk_id = results["ids"][0][0]
source = results["metadatas"][0][0]["source"]

model_name = "HuggingFaceTB/SmolLM2-135M-Instruct"

tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModelForCausalLM.from_pretrained(model_name)
model.eval()

messages = [
    {
        "role": "system",
        "content": "You are a portfolio assistant. Answer in one short sentence using only facts explicitly stated in the passage. Do not invent facts, numbers, dates, or costs. If the passage does not answer the question, say: The source does not provide enough information."
    },
    {
        "role": "user",
        "content": f"Passage: {passage}\nQuestion: {question}\nCopy one complete sentence from the passage that directly answers the question. Keep the original subject and verb. Do not rewrite it. If no sentence answers the question, reply: The source does not provide enough information."
    }
]

prompt = tokenizer.apply_chat_template(
    messages,
    tokenize=False,
    add_generation_prompt=True
)

inputs = tokenizer(prompt, return_tensors="pt")

with torch.inference_mode():
    output = model.generate(
        **inputs,
        max_new_tokens=60,
        do_sample=False,
        pad_token_id=tokenizer.eos_token_id
    )

answer = tokenizer.decode(
    output[0][inputs["input_ids"].shape[1]:],
    skip_special_tokens=True
)

raw_answer = answer.strip()
# Guard against unsupported financial claims.
if any(word in question.lower() for word in
       ["budget", "cost", "price", "funding"]):
    if not any(word in passage.lower() for word in
               ["budget", "cost", "price", "funding", "$"]):
        answer = "The source does not provide enough information."

# Source comparison: exact copies only. This checks wording, not relevance.
import os
import re
refusal = "The source does not provide enough information."
candidate = answer.strip().strip('"“”').strip()
sentences = re.split(r"(?<=[.!?])\s+", passage.strip())
if candidate == refusal:
    mode = "insufficient"
    answer = refusal
elif candidate and candidate in sentences + [passage.strip()]:
    mode = "model"
    answer = candidate
else:
    mode = "source"
    answer = "Source excerpt: " + passage.strip()

diagnostics = {}
if os.environ.get("IS373_LOCAL_TRACE") == "1":
    diagnostics = {"raw_model_output": raw_answer}

print(json.dumps({
    **diagnostics,
    "answer_mode": mode,
    "question": question,
    "source": source,
    "chunk_id": chunk_id,
    "retrieved_passage": passage,
    "answer": answer.strip(),
    "model": model_name
}, indent=2))
