"""Các trang tiếng Việt theo thiết kế mới. tools/build.py gọi module này.
Khuôn trang: tools/vi/. CSS, JS và ảnh: assets/vi/. Chữ của dự án và Lab: tools/content.py."""
import re
from html import escape as esc
from pathlib import Path

from content import KIT, LAB, PROJECTS, SHOT_SOURCE, SHOTS

root = Path(__file__).parent / "vi"
RELIC = {"face-sdk": "mirror", "utracode": "book", "alp": "orb", "event-check-in": "letter", "access-control": "lock", "iacv": "glider"}
shell = (root / "post.html").read_text()
top, foot = shell[:shell.index('<main id="main">')], shell[shell.index("<footer>"):]
top = top.replace('<body class="post">', "<body>").replace('href="/assets/vi/post.css">', 'href="/assets/vi/post.css">\n<link rel="stylesheet" href="/assets/vi/project.css">\n<link rel="stylesheet" href="/assets/vi/sheet.css">').replace(' aria-current="true"', "")
foot = foot.replace("post.js", "project.js")
cap = lambda s: s[0].upper() + s[1:]
charm = lambda slug: f'<div class="charm" data-charm="{RELIC[slug]}" aria-hidden="true"><canvas width="{{}}" height="{{}}"></canvas></div>'
still = '<button type="button" class="still" aria-pressed="false" hidden>Dừng chuyển động</button>'

PAGES = []  # (đường dẫn, tiêu đề, mô tả, ảnh chia sẻ, html còn {{META}})


def save(path, title, desc, body, section="projects", og="home"):
    t = top.replace(f'href="/vi/{section}/"', f'href="/vi/{section}/" aria-current="true"') + '<main id="main">\n' + body + "</main>\n" + foot
    PAGES.append((path, f"{title} | Lê Phúc Anh", desc, og, t))


# Cách chọn runtime theo chip, vẽ từ đúng nội dung phần "Cách làm" của dự án
CHIP = """<figure class="map"><svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 0 456 306" role="img" aria-labelledby="chip-t chip-d" font-size="13.5"><title id="chip-t">Chọn cách chạy theo dòng chip</title><desc id="chip-d">Từ thiết bị xét dòng chip. Qualcomm chạy NCNN, ghim luồng vào nhân CPU mạnh. Rockchip có NPU phù hợp chạy RKNN trên NPU, bước phát hiện khuôn mặt ở CPU. Khi không dùng được NPU thì quay về NCNN.</desc>
<defs><marker id="chip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z"/></marker></defs>
<path class="e" data-edge="D --&gt; Q" d="M220 44L220 78" marker-end="url(#chip)"/>
<path class="e" data-edge="Q --&gt; N" d="M130 116L96 116L96 208" marker-end="url(#chip)"/>
<path class="e" data-edge="Q --&gt; R" d="M310 116L344 116L344 208" marker-end="url(#chip)"/>
<path class="e dash" data-edge="R --&gt; N" d="M344 266L344 298L96 298L96 270" marker-end="url(#chip)"/>
<g class="n" data-node="D"><rect x="160" y="8" width="120" height="36"/><text x="220" y="30.5" text-anchor="middle">Thiết bị</text></g>
<g class="n" data-node="Q"><path d="M220 78L310 116L220 154L130 116Z"/><text x="220" y="120.5" text-anchor="middle">Dòng chip nào?</text></g>
<g class="n strong" data-node="N"><rect x="-6" y="208" width="204" height="58"/><text x="96" y="232" text-anchor="middle">NCNN</text><text class="l" x="96" y="251" text-anchor="middle">ghim luồng vào nhân CPU mạnh</text></g>
<g class="n strong" data-node="R"><rect x="246" y="208" width="196" height="58"/><text x="344" y="232" text-anchor="middle">RKNN trên NPU</text><text class="l" x="344" y="251" text-anchor="middle">phát hiện khuôn mặt ở CPU</text></g>
<text class="l" x="90" y="180" text-anchor="end">Qualcomm</text><text class="l" x="350" y="172" text-anchor="start">Rockchip</text><text class="l" x="350" y="187" text-anchor="start">có NPU phù hợp</text><text class="l" x="220" y="290" text-anchor="middle">không dùng được NPU</text></svg>
<figcaption>Chọn cách chạy theo từng dòng chip.</figcaption></figure>
"""

