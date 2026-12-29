"""Verify lstm-syntax-tacl2016 numbers vs extracted paper text (throwaway)."""
import re

txt = open(".cache/1611.01368.txt", errors="ignore").read()
flat = re.sub(r"[\s\-]+", " ", txt)

PATTERNS = [
    "0.83", "17.6", "6.78", "1.35 million", "121,500", "13,500", "1.21",
    "50-dimensional", "50 units", "logistic", "Adam", "20 runs",
    "10,000", "9.6", "7.1", "Goldberg and Nivre", "32%", "50%", "100%",
    "0.7", "1.4", "0.4", "1%", "6.5", "5.4", "46.4", "40", "84%",
    "9.9", "3.2", "Jozefowicz", "8,192", "1.04", "1 billion", "800,000",
    "500 sentences", "28.5", "226,000", "20%", "4.1", "3.0",
    "Elman", "60%", "Unit 0", "Unit 27", "Unit 46",
    "95%", "PC1", "singular", "plural",
    "relativizer", "attraction", "inflection", "grammaticality", "2.5",
]
missing = [p for p in PATTERNS if p.lower() not in flat.lower()]
print("MISSING:", missing if missing else "none")

# caption excerpts
for cap in [
    "The form of the verb is determined by the head of the subject",
    "Figure 2",
    "Figure 3",
    "Figure 4",
]:
    i = flat.find(cap)
    print(f"--- {cap[:30]} @ {i}: ", flat[i:i+220].replace("\n", " ") if i >= 0 else "NOT FOUND")