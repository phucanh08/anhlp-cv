#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = [
#   "markdown-it-py==4.4.0",
#   "mdit-py-plugins==0.8.0",
#   "pillow==13.0.0",
#   "Pygments==2.21.1",
# ]
# ///
"""Sinh toàn bộ site trừ cv/ (CV viết tay, script này không đụng tới).
Chạy: uv run --script tools/build.py

Chữ trên các trang: tools/content.py. Bài viết: content/writing/<slug>.md."""
import json
import re
import shutil
import sys
import unicodedata
from datetime import date, datetime, timedelta, timezone
from email.utils import format_datetime
from html import escape as esc
from pathlib import Path

from markdown_it import MarkdownIt
from markdown_it.token import Token
from mdit_py_plugins.footnote import footnote_plugin
from PIL import Image, ImageDraw, ImageFont
from pygments import highlight
from pygments.formatters import HtmlFormatter
from pygments.lexers import get_lexer_by_name
from pygments.util import ClassNotFound

import site_vi
from content import (FEATURED, GH, KIT, LAB, LINKEDIN, MAIL, PROJECTS, SHOT_SOURCE, SHOTS, SITE, TOPICS, UI)

ROOT = Path(__file__).resolve().parent.parent
POSTS_DIR = ROOT / "content" / "writing"
OUTPUTS = ROOT / "tools" / "outputs.txt"  # danh sách tệp của lần build gần nhất, được commit
LANGS = ("en", "vi")
PRE = {"en": "/", "vi": "/vi/"}
HOME = {"en": "/en/", "vi": "/vi/"}  # "/" hiện trang chủ tiếng Việt
MOVED = {"tu-software-engineer-den-agentic-engineer": "from-software-engineer-to-agentic-engineer"}  # bài đổi tên: tên cũ -> tên mới
CV = {"en": "/cv/", "vi": "/cv/vi/"}
OTHER = {"en": "vi", "vi": "en"}
urls = []  # (đường dẫn, lastmod) cho sitemap
written = set()  # mọi tệp đã ghi trong lần chạy này


def fail(msg):
    sys.exit(f"build dừng: {msg}")


def save(path, text):
    f = ROOT / path.lstrip("/")
    f = f / "index.html" if path.endswith("/") else f
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(text, encoding="utf-8")
    written.add(f)


def remove_stale():
    """Xóa tệp mà lần build trước đã sinh nhưng lần này không còn, ví dụ bài gỡ xuống hoặc về bản nháp.
    Chỉ xóa tệp có tên trong OUTPUTS, nên tệp đặt tay không bao giờ bị đụng tới."""
    now = sorted(f.relative_to(ROOT).as_posix() for f in written)
    before = OUTPUTS.read_text(encoding="utf-8").splitlines() if OUTPUTS.exists() else []
    keep = {p.casefold() for p in now}  # ổ đĩa macOS không phân biệt hoa thường
    for p in before:
        f = ROOT / p
        if p.casefold() in keep or not f.is_file() or f.resolve() != ROOT / p or not f.resolve().is_relative_to(ROOT):  # bỏ qua symlink và tệp ngoài repo
            continue
        print(f"xóa đầu ra cũ: {p}")
        f.unlink()
        for d in f.parents:
            if d == ROOT or any(d.iterdir()):
                break
            d.rmdir()
    OUTPUTS.write_text("\n".join(now) + "\n", encoding="utf-8")


# ---------- Khung trang ----------

THEME_JS = """(()=>{const r=document.documentElement,k='theme';if(!CSS.supports('color','light-dark(red,red)'))return;try{const t=localStorage.getItem(k);if(t==='dark'||t==='light')r.dataset.theme=t}catch{}addEventListener('DOMContentLoaded',()=>{const b=document.querySelector('[data-toggle]'),m=matchMedia('(prefers-color-scheme:dark)'),dark=()=>r.dataset.theme?r.dataset.theme==='dark':m.matches,p=()=>{b.textContent=dark()?b.dataset.light:b.dataset.dark};b.hidden=false;p();m.addEventListener('change',p);b.addEventListener('click',()=>{r.dataset.theme=dark()?'light':'dark';try{localStorage.setItem(k,r.dataset.theme)}catch{}p()})})})()"""