rows = ""
for i, p in enumerate(PROJECTS):
    c, slug = p["vi"], p["slug"]
    rows += f"""<li>{charm(slug).format(440, 440)}
  <div><h2><a href="/vi/projects/{slug}/">{esc(c['name'])}</a></h2><p class="q">{esc(c['q'])}</p><p>{esc(c.get('short') or c['given'])}</p></div>
  <p class="reply">{esc(cap(c['answer']))}</p></li>
"""
    links = "".join(f'<a href="{u}">{a}</a>' + (", " if j < len(p["links"]) - 1 else "") for j, (a, u) in enumerate(p["links"]))
    period = p["period"]["vi"] if "period" in p else f"Từ {p['year']}"
    facts = [("Vai trò", esc(c["role"]), ""), ("Thời gian", period, ""), ("Trạng thái", esc(c["status"]), "")] + ([("Liên kết", links, "")] if links else []) + [("Công nghệ", esc(c["stack"]), ' class="long"')]
    body = f"""<div class="head"><div class="wrap">
  <div><h1>{esc(c['name'])}</h1><p class="ask">{esc(c['q'])}</p><p class="reply">{esc(cap(c['answer']))}</p>{still}</div>
  {charm(slug).format(800, 800)}
</div></div>
<div class="wrap">
<dl class="facts">{"".join(f"<div{k}><dt>{a}</dt><dd>{b}</dd></div>" for a, b, k in facts)}</dl>
<div class="story">
<h2>Bối cảnh</h2>
<p>{esc(c['given'])}</p>
<p>Điều cần tìm là {esc(c['find'][0].lower() + c['find'][1:])}</p>
<h2>Cách làm</h2>
<p>{esc(c['solve'])}</p>
"""
    if c.get("route"):
        body += f'<ol class="route wide">{"".join(f"""<li style="--i:{j}">{esc(x)}</li>""" for j, x in enumerate(c["route"]))}</ol>\n'
    if slug == "face-sdk":
        body += CHIP
    body += '<ul class="points">' + "".join(f"<li>{esc(x)}</li>" for x in c["points"]) + "</ul>\n"
    if slug in SHOTS:
        kind = {"iacv": " tall", "alp": " strip"}.get(slug, "")
        body += f'<div class="shots wide{kind}">' + "".join(f'<figure><a href="/assets/shots/{a}.webp"><img src="/assets/shots/{a}.webp" width="{w}" height="{h}" loading="lazy" alt="{esc(v)}"></a><figcaption>{esc(v)}</figcaption></figure>' for a, w, h, _, v in SHOTS[slug]) + "</div>\n"
        if slug in SHOT_SOURCE:
            body += f'<p class="meta source">{esc(SHOT_SOURCE[slug]["vi"])}</p>\n'
    if p.get("bars"):
        body += "<h2>Kết quả</h2>\n" + f'<figure class="race"><dl>' + "".join(f'<div style="--t:{v * 2:g}s;--w:{v * 100:g}%"><dt>{esc(a)}</dt><dd>{esc(b)}</dd><i></i></div>' for (a, b), v in zip(c["results"], p["bars"])) + f'</dl><figcaption>{esc(c["caption"])}. {esc(c["note"])} <button type="button" class="again">Chạy lại</button></figcaption></figure>\n'
    elif c.get("results"):
        body += "<h2>Kết quả</h2>\n" + '<dl class="nums">' + "".join(f"<div><dt>{esc(a)}</dt><dd>{esc(b)}</dd></div>" for a, b in c["results"]) + "</dl>\n"
    if slug == "alp":
        body += '<h2>Bài viết liên quan</h2>\n<p><a href="/vi/writing/from-software-engineer-to-agentic-engineer/">Từ Software Engineer đến Agentic Engineer</a></p>\n'
    n = PROJECTS[(i + 1) % len(PROJECTS)]
    body += f'<div class="next">{charm(n["slug"]).format(260, 260)}<div><p class="meta">Dự án tiếp theo</p><a href="/vi/projects/{n["slug"]}/">{esc(n["vi"]["name"])}</a><p>{esc(n["vi"]["q"])}</p></div></div>\n</div>\n</div>\n'
    save(f"projects/{slug}/", c["name"], c["what"], body, og=slug)
