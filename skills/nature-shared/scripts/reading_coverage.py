"""Track displayed ranges separately from review attestations. One log per source."""

import argparse
import hashlib
import json
from pathlib import Path
import sys


def spans(text, total):
    result = set()
    for item in text.split(","):
        a, _, b = item.partition("-")
        lo, hi = int(a), int(b if _ else a)
        if not 1 <= lo <= hi <= total:
            raise ValueError("range outside source")
        result.update(range(lo, hi + 1))
    return result


def compact(numbers):
    runs = []
    for n in sorted(numbers):
        if runs and n == runs[-1][1] + 1:
            runs[-1][1] = n
        else:
            runs.append([n, n])
    return ",".join(str(a) if a == b else f"{a}-{b}" for a, b in runs)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("log", type=Path)
    p.add_argument(
        "action", choices="init read confirm external rendered viewed report".split()
    )
    p.add_argument("args", nargs="*")
    p.add_argument("--unit", choices=["line", "page"], default="page")
    p.add_argument("--note", default="")
    x = p.parse_args()
    act = x.action
    if len(x.args) != {"read": 2, "report": 0}.get(act, 1):
        p.error("expected source and range for read, total for init, range for events")
    if act in ("confirm", "external", "viewed", "init") and not x.note.strip():
        p.error("provide --note with source or review evidence")
    log = x.log
    records = (
        [json.loads(s) for s in log.read_text(encoding="utf8").splitlines()]
        if log.exists()
        else []
    )
    if act == "read":
        src = Path(x.args[0])
        raw = src.read_bytes()
        if src.suffix.lower() == ".pdf":
            try:
                import pymupdf
            except ImportError:
                p.error("PDF input requires PyMuPDF, or supply UTF-8 text")
            doc = pymupdf.open(stream=raw, filetype="pdf")
            total, unit = len(doc), "page"

            def get(i):
                return doc[i - 1].get_text()
        else:
            text = raw.decode("utf-8-sig")
            paged = "\f" in text
            parts = text.removesuffix("\f").split("\f") if paged else text.splitlines()
            total, unit = len(parts), "page" if paged else "line"

            def get(i):
                return parts[i - 1]

        header = dict(total=total, unit=unit, source=hashlib.sha256(raw).hexdigest())
        if records and records[0] != header:
            p.error("source changed, use another log")
    elif act == "init":
        if log.exists():
            p.error("use a fresh log")
        header = dict(total=int(x.args[0]), unit=x.unit, source=x.note)
    elif not records:
        p.error("no prior log")
    if not records or act == "init":
        if header["total"] < 1:
            p.error("empty source")
        if act == "read":
            spans(x.args[-1], header["total"])
        with log.open("x", encoding="utf8") as f:
            print(json.dumps(header), file=f)
        records = [header]
    total = records[0]["total"]
    sets = {k: set() for k in ("read", "confirm", "external", "rendered", "viewed")}
    for event in records[1:]:
        sets[event["action"]].update(spans(event["range"], total))
    if act == "init":
        return
    if act == "report":
        checked = sets["confirm"] | sets["external"]
        sets.update(
            checked=checked,
            missing=set(range(1, total + 1)) - checked,
            rendered_only=sets["rendered"] - sets["viewed"],
        )
        print(
            json.dumps(
                {
                    **records[0],
                    **{k: compact(v) for k, v in sets.items()},
                    "percent": round(100 * len(checked) / total, 3),
                }
            )
        )
        return
    if act in ("rendered", "viewed") and records[0]["unit"] != "page":
        p.error("use a page log for exhibits")
    selected = spans(x.args[-1], total)
    if act == "confirm" and not selected <= sets["read"]:
        p.error("not displayed")
    if act == "read":
        shown = set()
        for i in sorted(selected):
            value = get(i)
            print(f"[{unit} {i}] {value}")
            if value.strip():
                shown.add(i)
        sys.stdout.flush()
        selected = shown
    if selected:
        with log.open("a", encoding="utf8") as f:
            print(
                json.dumps(dict(action=act, range=compact(selected), note=x.note)),
                file=f,
            )


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError, KeyError, TypeError) as exc:
        sys.exit(f"Reading log error: {exc}")
