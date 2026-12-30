#!/usr/bin/env python3
"""Sinh trang profile (/, /vi/, /projects/, /vi/projects/). Chạy: python3 tools/build.py
Trang CV trong cv/ được viết tay, script này không đụng tới."""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://profile.anhlp.com"
GH = "https://github.com/phucanh08/"
PLAY = "https://play.google.com/store/apps/details?id="
MAIL = "anh.lp240198@gmail.com"
LINKEDIN = "https://www.linkedin.com/in/lê-phúc-anh-61195a256/"

UI = {
    "en": dict(name="Le Phuc Anh", skip="Skip to content", projects="Projects", cv="View CV", email="Email me", other="Tiếng Việt",
        role="Agentic Software Engineer | AI & Edge Systems",
        desc="Le Phuc Anh, Agentic Software Engineer in Hanoi. Multi-agent tooling, on-device face recognition and airport software.",
        lead="I build face recognition that runs on kiosks and door terminals, apps used in Vietnam's airports, and the multi-agent tools I use to ship them.",
        fields=[("Based in", "Hanoi"), ("Role", "Dev Lead, ETC"), ("Building since", "2019")],
        qr="Scan to open the CV on your phone", work="Experience", oss="Open source", contact="Get in touch",
        contact_text="Email is the quickest way to reach me.", back="All projects", next="Next project", main="Main", nav="Main menu",
        flabels=("Role", "Period", "Status"), built="What I built", results="Results", stack="Technology"),
    "vi": dict(name="Lê Phúc Anh", skip="Tới nội dung chính", projects="Dự án", cv="Xem CV", email="Gửi email", other="English",
        role="Agentic Software Engineer | AI & Edge Systems",
        desc="Lê Phúc Anh, Agentic Software Engineer tại Hà Nội. Công cụ điều phối AI agent, nhận diện khuôn mặt trên thiết bị và phần mềm sân bay.",
        lead="Tôi xây dựng hệ thống nhận diện khuôn mặt chạy ngay trên kiosk và thiết bị cửa, ứng dụng dùng tại các sân bay Việt Nam, và bộ công cụ nhiều AI agent mà tôi dùng để làm ra chúng.",
        fields=[("Nơi ở", "Hà Nội"), ("Vai trò", "Dev Lead, ETC"), ("Làm nghề từ", "2019")],
        qr="Quét để mở CV trên điện thoại", work="Kinh nghiệm", oss="Mã nguồn mở", contact="Liên hệ",
        contact_text="Email là cách nhanh nhất để liên hệ với tôi.", back="Tất cả dự án", next="Dự án tiếp theo", main="Chính", nav="Menu chính",
        flabels=("Vai trò", "Thời gian", "Trạng thái"), built="Phần tôi đã làm", results="Kết quả", stack="Công nghệ"),
}

JOBS = {
    "en": [("ETC Technology Systems JSC", "Dev Lead / Senior Mobile Engineer", "Dec 2022 – Present"),
           ("DIGI DINOS JSC", "Flutter Developer", "Apr 2022 – Nov 2022"), ("BKME JSC", "Full-stack Developer", "Dec 2019 – Feb 2022")],
    "vi": [("ETC Technology Systems JSC", "Dev Lead / Senior Mobile Engineer", "12/2022 – Hiện tại"),
           ("DIGI DINOS JSC", "Flutter Developer", "04/2022 – 11/2022"), ("BKME JSC", "Full-stack Developer", "12/2019 – 02/2022")],
}
OSS = {
    "en": [("bcbp", "Encoder and decoder for IATA boarding pass barcodes"), ("barcode_scanner", "Flutter scanner on native camera streams"),
           ("usearch-android", "Android package for the USearch vector search library")],
    "vi": [("bcbp", "Mã hoá và giải mã mã vạch thẻ lên máy bay chuẩn IATA"), ("barcode_scanner", "Bộ quét mã Flutter dùng luồng camera native"),
           ("usearch-android", "Gói Android cho thư viện tìm kiếm vector USearch")],
}