save("projects/", "Dự án", "Sáu thứ Lê Phúc Anh đã xây, mỗi thứ kèm kết quả thật.", f'<div class="wrap"><div class="list-head"><h1>Dự án</h1><p class="lead">Sáu thứ tôi đã xây, mỗi thứ kèm kết quả thật.</p>{still}</div>\n<ul class="deeds">\n{rows}</ul></div>\n')

relic = lambda k, n: f'<div class="charm" data-charm="{k}" aria-hidden="true"><canvas width="{n}" height="{n}"></canvas></div>'
tries = "".join(f"""<li id="{x['id']}">{relic(k, 440)}
  <div><h2>{esc(x['vi']['name'])}</h2><p class="q">{esc(x['vi']['q'])}</p><p>{esc(x['vi']['short'])}</p></div>
  <p class="reply"><small>Tới đâu rồi</small>{esc(cap(x['vi']['answer']))}</p></li>
""" for x, k in zip(LAB, ("test-writer", "explorer")))
kit = "".join(f'<li><a href="{u}">{a}</a><span>{esc(d["vi"])}.</span></li>' for a, u, d in KIT)
save("lab/", "Lab", "Thử nghiệm còn dang dở, và vài công cụ nhỏ sinh ra từ công việc.", f"""<div class="wrap"><div class="list-head"><h1>Lab</h1><p class="lead">Thử nghiệm còn dang dở, và vài công cụ nhỏ sinh ra từ công việc.</p>{still}</div>
<ul class="deeds">
{tries}</ul>
<section class="part" id="tools"><h2>Lấy về dùng</h2><ul class="more kit">{kit}</ul></section></div>
""", "lab")

save("404", "Không tìm thấy trang", "", f"""<div class="wrap lost">{relic("explorer", 640)}<div><h1>Không có trang nào ở đây</h1><p class="lead">Địa chỉ có thể gõ nhầm, hoặc trang đã chuyển đi chỗ khác.</p><p class="go"><a class="btn" href="/vi/">Về trang chủ</a><a href="/vi/writing/">Đọc bài viết</a></p>{still}</div></div>
""", "-")

