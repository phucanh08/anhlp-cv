---
title: "Từ Software Engineer đến Agentic Engineer: ALP, UltraCode và hành trình xây dựng một harness thích nghi với con người"
description: "Những bài học từ việc xây dựng ALP: Dynamic Workflow, phản biện đa model, context engineering và trách nhiệm của người kỹ sư."
lang: vi
topic: ai-agents
tags: [AI Agents, Agentic Engineering, ALP, Agent Harness, Context Engineering]
status: published
date: 2026-12-30
updated:
translation:
project: alp
---

Đầu năm 2026, tôi vẫn dành phần lớn thời gian viết code bằng tay cho một AI SDK trên Android. Dự án được phát triển bằng C++ và Java. Khi gặp một vấn đề, tôi tìm tài liệu trên Google, trao đổi với ChatGPT Web, thử nghiệm rồi quay trở lại codebase.

Cuối năm, vấn đề khiến tôi dành nhiều thời gian suy nghĩ lại khác hẳn: làm thế nào để tổ chức công việc giữa những AI Agent đã có khả năng đọc, sửa và kiểm thử code?

Sự thay đổi ấy dẫn tôi đến [ALP][alp]. Ban đầu, tôi chỉ muốn Claude Code và Codex làm việc cùng nhau mà không phải thiết lập lại môi trường mỗi lần giao việc. Sau nhiều lần thêm rồi bỏ skill, thay đổi kiến trúc và nghiên cứu Dynamic Workflow, tôi nhận ra thứ mình tìm kiếm không đơn thuần là một công cụ lập trình tốt hơn.

Tôi đang tìm kiếm một phương pháp làm việc khác: để AI đảm nhận nhiều công việc thực thi hơn, nhưng người kỹ sư vẫn hiểu hệ thống, làm chủ bài toán và chịu trách nhiệm về sản phẩm.

## 1. Giao việc nhưng không mất quyền quan sát

Khi sử dụng Claude Code và Codex, tôi thường muốn một bên triển khai, bên còn lại review. Có lúc tôi muốn cả hai cùng phân tích một vấn đề trước khi chọn giải pháp.

Điều bất tiện là khi Claude giao việc cho Codex, tôi không dễ nhìn thấy Codex đang làm gì, đang hiểu yêu cầu theo hướng nào hay mắc ở đâu. Có cách để theo dõi, nhưng việc thiết lập mất thời gian và làm gián đoạn công việc.

Tôi không chỉ cần kết quả cuối cùng. Tôi cần khả năng mở phiên làm việc của agent, kiểm tra những thay đổi, bổ sung thông tin và điều chỉnh hướng đi.

Động lực thứ hai đến từ bài [Bàn về multi-agent orchestration và mô hình SLP][slp] của Vũ Hoàng Lâm. SLP — Supervisor, Lead, Peer — đặt ra những câu hỏi mà tôi rất quan tâm: ai chịu trách nhiệm cho phương án, agent có được chất vấn thiết kế hay chỉ được làm trong phạm vi đã định, và khi phát hiện vấn đề thì làm sao biến phản biện thành quyết định có ích?

Nếu agent chính đã chọn giải pháp rồi giao cho các agent khác xác nhận giải pháp ấy, việc có nhiều agent chưa chắc đem lại nhiều góc nhìn. Có thể chúng ta chỉ đang nhân rộng việc thực hiện cùng một giả định sai.

Tôi muốn thử một bước nữa: Claude có thể phản biện Codex, Codex có thể phản biện Claude. Tôi không muốn phải chờ đến cuối một workflow mới được tham gia vào cuộc trao đổi đó.

```mermaid
flowchart TD
    H["Người kỹ sư"] <--> M["Main agent"]
    M <--> C["Claude Code"]
    M <--> X["Codex"]
    C <--> X
    C --> E["Code, test và bằng chứng"]
    X --> E
    H -. "Quan sát và can thiệp" .-> C
    H -. "Quan sát và can thiệp" .-> X
    E --> H
```

*Ý tưởng khởi nguồn của ALP, không phải sơ đồ triển khai của một phiên bản cụ thể.*

## 2. Khi tôi tối ưu nhầm thứ

Sai lầm lớn nhất trong phiên bản đầu tiên của ALP là tôi chưa thực sự hiểu mình cần gì.

Tôi trao cho agent khá nhiều quyền quyết định thiết kế, với kỳ vọng nó sẽ giúp ALP tốt hơn. Nhưng nếu không định nghĩa được thế nào là tốt, việc tối ưu rất dễ đi sai hướng.

Cứ bắt gặp một skill thú vị, tôi lại bổ sung. Một workflow có vẻ hay, tôi thêm vào. Một quy trình review chặt hơn, tôi lại muốn tích hợp. Hệ thống dần có nhiều role, nhiều instruction, nhiều bước điều phối hơn. Từng thành phần riêng lẻ có thể hợp lý, nhưng cả hệ thống bắt đầu làm việc chậm hơn.

Agent cũng góp phần vào vòng lặp đó: nó có thể chỉ ra những điều một framework chưa làm được, rồi đề xuất xây thêm để khắc phục. Nếu tôi không đặt câu hỏi liệu khả năng ấy có phục vụ công việc thực tế hay không, danh sách thứ cần làm sẽ không bao giờ kết thúc.

Tôi đã dành công sức tối ưu khả năng của harness, thay vì hiệu quả công việc của người sử dụng harness.