def page(lang, path, title, desc, body, section="", alt=True, og="home", ld=None, kind="website", lastmod=None, main_class=""):
    """path: đường dẫn sau tiền tố ngôn ngữ, ví dụ '' hoặc 'projects/alp/'.
    alt: True nếu trang có bản dịch cùng đường dẫn, hoặc đường dẫn của bản dịch. False nếu chỉ có một ngôn ngữ."""
    t, o = UI[lang], OTHER[lang]
    here = PRE[lang] + path if path else HOME[lang]
    url = SITE + here
    there = PRE[o] + (path if alt is True else alt or f"{section}/")
    hreflang = ""
    if alt:
        en, vi = (here, there) if lang == "en" else (there, here)
        hreflang = "".join(f'<link rel="alternate" hreflang="{h}" href="{SITE}{p}">\n' for h, p in (("en", en), ("vi", vi), ("x-default", vi)))
    og_file = f"/assets/og/{og}-{lang}.png"
    if not (ROOT / og_file.lstrip("/")).exists():
        fail(f"thiếu ảnh {og_file}")
    menu = "".join(f'<a href="{PRE[lang]}{s}/"{" aria-current=" + chr(34) + ("page" if path == s + "/" else "true") + chr(34) if section == s else ""}>{t[s]}</a>'
                   for s in (["writing"] if POSTS else []) + ["projects", "lab"])
    ld_html = f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False).replace("</", "<" + chr(92) + "/")}</script>\n' if ld else ""
    extra = '<meta property="article:published_time" content="%s">\n' % ld["datePublished"] if kind == "article" else ""
    save(here, f"""<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{url}">
{hreflang}<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:type" content="{kind}">
<meta property="og:url" content="{url}">
<meta property="og:site_name" content="{t['name']}">
<meta property="og:image" content="{SITE}{og_file}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
{extra}{HEAD}{feed_link(lang)}{ld_html}<script>{THEME_JS}</script>
</head>
<body>
<a class="skip" href="#main">{t['skip']}</a>
<div class="sheet">
<header class="top"><a class="me" href="{HOME[lang]}"{' aria-current="page"' if not path else ''}>{t['name']}</a><nav aria-label="{t['nav']}">{menu}<a href="{CV[lang]}">CV</a><a href="{there}" hreflang="{o}" lang="{o}">{t['other']}</a></nav><button type="button" data-toggle data-dark="{t['dark']}" data-light="{t['light']}" hidden>{t['dark']}</button></header>
<main id="main"{f' class="{main_class}"' if main_class else ''}>
{body}</main>
{footer(lang)}</div>
</body>
</html>
""")
    urls.append((here, lastmod))


HEAD = """<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/recursive-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/literata-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css">
"""


def feed_url(lang):
    """/feed.xml có mọi bài. /vi/feed.xml chỉ có bài tiếng Việt, và chỉ tồn tại khi có bài như vậy."""
    return "/vi/feed.xml" if lang == "vi" and any(p["lang"] == "vi" for p in POSTS) else "/feed.xml"


def feed_link(lang):
    if not POSTS:
        return ""
    return f'<link rel="alternate" type="application/rss+xml" title="{UI[lang]["name"]}" href="{feed_url(lang)}">\n'


def footer(lang):
    t = UI[lang]
    feed = f'<li><a href="{feed_url(lang)}">{t["feed"]}</a></li>' if POSTS else ""
    return f"""<footer class="end row"><div></div><div class="main"><p>{t['foot']}</p><ul><li><a href="mailto:{MAIL}">Email</a></li><li><a href="https://github.com/phucanh08">GitHub</a></li><li><a href="{LINKEDIN}">LinkedIn</a></li><li><a href="{CV[lang]}">CV</a></li>{feed}</ul></div></footer>
"""


def row(margin, main, side="", tag="section", cls="", attrs=""):
    s = f'<div class="side">{side}</div>' if side else ""
    return f'<{tag} class="sec row{" " + cls if cls else ""}"{attrs}><div class="m">{margin}</div><div class="main">{main}</div>{s}</{tag}>\n'


def answer(lang, text, opened=False, big=False):
    t = UI[lang]
    return f'<div class="ans{" big" if big else ""}"><span>{t["open"] if opened else t["answer"]}</span> {esc(text)}</div>'


def bars(p, c):
    """Biểu đồ thanh từ số liệu của dự án."""
    rows = "".join(f'<tr><th scope="row">{esc(a)}</th><td><div class="bar" style="--v:{v:g}"><i></i>{esc(b)}</div></td></tr>\n'
                   for (a, b), v in zip(c["results"], p["bars"]))
    return f'<div class="plot"><table><caption>{esc(c["caption"])}</caption><tbody>\n{rows}</tbody></table><p>{esc(c["note"])}</p></div>\n'


# ---------- Dự án, Lab, trang chủ ----------

def problem_list(lang, h, skip=""):
    """Danh sách dự án, mỗi dòng là một câu hỏi. h: cấp heading. skip: dự án đã hiện ở chỗ khác trên trang."""
    return '<ul class="qs">\n' + "".join(
        f'<li><span class="nm">{esc(c["name"])}</span><{h}><a href="{PRE[lang]}projects/{p["slug"]}/">{esc(c["q"])}</a></{h}><p>{esc(c.get("short") or c["given"])}</p>{answer(lang, c["answer"])}</li>\n'
        for p, c in ((p, p[lang]) for p in PROJECTS if p["slug"] != skip)) + "</ul>\n"


def lab_list(lang, h):
    return '<ul class="qs">\n' + "".join(
        f'<li class="open" id="{x["id"]}"><span class="nm">{esc(c["name"])}</span><{h}>{esc(c["q"])}</{h}><p>{esc(c["short"])}</p>{answer(lang, c["answer"], opened=True)}</li>\n'
        for x, c in ((x, x[lang]) for x in LAB)) + "</ul>\n"


