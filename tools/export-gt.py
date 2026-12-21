"""Check both catalogs against the benchmark and export routes that vary with seed.

Run with the benchmark's Python environment. Only resolved public skill calls
are exported. Episode configurations and evaluator state stay in the benchmark.
"""
import argparse
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def read_panels(path):
    text = path.read_text(encoding="utf-8")
    panels = {}
    for card in re.split(r'<article class="t01-variant"[^>]*id="', text)[1:]:
        task = card[:3].upper()
        for panel in card.split("</article>", 1)[0].split('data-layout-panel="')[1:]:
            key = task, html.unescape(panel.split('"', 1)[0])
            if key in panels:
                raise ValueError(f"Duplicate layout in {path}: {key}")
            panels[key] = [json.loads(html.unescape(raw))
                           for raw in re.findall(r'data-step="([^"]+)"', panel)]
    return panels


def export(bench, split, page, renders):
    from episode.catalog import reference_steps

    tasks = json.loads((bench / "benchmark" / split / "tasks.json").read_text())["tasks"]
    manifest = json.loads((ROOT / "assets" / renders / "manifest.json").read_text())
    examples = {(row["task"], row["layout"]): row for row in manifest["layouts"]}
    en, zh = [read_panels(folder / page) for folder in (ROOT, ROOT / "zh")]
    expected = {(task["task_id"][:3], layout) for task in tasks for layout in task["oracle"]}
    if en.keys() != expected or zh != en or examples.keys() != expected:
        raise ValueError(f"{split}: inconsistent catalogs or image manifest")
    recordings = {}
    for name in ("microwave", "matched", "steaming", "countertop"):
        run = json.loads((ROOT / "assets" / "gt" / f"{name}.json").read_text())
        recordings[(run["task_id"], run["variant"], run["seed"])] = name, run
    variants = {}
    count = 0
    for task in tasks:
        code = task["task_id"][:3]
        for layout in task["oracle"]:
            key = code, layout
            row = examples[key]
            seeds = task["v6_variants"][row["variant"]]["seeds"]
            routes = {}
            clips = {}
            for seed, target in seeds.items():
                if target != layout:
                    continue
                steps = reference_steps(task, layout, int(seed))
                if any(step.get("args", {}).get("button") == "kitchen_microwave/door_button"
                       for step in steps):
                    raise ValueError(f"Explicit powered-door call in {key}, seed {seed}")
                video = recordings.get((task["task_id"], layout, int(seed)))
                if video:
                    name, run = video
                    actions = [{"contract": s["skill"], "args": s["args"]} for s in steps]
                    if ([s["action"] for s in run["steps"]] != actions
                            or run["score"]["score"] != 1.0
                            or not all(s["status"] == "ok" for s in run["steps"])
                            or not (ROOT / "assets" / "gt" / f"{name}.mp4").is_file()):
                        raise ValueError(f"Stale reference video for {key}, seed {seed}")
                    clips[seed] = name
                encoded = json.dumps(steps, ensure_ascii=False, separators=(",", ":"))
                routes.setdefault(encoded, []).append(int(seed))
                count += 1
            sample = row["seed"]
            if seeds.get(str(sample)) != layout or reference_steps(task, layout, sample) != en[key]:
                raise ValueError(f"Refresh example sequence for {key}, seed {sample}")
            variants[f"{code}/{layout}"] = {
                "sample": sample,
                **({"recordings": clips} if clips else {}),
                "seeds": sorted(seed for group in routes.values() for seed in group),
                "alternatives": [{"seeds": sorted(group), "steps": json.loads(calls)}
                                 for calls, group in routes.items() if sample not in group],
            }
    changed = sum(bool(v["alternatives"]) for v in variants.values())
    print(split, len(expected), "layouts,", count, "episodes,", changed, "variable layouts")
    return variants


def sync(page, data, check):
    # Keep the seed index in the page so offline copies need no extra requests.
    payload = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")
    tag = f'<script id="gt-routes" type="application/json">{payload}</script>'
    old = page.read_text(encoding="utf-8")
    body = re.sub(r'<script id="gt-routes" type="application/json">.*?</script>', "", old)
    body, n = re.subn(r'<script src="([^"]*task-browser.js)(?:\?[^"]*)?"></script>',
                      lambda m: tag + f'<script src="{m[1]}?v=collections-1"></script>', body)
    if n != 1:
        raise ValueError(f"Missing browser script in {page}")
    body = re.sub(r'task-browser.css\?v=[^"]+', 'task-browser.css?v=collections-1', body)
    if check and old != body:
        raise SystemExit(f"Regenerate the GT index for {page}")
    if body != old:
        page.write_text(body, encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("benchmark_root", type=Path)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    bench = args.benchmark_root.resolve()
    sys.path.insert(0, str(bench))
    for split, page, renders in [("test", "catalog.html", "renders/current-v6"),
                                 ("train", "training/index.html", "training-renders")]:
        data = export(bench, split, page, renders)
        for folder in (ROOT, ROOT / "zh"):
            sync(folder / page, data, args.check)


if __name__ == "__main__":
    main()
