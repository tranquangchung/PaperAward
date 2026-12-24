#!/bin/bash
# Build dist/ and deploy to https://paperaward.pages.dev (Cloudflare Pages project "paperaward").
# Token: /root/.cf_token. Wrangler 4 needs Node 22, so wrangler@3 runs on /usr/bin/node (v20).
set -e
cd "$(dirname "$0")/.."
bash tools/build_dist.sh
export CLOUDFLARE_API_TOKEN="$(cat /root/.cf_token)" PATH=/usr/bin:$PATH
D="$PWD/dist"; mkdir -p /tmp/paperaward-wr; cd /tmp/paperaward-wr
npx -y wrangler@3 pages deploy "$D" --project-name paperaward --branch main --commit-dirty=true 2>&1 | grep -E "Uploaded|Deployment complete|ERROR"