# slug, năm, liên kết, rồi nội dung theo ngôn ngữ
PROJECTS = [
    dict(slug="utracode", year="2026", links=[("GitHub", GH + "utracode")],
        en=dict(name="UtraCode", what="Coordinates Claude and Codex agents on real codebases", status="Released", role="Creator",
            lead="An agent told to optimize a parachute will do it well, even when the bicycle needed a brake. UtraCode is a plugin that helps agents question the task before they work on it.",
            route=["Main agent scopes the task", "Workers build", "Tests run", "Another provider's model verifies"],
            points=["Each brief separates fixed requirements from assumed solutions, so workers can challenge the approach.",
                "Workers run in separate sessions, up to three levels deep, with provider, model and reasoning effort chosen per task.",
                "A sandboxed workflow runner supports parallel steps, token budgets and resuming from completed steps.",
                "All agents on a project share one memory."],
            results=[("Workflows included", "20+"), ("Agent roles included", "12")],
            stack="TypeScript, Node.js, React, MCP tools, Claude Code, Codex"),
        vi=dict(name="UtraCode", what="Điều phối agent Claude và Codex trên dự án thật", status="Đã phát hành", role="Tác giả",
            lead="Giao agent tối ưu cái dù, nó sẽ làm cái dù thật tốt, dù thứ chiếc xe đạp cần là cái phanh. UtraCode là plugin giúp agent biết đặt câu hỏi về đề bài trước khi bắt tay làm.",
            route=["Agent chính xác định phạm vi", "Worker thực hiện", "Chạy test", "Model của hãng khác kiểm chứng"],
            points=["Mỗi đề bài tách yêu cầu bắt buộc khỏi giải pháp đang giả định, để worker có thể phản biện cách làm.",
                "Worker chạy ở phiên riêng, tối đa ba tầng, chọn provider, model và mức suy luận theo từng việc.",
                "Bộ chạy workflow trong sandbox hỗ trợ bước song song, giới hạn token và chạy tiếp từ các bước đã xong.",
                "Mọi agent trong một dự án dùng chung một bộ nhớ."],
            results=[("Workflow có sẵn", "20+"), ("Vai trò agent có sẵn", "12")],
            stack="TypeScript, Node.js, React, công cụ MCP, Claude Code, Codex")),
    dict(slug="alp", year="2026", links=[("GitHub", GH + "alp"), ("Paseo", "https://github.com/getpaseo/paseo")],
        en=dict(name="Alp", what="A development environment for running and supervising agents", status="Released", role="Maintainer of the fork",
            lead="Alp is my extended fork of the open-source Paseo. Paseo provides the foundation. I add the orchestration and assistants I need for daily work.",
            points=["Main and worker orchestration built into the background service.", "Project memory, skills and commands that work across providers.",
                "Persistent assistants with task queues and permission controls.", "A Vietnamese interface and my own desktop releases."],
            stack="TypeScript, React Native, Electron, Node.js"),
        vi=dict(name="Alp", what="Môi trường phát triển để chạy và giám sát agent", status="Đã phát hành", role="Duy trì bản fork",
            lead="Alp là bản fork mở rộng của tôi từ dự án mã nguồn mở Paseo. Paseo là phần nền, tôi bổ sung cơ chế điều phối và trợ lý phục vụ công việc hằng ngày.",
            points=["Điều phối main và worker tích hợp ngay trong dịch vụ chạy nền.", "Bộ nhớ dự án, skill và lệnh dùng được với nhiều provider.",
                "Trợ lý thường trực có hàng đợi công việc và kiểm soát quyền.", "Giao diện tiếng Việt và bản desktop tự phát hành."],
            stack="TypeScript, React Native, Electron, Node.js")),
    dict(slug="face-sdk", year="2025", links=[],
        en=dict(name="Face Recognition SDK", what="Recognition on the device, for terminals and airport FacePods", status="In use", role="SDK developer, ETC",
            lead="Some of our terminals were slower than cheaper ones bought at the same time. They had low-power CPUs and an NPU nobody was using.",
            route=["Camera", "Detect", "Track", "Align", "Liveness", "Embed", "Search"],
            points=["Built the C++ pipeline behind JNI/NDK, from camera frames to 1:N search with USearch.",
                "Converted the models to run on Rockchip NPUs and checked their outputs against the originals.",
                "Added automatic fallback to NCNN on devices without a supported NPU.",
                "Combined several anti-spoofing models into one liveness decision."],
            results=[("End-to-end recognition before, on low-power CPUs", "about 2,000 ms"), ("Average now", "under 400 ms"), ("On devices with an NPU", "under 200 ms")],
            stack="C++17, JNI/NDK, RKNN, NCNN, LiteRT, USearch, Java"),
        vi=dict(name="SDK nhận diện khuôn mặt", what="Nhận diện ngay trên thiết bị, cho máy chấm công và FacePod sân bay", status="Đang sử dụng", role="Phát triển SDK, ETC",
            lead="Một số thiết bị của chúng tôi chạy chậm hơn cả máy rẻ hơn mua cùng thời điểm. Nguyên nhân là CPU tiết kiệm điện, trong khi NPU có sẵn lại chưa được dùng.",
            route=["Camera", "Phát hiện", "Bám theo", "Căn chỉnh", "Chống giả mạo", "Embedding", "Tìm kiếm"],
            points=["Xây dựng pipeline C++ qua JNI/NDK, từ khung hình camera đến tìm kiếm 1:N bằng USearch.",
                "Chuyển model sang chạy trên NPU Rockchip và đối chiếu đầu ra với bản gốc.",
                "Tự quay về NCNN trên thiết bị không có NPU phù hợp.",
                "Kết hợp nhiều model chống giả mạo thành một kết quả liveness."],
            results=[("Toàn luồng nhận diện trước đây, trên CPU tiết kiệm điện", "khoảng 2.000 ms"), ("Trung bình hiện nay", "dưới 400 ms"), ("Trên thiết bị có NPU", "dưới 200 ms")],
            stack="C++17, JNI/NDK, RKNN, NCNN, LiteRT, USearch, Java")),
    dict(slug="event-check-in", year="2026", period=dict(en="December 2026", vi="Tháng 12/2026"), links=[],
        en=dict(name="Conference check-in", what="Registration and face check-in for 800+ invited guests", status="Deployed", role="Sole engineer, core system",
            lead="The ACV Customer Conference 2026 needed registration and face check-in at short notice. I agreed the flows with the customer while AI agents built against a plan I had approved.",
            route=["Guest registers", "Photo is checked", "Access control syncs", "Face check-in"],
            points=["Gathered requirements and confirmed each flow with the customer.",
                "Delivered the registration site, backend, first admin console, access-control sync and deployment in 2 days.",
                "Added a Vue 3 admin, an Android kiosk app and a C++ photo check shared by server and browser in later iterations.",
                "Encrypted face images at rest and gave each partner system its own API key with limited scopes."],
            results=[("Core system delivered in", "2 days"), ("Invited guests", "800+")],
            stack="TypeScript, Fastify, SQLite, React, Vue 3, Kotlin, Jetpack Compose, C++, WebAssembly, Docker"),
        vi=dict(name="Check-in hội nghị", what="Đăng ký và check-in khuôn mặt cho hơn 800 khách mời", status="Đã triển khai", role="Kỹ sư duy nhất của hệ thống lõi",
            lead="Hội nghị khách hàng ACV 2026 cần hệ thống đăng ký và check-in khuôn mặt trong thời gian rất gấp. Tôi chốt luồng với khách hàng, trong khi AI agent xây dựng theo kế hoạch tôi đã duyệt.",
            route=["Khách đăng ký", "Kiểm tra ảnh", "Đồng bộ kiểm soát ra vào", "Check-in khuôn mặt"],
            points=["Khảo sát yêu cầu và xác nhận từng luồng với khách hàng.",
                "Hoàn thành web đăng ký, backend, trang quản trị đầu tiên, đồng bộ kiểm soát ra vào và triển khai trong 2 ngày.",
                "Các vòng sau bổ sung trang quản trị Vue 3, app kiosk Android và module C++ kiểm tra ảnh dùng chung cho server và trình duyệt.",
                "Mã hoá ảnh khuôn mặt khi lưu trữ, cấp cho mỗi hệ thống đối tác một API key riêng có giới hạn quyền."],
            results=[("Thời gian hoàn thành phần lõi", "2 ngày"), ("Khách mời", "800+")],
            stack="TypeScript, Fastify, SQLite, React, Vue 3, Kotlin, Jetpack Compose, C++, WebAssembly, Docker")),
    dict(slug="access-control", year="2026", links=[],
        en=dict(name="SAC access control", what="Attendance and door access by face or NFC card", status="In use", role="Dev Lead, ETC",
            lead="SAC records attendance and opens doors at offices and an airport. The terminal has to keep working when the network does not.",
            points=["Built the offline-first Android kiosk app with face and NFC check-in, relay door control and real-time sync.",
                "Packaged the face SDK for several terminal models.", "Released the mobile app on both stores and fixed backend issues."],
            results=[("Employees at ETC", "1,000+"), ("Organizations and sites using it", "4")],
            stack="Kotlin, Jetpack Compose, Room, WorkManager, SignalR, NFC"),
        vi=dict(name="Kiểm soát ra vào SAC", what="Chấm công và mở cửa bằng khuôn mặt hoặc thẻ NFC", status="Đang sử dụng", role="Dev Lead, ETC",
            lead="SAC ghi nhận chấm công và điều khiển cửa tại các văn phòng và sân bay. Thiết bị phải tiếp tục hoạt động ngay cả khi mất mạng.",
            points=["Xây dựng app kiosk Android hoạt động khi mất mạng, check-in bằng khuôn mặt và NFC, điều khiển cửa qua relay, đồng bộ thời gian thực.",
                "Đóng gói SDK khuôn mặt cho nhiều dòng thiết bị.", "Phát hành app mobile lên cả hai kho ứng dụng và sửa lỗi backend."],
            results=[("Nhân viên tại ETC", "1.000+"), ("Đơn vị và địa điểm đang dùng", "4")],
            stack="Kotlin, Jetpack Compose, Room, WorkManager, SignalR, NFC")),
    dict(slug="iacv", year="2026", period=dict(en="Latest release December 2026", vi="Bản mới nhất 12/2026"), links=[("Google Play", PLAY + "vn.acv.iacv"), ("App Store", "https://apps.apple.com/vn/app/iacv/id6446394961")],
        en=dict(name="iACV and airport kiosks", what="Passenger app and biometric kiosks for Vietnam's airports", status="Live", role="Mobile team lead, ETC",
            lead="Passengers use the iACV app to look up flights and airport services, and the kiosks to verify their identity and check in.",
            points=["Led the 4-engineer mobile team and owned mobile architecture, sprint planning, QA review and store releases.",
                "Rebuilt three FacePod apps on a custom Android SDK, each in about 2 weeks.", "Led 2 engineers on the self-service check-in kiosk.",
                "Raised camera throughput from about 20 to 40 FPS in an earlier version of the face SDK."],
            results=[("Passengers per day at Noi Bai alone", "10,000+"), ("Mobile team", "4 engineers")],
            stack="Flutter, Dart, Java, Kotlin, Platform Channels, LiteRT"),
        vi=dict(name="iACV và kiosk sân bay", what="App hành khách và kiosk sinh trắc học cho các sân bay Việt Nam", status="Đang vận hành", role="Trưởng nhóm mobile, ETC",
            lead="Hành khách dùng app iACV để tra cứu chuyến bay và dịch vụ sân bay, dùng kiosk để xác thực danh tính và làm thủ tục.",
            points=["Dẫn dắt nhóm mobile 4 kỹ sư, phụ trách kiến trúc mobile, kế hoạch sprint, QA và phát hành ứng dụng.",
                "Viết lại ba app FacePod trên SDK Android tuỳ biến, mỗi app khoảng 2 tuần.", "Dẫn dắt 2 kỹ sư làm kiosk tự làm thủ tục.",
                "Nâng tốc độ xử lý camera từ khoảng 20 lên 40 FPS ở phiên bản trước của SDK khuôn mặt."],
            results=[("Hành khách mỗi ngày, riêng Nội Bài", "10.000+"), ("Nhóm mobile", "4 kỹ sư")],
            stack="Flutter, Dart, Java, Kotlin, Platform Channels, LiteRT")),
]


