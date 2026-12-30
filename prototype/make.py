"""Ghép sơ đồ bài viết và nội dung thành index.html. Chạy: python3 make.py"""
import pathlib
root = pathlib.Path(__file__).parent
d = (root.parent / "content/writing/tu-software-engineer-den-agentic-engineer/so-do-1.svg").read_text()
t = (root / "page.html").read_text().replace("{{DIAGRAM}}", d)
(root / "index.html").write_text(t); print(len(t) // 1024, "KB")