def kit_list(lang):
    return '<ul class="kit">\n' + "".join(f'<li><a href="{u}">{n}</a>{esc(d[lang])}</li>\n' for n, u, d in KIT) + "</ul>\n"


def day(d, lang):
    return d.strftime("%d/%m/%Y") if lang == "vi" else f"{d.day} {d.strftime('%B %Y')}"


def post_list(lang, posts, h):
    out = '<ul class="qs">\n'
    for p in posts:
        own = p["lang"] == lang
        la = "" if own else f' lang="{p["lang"]}"'
        label = "" if own else f'<span class="lang">{UI[lang]["in_lang"]}</span>'
        out += (f'<li><span class="nm"><time datetime="{p["date"]}">{day(p["date"], lang)}</time></span><{h}><a href="{p["url"]}"{la}>{esc(p["title"])}</a></{h}>'
                f'<p{la}>{esc(p["description"])}</p><p class="meta">{esc(TOPICS[p["topic"]][lang])}{label}</p></li>\n')
    return out + "</ul>\n"


def visible_posts(lang):
    """Bài đúng ngôn ngữ, cộng bài chỉ có ở ngôn ngữ kia."""
    return [p for p in POSTS if p["lang"] == lang or not p["translation"]]


def home(lang):
    t = UI[lang]
    p = next(p for p in PROJECTS if p["slug"] == FEATURED)
    c = p[lang]
    base = PRE[lang]
    body = f"""<div class="hero row"><div class="m"><img src="/assets/avatar-224.webp" alt="{t['name']}" width="112" height="112"><span>{t['place']}</span></div>
<div class="main"><h1>{t['hero']}</h1><p class="intro">{t['intro']}</p></div>
<div class="side"><strong class="head">{t['now']}</strong><br><a href="{base}projects/alp/">Alp</a><br><a href="{base}projects/utracode/">UtraCode</a><br><a href="{base}lab/#alpnn">ALPNN</a>, {t['now_open']}</div></div>
"""
    body += row(f'{t["from_"]}<br><a href="{base}projects/{p["slug"]}/">{esc(c["name"])}</a>',
                f'<h2>{esc(c["q"])}</h2>\n<dl class="given"><dt>{t["given"]}</dt><dd>{esc(c["given"])}</dd><dt>{t["find"]}</dt><dd>{esc(c["find"])}</dd><dt>{t["solution"]}</dt><dd>{esc(c["solve"])}</dd></dl>\n'
                + bars(p, c) + answer(lang, c["answer"], big=True), cls="problem")
    posts = visible_posts(lang)
    if posts:
        more = f'<p class="more"><a href="{base}writing/">{t["all_writing"]}</a></p>' if len(posts) > 3 else ""
        body += row(t["latest"], f"<h2>{t['writing']}</h2>\n" + post_list(lang, posts[:3], "h3") + more, attrs=' id="writing"')
    body += row(t["solved"], f"<h2>{t['projects']}</h2>\n" + problem_list(lang, "h3", skip=FEATURED), attrs=' id="projects"')
    body += row(t["unsolved"], f"<h2>{t['lab']}</h2>\n" + lab_list(lang, "h3"), attrs=' id="lab"')
    body += row(t["reusable"], f"<h2>{t['kit']}</h2>\n" + kit_list(lang))
    ld = {"@context": "https://schema.org", "@type": "Person", "name": t["name"], "url": SITE + HOME[lang], "image": SITE + "/avatar.jpeg",
          "jobTitle": t["job"], "sameAs": ["https://github.com/phucanh08", LINKEDIN]}
    page(lang, "", f"{t['name']} | {t['job']}", t["desc"], body, ld=ld)


def index(lang, section, body):
    t = UI[lang]
    hero = f'<div class="hero row small"><div class="m"></div><div class="main"><h1>{t[section]}</h1><p class="intro">{t[section + "_desc"]}</p></div></div>\n'
    page(lang, f"{section}/", f"{t[section]} | {t['name']}", t[section + "_desc"], hero + body, section=section)


