#!/bin/sh
# Usage: scripts/lh.sh <url> <out.json>   (mobile Lighthouse, default throttling)
CHROME_PATH="${CHROME_PATH:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}" npx -y lighthouse@13 "$1" --quiet --chrome-flags="--headless=new" --output=json --output-path="$2" >/dev/null 2>&1
python3 - "$2" <<'PY'
import json,sys;d=json.load(open(sys.argv[1]))
print({k:round(v['score']*100) for k,v in d['categories'].items()})
for m in ['first-contentful-paint','largest-contentful-paint','total-blocking-time','cumulative-layout-shift','speed-index']: print(' ',m, d['audits'][m]['displayValue'])
for k,a in d['audits'].items():
  if a.get('score') is not None and a['score']<0.9 and a['scoreDisplayMode'] in ('binary','numeric','metricSavings'): print('  FAIL',k,a.get('displayValue',''))
PY
