import hashlib
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
MOODS = {"tired", "overwhelmed", "restless", "creative", "bored", "social"}
ENERGIES = {"any", "low", "medium", "high"}
PLACES = {"any", "desk", "indoors", "outdoors"}

def catalog():
    return json.loads((HERE / "activities.json").read_text())

def text(row):
    return f"{row['title']}. {row['steps']} Duration: {row['minutes']} minutes. Energy: {row['energy']}. Setting: {row['place']}. Supplies: {row['supplies']}. Free when these supplies are already available."

def version():
    return hashlib.sha256((HERE / "activities.json").read_bytes()).hexdigest()

def preferences(value):
    if not isinstance(value, dict):
        raise ValueError("Choose your break preferences.")
    mood = value.get("mood", "bored")
    minutes = value.get("minutes", 10)
    energy = value.get("energy", "any")
    place = value.get("place", "any")
    note = value.get("note", "")
    if mood not in MOODS or energy not in ENERGIES or place not in PLACES:
        raise ValueError("Choose one of the listed options.")
    if type(minutes) is not int or minutes not in (5, 10, 15, 20, 30):
        raise ValueError("Choose 5, 10, 15, 20 or 30 minutes.")
    if not isinstance(note, str) or len(note) > 300:
        raise ValueError("Keep your note under 300 characters.")
    return dict(mood=mood, minutes=minutes, energy=energy, place=place, note=note.strip())

def eligible(row, prefs):
    # Indoors includes activities that can be done at a desk.
    return (row["minutes"] <= prefs["minutes"]
            and (prefs["energy"] == "any" or row["energy"] == prefs["energy"])
            and (prefs["place"] == "any" or row["place"] == prefs["place"]
                 or prefs["place"] == "indoors" and row["place"] == "desk")
            and prefs["mood"] in row["moods"])

def checked_answer(raw, passage):
    candidate = raw.strip().strip('"')
    if candidate and candidate == passage:
        return candidate, "model"
    return passage, "source"
