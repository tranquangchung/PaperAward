#!/usr/bin/env python3
"""One-shot Tavily search. Usage: python3 -I tools/tvly_ask.py "query"

Reads the API key from ~/.tavily/config.json and NEVER prints it.
"""
import json
import sys
import urllib.request


def main():
    query = sys.argv[1]
    with open("/root/.tavily/config.json") as f:
        cfg = json.load(f)
    key = None
    for name in ("api_key", "key", "tavily_api_key", "apiKey"):
        if isinstance(cfg, dict) and cfg.get(name):
            key = cfg[name]
            break
    if not key:
        print("NO KEY FIELD; keys present:", sorted(cfg.keys()))
        return
    body = json.dumps(
        {"query": query, "max_results": 5, "search_depth": "basic"}
    ).encode()
    req = urllib.request.Request(
        "https://api.tavily.com/search",
        data=body,
        headers={
            "Content-Type": "application/json",
            "Authorization": "Bearer " + key,
        },
    )
    with urllib.request.urlopen(req, timeout=90) as r:
        data = json.load(r)
    for res in data.get("results", []):
        print("-", res.get("title"))
        print(" ", res.get("url"))
        content = (res.get("content") or "").replace("\n", " ")[:400]
        print(" ", content)


if __name__ == "__main__":
    main()