Anthropic từng đưa ra lời khuyên tương tự trong [Building effective agents][effective]: ưu tiên giải pháp đơn giản và chỉ tăng độ phức tạp khi lợi ích đáng với chi phí. Workflow định trước thích hợp với công việc có quy trình rõ; agent linh hoạt hơn khi không thể dự đoán trước cách giải quyết.

Một vòng review bổ sung có thể phát hiện lỗi. Nó cũng có thể chỉ tạo thêm một vòng đọc code, gọi tool và sửa những gì vốn đã đúng. Nếu cứ mặc định cả hai trường hợp cần cùng một quy trình, tôi đã biến một lựa chọn kỹ thuật thành chi phí cố định.

## 3. Thử xóa toàn bộ skill

Sau khi nghiên cứu cách các coding agent hoạt động, tôi thử một việc khá đơn giản trên chính AI SDK Android mà mình từng viết tay: chạy lại cùng một task tìm kiếm và tối ưu trên codebase sau khi xóa toàn bộ bộ skill đang thử nghiệm.

| Điều quan sát | Có bộ skill | Sau khi xóa |
| --- | --- | --- |
| Thời gian thực thi tương đối | 100% | Khoảng 75% |
| Chất lượng đầu ra theo đánh giá của tôi | Mốc đối chiếu | Tương đương |
| Token sử dụng | Chưa đo | Chưa đo |

Thời gian hoàn thành giảm khoảng 25%. Chất lượng đầu ra đối với bài toán được giao, theo đánh giá của tôi, không có khác biệt đáng kể.

Đây chỉ là quan sát cá nhân trên một công việc cụ thể. Tôi chưa thực hiện đủ số lần lặp, chưa ghi lại đầy đủ cấu hình chạy, chưa đo token và chưa có bộ chấm độc lập. Tôi không thể từ đó kết luận rằng xóa skill luôn tiết kiệm 25% thời gian, hay việc xóa skill là nguyên nhân duy nhất của chênh lệch.

Nhưng kết quả ấy khiến tôi xem xét lại giả định ban đầu.

### Những gì model chưa biết

Có những skill tôi vẫn cần:

- Quy trình bắt buộc của dự án và công ty.
- Kiến thức nghiệp vụ, giới hạn kỹ thuật và ngoại lệ riêng của hệ thống.
- Cách sử dụng những MCP tool mà agent chưa biết.

Ngược lại, trong thử nghiệm của tôi, nhiều skill hướng dẫn code hoặc kiểm thử theo những pattern cũ không mang lại lợi ích rõ ràng. Có thể các model hiện tại đã học được phần lớn kiến thức đó — hoặc những chỉ dẫn này không phù hợp với bài toán đang thực hiện.

Nghiên cứu [SkillsBench][skillsbench] cho thấy một bức tranh thú vị hơn là kết luận skill tốt hay xấu. Bản nghiên cứu tháng 2/2026 báo cáo skill được tuyển chọn giúp tăng tỷ lệ giải quyết trung bình 16,2 điểm phần trăm; riêng nhóm Software Engineering tăng 4,5 điểm phần trăm. Một số task giảm điểm, còn skill do model tự sinh không giúp cải thiện kết quả trung bình. Điều đáng lưu ý là đây là các task có điều kiện và verifier riêng, không phải thử nghiệm ALP của tôi.

### Khi nhiều skill trở thành một điểm yếu

Bài [Thần chú Markdown: và cái giá của những chỉ dẫn thừa][markdown] của Vũ Hoàng Lâm giúp tôi nhìn lại trải nghiệm này từ một góc độ rộng hơn. Một skill không chỉ chiếm chỗ trong context: nó còn có thể buộc agent thực hiện những bước không cần thiết, hoặc khiến agent lựa chọn nhầm hướng xử lý. Tác giả đề xuất lọc skill trước khi thực thi và tách các bước audit ra khỏi luồng giải bài chính.

Tôi đối chiếu thêm hai nguồn gốc được bài viết dẫn lại.

Trong [thử nghiệm của Randal Olson][olson] ngày 12/12/2026, Codex được giao 42 issue thực tế với ba model, có và không có workflow Superpowers. Kết quả cho thấy tác động của cùng một bộ hướng dẫn thay đổi theo năng lực model:

| Model | Không có Superpowers | Có Superpowers | Chênh lệch (điểm phần trăm) |
| --- | ---: | ---: | ---: |
| Sol | 65,5% | 54,8% | −10,7 |
| Terra | 56,0% | 53,6% | −2,4 |
| Luna | 27,4% | 34,5% | +7,1 |

Với Sol, chi phí token ước tính trung vị trên mỗi issue tăng từ 0,75 USD lên 2,19 USD. Đây là kết quả của cấu hình cụ thể, không phải phép so sánh mọi phiên bản model hay mọi skill. Các chênh lệch nhỏ hơn không nên được diễn giải thành hiệu ứng chắc chắn. Thử nghiệm cũng không tách riêng từng bước của Superpowers, vì thế chưa xác định bước nào gây suy giảm.

Một vấn đề khác nằm ở khâu lựa chọn. Trong [More Skills, Worse Agents?][shadowing], Hongwen Song và Song Wei (Databricks) thử mở rộng thư viện skill trên hai model Claude Haiku 4.5 và Sonnet 4.6. Tỷ lệ các lượt thực thi chỉ gọi đúng bộ skill cần thiết thay đổi như sau:

| Kích thước thư viện | Tỷ lệ chỉ sử dụng skill đúng |
| --- | ---: |
| Chỉ bộ skill cần thiết | 88,0% |
| 52 skill | 80,3% |
| 102 skill | 64,4% |
| 202 skill | 52,6% |

Ở thư viện 202 skill, tỷ lệ hoàn thành đúng bài cũng giảm khoảng 21 điểm phần trăm so với thư viện chỉ chứa bộ skill cần thiết. Điều đáng chú ý là trong phạm vi thí nghiệm này, khó khăn khi chọn skill đóng góp chủ yếu vào sự suy giảm; ảnh hưởng riêng của context dài hơn chưa được xác nhận có ý nghĩa thống kê. Nghiên cứu không chứng minh context overhead luôn vô hại, cũng không đại diện cho tất cả model hay mọi thư viện.

Điều này bổ sung một câu hỏi cho ALP: ngay cả khi nội dung skill chỉ được tải theo nhu cầu, liệu agent có đang phải chọn giữa quá nhiều metadata tương tự nhau? Rút gọn mô tả là một phần giải pháp; giới hạn tập lựa chọn theo nhiệm vụ có thể quan trọng không kém.

Hai kết quả nghiên cứu không trực tiếp xác nhận mức giảm 25% mà tôi quan sát trên Android SDK. Chúng chỉ giúp tôi hình thành những giả thuyết có thể kiểm tra: skill có thể đem lại giá trị cho model này nhưng trở thành chi phí cho model khác; và một thư viện lớn có thể làm giảm hiệu quả tìm đúng công cụ.

Đối với tôi, câu hỏi tốt hơn không phải là *còn thiếu skill nào*, mà là *model đang thiếu thông tin gì để thực hiện nhiệm vụ này?*

Một skill có giá trị cần có điều kiện sử dụng, mang đến thông tin hoặc thao tác thực sự hữu ích và được đánh giá lại khi model thay đổi. Quy tắc bắt buộc về bảo mật và release không tự hết giá trị khi model giỏi lên; hướng dẫn chung về cách viết một unit test thì có thể khác.

## 4. UltraCode: để workflow được tạo theo bài toán

Bước ngoặt tiếp theo đến khi tôi tình cờ đọc bài [Introducing dynamic workflows in Claude Code][dynamic] của Anthropic, công bố ngày 28/05/2026.

Dynamic Workflow cho phép Claude xây dựng kịch bản điều phối cho một nhiệm vụ, phân chia công việc, chạy các subagent và kiểm chứng kết quả. Việc điều phối không còn chỉ là những cuộc hội thoại tuần tự với agent chính; một script có thể quản lý các bước, chạy song song và tổng hợp kết quả.

Tôi thấy đây là cách tiếp cận phù hợp hơn việc chuẩn bị trước workflow cho mọi tình huống.

Một task thay đổi một thuộc tính giao diện không cần nhiều tầng agent. Tìm nguyên nhân lỗi khó tái hiện có thể cần một vài hướng khảo sát độc lập. Một cuộc migration lớn lại cần kiểm soát phụ thuộc theo từng phase, chạy test và xem xét rollback.

Workflow phải là kết quả của bài toán, không phải điều kiện đầu vào bất biến của mọi bài toán.

Anthropic cũng cảnh báo rằng dynamic workflow có thể tăng đáng kể mức sử dụng token. [Tài liệu Claude Code][claudedocs] mô tả cả cách yêu cầu workflow cho một task, tái sử dụng workflow đã lưu và bật chế độ tự động Ultracode. Tài liệu hiện tại còn phân biệt chế độ này với mức effort của session. Vì vậy, trải nghiệm của tôi về model bị chọn từ đầu là bối cảnh thúc đẩy ALP, không phải khẳng định mọi phiên bản UltraCode đều bắt buộc cùng một mức effort hay không hỗ trợ lựa chọn model trong hệ sinh thái Claude.

Điều tôi muốn thêm vào là quyền lựa chọn giữa các hệ sinh thái model, ngay trong quá trình điều phối. Một worker phụ trách thay đổi nhỏ không cần mặc định dùng model đắt nhất. Một reviewer kiểm tra thiết kế do Claude đưa ra cũng không nhất thiết phải là một Claude khác.

Phần điều phối của ALP được đặt tên **UtraCode** (không có chữ l sau chữ U), để phân biệt với **UltraCode/ultracode** của Claude Code.

## 5. ALP hôm nay: từ nguyên tắc đến implementation

Repo ALP hiện tại là một bản mở rộng của dự án open-source [Paseo][paseo], không phải mọi thành phần đều được xây từ đầu bởi tôi. Nền tảng daemon và các client cho phép quản lý session của nhiều coding agent, workspace, terminal, diff và worktree. Phần UtraCode bổ sung lựa chọn cách thực thi và phối hợp Main/Worker.

Đây là một số mốc có thể đối chiếu trong lịch sử Git của ALP:

| Thời điểm | Thay đổi có thể kiểm tra |
| --- | --- |
| 05/12/2026 | [Đưa Main/Worker vào daemon][c-main]; [runner cho workflow script, lưu run và resume][c-run]. |
| 05/12/2026 | [Workflow Maker, fork và fallback model][c-maker]. |
| 07–08/12/2026 | [Project memory][c-memory]; [workflow và agent cấp dự án][c-project]; [skill cấp dự án và host][c-skill]. |
| 22/12/2026 | [Ưu tiên model family thay vì ghim ID model mới][c-family]. |
| 25–26/12/2026 | [Đồng bộ upstream Paseo 0.22.4][c-sync] và [reconcile desktop beta][snapshot]. |