# Sơ yếu lý lịch: bản rút gọn của CV, mọi thông tin lấy từ cv/vi/index.html
ME = [("Nơi ở", "Hà Nội, Việt Nam"), ("Kinh nghiệm", "7 năm"), ("Học vấn", "Kỹ sư ngành Thiết bị điện, Đại học Bách khoa Hà Nội"), ("Liên hệ", '<a href="mailto:anh.lp240198@gmail.com">anh.lp240198@gmail.com</a>')]
DEEDS = [("face-sdk", "Dưới 200 ms", "một lượt nhận diện khuôn mặt trên thiết bị có NPU. Trung bình các máy hiện nay dưới 400 ms, trước đây khoảng 2.000 ms."), ("event-check-in", "2 ngày", "xong phần lõi hệ thống check-in cho hội nghị hơn 800 khách mời, xây cùng AI agent."), ("iacv", "10.000+", "hành khách dùng mỗi ngày, riêng sân bay Nội Bài. Tôi dẫn dắt nhóm mobile 4 kỹ sư."), ("utracode", "20+ workflow", "và 12 vai trò agent có sẵn trong UtraCode, plugin điều phối Claude và Codex.")]
JOBS = [("12/2022", "nay", "ETC Technology Systems JSC", "Dev Lead, Senior Mobile Engineer", "SDK nhận diện khuôn mặt, hệ thống kiểm soát ra vào, app và kiosk cho nền tảng hàng không quốc gia ACV."), ("04/2022", "11/2022", "Digi Dinos JSC", "Flutter Developer", "Ứng dụng mạng xã hội Metell Life và nền tảng đặt tài xế Speeeeed."), ("12/2019", "02/2022", "BKME JSC", "Full-stack Developer", "Nhà thông minh, quản lý công việc, học tiếng Anh trực tuyến và chia sẻ tệp nội bộ.")]
SKILLS = [("AI agent", "Điều phối nhiều agent, thiết kế workflow, bộ nhớ dự án, MCP"), ("Edge AI", "Nhận diện khuôn mặt, chống giả mạo, NCNN, RKNN, LiteRT"), ("Mobile và native", "Flutter, Kotlin, Java, Swift, C++17, JNI/NDK"), ("Backend và web", "TypeScript, Node.js, Python, FastAPI, React, Vue 3")]
rows = lambda xs, k: f'<dl class="form {k}">' + "".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in xs) + "</dl>"
save("resume/", "Sơ yếu lý lịch", "Sơ yếu lý lịch của Lê Phúc Anh, kỹ sư phần mềm và Dev Lead ở Hà Nội: việc đã làm, quá trình làm việc và sở trường.", f"""<div class="desk"><article class="sheet"><i class="c1"></i><i class="c2"></i><i class="c3"></i><i class="c4"></i>
<h1>Sơ yếu lý lịch</h1>
<section class="self"><div class="photo"><img src="/avatar.jpeg" width="800" height="800" alt="Ảnh chân dung Lê Phúc Anh"><div class="charm" data-once data-charm="seal" aria-hidden="true"><canvas width="420" height="420"></canvas></div></div>
<div class="who"><p class="name">Lê Phúc Anh</p><div class="charm flourish" data-once data-charm="flourish" aria-hidden="true"><canvas width="760" height="760"></canvas></div><p class="post">Kỹ sư phần mềm, Dev Lead</p>
<p class="intro">Tôi làm nhận diện khuôn mặt chạy ngay trên thiết bị, phần mềm cho sân bay và công cụ để nhiều AI agent cùng làm một việc.</p>
<p class="go"><a class="btn" href="/cv/vi/">Xem CV chi tiết</a><a href="https://github.com/phucanh08">GitHub</a><a href="https://www.linkedin.com/in/lê-phúc-anh-61195a256/">LinkedIn</a></p></div></section>
{rows(ME, "me")}
<h2>Vài việc tôi đã làm</h2>
<ul class="feats">{"".join(f'<li><a href="/vi/projects/{u}/"><b>{a}</b><span>{b}</span></a></li>' for u, a, b in DEEDS)}</ul>
<h2>Quá trình làm việc</h2>
<ol class="jobs">{"".join(f'<li><p class="when">{a} đến {b}</p><div><h3>{c}</h3><p class="post">{d}</p><p>{e}</p></div></li>' for a, b, c, d, e in JOBS)}</ol>
<h2>Sở trường</h2>
{rows(SKILLS, "skills")}
<p class="end">Bản này chỉ tóm tắt. Từng dự án, công nghệ và con số nằm trong <a href="/cv/vi/">CV chi tiết</a>.</p>
</article></div>
""", "resume")


# ---------- Bài viết ----------

