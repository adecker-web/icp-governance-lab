"""Regenerate compact phase navigation with --write. Without it, check continuity."""
import argparse
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
START, END = "<!-- phase-index -->", "<!-- /phase-index -->"


def render(text, block):
    left, sep, rest = text.partition(START)
    if not sep or rest.count(END) != 1 or START in rest:
        raise ValueError("missing or duplicate phase-index markers")
    return left + START + "\n" + block + "\n" + END + rest.split(END, 1)[1]


def history(text, newest):
    # The original joint report covers both 2 and 3. The supplemental audit for
    # 33 follows the same numbering and keeps its original section link.
    clean = re.sub(r'^<a name="phase-\d+"></a>\n', '', text, flags=re.M)
    seen = []

    def add(match):
        title = match.group(0)
        if title.startswith("## Phase 33 audit "):
            return title
        nums = [3, 2] if title.startswith("## Phases 2 and 3 ") else [int(match.group(1))]
        seen.extend(nums)
        return "".join(f'<a name="phase-{i}"></a>\n' for i in nums) + title

    content = re.sub(r"^## (?:Phase (\d+)\b|Phases 2 and 3 ).*$", add, clean, flags=re.M)
    expected = list(range(newest, 0, -1))
    if seen != expected:
        raise ValueError(f"Check phase order and duplicates. Missing {sorted(set(expected)-set(seen))}, extra {sorted(set(seen)-set(expected))}")
    rows = []
    for hi in range(newest, 0, -10):
        ids = range(hi, max(0, hi - 10), -1)
        rows.append(" · ".join(f"[{n}](#phase-{n})" for n in ids))
    return render(content, f"## Phases 1–{newest}\n\nJump to any phase. The newest results appear first.\n\n" + "\n\n".join(rows))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true")
    write = parser.parse_args().write
    front, log = ROOT / "README.md", ROOT / "CHANGELOG.md"
    doc = front.read_text()
    head = int(re.search(r"^## Phase (\d+)\b", doc, re.M).group(1))
    pages = {}
    for path in (ROOT / "governor").glob("*/README.md"):
        item = re.match(r"^# Phase (\d+)\b", path.read_text())
        if item and int(item[1]) >= 120:
            n = int(item[1])
            if n in pages:
                raise ValueError(f"Two guides for phase {n}")
            pages[n] = path.parent.relative_to(ROOT).as_posix() + "/"
    dashboard = (ROOT / "governor/ui/index.html").read_text()
    latest = max(map(int, re.findall(r"<b>Phase (\d+)", dashboard)))
    if latest != head or set(pages) != set(range(120, head + 1)):
        raise ValueError("Dashboard, research guides and README disagree on released phases")
    if (f"[All phases 1–{head}](../CHANGELOG.md)" not in (ROOT / "governor/README.md").read_text()
            or f'CHANGELOG.md">All phases 1–{head} ' not in dashboard):
        raise ValueError("Update the history links on the dashboard and in the governor guide")
    archived = history(log.read_text(), head)
    for n, path in pages.items():
        section = archived.split(f'<a name="phase-{n}"></a>\n')[1].split('\n## ')[0]
        if f"({path})" not in section or f'/?{path.split("/")[1]}' not in section:
            raise ValueError(f"Link phase {n} to its guide and dashboard")
    links = [f"[**All phases 1–{head}**](CHANGELOG.md)"]
    links.extend(f"[Phase {n}]({pages[n]})" for n in range(head, max(head - 10, 119), -1))
    for path, content in ((log, archived), (front, render(doc, " · ".join(links)))):
        if write:
            path.write_text(content)
        elif path.read_text() != content:
            raise ValueError(f"Stale links in {path.name}. Run python3 tools/history.py --write")
    print(f"Verified phases 1–{head}, including {len(pages)} recent research guides")


if __name__ == "__main__":
    main()