Các mốc trên là commit tiêu biểu, không phải toàn bộ lịch sử dự án. Tôi lấy snapshot main tại commit [7808227][snapshot] để mô tả phần đang có trong source. Những tính năng dưới đây là mô tả từ code và tài liệu, không phải kết quả benchmark hoặc chứng nhận mọi luồng đã được kiểm thử đầy đủ.

```mermaid
flowchart TD
    H["Human"] <--> UI["ALP client / CLI"]
    UI <--> D["ALP daemon"]
    D <--> M["Main session"]
    M --> Q{"Cần điều phối?"}
    Q -->|"Việc nhỏ"| S["Main hoặc một worker"]
    Q -->|"Cần quy trình"| L["Workflow library / Workflow Maker"]
    L --> R["Workflow runner"]
    M --> W["create_worker"]
    R --> P["Worker model resolver"]
    W --> P
    P --> C["Claude worker"]
    P --> X["Codex worker"]
    C --> A["Kết quả và bằng chứng"]
    X --> A
    A --> M
    D --> K["Run state / session / project memory"]
    UI -. "Theo dõi, steer" .-> C
    UI -. "Theo dõi, steer" .-> X
```

*Sơ đồ logic giản lược từ implementation hiện tại; không phải ánh xạ chính xác giao thức mạng.*

### Main và worker là những session có thể theo dõi

Trong [tài liệu UtraCode][udoc] và [prompts.ts][prompts], main được hướng dẫn xử lý trực tiếp việc nhỏ hoặc giao cho một worker không kèm workflow. Công việc cần phân chia có thể sử dụng agent chuyên trách, tra cứu workflow hay chạy script.

Worker là session mà người dùng có thể theo dõi và trao đổi, thay vì chỉ là lời gọi model rồi nhận một đoạn tóm tắt. ALP còn cho phép agent gửi prompt tới nhau qua ID; cách xử lý khi agent đang chạy phụ thuộc khả năng steer/queue/interrupt của provider, như mô tả trong [tài liệu orchestration][orchestration].

Worker UtraCode có giới hạn độ sâu ba tầng. Handoff nên mang theo mục tiêu, phạm vi, quyền hạn và tiêu chí kiểm chứng. Chỉ thông tin cần cho nhiệm vụ mới nên đi xuống worker; khi cần kế thừa hội thoại gần nhất, có cơ chế fork.

### Workflow không nhất thiết là một file Markdown

UtraCode có hai dạng workflow: tài liệu Markdown chứa hướng dẫn và script JavaScript điều phối. Main có thể đọc workflow bằng read_workflow, khởi tạo worker qua create_worker, hoặc chạy script qua run_workflow.

[Workflow runner][runner] sử dụng tiến trình Node riêng và giao tiếp với daemon qua IPC để hạn chế quyền của script điều phối. Run có lưu trạng thái và kết quả; resume có thể sử dụng lại các bước khi cấu hình và đầu vào liên quan còn khớp. Workflow Maker hỗ trợ hình thành workflow mới; prompt hiện tại yêu cầu quyền cho phép từ người dùng khi muốn tạo workflow.

Sandbox của script không đồng nghĩa với toàn bộ worker đều bị cô lập như sandbox ấy. Worker vẫn hoạt động qua provider và quyền tương ứng. Cần phân biệt ràng buộc cứng của runtime với quy tắc trong prompt. Chẳng hạn, cơ chế giới hạn tool theo role hiện khác nhau giữa Claude và Codex; không thể coi một lời dặn trong prompt là một security boundary.

### Chọn model, effort và provider theo nhiệm vụ

[Model resolver][resolver] của UtraCode hiện hỗ trợ Claude và Codex. Nó đọc catalog model khả dụng, kiểm tra cấu hình model/effort, có thể chọn phiên bản theo model family và xử lý fallback trong những điều kiện được hỗ trợ. Điều này khác với danh sách provider rộng hơn mà phần nền ALP có thể kết nối.

[RouteLLM][routing] nghiên cứu việc định tuyến giữa model mạnh và nhẹ hơn nhằm cân bằng chi phí với chất lượng. ALP không triển khai router học từ preference data như bài báo ấy; hiện tại hướng dẫn của UtraCode kết hợp lựa chọn ngữ cảnh của agent với quy tắc và kiểm tra catalog trong runtime.

Theo tôi, bốn chiều thích nghi cần được tách rõ:

| Chiều thích nghi | Câu hỏi |
| --- | --- |
| Workflow | Có cần quy trình không? Tái sử dụng hay tạo mới? |
| Model | Năng lực nào đủ để giải quyết phần việc? |
| Reasoning effort | Cần suy luận sâu đến mức nào? |
| Agent topology | Cần một agent, nhiều worker độc lập hay review tuần tự? |

Model nhỏ không mặc định tốt hơn. Model lớn cũng không mặc định phù hợp hơn. Chọn sai model có thể dẫn tới nhiều lần sửa, làm mất lợi ích tiết kiệm ban đầu.

### Phản biện phải dẫn đến bằng chứng

