import re, sys
text = open(sys.argv[1]).read()
norm = re.sub(r'\s+', ' ', text)
phrase = sys.argv[2]
w = int(sys.argv[3]) if len(sys.argv) > 3 else 250
idx = 0
n = 0
while n < 5:
    i = norm.find(phrase, idx)
    if i < 0:
        break
    print("---")
    print(norm[max(0, i - w):i + w])
    idx = i + 1
    n += 1
if n == 0:
    print("MISS: " + phrase)