def project(lang, i):
    t, p = UI[lang], PROJECTS[i]
    c, n = p[lang], PROJECTS[(i + 1) % len(PROJECTS)]
    period = p["period"][lang] if "period" in p else {"en": f"Since {p['year']}", "vi": f"Từ {p['year']}"}[lang]
    meta = [(t["role"], esc(c["role"])), (t["period"], period), (t["status"], esc(c["status"])), (t["stack"], esc(c["stack"]))]
    if p["links"]:
        meta.append((t["links"], "<br>".join(f'<a href="{u}">{a}</a>' for a, u in p["links"])))
    side = "<dl>" + "".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in meta) + "</dl>"
    body = f"""<div class="hero row"><div class="m"></div><div class="main"><h1><span class="nm">{esc(c['name'])}</span> {esc(c['q'])}</h1><p class="desc">{esc(c['what'])}</p></div><div class="side">{side}</div></div>
"""

    def part(label, html, cls=""):
        return row(f"<h2>{t[label]}</h2>", html, cls="part" + cls)
    body += part("given", f"<p>{esc(c['given'])}</p>") + part("find", f"<p>{esc(c['find'])}</p>")
    solve = f"<p>{esc(c['solve'])}</p>\n"
    if c.get("route"):
        solve += '<ol class="route">\n' + "".join(f"<li>{esc(x)}</li>\n" for x in c["route"]) + "</ol>\n"
    solve += '<ul class="points">\n' + "".join(f"<li>{esc(x)}</li>\n" for x in c["points"]) + "</ul>\n"
    if p["slug"] in SHOTS:
        shots = SHOTS[p["slug"]]
        solve += f'<div class="shots n{len(shots)} {p["slug"]}">\n' + "".join(
            f'<figure><a href="/assets/shots/{a}.webp"><img src="/assets/shots/{a}.webp" width="{w}" height="{h}" loading="lazy" alt="{esc(cap)}"></a><figcaption>{esc(cap)}</figcaption></figure>\n'
            for a, w, h, cap in ((a, w, h, en if lang == "en" else vi) for a, w, h, en, vi in shots)) + "</div>\n"
        if p["slug"] in SHOT_SOURCE:
            solve += f'<p class="source">{esc(SHOT_SOURCE[p["slug"]][lang])}</p>\n'
    body += part("solution", solve)
    res = ""
    if p.get("bars"):
        res = bars(p, c)
    elif c.get("results"):
        res = '<table class="figures">\n' + "".join(f'<tr><th scope="row">{esc(a)}</th><td>{esc(b)}</td></tr>\n' for a, b in c["results"]) + "</table>\n"
    body += part("answer", f'<div class="ans big first">{esc(c["answer"])}</div>\n' + res)
    related = [x for x in visible_posts(lang) if x["project"] == p["slug"]]
    if related:
        body += row("", f"<h2>{t['related']}</h2>\n" + post_list(lang, related, "h3"))
    body += row(t["next"], f'<p class="nextp"><a href="{PRE[lang]}projects/{n["slug"]}/">{esc(n[lang]["q"])}</a></p>', tag="div")
    page(lang, f"projects/{p['slug']}/", f"{c['name']} | {t['name']}", c["what"], body, section="projects", og=p["slug"], main_class="project")


# ---------- Bài viết ----------

FIELDS = {"title", "description", "lang", "topic", "tags", "status", "date", "updated", "translation", "project"}


def front_matter(f):
    """Front matter chỉ nhận dạng 'khóa: giá trị' trên một dòng. Khóa lạ là lỗi để không gõ nhầm mà không biết."""
    m = re.match(r"---\n(.*?)\n---\n", raw := f.read_text(encoding="utf-8"), re.S)
    if not m:
        fail(f"{f.name}: thiếu front matter")
    meta = {}
    for line in m[1].splitlines():
        k, sep, v = line.partition(":")
        v = v.strip()
        if not sep or k not in FIELDS:
            fail(f"{f.name}: không hiểu dòng front matter: {line!r}")
        try:
            meta[k] = json.loads(v) if v.startswith('"') else [x.strip() for x in v[1:-1].split(",") if x.strip()] if v.startswith("[") else v
        except json.JSONDecodeError:
            fail(f"{f.name}: dấu ngoặc kép chưa đúng ở {k}")
    return meta, raw[m.end():]


def load_posts():
    posts = []
    for f in sorted(POSTS_DIR.glob("*.md")):
        p, text = front_matter(f)
        if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", f.stem):
            fail(f"{f.name}: tên tệp là URL, chỉ dùng chữ thường không dấu, số và gạch nối")
        if p.get("status") not in ("draft", "published"):
            fail(f"{f.name}: status phải là draft hoặc published")
        if p["status"] == "draft":
            print(f"bỏ qua bản nháp: {f.name}")
            continue
        for k in ("title", "description", "lang", "topic", "date"):
            if not p.get(k):
                fail(f"{f.name}: thiếu {k}")
        if p["lang"] not in LANGS or p["topic"] not in TOPICS:
            fail(f"{f.name}: lang hoặc topic không hợp lệ")
        if p.get("project") and p["project"] not in {x["slug"] for x in PROJECTS}:
            fail(f"{f.name}: không có dự án {p['project']}")
        if "[Anh viết:" in text:
            fail(f"{f.name}: còn đoạn [Anh viết: ...]")
        for k in ("date", "updated"):
            try:
                p[k] = date.fromisoformat(p[k]) if p.get(k) else None
            except ValueError:
                fail(f"{f.name}: {k} phải có dạng 2026-12-30")
        p |= dict(slug=f.stem, text=text, tags=p.get("tags") or [], translation=p.get("translation") or "", project=p.get("project") or "",
                  url=f"{PRE[p['lang']]}writing/{f.stem}/")
        posts.append(p)
    known = {p["slug"]: p for p in posts}
    for p in posts:
        other = known.get(p["translation"])
        if p["translation"] and (not other or other["lang"] == p["lang"] or other["translation"] != p["slug"]):
            fail(f"{p['slug']}: translation phải là bài đã đăng ở ngôn ngữ kia và trỏ ngược lại")
    return sorted(posts, key=lambda p: (p["date"], p["slug"]), reverse=True)