UtraCode có một ví dụ cụ thể là [plan-redteam.workflow.js][redteam]: chọn từ hai đến bốn reviewer theo quy mô plan, tổng hợp finding và kiểm chứng lại những finding nghiêm trọng, ưu tiên khác provider. Kết quả là đề xuất sửa, không phải tự ý thay đổi plan. Nếu chỉ còn một provider, hệ thống có đường xử lý thay thế và ghi nhận mức độc lập thấp hơn.

Nghiên cứu của Du và cộng sự tại ICML 2024 [multi-agent debate][debate] cho thấy nhiều lượt thảo luận giữa model có thể cải thiện một số bài toán suy luận và độ chính xác. Nhưng [một đánh giá năm 2025][debate-limit] chỉ ra rằng debate không ổn định vượt qua baseline một agent như self-consistency, ngay cả khi dùng thêm compute. Điều đó khiến tôi coi phản biện đa model là phương tiện cần kiểm chứng, không phải công thức tăng chất lượng mặc định.

Reviewer nên được xem yêu cầu gốc, ràng buộc và artifact cần kiểm tra; nên được phép phản bác giả định thiết kế. Finding phải gắn với vị trí code, kịch bản lỗi hoặc test tái hiện khi có thể. Nếu hai model đồng ý nhưng test thất bại, sự đồng thuận không có nghĩa là hệ thống chạy đúng.

### Context được tổ chức theo nhu cầu

ALP hiện có các lớp project, host và bundled asset cho agent/workflow, cùng hệ thống skill cấp project và host. Trong [project memory][memory], index và metadata topic được đưa vào context lúc khởi tạo; nội dung chi tiết được đọc theo nhu cầu. Tương tự, catalog skill đưa tên và mô tả vào context, thay vì luôn nạp toàn bộ nội dung, ngoại trừ những skill được role hay workflow khai báo để nạp trực tiếp.

Đó là một bước thực tế theo hướng just-in-time context, phù hợp với [Effective context engineering for AI agents][context] của Anthropic. Nhưng ALP vẫn có những role, reference và workflow đóng gói sẵn. Việc chúng có thật sự mang lại lợi ích cần được đánh giá định kỳ. Dynamic không có nghĩa là mọi thứ hiện đã tự tối ưu.

Từ kết quả về skill shadowing và gợi ý kiến trúc trong [Thần chú Markdown][markdown], tôi muốn xem xét bước tiến tiếp theo: một lớp discovery chỉ đưa tập skill phù hợp vào phiên thực thi, có quyền trả về kết quả không cần skill. Các tài liệu kiểm tra chuyên sâu có thể được gọi ở phiên audit độc lập; các tiêu chí kiểm tra được bằng máy nên nằm trong build, test và script xác thực thay vì lời cam kết của model.

Đây là hướng thử nghiệm cho ALP, không phải một tính năng router skill độc lập đã được hoàn thiện. Những quy định nghiệp vụ, quyền hạn và giới hạn an toàn vẫn cần được áp dụng trước khi thực thi; không thể trì hoãn kiểm soát bắt buộc đến bước audit.

Tôi cũng muốn phân biệt workflow sinh theo một nhiệm vụ với skill được lưu dài hạn: một workflow tạm thời có thể hữu ích ngay cả khi không đáng lưu vào thư viện. Skill muốn tồn tại qua nhiều phiên cần có bằng chứng sử dụng, người chịu trách nhiệm rà soát và điều kiện đánh giá lại khi model hoặc dự án thay đổi.

## 6. Human-on-the-loop: context sạch cho cả con người

Tôi tự chia trải nghiệm làm việc với AI Agent thành ba mức.

| Cách làm việc | Vai trò của con người | Chi phí đánh đổi |
| --- | --- | --- |
| Human-out-of-the-loop | Đưa mục tiêu, agent tự thực hiện gần như toàn bộ | Khó nắm các quyết định trung gian |
| Human-in-the-loop | Tham gia trực tiếp các điểm quyết định; cách triển khai cực đoan sẽ hỏi mọi phát sinh | Gián đoạn và quá tải thông tin |
| Human-on-the-loop | Nắm luồng công việc, giám sát và can thiệp theo ngoại lệ | Cần observability và quyền kiểm soát thực chất |

Đây là cách tôi diễn giải trong môi trường phát triển phần mềm, không phải thang phân loại phổ quát hay ba nấc tự động hóa bắt buộc phải leo qua. [Parasuraman, Sheridan và Wickens][automation] đã phân tích các mức tự động hóa theo từng loại công việc từ thu thập thông tin đến thực hiện hành động. Một hệ thống có thể tự động nhiều trong khâu thực thi nhưng vẫn cần con người quyết định.

Cách tôi muốn làm việc với ALP bắt đầu từ brainstorm cùng main. Tôi làm rõ mục tiêu, nghiên cứu thuật ngữ chuyên ngành, khảo sát tính năng liên quan và các phương án giải quyết. Main giúp tìm kiếm thông tin, chất vấn những giả định tôi đưa ra. Khi có đủ cơ sở, main lập plan và tôi duyệt.

Sau đó agent có thể tự giao việc, chọn hoặc tạo workflow trong giới hạn được đồng ý, chọn model, trao đổi, triển khai và kiểm chứng lẫn nhau.

