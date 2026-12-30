#!/usr/bin/env python3
"""Kiểm tra site đã sinh. Chạy sau tools/build.py: python3 tools/check.py
Thêm --base main để kiểm cv/ và các tệp không được đổi so với nhánh đó."""
import re
import subprocess
import sys
import xml.etree.ElementTree as ET
from html import unescape
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlparse

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://profile.anhlp.com"
SOURCE = {"content", "docs", "tools"}  # không có URL trên site, xem _config.yml
SLUGS = ("access-control", "alp", "event-check-in", "face-sdk", "iacv", "utracode")
# URL đã công khai, không được mất
LEGACY = ["/", "/en/", "/vi/", "/vi/resume/", "/vi/writing/tu-software-engineer-den-agentic-engineer/", "/cv/", "/cv/vi/", "/cv/styles.css", "/avatar.jpeg", "/assets/qr-cv.svg", "/assets/site.css"]
LEGACY += [f"{pre}projects/{s}/" for pre in ("/", "/vi/") for s in SLUGS]
LEGACY += [f"/assets/shots/{f}" for f in ("alp-assistant.png", "alp-settings.png", "iacv-assistant.jpg", "iacv-eboard.jpg",
                                          "iacv-flight.jpg", "utracode-agents.png", "utracode-workflows.png")]
PROTECTED = ["cv", "CNAME", "avatar.jpeg", "assets/qr-cv.svg"]
errors = []


