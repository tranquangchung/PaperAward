import sys
text = open('.cache/pali-2209.06794.txt', encoding='utf-8', errors='ignore').read()
nums = ["149.1","84.3","64.5","72.11","160.4","127.0","141.4","72.8","139.3","138.8","140.1","1.6B","109 languages","10B","29B","588","490","10k","53.6","28.9","54.2","41.5","71.81","73.06","147.6","84.2","71.9","77.3","82.0","145.4","146.2","117.2","150.1","81.4","82.9","52.4","56.5","69.7","76.5","79.9","70.06","70.27","34 languages","1.8B","4B","25%","3.2","3.1","2.0"]
missing = [p for p in nums if p not in text]
print("MISSING:", missing if missing else "none")
i = text.find("Figure 1:")
print("---FIG1---")
print(text[i:i+420].replace("\n"," ") if i>=0 else "NOT FOUND")
j = text.find("Figure 2:")
print("---FIG2---")
print(text[j:j+900].replace("\n"," ") if j>=0 else "NOT FOUND")