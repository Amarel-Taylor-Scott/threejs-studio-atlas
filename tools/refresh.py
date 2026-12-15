"""Refresh public upstream metadata via the signed-in GitHub CLI.

No source code or binaries are fetched. Every requested name gets an explicit
outcome. Missing lookups are inconclusive. Keep historical references separate.
"""
import argparse
import datetime as dt
import json
import re
import subprocess
import sys
from pathlib import Path

SLUG = re.compile(r'[a-zA-Z0-9][a-zA-Z0-9-]{0,38}/[a-zA-Z0-9_.-]{1,100}')
FIELDS = """databaseId nameWithOwner isPrivate isArchived isDisabled isFork
  parent { nameWithOwner isPrivate }
  pushedAt createdAt primaryLanguage { name }
  licenseInfo { spdxId }
  defaultBranchRef { name target { oid } }
  repositoryTopics(first:12) { nodes { topic { name } } }"""
FORMAT_VERSION = 1

def normalize(query, item, when):
    out = dict(request=query, checked=when)
    if item is None:
        return dict(out, result="unresolved")
    if item["isPrivate"]:
        # Never publish the names of access-restricted repositories.
        return None
    for bit in ("databaseId", "nameWithOwner", "isArchived", "isDisabled", "isFork"):
        out[bit] = item[bit]
    for bit in ("pushedAt", "createdAt"):
        out[bit] = (item.get(bit) or "")[:10]
    branch = item["defaultBranchRef"] or {}
    parent = item.get("parent") or {}
    out.update(
        parent=parent.get("nameWithOwner") if not parent.get("isPrivate") else None,
        result="public", language=(item["primaryLanguage"] or {}).get("name"),
        spdx=(item["licenseInfo"] or {}).get("spdxId"),
        branch=branch.get("name"), head=(branch.get("target") or {}).get("oid"),
        topics=sorted(x["topic"]["name"] for x in (item["repositoryTopics"] or {}).get("nodes", []) if x)
    )
    return out

def query(names, args):
    fields = []
    for i, name in enumerate(names):
        if not SLUG.fullmatch(name):
            raise ValueError("Malformed repository name")
        owner, repo = name.split("/")
        fields.append(f'r{i}:repository(owner:"{owner}", name:"{repo}")' + '{' + FIELDS + '}')
    gql = "query StudioLookup {" + "\n".join(fields) + " rateLimit { cost remaining } }"
    proc = subprocess.run(["gh", "api", "graphql", "-f", "query="+gql],
                          capture_output=True, text=True, timeout=args.timeout)
    try:
        body = json.loads(proc.stdout)
    except ValueError:
        raise RuntimeError("No usable GitHub response. Any prior batches can be resumed.") from None
    errors = body.get("errors", [])
    unknown = {str(e.get("path", [""])[0]) for e in errors if e.get("type") == "NOT_FOUND" and e.get("path")}
    problems = {e.get("type") or "API" for e in errors if e.get("type") != "NOT_FOUND"}
    data = body.get("data")
    if not data or problems:
        raise RuntimeError("Incomplete query response " + repr(sorted(problems)))
    when = dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")
    result = []
    for i, name in enumerate(names):
        key = "r" + str(i)
        if key not in data or data[key] is None and key not in unknown:
            raise RuntimeError("Missing field in upstream response")
        val = normalize(name, data[key], when)
        if val:
            result.append(val)
    return result, data["rateLimit"]

def run():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("names", type=Path, help="one public owner/name per line")
    p.add_argument("output", type=Path, help="local cache, never a credentials file")
    p.add_argument("--batch", type=int, default=25)
    p.add_argument("--attempts", type=int, default=3)
    p.add_argument("--reserve", type=int, default=500)
    p.add_argument("--timeout", type=int, default=90)
    p.add_argument("--limit", type=int)
    p.add_argument("--resume", action="store_true")
    args = p.parse_args()
    if not 1 <= args.attempts <= 4 or not 1 <= args.batch <= 50 or args.limit is not None and args.limit < 1:
        p.error("Use batch size 1 to 50 and a positive limit")
    if args.output.exists() and not args.resume:
        p.error("Choose a new cache file or use --resume")
    unique = {}
    for value in args.names.read_text().splitlines():
        name = value.strip()
        if not name or name.startswith("#"):
            continue
        if not SLUG.fullmatch(name):
            p.error("Expected owner/repo")
        unique.setdefault(name.casefold(), name)
    if args.output.exists():
        for line in args.output.read_text().splitlines():
            unique.pop(json.loads(line)["request"].casefold(), None)
    names = list(unique.values())[:args.limit]
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with args.output.open("a", encoding="utf-8") as f:
        for base in range(0, len(names), args.batch):
            batch = names[base:base+args.batch]
            for attempt in range(args.attempts):
                try:
                    vals, rate = query(batch, args)
                    break
                except (subprocess.TimeoutExpired, RuntimeError) as exc:
                    # Avoid retrying explicit API errors such as rate limits.
                    if attempt+1 == args.attempts or isinstance(exc, RuntimeError) and not str(exc).startswith("No usable"):
                        raise
                    print("Retrying interrupted lookup", base, attempt+1, flush=True)
            for record in vals:
                f.write(json.dumps(record, separators=(',', ':'), sort_keys=True)+"\n")
            f.flush()
            print(dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"), base+len(batch),
                  "/", len(names), "recorded", len(vals), "public", sum(q["result"]=="public" for q in vals),
                  "cost", rate["cost"], "remaining", rate["remaining"], flush=True)
            if rate["remaining"] <= args.reserve:
                sys.exit("Stopped at the configured API reserve. Resume after quota resets.")

if __name__ == "__main__":
    run()
