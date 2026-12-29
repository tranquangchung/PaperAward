import re, sys
text = open(sys.argv[1]).read()
norm = re.sub(r'\s+', ' ', text)
phrases = [
 "30%", "20%", "40%", "10%",
 "success rate", "Meta-World", "MT10", "MT50",
 "8 of the 9", "eight of the nine", "9 metrics",
 "2 million", "15 million",
 "77.5", "74.7", "67.7",
 "8.69", "8.95", "0.13", "0.55",
 "Cityscapes", "CityScapes", "cityscapes",
 "2500", "500 test",
 "Definition 5", "Definition 4", "Definition 3",
 "suspected", "continual", "meta-learning",
 "17.72", "20.17", "55.61", "56.65", "0.5906", "0.5904", "0.2577", "0.2467", "31.25", "30.01",
 "70%", "half", "1.77",
 "2.8%", "3%", "absolute",
]
for p in phrases:
    print(("FOUND " if p in norm else "MISS  ") + p)