# Neo tiếng Anh cho từng mục, thay cho neo sinh từ tiêu đề tiếng Việt. Bài không có ở đây thì giữ neo sinh sẵn.
ANCHORS = {"from-software-engineer-to-agentic-engineer": {'giao-viec-nhung-khong-mat-quyen-quan-sat': 'delegate-without-losing-sight', 'khi-toi-toi-uu-nham-thu': 'optimizing-the-wrong-thing', 'thu-xoa-toan-bo-skill': 'removing-every-skill', 'nhung-gi-model-chua-biet': 'what-the-model-does-not-know', 'khi-nhieu-skill-tro-thanh-mot-diem-yeu': 'when-many-skills-become-a-weakness', 'ultracode-de-workflow-duoc-tao-theo-bai-toan': 'ultracode-workflows-shaped-by-the-problem', 'alp-hom-nay-tu-nguyen-tac-den-implementation': 'alp-today-from-principles-to-implementation', 'main-va-worker-la-nhung-session-co-the-theo-doi': 'main-and-workers-are-observable-sessions', 'workflow-khong-nhat-thiet-la-mot-file-markdown': 'a-workflow-is-not-always-a-markdown-file', 'chon-model-effort-va-provider-theo-nhiem-vu': 'choosing-model-effort-and-provider', 'phan-bien-phai-dan-den-bang-chung': 'debate-must-lead-to-evidence', 'context-duoc-to-chuc-theo-nhu-cau': 'context-on-demand', 'human-on-the-loop-context-sach-cho-ca-con-nguoi': 'human-on-the-loop', 'software-engineer-nen-tro-thanh-agentic-engineer': 'software-engineers-as-agentic-engineers', 'alp-sau-nay-harness-cua-moi-nguoi': 'alp-next-a-harness-for-everyone', 'toi-muon-do-dieu-gi-tiep-theo': 'what-i-want-to-measure-next', 'ket': 'closing', 'tai-lieu-tham-khao-va-source-code': 'references-and-source-code'}}
# Món đồ chuyển động đứng cạnh tiêu đề mục
CHARMS = {"from-software-engineer-to-agentic-engineer": {"giao-viec-nhung-khong-mat-quyen-quan-sat": "explorer", "khi-toi-toi-uu-nham-thu": "implementer", "thu-xoa-toan-bo-skill": "test-writer", "ultracode-de-workflow-duoc-tao-theo-bai-toan": "planner", "toi-muon-do-dieu-gi-tiep-theo": "verifier", "ket": "doc-writer"}}
# Các mục nêu ra ở trang danh sách
CHAPTERS = {"from-software-engineer-to-agentic-engineer": [("optimizing-the-wrong-thing", "Khi tôi tối ưu nhầm thứ"), ("removing-every-skill", "Thử xóa toàn bộ skill"), ("ultracode-workflows-shaped-by-the-problem", "Để workflow được tạo theo bài toán"), ("what-i-want-to-measure-next", "Tôi muốn đo điều gì tiếp theo?")]}
# Bảng nào có thanh: (thứ tự bảng, ô nào, mức cao nhất, có dấu)
BARS = {"from-software-engineer-to-agentic-engineer": [(0, lambda s: "%" in s, 100, False), (1, lambda s: s.strip()[0] in "−+", 12, True), (2, lambda s: "%" in s, 100, False)]}
ALT = "Pháp sư đội mũ rộng vành, khăn đỏ che nửa mặt, ngồi bên bàn trong thư phòng lâu đài, tựa cằm xem hai linh thể nhỏ vờn nhau trên không: sư tử lửa và rắn băng có mào. Trên bàn có laptop, sách và nến."


def bars(table, cells, top=100, signed=False):
    n = 0
    def cell(m):
        nonlocal n
        num = re.search(r"([−+]?)(\d+(?:,\d+)?)\s*%?$", m[2].strip())
        if not cells(m[2]) or not num: return m[0]
        v, n = float(num[2].replace(",", ".")) / top * (50 if signed else 100), n + 1
        a = re.sub(r' class="[^"]*"', "", m[1])
        i = f'<i aria-hidden="true" style="--v:{v:.1f};--n:{n};--c:var(--{"down" if signed and num[1] == "−" else "up"})"></i>'
        return f'<td{a} class="bar">{m[2]}' + (f'<span class="axis{" minus" if num[1] == "−" else ""}">{i}</span>' if signed else i) + "</td>"
    table = re.sub(r"<td([^>]*)>(.*?)</td>", cell, table)
    return re.sub(r'(<th[^>]*) class="num"(>[^<]*</th>\s*</tr>)', r"\1\2", table)  # cột có thanh thì canh trái cả tiêu đề