# Ảnh dự án: (tệp trong assets/shots, rộng, cao, mô tả en, mô tả vi)
SHOTS = {
    "utracode": [("utracode-workflows.png", 1110, 930, "Workflow library, with the code review workflow open", "Thư viện workflow, đang mở workflow code review"),
                 ("utracode-agents.png", 1110, 930, "Agent roles and the providers they may use", "Các vai trò agent và provider được phép dùng")],
    "alp": [("alp-assistant.png", 1420, 350, "An assistant that has finished a queued task", "Trợ lý vừa hoàn thành một việc trong hàng đợi"),
            ("alp-settings.png", 750, 625, "Agent tools and UtraCode settings in Vietnamese", "Cài đặt công cụ agent và UtraCode bằng tiếng Việt")],
    "iacv": [("iacv-eboard.jpg", 600, 1300, "E-Board registration", "Đăng ký E-Board"),
             ("iacv-flight.jpg", 600, 1300, "Live flight tracking", "Theo dõi chuyến bay thời gian thực"),
             ("iacv-assistant.jpg", 600, 1300, "Airport assistant", "Trợ lý ảo tại sân bay")],
}
SHOT_SOURCE = {"iacv": {"en": "Images from the app's App Store page.", "vi": "Ảnh từ trang App Store của ứng dụng."}}


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace('"', "&quot;")


