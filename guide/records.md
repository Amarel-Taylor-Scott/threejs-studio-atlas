# Evidence and recovery

[CSV](../data/projects.csv) · [JSON Lines](../data/projects.jsonl) · [Example index](examples.md) · [Source identities](../data/sources.json) · [Totals](../data/counts.json)

## What can be reconstructed

The 15 December 2026 snapshot joins research notes, older project indexes, checked-out references, relevant user-supplied links, search hits and the READMEs of 16 public directories. It also includes a selection of public projects under the studio account. A project can appear through several routes. These routes describe discovery. An occurrence in research, a pasted link and an instruction written by a person have different evidentiary value. Only general source labels and public metadata appear here.

| Stage | Count | Interpretation |
|---|---:|---|
| Names queried | 9,522 | Normalized and scoped inputs, including historical names. |
| Public responses | 9,397 | GitHub reported a public repository at lookup. |
| Unresolved | 125 | Omitted. An incomplete or unavailable response cannot establish that a project is gone. |
| Distinct public IDs | 9,380 | Several names led to the same numeric GitHub ID. Forks have their own IDs. |
| Excluded at scope review | 21 | Unsuitable or unrelated candidates. |
| Weak creative relevance | 659 | Too little evidence in repository names, topics and source groups. |
| Missing or disabled revision | 9 | No usable default branch target. |
| Conflicting identity, excluded | 8 | A prior numeric ID differed from the current one. |
| Included | **8,683** | Distinct public repositories with a recorded head. |

The topic filter is approximate. A keyword match or a place in another directory can still be irrelevant. There are 60 archived records and 2,894 with an absent or unclassified licence tag. Both groups stay marked. The 247 hand-selected trial entries overlap the broader collection. Never add those counts together. No all-session or internet-wide completeness claim is made.

## What the badges mean

| Evidence label | Count | Meaning |
|---|---:|---|
| Used | 6 | A component of the production workflow. The observation states its role. |
| Tested | 7 | A bounded evaluation or reference check. The observation gives its scope. |
| Studio | 16 | Public projects on the studio GitHub account selected for relevance. |
| Checkout | 7 | A local source revision was found. This alone gives no execution evidence. |
| Selected | 228 | A useful starting point with a proposed trial and no higher badge. |
| Lead | 8,419 | A discovery record for further investigation. |

The primary badges are mutually exclusive. There are eight recorded source checkouts when the independently exercised explainer package is included. A `head` identifies the upstream default branch at query time. A `checkout` identifies a locally observed revision. Production package versions are documented [separately](production.md). An active project, recent push or available README does not establish safety, accuracy, redistribution rights or runtime compatibility.

## Why identity matters

Nine current names resolved to a different numeric ID from the older inventory. Eight are omitted. One was independently selected for the current handbook and carries a visible warning. Compare [the current Armory project](https://github.com/armory3d/armory) with [the earlier repository](https://github.com/armory3d/armory_legacy). Previous project evidence follows the old ID. It must never transfer by name to a new implementation. Other public redirects are grouped as aliases only where a numeric ID agrees.

## A repeatable update

1. Read the project name with the original source and purpose. Use [the discovery guide](discovery.md) to find technical alternatives.
2. Run [the public metadata lookup](../tools/refresh.py) into a new working file. The lookup omits access-restricted records and does not download code. Compare numerical IDs and exact checked times. Quarantine changed IDs. Retain a separate record of unresolved requests.
3. Review project scope and terms. Add verified metadata, an observation or a proposed test to the versioned records. Update the evidence totals with the same change.
4. Generate the CSV files and example browser. Verify the new outputs before replacing an approved snapshot. Private notes, raw prompt logs and access information stay outside the repository.

```sh
python3 tools/catalogue.py
python3 tools/catalogue.py --check
```

## Direct sources

The [Three.js example manifest](https://github.com/mrdoob/three.js/blob/dev/examples/files.json) gives the example slugs and groups. [Supplied tags](https://github.com/mrdoob/three.js/blob/dev/examples/tags.json) cover a subset. The sampled list contains 622 entries and 179 with upstream tags. The links follow the live site. A new deployment can change what they show. The [Three.js World directory](https://maniengine.com/threejsworld/#explore) is another route into specific techniques. Each of its 19 selected technique pages is paired with our own inspection question. Follow the credit and licence on each underlying work.
