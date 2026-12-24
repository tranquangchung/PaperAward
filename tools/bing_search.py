"""Minimal Bing HTML search: prints 'url | title' per result. usage: python3 tools/bing_search.py 'query'"""
import re
import sys
import urllib.parse
import urllib.request

q = sys.argv[1]
url = "https://www.bing.com/search?q=" + urllib.parse.quote(q) + "&count=20"
req = urllib.request.Request(url, headers={
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
    "Accept-Language": "en-US,en;q=0.9",
})
html = urllib.request.urlopen(req, timeout=25).read().decode("utf-8", "ignore")
items = re.findall(r'<li class="b_algo".*?</li>', html, re.S)
if not items:
    print("NO RESULTS PARSED; page length:", len(html))
for it in items[:12]:
    m = re.search(r'<h2><a[^>]*href="([^"]+)"[^>]*>(.*?)</a>', it, re.S)
    if m:
        title = re.sub(r"<[^>]+>", "", m.group(2))
        print(m.group(1), "|", title[:100])