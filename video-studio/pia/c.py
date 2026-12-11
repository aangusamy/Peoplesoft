"""Send one command to live.mjs:  python c.py <op> ['<json args>']   (e.g. c.py click '{"sel":"#psa-send"}')"""
import json
import sys
import urllib.request

op = sys.argv[1]
args = json.loads(sys.argv[2]) if len(sys.argv) > 2 else {}
req = urllib.request.Request("http://127.0.0.1:3913", data=json.dumps({"op": op, **args}).encode(), method="POST")
out = json.load(urllib.request.urlopen(req, timeout=1800))
r = out.get("r") if out.get("ok") else out
sys.stdout.reconfigure(encoding="utf-8")
print(r if isinstance(r, str) else json.dumps(r, indent=1, ensure_ascii=False))
