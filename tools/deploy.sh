#!/bin/bash
# Build dist/ and deploy to https://paperaward.pages.dev (Cloudflare Pages project "paperaward").
# Token: /root/.cf_token. Wrangler 4 needs Node 22, so wrangler@3 runs on /usr/bin/node (v20).
set -e
cd "$(dirname "$0")/.."
exec 9>.build.lock; flock -w 1800 9 || { echo "build lock busy"; exit 1; }  # hold through upload
[ -n "$(find data/deadlines.json -mmin -1440 2>/dev/null)" ] || timeout 300 python3 tools/fetch_deadlines.py || true   # daily refresh (ccfddl, MIT)
OUT=.dist-deploy BUILD_LOCK_HELD=1 bash tools/build_dist.sh
export CLOUDFLARE_API_TOKEN="$(cat /root/.cf_token)" PATH=/usr/bin:$PATH
D="$PWD/.dist-deploy"; flock -u 9  # upload a private hard-link snapshot, release the build lock
 
mkdir -p /tmp/paperaward-wr; cd /tmp/paperaward-wr
npx -y wrangler@3 pages deploy "$D" --project-name paperaward --branch main --commit-dirty=true 2>&1 | grep -E "Uploaded|Deployment complete|ERROR"