def shell(lang, path, title, desc, body, home=False):
    """path: đường dẫn sau tiền tố ngôn ngữ, ví dụ '' hoặc 'projects/alp/'."""
    t = UI[lang]
    depth = path.count("/") + (lang == "vi")
    up = "../" * depth
    base = up + ("vi/" if lang == "vi" else "")
    base = base or "./"
    other = up + ("" if lang == "vi" else "vi/") + path or "./"
    olang = "en" if lang == "vi" else "vi"
    cv = up + ("cv/vi/" if lang == "vi" else "cv/")
    url = f"{SITE}/{'vi/' if lang == 'vi' else ''}{path}"
    return f"""<!DOCTYPE html>
<html lang="{lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{esc(title)}</title>
  <meta name="description" content="{esc(desc)}">
  <meta property="og:title" content="{esc(title)}">
  <meta property="og:description" content="{esc(desc)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="{SITE}/avatar.jpeg">
  <link rel="canonical" href="{url}">
  <link rel="alternate" hreflang="en" href="{SITE}/{path}">
  <link rel="alternate" hreflang="vi" href="{SITE}/vi/{path}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&amp;family=Be+Vietnam+Pro:wght@400;600&amp;display=swap">
  <link rel="stylesheet" href="{up}assets/site.css">
</head>
<body>
  <a class="skip" href="#main">{t['skip']}</a>
  <header class="top">
    <nav class="wrap" aria-label="{t['nav']}">
      <a class="home" href="{base}"{' aria-current="page"' if home else ''}>{t['name']}</a>
      <a href="{'' if home else base}#projects">{t['projects']}</a>
      <a href="{cv}">CV</a>
      <a href="{other}" hreflang="{olang}" lang="{olang}">{t['other']}</a>
    </nav>
  </header>
  <main id="main" class="wrap">
{body.replace('{up}', up).replace('{base}', base).replace('{cv}', cv)}  </main>
  <footer class="foot">
    <div class="wrap">
      <div>
        <h2>{t['contact']}</h2>
        <p>{t['contact_text']}</p>
      </div>
      <ul>
        <li><a href="mailto:{MAIL}">{MAIL}</a></li>
        <li><a href="https://github.com/phucanh08">GitHub</a></li>
        <li><a href="{LINKEDIN}">LinkedIn</a></li>
      </ul>
    </div>
  </footer>
</body>
</html>
"""


