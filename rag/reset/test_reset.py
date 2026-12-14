import json
import unittest
from pathlib import Path
from core import catalog, text, preferences, eligible, checked_answer

class ResetTests(unittest.TestCase):
    def test_manifest(self):
        rows=catalog()
        self.assertEqual(len(rows),18)
        self.assertEqual(len({r["id"] for r in rows}),18)
        self.assertEqual(rows,json.loads(Path("src/content/reset-activities.json").read_text()))
    def test_all_filters(self):
        for r in catalog():
            p=preferences(dict(mood=r["moods"][0],minutes=30,energy=r["energy"],place=r["place"]))
            self.assertTrue(eligible(r,p))
            p["minutes"]=1
            self.assertFalse(eligible(r,p))
    def test_no_invented_match(self):
        p=preferences(dict(mood="tired",minutes=5,energy="high",place="outdoors"))
        self.assertEqual([r for r in catalog() if eligible(r,p)],[])
    def test_invalid(self):
        for value in [None,dict(minutes=True),dict(minutes=6),dict(note="x"*301),dict(mood="unknown")]:
            with self.assertRaises(ValueError):preferences(value)
    def test_grounding(self):
        passage=text(catalog()[0])
        self.assertEqual(checked_answer("Invented claim",passage),(passage,"source"))
        self.assertEqual(checked_answer(passage,passage),(passage,"model"))
if __name__=="__main__":unittest.main()