def slugify(s):
    s = unicodedata.normalize("NFD", s.lower().replace("đ", "d"))
    s = re.sub(r"[^a-z0-9]+", "-", "".join(c for c in s if not unicodedata.combining(c)))
    return re.sub(r"^[0-9-]+(?=[a-z])", "", s).strip("-") or "muc"


def html_token(content):
    return Token("html_block", "", 0, content=content)


def code_html(self, tokens, idx, options, env):
    t = tokens[idx]
    lang = t.info.split()[0] if t.info.strip() else ""
    try:
        code = highlight(t.content, get_lexer_by_name(lang), HtmlFormatter(nowrap=True)) if lang else esc(t.content)
    except ClassNotFound:
        fail(f"không tô màu được khối code {lang!r}")
    return f'<pre tabindex="0"><code>{code}</code></pre>\n'


MD = MarkdownIt("commonmark", {"alerts": True}).enable(["table", "strikethrough"]).use(footnote_plugin)
MD.add_render_rule("fence", code_html)
NOTE = {"NOTE": ("Note", "Ghi chú"), "TIP": ("Tip", "Mẹo"), "IMPORTANT": ("Important", "Quan trọng"), "WARNING": ("Warning", "Cảnh báo"), "CAUTION": ("Caution", "Cẩn thận")}


def figure(svg_or_img, caption):
    return html_token(f'<figure>{svg_or_img}{f"<figcaption>{caption}</figcaption>" if caption else ""}</figure>\n')


def svg_file(post, name):
    f = POSTS_DIR / post["slug"] / name
    if not f.exists():
        fail(f"{post['slug']}: thiếu hình {f.relative_to(ROOT)}")
    return f.read_text(encoding="utf-8")


def render(post):
    """Trả về (html, mục lục). Sơ đồ mermaid thứ N dùng hình vẽ sẵn <slug>/so-do-N.svg."""
    env = {}
    toks = MD.parse(post["text"], env)
    out, toc, seen, diagrams, i = [], [], {}, 0, 0

    def inline(children):
        return MD.renderer.render(children, MD.options, env)

    while i < len(toks):
        t = toks[i]
        if t.type == "heading_open":
            if t.tag == "h1":
                fail(f"{post['slug']}: bỏ tiêu đề h1 trong bài, trang đã hiện title")
            text = "".join(c.content for c in toks[i + 1].children if c.type in ("text", "code_inline"))
            s = slugify(text)
            seen[s] = seen.get(s, 0) + 1
            s += f"-{seen[s]}" if seen[s] > 1 else ""
            t.attrSet("id", s)
            if t.tag == "h2":
                toc.append((s, text))
        elif t.type == "fence" and t.info.strip() == "mermaid":
            diagrams += 1
            svg = svg_file(post, f"so-do-{diagrams}.svg")
            # Đoạn chỉ có chữ nghiêng ngay sau sơ đồ là chú thích của hình
            cap = ""
            nxt = toks[i + 1:i + 4]
            if len(nxt) == 3 and nxt[0].type == "paragraph_open":
                ch = [c for c in nxt[1].children if c.type != "text" or c.content]
                if ch and ch[0].type == "em_open" and ch[-1].type == "em_close" and sum(c.type == "em_open" for c in ch) == 1:
                    cap = inline(ch[1:-1])
                    i += 3
            out.append(figure(svg, cap))
            i += 1
            continue
        elif t.type == "paragraph_open" and len(toks[i + 1].children) == 1 and toks[i + 1].children[0].type == "image":
            img = toks[i + 1].children[0]
            src, alt, cap = img.attrs["src"], img.content, esc(img.attrs.get("title", ""))
            if not alt.strip():
                fail(f"{post['slug']}: ảnh {src} thiếu mô tả")
            if src.endswith(".svg") and "/" not in src:
                out.append(figure(svg_file(post, src), cap))
            else:
                f = POSTS_DIR / post["slug"] / src
                if not f.is_file():
                    fail(f"{post['slug']}: thiếu ảnh {f.relative_to(ROOT)}")
                dest = ROOT / post["url"].lstrip("/") / src
                dest.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(f, dest)
                written.add(dest)
                w, h = Image.open(f).size
                out.append(figure(f'<img src="{post["url"]}{src}" width="{w}" height="{h}" loading="lazy" alt="{esc(alt)}">', cap))
            i += 3
            continue
        elif t.type == "table_open":
            end = next(j for j in range(i, len(toks)) if toks[j].type == "table_close")
            tbl = toks[i:end + 1]
            heads = [inline(tbl[j + 1].children) for j, x in enumerate(tbl) if x.type == "th_open"]
            # Bảng từ ba cột trở lên xếp dọc trên điện thoại. role giữ nghĩa của bảng khi display đổi
            stack = len(heads) > 2
            col = 0
            roles = {"table_open": "table", "thead_open": "rowgroup", "tbody_open": "rowgroup", "tr_open": "row", "th_open": "columnheader", "td_open": "cell"}
            for x in tbl:
                if stack and x.type in roles:
                    x.attrSet("role", roles[x.type])
                if x.type == "tr_open":
                    col = 0
                if x.type == "td_open":
                    if stack:
                        x.attrSet("data-label", re.sub(r"<[^>]+>", "", heads[col]))
                    col += 1
                if "style" in x.attrs:  # text-align từ cú pháp ---:
                    x.attrSet("class", "num")
                    del x.attrs["style"]
            if stack:
                t.attrSet("class", "stack")
        elif t.type == "alert_open":
            t.attrs["class"] = "note" + (" warning" if t.meta["kind"] in ("WARNING", "CAUTION") else "")
            t.attrSet("role", "note")
            toks[i + 2].children = [Token("text", "", 0, content=NOTE[t.meta["kind"]][LANGS.index(post["lang"])])]
        out.append(t)
        i += 1
    left = sorted(p.name for p in (POSTS_DIR / post["slug"]).glob("so-do-*.svg"))[diagrams:]
    if left:
        fail(f"{post['slug']}: hình không khớp số sơ đồ mermaid: {left}")
    return MD.renderer.render(out, MD.options, env), toc