def fields(items):
    return "".join(f"        <div><dt>{esc(a)}</dt><dd>{esc(b)}</dd></div>\n" for a, b in items)


def home(lang):
    t = UI[lang]
    board = "".join(
        f"""        <li><a href="{{base}}projects/{p['slug']}/">
          <span class="year">{p['year']}</span>
          <span class="name">{esc(p[lang]['name'])}</span>
          <span class="what">{esc(p[lang]['what'])}</span>
          <span class="status">{esc(p[lang]['status'])}</span>
        </a></li>
""" for p in PROJECTS)
    jobs = "".join(f'          <li><strong>{c}</strong>{r}<br><span class="when">{d}</span></li>\n' for c, r, d in JOBS[lang])
    oss = "".join(f'          <li><strong><a href="{GH}{n}">{n}</a></strong>{d}</li>\n' for n, d in OSS[lang])
    body = f"""    <div class="pass">
      <div class="pass-main">
        <div class="who">
          <img src="{{up}}avatar.jpeg" alt="{t['name']}" width="104" height="104">
          <div>
            <h1>{t['name']}</h1>
            <p class="role">{esc(t['role'])}</p>
          </div>
        </div>
        <p class="lead">{esc(t['lead'])}</p>
        <dl class="fields">
{fields(t['fields'])}        </dl>
      </div>
      <div class="pass-stub">
        <div class="actions">
          <a class="btn main" href="{{cv}}">{t['cv']}</a>
          <a class="btn" href="mailto:{MAIL}">{t['email']}</a>
        </div>
        <div class="qr">
          <img src="{{up}}assets/qr-cv.svg" alt="" width="108" height="108">
          <p>{t['qr']}</p>
        </div>
      </div>
    </div>
    <section class="board" id="projects">
      <h2>{t['projects']}</h2>
      <ul>
{board}      </ul>
    </section>
    <div class="two">
      <section>
        <h2>{t['work']}</h2>
        <ul class="rows">
{jobs}        </ul>
      </section>
      <section>
        <h2>{t['oss']}</h2>
        <ul class="rows">
{oss}        </ul>
      </section>
    </div>
"""
    return shell(lang, "", f"{t['name']} | Agentic Software Engineer", t["desc"], body, home=True)