```mermaid
flowchart TD
    A["Brainstorm: Human + Main"] --> B["Deep research / discovery"]
    B --> C["Thiết kế và plan"]
    C --> D{"Human duyệt plan"}
    D -->|"Cần chỉnh"| C
    D -->|"Đồng ý"| E["Main điều phối"]
    E --> F["Workers: execute / review / test"]
    F --> G{"Rủi ro mới hoặc vượt phạm vi?"}
    G -->|"Có"| H["Human quyết định / bổ sung context"]
    H --> E
    G -->|"Không"| I["Tổng hợp bằng chứng"]
    I --> J{"Human nghiệm thu"}
    J -->|"Cần sửa"| E
    J -->|"Chấp nhận"| K["Hoàn thành"]
    A -. "Có thể quan sát hoặc can thiệp" .-> F
```

*Quy trình làm việc mục tiêu của tôi. Các điểm duyệt quan trọng giữ nguyên dù phần thực thi được tự động hóa.*

Tôi không muốn mọi agent đều phải chuyển cuộc trao đổi của mình qua tôi. Nếu một worker chỉ cần điều chỉnh một test hoặc hỏi agent khác về một file, chúng nên giải quyết trong phạm vi đã được phân quyền.

Context của con người cũng có giới hạn. Một hệ thống liên tục yêu cầu tôi đọc log, duyệt thao tác nhỏ hoặc chuyển sự chú ý qua nhiều cuộc hội thoại có thể làm tôi mất khả năng tập trung vào thiết kế tổng thể.

Tuy nhiên, Human-on-the-loop chỉ có ý nghĩa khi tôi quan sát được tiến độ, có thể truy ngược quyết định, dừng hoặc điều chỉnh công việc, và được cảnh báo kịp thời khi có rủi ro. Những quyết định như thay đổi kiến trúc, chấp nhận technical debt vì thời gian hoặc nguồn lực, triển khai production hoặc mở rộng phạm vi ảnh hưởng cần được đưa về người chịu trách nhiệm.

Bainbridge đã nêu nghịch lý của tự động hóa từ năm 1983 trong [Ironies of automation][ironies]: càng tự động hóa, trách nhiệm giám sát và xử lý tình huống bất thường của con người càng khó xem nhẹ. Tôi không muốn một hệ thống khiến người sử dụng chỉ giỏi bấm nút bắt đầu.

## 7. Software Engineer nên trở thành Agentic Engineer

Tôi thường nghĩ về kế toán và quản lý kho khi máy tính được đưa vào công việc.

Khi không còn phải tính toán và ghi chép từng con số bằng tay, người làm kế toán vẫn cần hiểu dòng tiền, quy tắc đối chiếu và chịu trách nhiệm về số liệu. Người quản lý kho có thể dùng phần mềm thay vì tổng hợp sổ sách thủ công, nhưng vẫn phải hiểu luồng hàng hóa và xử lý sai lệch.

Đây là một phép liên hệ, không phải dự báo rằng quá trình chuyển dịch của ngành phần mềm sẽ giống hệt các ngành ấy.

Khi AI đảm nhận nhiều phần lập trình hơn, tôi muốn giữ lại hai điều cốt lõi: **nắm được flow xuyên suốt và chịu trách nhiệm về kết quả**.

Tôi muốn làm việc với vai trò kết hợp Project Owner và Solution Architect. Tôi xác định vấn đề cần giải quyết, đánh giá các lựa chọn kỹ thuật, hiểu dòng dữ liệu, xác định rủi ro và chấp nhận những đánh đổi tác động đến sản phẩm. Agent hỗ trợ nghiên cứu và thực thi.

Một người điều phối AI xây dựng được phần mềm nhưng không đủ kiến thức để hiểu, đánh giá và chịu trách nhiệm về phần mềm đó, theo định nghĩa của tôi, chưa phải một Agentic Engineer. Sử dụng agent không thay thế năng lực engineering; nó tạo cơ hội mở rộng phạm vi năng lực ấy.

Tôi cũng không muốn Agentic Engineer chỉ là người hoàn thành nhiều ticket hơn.

Khách hàng thường biết vấn đề mình gặp phải, nhưng có thể chưa hình dung đầy đủ giải pháp cần xây. Một người quản lý muốn hỗ trợ nhiều bộ phận nhưng chưa nắm được từng bộ phận cần dữ liệu gì và đang gặp những khó khăn nào. Nếu tôi lấy yêu cầu ban đầu rồi giao nguyên văn cho AI, tôi có thể xây dựng rất nhanh một sản phẩm chưa giải quyết đúng nhu cầu.

Khi bớt thời gian dành cho implementation, tôi có thêm cơ hội tìm hiểu nghiệp vụ, trao đổi với người dùng, xem xét những yêu cầu chưa được nói ra và phát hiện rủi ro trong tương lai. Nhưng nhìn xa hơn không đồng nghĩa với tự ý xây thêm chức năng: các giải pháp cần được xác nhận cùng khách hàng, cân đối với nguồn lực thực tế và tránh over-engineering.

Giá trị của một Agentic Engineer không chỉ nằm ở số lượng công việc có thể giao cho AI, mà còn nằm ở chất lượng các quyết định mình đưa ra và phạm vi công việc mình có đủ khả năng chịu trách nhiệm.

## 8. ALP sau này: harness của mỗi người

Agentic Engineer là đối tượng đầu tiên của ALP, không phải đối tượng cuối cùng.

