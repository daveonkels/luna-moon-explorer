"""Export Luna with all bundled data inline, using only the standard library."""

import argparse
import base64
import gzip
import json
import re
from pathlib import Path
import zlib


def payload(path):
    source = path.read_text(encoding="utf-8").strip()
    if not source.startswith("lunarPayload(") or not source.endswith(");"):
        raise ValueError(f"Invalid data wrapper in {path.name}")
    name, *parts = json.loads("[" + source[len("lunarPayload("):-2] + "]")
    if name != path.relative_to(Path(__file__).parent).with_suffix("").as_posix() or not parts:
        raise ValueError(f"Invalid data ID in {path.name}")
    for i, part in enumerate(parts):
        data = base64.b64decode(part, validate=True)
        if name.startswith("tiles/"):
            if data[:4] != b"LDT1" or len(zlib.decompress(data[10:])) != 360 * 360 * 2:
                raise ValueError(f"Invalid elevation tile {name}")
        elif name == "stars":
            columns = json.loads(gzip.decompress(data))["columns"]
            if len(columns) != 11 or any(len(column) != 8920 for column in columns):
                raise ValueError("Incorrect star count")
        elif name in ("relief", "detail"):
            if len(zlib.decompress(data)) != 1440 * 720 * (2 if name == "relief" else 15):
                raise ValueError(f"Invalid wavelet band in {path.name}")
        elif name == "albedo":
            if not data.startswith(b"\xff\xd8"):
                raise ValueError("Invalid lunar albedo map")
        elif i == 0:
            if not zlib.decompress(data):
                raise ValueError(f"Empty elevation grid in {path.name}")
        elif not data.startswith(b"\xff\xd8"):
            raise ValueError(f"Invalid imagery in {path.name}")
    return f'<script type="application/octet-stream" id="data-{name}">{",".join(parts)}</script>'


def export(output):
    folder = Path(__file__).resolve().parent
    html = (folder.parent / "index.html").read_text(encoding="utf-8")
    # A downloaded single file has no companion manifest or home-screen assets.
    html = re.sub(r'<link rel="(?:icon|apple-touch-icon|manifest)"[^>]*>\n', '', html)
    html = html.replace('</head>', '<link rel="icon" type="image/png" href="brand/luna.png">\n</head>')
    icon = base64.b64encode((folder.parent / "brand/luna.png").read_bytes()).decode("ascii")
    html = html.replace('"brand/luna.png"', f'"data:image/png;base64,{icon}"')
    datasets = []
    for path in sorted(folder.rglob("*.js")):
        if f'<script src="moon-data/{path.name}"></script>' in html and path.parent == folder:
            source = path.read_text(encoding="utf-8")
            tag = f'<script src="moon-data/{path.name}"></script>'
            if "</script" in source.lower():
                raise ValueError(f"Cannot safely inline {path.name}")
            html = html.replace(tag, f"<script>{source}</script>")
        else:
            datasets.append(payload(path))
    start = "<script>\n'use strict';"
    if html.count(start) != 1:
        raise ValueError("Could not locate the main script")
    with output.open("x", encoding="utf-8", newline="\n") as dest:
        dest.write(html.replace(start, "\n".join(datasets) + "\n" + start))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="New HTML file to create")
    export(parser.parse_args().output)