def article_ld(post):
    lang, t = post["lang"], UI[post["lang"]]
    return {"@context": "https://schema.org", "@type": "Article", "headline": post["title"], "description": post["description"], "inLanguage": lang,
          "datePublished": str(post["date"]), "dateModified": str(post["updated"] or post["date"]), "keywords": post["tags"], "mainEntityOfPage": SITE + post["url"],
          "image": f"{SITE}/assets/og/post-{post['slug']}-{lang}.png",
          "author": {"@type": "Person", "name": t["name"], "url": SITE + HOME[lang]}}


def post_page(post):
    lang = post["lang"]
    t = UI[lang]
    html, toc = render(post)
    meta = [(t["topic"], esc(TOPICS[post["topic"]][lang]))]
    if post["updated"]:
        meta.append((t["updated"], f'<time datetime="{post["updated"]}">{day(post["updated"], lang)}</time>'))
    if post["project"]:
        pr = next(p for p in PROJECTS if p["slug"] == post["project"])
        meta.append((t["project"], f'<a href="{PRE[lang]}projects/{pr["slug"]}/">{esc(pr[lang]["name"])}</a>'))
    if post["tags"]:
        meta.append((t["tags"], esc(", ".join(post["tags"]))))
    side = "<dl>" + "".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in meta) + "</dl>"
    long = " long" if len(post["title"]) > 60 else ""
    contents = f'<nav class="toc" aria-label="{t["toc"]}"><strong class="head">{t["toc"]}</strong><ol>' + "".join(f'<li><a href="#{s}">{esc(x)}</a></li>' for s, x in toc) + "</ol></nav>" if len(toc) > 2 else ""
    body = f"""<div class="hero row{long}"><div class="m"></div><div class="main"><h1>{esc(post['title'])}</h1><p class="desc">{esc(post['description'])}</p><p class="by">{t['short']} · <time datetime="{post['date']}">{day(post['date'], lang)}</time></p></div><div class="side">{side}</div></div>
<div class="row sec"><div class="m">{contents}</div><article class="main body">
{html}</article></div>
"""
    ld = article_ld(post)
    page(lang, f"writing/{post['slug']}/", f"{post['title']} | {t['name']}", post["description"], body, section="writing",
         alt=f"writing/{post['translation']}/" if post["translation"] else False, og=f"post-{post['slug']}", ld=ld, kind="article",
         lastmod=post["updated"] or post["date"], main_class="post")