Tôi hình dung một dược sĩ muốn dự trù hàng hóa có thể sử dụng ALP để đọc dữ liệu tồn kho, lập bảng theo nhu cầu sử dụng và cảnh báo sai lệch cần kiểm tra. Một người quản lý cửa hàng có thể theo dõi hàng hóa, chuẩn bị kế hoạch nhập hàng. Một sinh viên có thể nghiên cứu và xây dựng đồ án; một giảng viên có thể soạn bài tập, xây dựng tiêu chí đánh giá.

Họ sẽ cần kiến thức, công cụ và quy trình khác nhau. Ngay cả hai người cùng nghề cũng sẽ có cách làm việc khác nhau.

Tôi không muốn ALP chuẩn bị trước hàng trăm workflow theo tất cả ngành nghề ấy. Tôi muốn nó dần học được những đặc điểm công việc của người sử dụng, tìm skill và tool thích hợp, ghi nhớ các quy định đã xác nhận, xây dựng workflow khi cần và loại bỏ thứ không còn hữu ích.

```mermaid
flowchart TD
    U["Người dùng: mục tiêu, quyền hạn, thói quen"] <--> H["Personal adaptive harness"]
    H --> C["Context / memory theo phạm vi"]
    H --> T["Tool và skill discovery"]
    H --> W["Workflow / model / effort routing"]
    C --> X["Thực thi và kiểm chứng"]
    T --> X
    W --> X
    X --> F["Kết quả, phản hồi và đánh giá"]
    F --> G{"Người dùng duyệt thay đổi có tác động"}
    G -->|"Chấp nhận"| H
    G -->|"Không"| X
```

*Kiến trúc tầm nhìn; khả năng tự hình thành và tự đánh giá harness đa ngành chưa phải tính năng đã hoàn thiện.*

Hướng đi này cần được xây cùng những cơ chế kiểm soát cụ thể: bộ nhớ tách theo người và dự án, quyền truy cập tối thiểu, lịch sử thay đổi, xác nhận với dữ liệu nhạy cảm, khả năng xóa thông tin đã ghi nhớ và kiểm chứng workflow trước khi áp dụng lại. Trong công việc dược hay giáo dục, AI hỗ trợ phần việc chứ không thay thế trách nhiệm chuyên môn, phê duyệt hàng hóa hoặc việc học của con người.

Bài học từ phiên bản đầu tiên vẫn còn đó: một hệ thống có khả năng phát triển cũng phải có khả năng quên và tinh giản. Nếu không, một harness cá nhân chỉ là một thư viện khác ngày càng phình to.

## 9. Tôi muốn đo điều gì tiếp theo?

Thử nghiệm giảm 25% thời gian khiến tôi thay đổi cách nghĩ, nhưng chưa phải bằng chứng rằng UtraCode hiệu quả hơn UltraCode hoặc một coding agent nguyên bản.

Tôi muốn ALP có những đánh giá lặp lại được: cùng snapshot code, cùng yêu cầu, cùng tiêu chí nghiệm thu, chạy nhiều lần với agent nguyên bản, cấu hình nhiều skill, workflow cố định và điều phối thích nghi. Cần tách thay đổi model khỏi thay đổi harness bằng các phép so sánh có kiểm soát.

Những chỉ số cần quan tâm không chỉ là pass rate mà còn là thời gian từ yêu cầu đến nghiệm thu, mức tiêu thụ token và chi phí, số lần làm lại, lỗi còn sót, thời gian con người phải tham gia và khả năng truy vết được quyết định. Một workflow dài hơn có thể đáng giá nếu giảm rủi ro nghiêm trọng; một task nhỏ hoàn thành ngay nên được công nhận là lựa chọn tốt.

Tôi chưa có các số liệu đó cho ALP. Đây là hướng đánh giá tôi muốn theo đuổi, không phải kết quả đã công bố.

---

## Kết

Tôi bắt đầu xây dựng ALP vì muốn quan sát và giao việc chéo giữa Claude Code và Codex. Tôi từng nghĩ mình cần nhiều skill và nhiều quy trình hơn, rồi nhận ra chính những thứ đó có thể trở thành gánh nặng. UltraCode giúp tôi nhìn thấy hướng điều phối động; phản biện đa model và Human-on-the-loop giúp tôi định hình cách mình muốn làm việc.

ALP không phải đích đến. Nó là một thử nghiệm để tìm hiểu cách con người và AI có thể cùng phát triển năng lực giải quyết vấn đề.

Tôi không muốn trở thành người chỉ biết giao việc cho AI. Tôi muốn trở thành một kỹ sư có thể giải quyết những bài toán lớn hơn, đưa ra những quyết định tốt hơn và chịu trách nhiệm cho những sản phẩm phức tạp hơn nhờ AI.

Và xa hơn, tôi muốn ALP là một harness có thể thích nghi và phát triển cùng bất kỳ ai đang sử dụng nó.

---

## Tài liệu tham khảo và source code

**Nguồn cảm hứng và tài liệu kỹ thuật**

- Vũ Hoàng Lâm, [Bàn về multi-agent orchestration và mô hình SLP][slp].
- Vũ Hoàng Lâm, [Thần chú Markdown: và cái giá của những chỉ dẫn thừa][markdown] (đối chiếu lại 30/12/2026).
- Anthropic (2024), [Building effective agents][effective].
- Anthropic (2025), [Effective context engineering for AI agents][context].
- Anthropic (28/05/2026), [Introducing dynamic workflows in Claude Code][dynamic].
- Claude Code Docs, [Orchestrate subagents at scale with dynamic workflows][claudedocs] (đối chiếu 30/12/2026).