class Page(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.links, self.ids, self.h1, self.no_alt, self.levels, self.lang = [], [], 0, [], [], ""
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "html":
            self.lang = a.get("lang", "")
        if a.get("id"):
            self.ids.append(a["id"])
        if tag == "h1":
            self.h1 += 1
        if re.fullmatch("h[1-6]", tag):
            self.levels.append(int(tag[1]))
        if tag == "img" and "alt" not in a:
            self.no_alt.append(a.get("src"))
        self.links += [v for k, v in attrs if k in ("href", "src") and v and tag != "base"]
        if tag == "meta" and a.get("property") in ("og:image", "og:url"):
            self.links.append(a["content"])


def target(url_path):
    """Tệp mà GitHub Pages trả về cho một đường dẫn, hoặc None."""
    rel = unquote(url_path).lstrip("/")
    if rel.split("/")[0] in SOURCE or rel == "README.md":
        return None
    f = ROOT / rel
    f = f / "index.html" if url_path.endswith("/") else f
    return f if f.is_file() else None


def mermaid(src):
    """Nút và mũi tên trong một khối mermaid flowchart, dạng cú pháp mà bài viết dùng."""
    nodes, edges = {}, set()
    for m in re.finditer(r'\b(\w+)(?:\["([^"]*)"\]|\{"([^"]*)"\})', src):
        nodes[m[1]] = m[2] or m[3]
    bare = re.sub(r'(\b\w+)(?:\["[^"]*"\]|\{"[^"]*"\})', r"\1", src)
    for line in bare.splitlines()[1:]:
        if not line.strip():
            continue
        m = re.fullmatch(r'\s*(\w+) (?:(<-->|-->)(?:\|"([^"]*)"\|)?|-\. "([^"]*)" \.->) (\w+)\s*', line)
        if not m:
            errors.append(f"mermaid: không đọc được dòng {line.strip()!r}")
            continue
        edges.add((m[1], m[2] or "-.->", m[5], m[3] or m[4] or ""))
    return nodes, edges


def check_diagrams(md):
    """Hình vẽ sẵn phải có đúng nút, nhãn và mũi tên của khối mermaid trong bài."""
    ns = "{http://www.w3.org/2000/svg}"
    for i, src in enumerate(re.findall(r"^```mermaid\n(.*?)^```", md.read_text(encoding="utf-8"), re.S | re.M), 1):
        f = md.with_suffix("") / f"so-do-{i}.svg"
        name = f.relative_to(ROOT)
        if not f.is_file():
            errors.append(f"{name}: chưa có hình")
            continue
        nodes, edges = mermaid(src)
        svg = ET.parse(f).getroot()
        drawn = {g.get("data-node"): " ".join(t.text for t in g.iter(ns + "text")) for g in svg.iter(ns + "g") if g.get("data-node")}
        lines = {(*p.get("data-edge").split(), p.get("data-label", "")) for p in svg.iter(ns + "path") if p.get("data-edge")}
        shown = {}  # nhãn người đọc thấy, theo mũi tên mà nó đứng cạnh
        for t in svg.iter(ns + "text"):
            if t.get("class") == "l":
                shown.setdefault(t.get("data-for"), []).append(t.text)
        want = {f"{a} {b}": label for a, _, b, label in edges if label}
        if drawn != nodes:
            errors.append(f"{name}: nút không khớp: {sorted(set(drawn.items()) ^ set(nodes.items()))}")
        if lines != edges:
            errors.append(f"{name}: mũi tên không khớp: {sorted(lines ^ edges)}")
        if {k: " ".join(v) for k, v in shown.items()} != want:
            errors.append(f"{name}: nhãn trên mũi tên không khớp")
        if not all((svg.findtext(ns + t) or "").strip() for t in ("title", "desc")):
            errors.append(f"{name}: thiếu title hoặc desc")


def main():
    files = [f for f in sorted(ROOT.rglob("*.html")) if f.relative_to(ROOT).parts[0] not in SOURCE | {".git"}]
    pages = {f: Page(f.read_text(encoding="utf-8")) for f in files}
    n = 0
    for f, p in pages.items():
        name = f.relative_to(ROOT)
        cv = name.parts[0] == "cv"
        if p.h1 != 1:
            errors.append(f"{name}: có {p.h1} thẻ h1")
        errors.extend(f"{name}: ảnh thiếu alt: {s}" for s in p.no_alt)
        if not p.lang:
            errors.append(f"{name}: thiếu lang")
        if len(p.ids) != len(set(p.ids)):
            errors.append(f"{name}: id trùng nhau")
        if not cv and any(b - a > 1 for a, b in zip(p.levels, p.levels[1:])):
            errors.append(f"{name}: nhảy cấp heading {p.levels}")
        for link in p.links:
            u = urlparse(link)
            if u.scheme and not link.startswith(SITE):
                continue
            n += 1
            path = u.path if u.path.startswith("/") else None
            if link.startswith(SITE):
                path = u.path or "/"
            if path is None:
                dest = (f.parent / unquote(u.path)).resolve() if u.path else f
                dest = dest / "index.html" if dest.is_dir() else dest
            else:
                dest = target(path)
            if not dest or not dest.is_file():
                errors.append(f"{name}: link hỏng {link}")
            elif u.fragment and dest in pages and unquote(u.fragment) not in pages[dest].ids:
                errors.append(f"{name}: không có neo {link}")
    drafts = {md.stem for md in (ROOT / "content/writing").glob("*.md")
              if not re.search(r'^status:\s*"?published"?\s*$', md.read_text(encoding="utf-8").split("\n---\n")[0], re.M)}
    errors.extend(f"{f.relative_to(ROOT)}: bài nháp vẫn có trang" for f in pages if f.parent.name in drafts and f.parent.parent.name == "writing")
    errors.extend(f"URL cũ bị mất: {u}" for u in LEGACY if not target(u))
    for x in ("sitemap.xml", "feed.xml", "vi/feed.xml"):
        f = ROOT / x
        if not f.exists() and "feed" in x:
            continue
        for e in ET.parse(f).getroot().iter():
            if e.tag.split("}")[-1] in ("loc", "link", "guid") and e.text and not target(urlparse(e.text).path):
                errors.append(f"{x}: link hỏng {e.text}")
    config = (ROOT / "_config.yml").read_text(encoding="utf-8")
    errors.extend(f"_config.yml: chưa loại {s}" for s in [*sorted(SOURCE), "README.md"] if f"- {s}\n" not in config)
    for md in sorted((ROOT / "content/writing").glob("*.md")):
        check_diagrams(md)
    if "--base" in sys.argv:
        base = sys.argv[sys.argv.index("--base") + 1]
        if subprocess.run(["git", "diff", "--quiet", base, "--", *PROTECTED], cwd=ROOT).returncode:
            errors.append(f"cv/ hoặc tệp giữ nguyên đã khác {base}")
    for e in errors:
        print("LỖI", unescape(e))
    print(f"{len(pages)} trang, {n} link nội bộ, {len(errors)} lỗi")
    sys.exit(bool(errors))


main()
