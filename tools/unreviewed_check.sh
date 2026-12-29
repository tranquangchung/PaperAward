#!/bin/bash
# List paper JSONs with no corresponding review log (one-off sanity check).
cd "$(dirname "$0")/.." || exit 1
ls data/papers/*/*.json 2>/dev/null | xargs -n1 basename | sed 's/\.json$//' | sort > /tmp/pa_papers.txt
ls data/reviews_claude/*.json 2>/dev/null | xargs -n1 basename | sed 's/\.json$//' | sort > /tmp/pa_reviews.txt
comm -23 /tmp/pa_papers.txt /tmp/pa_reviews.txt