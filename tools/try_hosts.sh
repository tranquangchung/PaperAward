#!/usr/bin/env bash
# Probe candidate hosts for reachability (status code + size), one line each.
urls=(
  "https://core.ac.uk/search?q=geodesic%20saliency"
  "https://api.openaire.eu/search/publications?title=geodesic%20saliency%20using%20background%20priors"
  "https://dblp.org/search/publ/api?q=geodesic+saliency+background+priors&format=json"
  "https://www.vision.ee.ethz.ch/"
  "https://people.ee.ethz.ch/~lvangool/"
  "https://rtimofte.gitlab.io/"
  "https://sites.google.com/view/radu-timofte/"
  "https://www.cs.uni-wuerzburg.de/"
  "https://link.springer.com/chapter/10.1007/978-3-642-33712-3_3"
  "https://arxiv.org/"
)
for u in "${urls[@]}"; do
  code=$(curl -s -o /dev/null --max-time 15 -A "Mozilla/5.0" -w "%{http_code}" "$u")
  echo "$code  $u"
done