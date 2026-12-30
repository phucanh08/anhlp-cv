"""Dựng trang bài viết mẫu từ bài đã đăng. Lời văn giữ nguyên, chỉ thêm món đồ đầu mục và thanh trong bảng. Chạy: python3 make_post.py"""
import pathlib, re
root = pathlib.Path(__file__).parent
src = (root.parent / "vi/writing/tu-software-engineer-den-agentic-engineer/index.html").read_text()
pick = lambda p: re.search(p, src, re.S).group(1)
title, desc = pick(r"<h1>(.*?)</h1>"), pick(r'<p class="desc">(.*?)</p>')
toc, body = pick(r'<nav class="toc"[^>]*><strong[^>]*>.*?</strong>(<ol>.*?</ol>)'), pick(r'<article class="main body">\n(.*?)</article>')
# Neo tiếng Anh cho từng mục, thay cho neo sinh từ tiêu đề tiếng Việt
IDS = {'giao-viec-nhung-khong-mat-quyen-quan-sat': 'delegate-without-losing-sight', 'khi-toi-toi-uu-nham-thu': 'optimizing-the-wrong-thing', 'thu-xoa-toan-bo-skill': 'removing-every-skill', 'nhung-gi-model-chua-biet': 'what-the-model-does-not-know', 'khi-nhieu-skill-tro-thanh-mot-diem-yeu': 'when-many-skills-become-a-weakness', 'ultracode-de-workflow-duoc-tao-theo-bai-toan': 'ultracode-workflows-shaped-by-the-problem', 'alp-hom-nay-tu-nguyen-tac-den-implementation': 'alp-today-from-principles-to-implementation', 'main-va-worker-la-nhung-session-co-the-theo-doi': 'main-and-workers-are-observable-sessions', 'workflow-khong-nhat-thiet-la-mot-file-markdown': 'a-workflow-is-not-always-a-markdown-file', 'chon-model-effort-va-provider-theo-nhiem-vu': 'choosing-model-effort-and-provider', 'phan-bien-phai-dan-den-bang-chung': 'debate-must-lead-to-evidence', 'context-duoc-to-chuc-theo-nhu-cau': 'context-on-demand', 'human-on-the-loop-context-sach-cho-ca-con-nguoi': 'human-on-the-loop', 'software-engineer-nen-tro-thanh-agentic-engineer': 'software-engineers-as-agentic-engineers', 'alp-sau-nay-harness-cua-moi-nguoi': 'alp-next-a-harness-for-everyone', 'toi-muon-do-dieu-gi-tiep-theo': 'what-i-want-to-measure-next', 'ket': 'closing', 'tai-lieu-tham-khao-va-source-code': 'references-and-source-code'}
CHARM = {"giao-viec-nhung-khong-mat-quyen-quan-sat": "explorer", "khi-toi-toi-uu-nham-thu": "implementer", "thu-xoa-toan-bo-skill": "test-writer", "ultracode-de-workflow-duoc-tao-theo-bai-toan": "planner", "toi-muon-do-dieu-gi-tiep-theo": "verifier", "ket": "doc-writer"}
for k, v in CHARM.items():
    mark = f'<h2 id="{k}">'; assert body.count(mark) == 1, k
    body = re.sub(f'({re.escape(mark)}.*?</h2>)', lambda x: f'<div class="open">{x[1]}<span class="charm" data-charm="{v}" aria-hidden="true"><canvas width="400" height="400"></canvas></span></div>', body, count=1, flags=re.S)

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
tables = re.findall(r"<table.*?</table>", body, re.S); assert len(tables) == 6
body = body.replace(tables[0], bars(tables[0], lambda s: "%" in s))
body = body.replace(tables[1], bars(tables[1], lambda s: s.strip()[0] in "−+", 12, True))
body = body.replace(tables[2], bars(tables[2], lambda s: "%" in s))
for a, b in IDS.items():
    assert f'id="{a}"' in body, a
    body, toc = body.replace(f'id="{a}"', f'id="{b}"'), toc.replace(f'href="#{a}"', f'href="#{b}"')
head, tail = title.split(": ", 1)
alt = "Pháp sư đội mũ rộng vành, khăn đỏ che nửa mặt, ngồi bên bàn trong thư phòng lâu đài, tựa cằm xem hai linh thể nhỏ vờn nhau trên không: sư tử lửa và rắn băng có mào. Trên bàn có laptop, sách và nến."
t = (root / "post.html").read_text()
for k, v in dict(TITLE=title, HEAD=head, TAIL=tail, DESC=desc, TOC=toc, BODY=body, ALT=alt).items(): t = t.replace("{{%s}}" % k, v)
(root / "from-software-engineer-to-agentic-engineer.html").write_text(t); print(len(t) // 1024, "KB", body.count('class="bar"'), "thanh")