def rss(lang, posts):
    t = UI[lang]

    def when(d):
        return format_datetime(datetime(d.year, d.month, d.day, tzinfo=timezone(timedelta(hours=7))))
    items = "".join(f"""<item>
<title>{esc(p['title'])}</title>
<link>{SITE}{p['url']}</link>
<guid isPermaLink="true">{SITE}{p['url']}</guid>
<pubDate>{when(p['date'])}</pubDate>
<description>{esc(p['description'])}</description>
<category>{esc(TOPICS[p['topic']][lang])}</category>
</item>
""" for p in posts)
    save(f"{PRE[lang]}feed.xml", f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>{t['name']}</title>
<link>{SITE}{HOME[lang]}</link>
<atom:link href="{SITE}{PRE[lang]}feed.xml" rel="self" type="application/rss+xml"/>
<description>{esc(t['writing_desc'])}</description>
<language>{lang}</language>
<lastBuildDate>{when(max(p['updated'] or p['date'] for p in posts))}</lastBuildDate>
{items}</channel>
</rss>
""")


# ---------- Ảnh Open Graph ----------

def og_image(name, lang, label, text):
    """Ảnh 1200x630: ô đầu trang, lề đôi và một câu. Font chia hai tệp Latin và tiếng Việt nên vẽ từng ký tự."""
    paper, ink, soft, rule = "#eff4ea", "#1d2a21", "#4c5c50", "#a9bfa1"

    def fonts(size, weight):
        fs = [ImageFont.truetype(ROOT / f"assets/fonts/recursive-{s}.woff2", size) for s in ("latin", "vietnamese")]
        for f in fs:
            f.set_variation_by_axes([weight])
        return fs

    def pick(fs, ch):
        o = ord(ch)
        return fs[o in (0x102, 0x103, 0x110, 0x111, 0x128, 0x129, 0x168, 0x169, 0x1A0, 0x1A1, 0x1AF, 0x1B0) or 0x1EA0 <= o <= 0x1EF9]

    def width(fs, s):
        return sum(pick(fs, ch).getlength(ch) for ch in s)

    def draw_text(xy, s, fs, fill):
        x, y = xy
        for ch in s:
            d.text((x, y), ch, font=pick(fs, ch), fill=fill, anchor="ls")
            x += pick(fs, ch).getlength(ch)

    img = Image.new("RGB", (1200, 630), paper)
    d = ImageDraw.Draw(img)
    for x in (118, 126):
        d.line((x, 0, x, 630), fill=rule, width=2)
    d.line((0, 92, 1200, 92), fill=rule, width=2)
    draw_text((172, 58), UI[lang]["name"], fonts(30, 700), ink)
    draw_text((172, 578), label, fonts(28, 500), soft)
    for size in (104, 88, 76, 66, 58, 50, 44):
        fs, lines = fonts(size, 800), [""]
        for word in text.split():
            trial = f"{lines[-1]} {word}".strip()
            if width(fs, trial) <= 940:
                lines[-1] = trial
            else:
                lines.append(word)
        if len(lines) * size * 1.16 <= 390:
            break
    top = 92 + (440 - len(lines) * size * 1.16) / 2 + size * .95
    for i, line in enumerate(lines):
        draw_text((168, top + i * size * 1.16), line, fs, ink)
    f = ROOT / f"assets/og/{name}-{lang}.png"
    f.parent.mkdir(parents=True, exist_ok=True)
    img.quantize(32).save(f, optimize=True)
    written.add(f)


def og_vi(name, label, text):
    """Ảnh chia sẻ 1200x630 cho trang tiếng Việt: pháp sư bên phải, một câu bên trái, màu của thiết kế mới."""
    fs = {n: [ImageFont.truetype(ROOT / f"assets/vi/fonts/grenze-{s}.woff2", n) for s in ("latin", "vietnamese")] for n in (120, 100, 86, 74, 64, 56, 48, 34)}

    def pick(size, ch):
        o = ord(ch)
        return fs[size][o in (0x102, 0x103, 0x110, 0x111, 0x128, 0x129, 0x168, 0x169, 0x1A0, 0x1A1, 0x1AF, 0x1B0) or 0x1EA0 <= o <= 0x1EF9]

    def width(size, s):
        return sum(pick(size, ch).getlength(ch) for ch in s)

    def draw_text(x, y, s, size, fill):
        for ch in s:
            d.text((x, y), ch, font=pick(size, ch), fill=fill, anchor="ls")
            x += pick(size, ch).getlength(ch)
    night = (11, 19, 34)
    img = Image.new("RGB", (1200, 630), night)
    art = Image.open(ROOT / "assets/vi/img/mage.webp").convert("RGB").resize((760, 760), Image.LANCZOS)
    fade = Image.linear_gradient("L").rotate(90).resize((760, 760)).point(lambda v: min(255, max(0, (v - 20) * 3)))
    img.paste(art, (440, -40), fade)
    d = ImageDraw.Draw(img)
    for size in (120, 100, 86, 74, 64, 56, 48):
        lines = [""]
        for word in text.split():
            trial = f"{lines[-1]} {word}".strip()
            if width(size, trial) <= 560:
                lines[-1] = trial
            else:
                lines.append(word)
        if len(lines) * size * 1.08 <= 400 and max(width(size, x) for x in lines) <= 560:
            break
    y = 80 + (430 - len(lines) * size * 1.08) / 2 + size * .8
    for i, line in enumerate(lines):
        draw_text(64, y + i * size * 1.08, line, size, (236, 230, 216))
    draw_text(64, 570, label, 34, (201, 162, 106))
    f = ROOT / f"assets/og/{name}-vi.png"
    f.parent.mkdir(parents=True, exist_ok=True)
    img.quantize(128).save(f, optimize=True)
    written.add(f)


# ---------- Trang tiếng Việt ----------

def put_vi(path, title, desc, html, og="home", alt="", ld=None, post=None, at=None):
    """Điền {{META}} rồi ghi trang. path: phần sau /vi/. alt: đường dẫn trang tiếng Anh tương ứng. at: nơi ghi nếu khác địa chỉ chính."""
    url = f"{SITE}/vi/{path}"
    image = f"{SITE}/assets/og/{og}-vi.png"
    langs = "".join(f'<link rel="alternate" hreflang="{h}" href="{SITE}{p}">\n' for h, p in (("en", alt), ("vi", f"/vi/{path}"), ("x-default", f"/vi/{path}"))) if alt else ""
    extra = f'<meta property="article:published_time" content="{post["date"]}">\n' if post else ""
    data = f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False).replace("</", "<" + chr(92) + "/")}</script>\n' if ld else ""
    meta = f"""<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{url}">
{langs}<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:type" content="{'article' if post else 'website'}">
<meta property="og:url" content="{url}">
<meta property="og:site_name" content="{UI['vi']['name']}">
<meta property="og:image" content="{image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
{extra}<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
{feed_link("vi")}{data}"""
    if path == "404":
        meta = f'<title>{esc(title)}</title>\n<meta name="robots" content="noindex">\n<link rel="icon" href="/favicon.svg" type="image/svg+xml">\n'
    html = html.replace("{{META}}", meta)
    if left := re.findall(r"{{[A-Z]+}}", html):
        fail(f"{path}: chưa điền {left}")
    save(at or f"/vi/{path}", html)
    if not at:
        urls.append((f"/vi/{path}", (post["updated"] or post["date"]) if post else None))


def site_in_vietnamese():
    t = UI["vi"]
    person = {"@context": "https://schema.org", "@type": "Person", "name": t["name"], "url": SITE + "/vi/", "image": SITE + "/avatar.jpeg",
              "jobTitle": t["job"], "sameAs": ["https://github.com/phucanh08", LINKEDIN]}
    title, desc = f"{t['name']} | Kỹ sư xây công cụ cho AI agent", "Lê Phúc Anh, kỹ sư ở Hà Nội. Tôi xây công cụ để nhiều AI agent cùng làm một việc, và viết lại những gì học được, kể cả lúc làm sai."
    svg = (POSTS_DIR / "from-software-engineer-to-agentic-engineer" / "so-do-1.svg").read_text(encoding="utf-8")
    html = (site_vi.root / "home.html").read_text(encoding="utf-8").replace("{{DIAGRAM}}", svg)
    put_vi("", title, desc, html, alt="/en/", ld=person)
    put_vi("", title, desc, html, alt="/en/", ld=person, at="/")
    if POSTS:
        site_vi.writing([(p, TOPICS[p["topic"]]["vi"], day(p["date"], "vi")) for p in visible_posts("vi")])
    for path, title, desc, og, html in site_vi.PAGES:
        put_vi(path, title, desc, html, og, alt="" if path in ("404", "resume/") else f"/{path}", at="/404.html" if path == "404" else None)
    for p in POSTS:
        if p["lang"] == "vi":
            body, toc = render(p)
            put_vi(f"writing/{p['slug']}/", f"{p['title']} | {t['name']}", p["description"], site_vi.article(p, body, toc, TOPICS[p["topic"]]["vi"], day(p["date"], "vi")),
                   og=f"post-{p['slug']}", alt=f"/writing/{p['translation']}/" if p["translation"] else "", ld=article_ld(p), post=p)
    for old, new in MOVED.items():
        to = f"/vi/writing/{new}/"
        save(f"/vi/writing/{old}/", f"""<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Bài viết đã chuyển địa chỉ | {t['name']}</title>
<link rel="canonical" href="{SITE}{to}">
<script>{{const m={json.dumps(site_vi.ANCHORS.get(new, {}))},h=location.hash.slice(1);location.replace({json.dumps(to)}+(h?'#'+(m[h]||h):''))}}</script>
<noscript><meta http-equiv="refresh" content="0;url={to}"></noscript>
</head>
<body><h1>Bài viết đã chuyển địa chỉ</h1><p><a href="{to}">Đọc bài ở địa chỉ mới</a></p></body>
</html>
""")


# ---------- Chạy ----------

POSTS = load_posts()

if __name__ == "__main__":
    host = SITE.removeprefix("https://")
    t = UI["en"]
    og_image("home", "en", host, t["hero"])
    og_vi("home", host, "Alohomora!")
    for p in PROJECTS:
        og_image(p["slug"], "en", f"{p['en']['name']} · {host}", p["en"]["q"])
        og_vi(p["slug"], host, p["vi"]["name"])
    for p in POSTS:
        if p["lang"] == "vi":
            og_vi(f"post-{p['slug']}", host, site_vi.split(p["title"])[0])
        else:
            og_image(f"post-{p['slug']}", "en", f"{day(p['date'], 'en')} · {host}", p["title"])
    home("en")
    if POSTS:
        index("en", "writing", row("", post_list("en", visible_posts("en"), "h2")))
    index("en", "projects", row(t["solved"], problem_list("en", "h2")))
    index("en", "lab", row(t["unsolved"], lab_list("en", "h2")) + row(t["reusable"], f"<h2>{t['kit']}</h2>\n" + kit_list("en")))
    for i in range(len(PROJECTS)):
        project("en", i)
    for p in POSTS:
        if p["lang"] == "en":
            post_page(p)
    site_in_vietnamese()
    if POSTS:
        rss("en", POSTS)
    if feed_url("vi") == "/vi/feed.xml":
        rss("vi", [p for p in POSTS if p["lang"] == "vi"])

    pages = urls + [(CV["en"], None), (CV["vi"], None)]
    save("/sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
         + "".join(f"<url><loc>{SITE}{u}</loc>{f'<lastmod>{m}</lastmod>' if m else ''}</url>\n" for u, m in pages) + "</urlset>\n")
    save("/robots.txt", f"User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\n")
    remove_stale()
    print(f"ok: {len(urls)} trang, {len(POSTS)} bài")