def split(title):
    """Tách "Tên: phần sau" thành hai phần."""
    head, _, tail = title.partition(": ")
    return head, tail


def article(post, body, toc, topic, day):
    """HTML một bài, còn {{META}}. body, toc: kết quả của render() trong build.py."""
    slug = post["slug"]
    for k, v in CHARMS.get(slug, {}).items():
        mark = f'<h2 id="{k}">'
        assert body.count(mark) == 1, k
        body = re.sub(f"({re.escape(mark)}.*?</h2>)", lambda x: f'<div class="open">{x[1]}<span class="charm" data-charm="{v}" aria-hidden="true"><canvas width="400" height="400"></canvas></span></div>', body, count=1, flags=re.S)
    tables = re.findall(r"<table.*?</table>", body, re.S)
    for i, cells, most, signed in BARS.get(slug, []):
        body = body.replace(tables[i], bars(tables[i], cells, most, signed))
    ids = ANCHORS.get(slug, {})
    for a, b in ids.items():
        assert f'id="{a}"' in body, a
        body = body.replace(f'id="{a}"', f'id="{b}"')
    contents = "<ol>" + "".join(f'<li><a href="#{ids.get(a, a)}">{esc(x)}</a></li>' for a, x in toc) + "</ol>"
    head, tail = split(post["title"])
    by = f'Phúc Anh, <time datetime="{post["date"]}">{day}</time>.'
    if post["project"]:
        name = next(p["vi"]["name"] for p in PROJECTS if p["slug"] == post["project"])
        by += f' Dự án liên quan: <a href="/vi/projects/{post["project"]}/">{esc(name)}</a>'
    t = shell
    if not tail:
        t = t.replace('<span class="colon">: </span><small>{{TAIL}}</small>', "")
    for k, v in dict(HEAD=esc(head), TAIL=esc(tail), DESC=esc(post["description"]), BY=by, TOC=contents, ALT=ALT, BODY=body).items():
        t = t.replace("{{%s}}" % k, v)
    return t


def writing(posts):
    """Trang danh sách. posts: (bài, chủ đề, ngày hiển thị), mới nhất trước."""
    out = ""
    for i, (p, topic, day) in enumerate(posts):
        head, tail = split(p["title"])
        pic = '<div class="pic"><div class="scene-mini"><img class="night" src="/assets/vi/img/debate.webp" width="1344" height="768" alt=""><img class="dawn" src="/assets/vi/img/debate-day.webp" width="1344" height="768" loading="lazy" alt=""><canvas aria-hidden="true"></canvas></div></div>\n' if i == 0 else ""
        chapters = "".join(f'<li><a href="{p["url"]}#{a}">{b}</a></li>' for a, b in CHAPTERS.get(p["slug"], []))
        out += f'''<article{' class="latest"' if i == 0 else ""}>{pic}<div><p class="meta"><time datetime="{p["date"]}">{day}</time>, {esc(topic)}</p><h2><a href="{p["url"]}">{esc(head)}</a></h2>{f'<p class="sub">{esc(tail)}</p>' if tail else ""}<p>{esc(p["description"])}</p>
{f'<ul class="chapters">{chapters}</ul>' if chapters else ""}</div></article>
'''
    save("writing/", "Bài viết", "Những ghi chép dài hơn về agent, kỹ thuật và các hệ thống tôi xây.", f"""<div class="wrap"><div class="list-head"><h1>Bài viết</h1><p class="lead">Những ghi chép dài hơn về agent, kỹ thuật và các hệ thống tôi xây.</p>{still}</div>
{out}</div>
""", "writing")