**Nghiên cứu**

- Li và cộng sự (2026), [SkillsBench: Benchmarking How Well Agent Skills Work Across Diverse Tasks][skillsbench], arXiv:2602.12670.
- Randal S. Olson (12/12/2026), [The Superpowers plugin is probably making your AI coding agent worse][olson].
- Hongwen Song và Song Wei (2026), [More Skills, Worse Agents? Skill Shadowing Degrades Performance When Expanding Skill Libraries][shadowing], arXiv:2605.24050v2.
- Ong và cộng sự (ICLR 2025), [RouteLLM: Learning to Route LLMs from Preference Data][routing].
- Du và cộng sự (ICML 2024), [Improving Factuality and Reasoning in Language Models through Multiagent Debate][debate].
- [If Multi-Agent Debate is the Answer, What is the Question?][debate-limit] (2025), arXiv:2502.08788.
- Parasuraman, Sheridan, Wickens (2000), [A model for types and levels of human interaction with automation][automation].
- Bainbridge (1983), [Ironies of automation][ironies].

**Repository**

- [ALP][alp] và [Paseo][paseo].
- Snapshot ALP tại [7808227][snapshot], 26/12/2026: [UtraCode docs][udoc], [orchestration][orchestration], [prompts][prompts], [workflow runner][runner], [model resolver][resolver], [red-team plan][redteam], [project memory][memory].
- Các mốc commit được liên kết trực tiếp trong phần 5. Sơ đồ là diễn giải logic, không thay thế tài liệu API hoặc kiểm tra runtime.

[slp]: https://vhlam.com/article/agent-orchestration-multi-agent-slp
[markdown]: https://vhlam.com/than-chu
[olson]: https://www.randalolson.com/2026/12/12/superpowers-plugin-coding-agent/
[shadowing]: https://arxiv.org/html/2605.24050v2
[effective]: https://www.anthropic.com/research/building-effective-agents
[context]: https://www.anthropic.com/research/effective-context-engineering-for-ai-agents
[dynamic]: https://claude.com/resources/articles/introducing-dynamic-workflows-in-claude-code
[claudedocs]: https://code.claude.com/docs/en/workflows
[skillsbench]: https://arxiv.org/abs/2602.12670v1
[routing]: https://proceedings.iclr.cc/paper_files/paper/2025/hash/5503a7c69d48a2f86fc00b3dc09de686-Abstract-Conference.html
[debate]: https://proceedings.mlr.press/v235/du24e.html
[debate-limit]: https://arxiv.org/abs/2502.08788v1
[automation]: https://pubmed.ncbi.nlm.nih.gov/11760769/
[ironies]: https://doi.org/10.1016/0005-1098(83)90046-8
[alp]: https://github.com/phucanh08/alp
[paseo]: https://github.com/getpaseo/paseo
[snapshot]: https://github.com/phucanh08/alp/commit/7808227c0773b195d849d49b8c7164b7aa1f201e
[c-main]: https://github.com/phucanh08/alp/commit/3d464b95dfdc43eaecf5a251fdf09a9539faa695
[c-run]: https://github.com/phucanh08/alp/commit/0dc4a84f427e18afc4ddd6def36c2064a2e236f8
[c-maker]: https://github.com/phucanh08/alp/commit/89beeaccfdeb605009c76e0e132a49acb2e35f8e
[c-memory]: https://github.com/phucanh08/alp/commit/ea0c34df06656bb342706b8add0a8e222278c5b7
[c-project]: https://github.com/phucanh08/alp/commit/8e92721d6e69a533c53b1883948b4b0723159c55
[c-skill]: https://github.com/phucanh08/alp/commit/f44592eb101cb2286a743ffc03997dac7db61ec0
[c-family]: https://github.com/phucanh08/alp/commit/b37e3306ec39f4a5dcd1f826b3cc7f5b6fb9ef42
[c-sync]: https://github.com/phucanh08/alp/commit/757c4697ff2a9e6ec3353ae6dce1a72e41d70d42
[udoc]: https://github.com/phucanh08/alp/blob/7808227c0773b195d849d49b8c7164b7aa1f201e/docs/utracode.md
[orchestration]: https://github.com/phucanh08/alp/blob/7808227c0773b195d849d49b8c7164b7aa1f201e/public-docs/orchestration.md
[prompts]: https://github.com/phucanh08/alp/blob/7808227c0773b195d849d49b8c7164b7aa1f201e/packages/server/src/server/utracode/prompts.ts
[runner]: https://github.com/phucanh08/alp/blob/7808227c0773b195d849d49b8c7164b7aa1f201e/packages/server/src/server/utracode/workflow/runner.ts
[resolver]: https://github.com/phucanh08/alp/blob/7808227c0773b195d849d49b8c7164b7aa1f201e/packages/server/src/server/utracode/workflow/model-resolver.ts
[redteam]: https://github.com/phucanh08/alp/blob/7808227c0773b195d849d49b8c7164b7aa1f201e/packages/server/src/server/utracode/assets/workflows/plan-redteam.workflow.js
[memory]: https://github.com/phucanh08/alp/blob/7808227c0773b195d849d49b8c7164b7aa1f201e/docs/project-memory.md