def project(lang, i):
    t, p = UI[lang], PROJECTS[i]
    c, n = p[lang], PROJECTS[(i + 1) % len(PROJECTS)]
    period = p["period"][lang] if "period" in p else {"en": f"Since {p['year']}", "vi": f"Từ {p['year']}"}[lang]
    route = results = links = ""
    if c.get("route"):
        route = '      <ol class="route" style="margin-top:2rem">\n' + "".join(f"        <li>{esc(x)}</li>\n" for x in c["route"]) + "      </ol>\n"
    if c.get("results"):
        results = f"      <h2>{t['results']}</h2>\n      <table class=\"figures\">\n" + "".join(
            f'        <tr><th scope="row">{esc(a)}</th><td>{esc(b)}</td></tr>\n' for a, b in c["results"]) + "      </table>\n"
    if p["links"]:
        links = '      <div class="links">\n' + "".join(f'        <a class="btn" href="{u}">{a}</a>\n' for a, u in p["links"]) + "      </div>\n"
    shots = ""
    if p["slug"] in SHOTS:
        shots = f'      <div class="shots n{len(SHOTS[p["slug"]])} {p["slug"]}">\n' + "".join(
            f'        <figure><a href="{{up}}assets/shots/{a}"><img src="{{up}}assets/shots/{a}" width="{w}" height="{h}" loading="lazy" alt="{esc(en if lang == "en" else vi)}"></a>'
            f'<figcaption>{esc(en if lang == "en" else vi)}</figcaption></figure>\n' for a, w, h, en, vi in SHOTS[p["slug"]]) + "      </div>\n"
        if p["slug"] in SHOT_SOURCE:
            shots += f'      <p class="source">{esc(SHOT_SOURCE[p["slug"]][lang])}</p>\n'
    points = "".join(f"        <li>{esc(x)}</li>\n" for x in c["points"])
    body = f"""    <article class="case">
      <h1>{esc(c['name'])}</h1>
      <p class="lead">{esc(c['lead'])}</p>
      <dl class="fields">
{fields(zip(t['flabels'], (c['role'], period, c['status'])))}      </dl>
{route}{shots}      <h2>{t['built']}</h2>
      <ul class="points">
{points}      </ul>
{results}      <h2>{t['stack']}</h2>
      <p>{esc(c['stack'])}</p>
{links}    </article>
    <div class="next">
      <a href="{{base}}#projects">{t['back']}</a>
      <span>{t['next']}: <a href="{{base}}projects/{n['slug']}/">{esc(n[lang]['name'])}</a></span>
    </div>
"""
    return shell(lang, f"projects/{p['slug']}/", f"{c['name']} | {t['name']}", c["what"], body)


def write(path, html):
    f = ROOT / path / "index.html"
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(html, encoding="utf-8")


for lang, pre in (("en", ""), ("vi", "vi/")):
    write(pre, home(lang))
    for i, p in enumerate(PROJECTS):
        write(f"{pre}projects/{p['slug']}", project(lang, i))
print("ok")
