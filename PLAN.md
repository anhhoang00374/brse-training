# Kế hoạch đào tạo BrSE Middle

File này là điểm bắt đầu của mọi phiên làm việc. Đọc file này là biết: mục tiêu, lộ trình, đã dựng tới bài nào, và phải làm gì để dựng bài tiếp theo.

## 1. Cách dùng trong một phiên mới

Người học chỉ cần nói một trong các câu sau:

| Muốn | Nói với Claude |
|---|---|
| Dựng bài tiếp theo | “Đọc PLAN.md rồi dựng bài tiếp theo” |
| Dựng một bài cụ thể | “Dựng bài B15” |
| Luyện nói với khách giả lập | “Luyện hội thoại bài B03” |
| Sửa hoặc bổ sung một bài | “Bài B02 thêm hội thoại về …” |
| Xem đang ở đâu | “Tôi đang học tới đâu rồi?” (xem mục 4 bên dưới và trang Tiến độ của web app) |

Quy trình dựng bài nằm trong skill `dung-bai-moi` ([.claude/skills/dung-bai-moi/SKILL.md](.claude/skills/dung-bai-moi/SKILL.md)). Luyện nói nằm trong skill `luyen-hoi-thoai` ([.claude/skills/luyen-hoi-thoai/SKILL.md](.claude/skills/luyen-hoi-thoai/SKILL.md)).

## 2. Người học và đích đến

- **Xuất phát**: tiếng Nhật khoảng N3+, nền tảng IT mức vừa.
- **Nhịp học**: khoảng 3 giờ mỗi ngày; mỗi bài 2 đến 3 ngày (khoảng 7 giờ); toàn lộ trình 72 bài, khoảng 6 tháng.
- **Đích**: BrSE mức middle, đáp ứng yêu cầu tuyển dụng của doanh nghiệp offshore Nhật – Việt.
- **Hướng chuyên sâu đã chọn**: hệ thống nghiệp vụ web, Cloud/AWS, AI/生成AI; giao tiếp với khách trong mọi tình huống (mail, họp, cảm ơn, xin lỗi, nhờ vả, xin đổi lịch release, xử lý khiếu nại).
- **Ngôn ngữ bài học**: giải thích bằng tiếng Việt; tiếng Nhật luôn kèm furigana và bản dịch.

Chuẩn đầu ra middle (dùng để soát nội dung từng bài và các bài checkpoint):

| Năng lực | Làm được khi kết thúc lộ trình |
|---|---|
| Giao tiếp | Tự chủ trì họp định kỳ, tự xử lý Q&A, báo tin xấu kèm phương án, viết mail chuẩn không cần người sửa |
| Tài liệu | Đọc, dịch, viết và review 要件定義書, 基本設計書, 詳細設計書, テスト仕様書, 議事録, 障害報告書 |
| Kỹ thuật | Hiểu kiến trúc web, API, DB, cloud; tự điều tra bằng SQL, log, DevTools, Postman; giải thích nguyên nhân cho khách |
| Quản lý | Ước lượng, lập lịch, theo dõi tiến độ, quản lý rủi ro và thay đổi cho đội 5 đến 10 người |
| Chất lượng | Thiết kế và review test, báo cáo chất lượng, phân tích nguyên nhân gốc và phòng tái diễn |
| Công cụ và AI | Thành thạo ticket, chat, Git, CI/CD ở mức đọc hiểu và điều phối; dùng AI để làm nhanh hơn một cách an toàn |

## 3. Khung của một bài học

Mỗi bài là một file `content/lessons/Bxx.json`, luôn có đủ ba phần và theo đúng bài mẫu **B01**:

1. **Kỹ thuật**: lý thuyết chia mục, phần “Cần nhớ”, ít nhất 3 bài tập thực hành có gợi ý và đáp án mẫu, nguồn tham khảo.
2. **Kinh nghiệm và lưu ý cho BrSE** (từ 5 mục): nên làm gì, cẩn thận chỗ nào, sai lầm nào hay gặp khi làm chủ đề của bài trong dự án thật; mục nào được thì kèm câu tiếng Nhật nên dùng.
3. **Tiếng Nhật** gắn với đúng chủ đề kỹ thuật đó:
   - Từ vựng (từ 35 từ trở lên, có cách đọc, nghĩa, câu ví dụ, và các cách nói đồng nghĩa: chỉ những cách thay thế được, hoặc chỉ khác mức độ lịch sự).
   - Ngữ pháp và cách diễn đạt (từ 4 mẫu, mỗi mẫu kèm các cách nói thay thế được).
   - Nhãn “chỉ dùng khi nói” / “chỉ dùng khi viết” cho mọi từ, mẫu, câu bị giới hạn, kèm cách diễn đạt ở phía còn lại; không có nhãn nghĩa là dùng được cả hai.
   - Mẫu câu nói sẵn theo nhóm tình huống (từ 15 câu).
   - Hội thoại tình huống với khách (từ 2 hội thoại, mỗi hội thoại từ 8 lượt lời). Đây là trọng tâm.
   - Tình huống xử lý (từ 3 tình huống: bối cảnh, cách xử lý, câu mẫu, câu nên tránh).
   - Mẫu viết mail (từ 1 mail hoàn chỉnh có ghi chú cấu trúc).
   - Bài tập ôn (từ 15 câu, trong đó ít nhất 5 câu nói/viết).

Từ một file bài học, hệ thống tự sinh ra:

- Trang bài học trên web app (9 tab).
- Trang Học tiếng Nhật: thẻ từ vựng, thẻ mẫu câu, bài tập gõ đáp án (từ vựng và mẫu câu, kiểm tra từng câu hoặc tất cả), nhập vai hội thoại, xử lý tình huống, viết mail; chọn theo bài và lọc theo đã thuộc / chưa thuộc.
- File Word để in (`public/tai-lieu/Bxx.docx`): chỉ gồm từ vựng, ngữ pháp, mẫu câu và hội thoại. Phần kỹ thuật, kinh nghiệm BrSE, tình huống, mail và bài tập ôn học trên web app.

Bài **checkpoint** ở cuối mỗi phần không dạy kiến thức mới mà kiểm tra tổng hợp: bài tập lớn, hội thoại dài nhiều tình huống, từ vựng ôn lại.

## 4. Lộ trình và tiến độ

Phần dưới đây do `npm run plan` tự cập nhật từ `content/curriculum.json` và các bài đã có. Không sửa tay phần nằm giữa hai dòng đánh dấu; muốn đổi lộ trình thì sửa `content/curriculum.json`.

<!-- ROADMAP:START -->
**Đã dựng 1/72 bài.** Bài tiếp theo cần dựng: **B02 — Vòng đời phát triển và các công đoạn**.

Ô đã tích là bài đã có dữ liệu, tài liệu Word và đã deploy. Tiến độ học của người học nằm trong web app (trang Tiến độ).

### Phần 01: Nhập môn BrSE và nền tảng giao tiếp công việc (1/7)

Mục tiêu: Hiểu vai trò BrSE, bức tranh dự án offshore và làm chủ các kênh giao tiếp hằng ngày: chào hỏi, chat, báo cáo, mail, họp.

- [x] **B01 BrSE và mô hình dự án offshore** _(dựng 2026-12-19)_
  - Kỹ thuật: Vai trò BrSE, mô hình offshore, hợp đồng 請負・準委任・ラボ型, sơ đồ thể chế dự án (体制図)
  - Tiếng Nhật: Tự giới thiệu, chào hỏi trong buổi kickoff, giải thích thể chế và vai trò của mình
- [ ] **B02 Vòng đời phát triển và các công đoạn**
  - Kỹ thuật: Waterfall, V-model, Agile; các công đoạn 要件定義→設計→製造→テスト→リリース và sản phẩm bàn giao (成果物) của từng công đoạn
  - Tiếng Nhật: Giải thích công đoạn, xác nhận phạm vi phụ trách (担当範囲) và sản phẩm bàn giao
- [ ] **B03 Công cụ dự án và cách viết ticket**
  - Kỹ thuật: Backlog, Jira, Redmine, Slack, Teams, Chatwork; viết ticket và comment chuẩn, quản lý trạng thái
  - Tiếng Nhật: Chat công việc: báo việc, xác nhận, trả lời nhanh, nhờ xem ticket
- [ ] **B04 報連相, nhật báo và tuần báo**
  - Kỹ thuật: Nguyên tắc 報告・連絡・相談, 結論ファースト, cấu trúc 日報・週報, báo cáo tin xấu sớm
  - Tiếng Nhật: Nền tảng kính ngữ (尊敬語・謙譲語・丁寧語), クッション言葉, báo cáo tiến độ bằng miệng
- [ ] **B05 Business mail chuẩn Nhật**
  - Kỹ thuật: Cấu trúc mail, 件名, 宛名, To/CC/BCC, chữ ký, quy tắc trả lời và đính kèm
  - Tiếng Nhật: Mail nhờ vả (依頼), cảm ơn (お礼), xác nhận đã nhận (受領連絡)
- [ ] **B06 Họp online và biên bản họp**
  - Kỹ thuật: Chuẩn bị agenda, điều hành họp, viết 議事録, theo dõi 決定事項 và 宿題 (action item)
  - Tiếng Nhật: Mở đầu và kết thúc họp, hỏi lại khi không nghe rõ (聞き返し), xác nhận lại nội dung
- [ ] **B07 Checkpoint 1: Buổi kickoff giả lập** `checkpoint`
  - Kỹ thuật: Tổng ôn phần 1: tự dựng thể chế, kế hoạch liên lạc và quy tắc dự án cho một dự án mẫu
  - Tiếng Nhật: Đóng vai trọn buổi kickoff, viết mail sau họp và biên bản họp

### Phần 02: Yêu cầu, Q&A và thay đổi đặc tả (0/6)

Mục tiêu: Lấy yêu cầu từ khách, hỏi làm rõ đặc tả đúng cách và kiểm soát thay đổi.

- [ ] **B08 要件定義: yêu cầu chức năng và phi chức năng**
  - Kỹ thuật: 機能要件, 非機能要件, 業務フロー, As-Is/To-Be, 要件定義書
  - Tiếng Nhật: Hearing yêu cầu (ヒアリング): hỏi mở, hỏi sâu, tóm tắt lại ý khách
- [ ] **B09 Quản lý Q&A với khách**
  - Kỹ thuật: QA表 và 課題管理表, cách viết câu hỏi có phương án đề xuất, hạn trả lời, mức ưu tiên
  - Tiếng Nhật: Hỏi xác nhận đặc tả bằng văn bản, nhắc trả lời (催促) một cách lịch sự
- [ ] **B10 Thiết kế màn hình**
  - Kỹ thuật: 画面一覧, 画面遷移図, wireframe, 画面項目定義 (loại, số ký tự, bắt buộc, giá trị mặc định)
  - Tiếng Nhật: Giải thích màn hình, hạng mục, thao tác và chuyển màn hình
- [ ] **B11 Use case, user story và tiêu chí nghiệm thu**
  - Kỹ thuật: ユースケース, ユーザーストーリー, 受入基準, phạm vi (スコープ) trong và ngoài
  - Tiếng Nhật: Thống nhất nhận thức (認識合わせ): 「〜という認識で合っていますでしょうか」
- [ ] **B12 Quản lý thay đổi đặc tả**
  - Kỹ thuật: 仕様変更, 変更要求, 影響調査, ước lượng bổ sung, 変更管理表
  - Tiếng Nhật: Trao đổi thay đổi đặc tả, từ chối khéo và đề xuất phương án thay thế (代替案)
- [ ] **B13 Checkpoint 2: Từ hearing đến chốt đặc tả** `checkpoint`
  - Kỹ thuật: Tổng ôn phần 2: lập QA表, màn hình và tiêu chí nghiệm thu cho một chức năng mẫu
  - Tiếng Nhật: Đóng vai buổi hearing, buổi trả lời Q&A và buổi thương lượng thay đổi đặc tả

### Phần 03: Nền tảng web và tài liệu thiết kế (0/8)

Mục tiêu: Hiểu hệ thống web hoạt động thế nào và đọc, viết, review được 基本設計書 và 詳細設計書.

- [ ] **B14 Web hoạt động thế nào**
  - Kỹ thuật: Client-server, HTTP/HTTPS, request/response, status code, cookie, session, cache
  - Tiếng Nhật: Giải thích cơ chế cho khách không chuyên kỹ thuật, mô tả lỗi theo status code
- [ ] **B15 Frontend và DevTools**
  - Kỹ thuật: HTML/CSS/JavaScript, SPA, dùng DevTools (Console, Network) để điều tra lỗi
  - Tiếng Nhật: Báo cáo hiện tượng lỗi màn hình: 事象, 再現手順, 期待結果, 発生環境
- [ ] **B16 Backend và kiến trúc ứng dụng**
  - Kỹ thuật: Kiến trúc 3 tầng, MVC, framework (Spring Boot, Laravel, Node.js), đọc hiểu luồng xử lý trong code
  - Tiếng Nhật: Giải thích luồng xử lý (処理フロー) và phân chia trách nhiệm giữa các tầng
- [ ] **B17 基本設計書**
  - Kỹ thuật: Cấu trúc 基本設計書, 機能一覧, システム構成図, 外部設計, quy trình review
  - Tiếng Nhật: Review tài liệu: nhận chỉ ra lỗi (レビュー指摘) và trả lời từng mục
- [ ] **B18 詳細設計書**
  - Kỹ thuật: 処理詳細, シーケンス図, フローチャート, バリデーション, メッセージ一覧
  - Tiếng Nhật: Giải thích logic, điều kiện rẽ nhánh và trường hợp ngoại lệ
- [ ] **B19 Đọc, dịch và viết tài liệu thiết kế**
  - Kỹ thuật: Văn phong 設計書 (である調, 〜すること), bảng thuật ngữ (用語集), dịch Nhật↔Việt không sai nghĩa
  - Tiếng Nhật: Văn viết kỹ thuật: 〜とする, 〜の場合, 〜に基づき, 〜を除く, 以上・以下・未満・超
- [ ] **B20 Xác thực và phân quyền**
  - Kỹ thuật: Login, session và JWT, OAuth 2.0, OpenID Connect, SSO, MFA, role và permission
  - Tiếng Nhật: Giải thích quyền hạn, hỏi yêu cầu bảo mật của khách
- [ ] **B21 Checkpoint 3: Viết và bảo vệ tài liệu thiết kế** `checkpoint`
  - Kỹ thuật: Tổng ôn phần 3: viết 基本設計 và 詳細設計 cho một chức năng mẫu
  - Tiếng Nhật: Đóng vai buổi review thiết kế với khách, trả lời chỉ ra lỗi

### Phần 04: Cơ sở dữ liệu và SQL (0/6)

Mục tiêu: Đọc được thiết kế DB, tự viết SQL để điều tra dữ liệu và giải thích kết quả cho khách.

- [ ] **B22 RDB và thiết kế dữ liệu**
  - Kỹ thuật: Bảng, khóa chính, khóa ngoại, ER図, chuẩn hóa (正規化), テーブル定義書
  - Tiếng Nhật: Giải thích cấu trúc dữ liệu và quan hệ giữa các bảng
- [ ] **B23 SQL 1: truy vấn dữ liệu**
  - Kỹ thuật: SELECT, WHERE, ORDER BY, JOIN, GROUP BY, HAVING, hàm tổng hợp
  - Tiếng Nhật: Nhận và xác nhận yêu cầu trích xuất dữ liệu (データ抽出依頼)
- [ ] **B24 SQL 2: cập nhật và điều tra dữ liệu**
  - Kỹ thuật: Subquery, window function, INSERT/UPDATE/DELETE, transaction, quy trình sửa dữ liệu an toàn
  - Tiếng Nhật: Báo cáo kết quả điều tra dữ liệu (調査結果報告), xin phép sửa dữ liệu production
- [ ] **B25 Hiệu năng database**
  - Kỹ thuật: Index, 実行計画, N+1, slow query, khóa (ロック) và deadlock
  - Tiếng Nhật: Giải thích nguyên nhân chậm và phương án xử lý (対策)
- [ ] **B26 Batch, CSV và chuyển đổi dữ liệu**
  - Kỹ thuật: バッチ処理, CSV取込・出力, 文字コード (UTF-8, Shift_JIS), データ移行, マスタデータ
  - Tiếng Nhật: Trao đổi về chuyển đổi dữ liệu, xin dữ liệu test, xác nhận định dạng file
- [ ] **B27 Checkpoint 4: Điều tra dữ liệu thực tế** `checkpoint`
  - Kỹ thuật: Tổng ôn phần 4: điều tra một sự cố dữ liệu trên database mẫu bằng SQL
  - Tiếng Nhật: Viết báo cáo điều tra và trình bày bằng lời cho khách

### Phần 05: API và tích hợp hệ thống (0/5)

Mục tiêu: Đọc viết được đặc tả API, tự test API và điều phối tích hợp với hệ thống bên ngoài.

- [ ] **B28 REST API và đặc tả API**
  - Kỹ thuật: REST, JSON, method, endpoint, API仕様書, OpenAPI (Swagger), versioning
  - Tiếng Nhật: Giải thích đặc tả giao diện (I/F仕様), hỏi về từng hạng mục dữ liệu
- [ ] **B29 Test API và đọc log**
  - Kỹ thuật: Postman, curl, đọc log ứng dụng, tìm nguyên nhân từ request và response
  - Tiếng Nhật: Gửi yêu cầu hỗ trợ (問い合わせ) cho bên cung cấp API, báo lỗi kèm bằng chứng
- [ ] **B30 Tích hợp hệ thống ngoài**
  - Kỹ thuật: Webhook, batch và file連携, message queue, timeout, retry, 冪等性
  - Tiếng Nhật: Họp điều chỉnh đặc tả tích hợp giữa nhiều bên (連携仕様の調整)
- [ ] **B31 Xử lý lỗi và thiết kế log**
  - Kỹ thuật: Phân loại lỗi, エラーハンドリング, ログ設計, thông báo lỗi cho người dùng
  - Tiếng Nhật: Giải thích nguyên nhân lỗi cho khách không chuyên kỹ thuật
- [ ] **B32 Checkpoint 5: Điều phối một tích hợp API** `checkpoint`
  - Kỹ thuật: Tổng ôn phần 5: viết API仕様 và kịch bản test cho một tích hợp mẫu
  - Tiếng Nhật: Đóng vai họp ba bên, viết mail hỏi đặc tả và báo lỗi

### Phần 06: Git và quy trình phát triển (0/5)

Mục tiêu: Nắm quy trình làm việc với mã nguồn, review, bàn giao và cách làm Agile với khách Nhật.

- [ ] **B33 Git và chiến lược nhánh**
  - Kỹ thuật: Commit, branch, merge, rebase, Git flow, GitHub flow, tag và release
  - Tiếng Nhật: Giải thích cách vận hành nhánh (ブランチ運用) và quy tắc commit
- [ ] **B34 Pull request và code review**
  - Kỹ thuật: Quy trình PR, viết mô tả PR, xử lý conflict, nguyên tắc review
  - Tiếng Nhật: Nhờ review (レビュー依頼), đọc và trả lời comment review bằng tiếng Nhật
- [ ] **B35 Chất lượng mã nguồn và bàn giao**
  - Kỹ thuật: コーディング規約, static analysis, 成果物 và 納品物, 納品手順, 検収
  - Tiếng Nhật: Liên lạc bàn giao (納品連絡), mail bàn giao và xin nghiệm thu
- [ ] **B36 Agile và Scrum với khách Nhật**
  - Kỹ thuật: Sprint, product backlog, planning, daily, review, retrospective, velocity
  - Tiếng Nhật: Daily scrum, demo trong sprint review, họp retrospective bằng tiếng Nhật
- [ ] **B37 Checkpoint 6: Một sprint trọn vẹn** `checkpoint`
  - Kỹ thuật: Tổng ôn phần 6: chạy thử một sprint trên repository mẫu, từ ticket đến PR và bàn giao
  - Tiếng Nhật: Đóng vai daily, sprint review và mail bàn giao

### Phần 07: Test và quản lý chất lượng (0/7)

Mục tiêu: Thiết kế và review được test, báo cáo chất lượng theo cách khách Nhật mong đợi, phân tích nguyên nhân gốc.

- [ ] **B38 Các mức test và kế hoạch test**
  - Kỹ thuật: 単体・結合・総合・受入テスト, テスト計画書, テスト観点, môi trường test
  - Tiếng Nhật: Giải thích phạm vi và phương châm test (テスト方針)
- [ ] **B39 Thiết kế test**
  - Kỹ thuật: 同値分割, 境界値分析, デシジョンテーブル, 状態遷移, テスト仕様書 và テストケース
  - Tiếng Nhật: Review test case với khách, giải thích lý do chọn trường hợp test
- [ ] **B40 Quản lý lỗi**
  - Kỹ thuật: 障害票 (bug report), 重要度 và 優先度, vòng đời bug, phân loại nguyên nhân
  - Tiếng Nhật: Báo bug, trao đổi “lỗi hay đặc tả” (仕様か不具合か)
- [ ] **B41 Chỉ số chất lượng và báo cáo chất lượng**
  - Kỹ thuật: バグ密度, テスト密度, 信頼度成長曲線, 品質報告書, tiêu chí kết thúc test
  - Tiếng Nhật: Trình bày báo cáo chất lượng trong họp, trả lời câu hỏi chất vấn
- [ ] **B42 Phân tích nguyên nhân và phòng tái diễn**
  - Kỹ thuật: なぜなぜ分析, 直接原因 và 根本原因, 再発防止策, 横展開
  - Tiếng Nhật: Xin lỗi (お詫び) và giải trình phương án phòng tái diễn
- [ ] **B43 Hỗ trợ UAT và nghiệm thu**
  - Kỹ thuật: 受入テスト支援, xử lý phản hồi UAT, 検収, 契約不適合 và bảo hành
  - Tiếng Nhật: Hướng dẫn khách test, xin nghiệm thu (検収依頼), xử lý phản hồi
- [ ] **B44 Checkpoint 7: Bảo vệ chất lượng trước khách** `checkpoint`
  - Kỹ thuật: Tổng ôn phần 7: lập test case, báo cáo chất lượng và なぜなぜ分析 cho một bản phát hành mẫu
  - Tiếng Nhật: Đóng vai họp báo cáo chất lượng và buổi giải trình lỗi nghiêm trọng

### Phần 08: Quản lý dự án và đàm phán (0/8)

Mục tiêu: Ước lượng, lập kế hoạch, theo dõi tiến độ và xử lý các tình huống khó với khách: trễ hạn, đổi lịch release, khiếu nại.

- [ ] **B45 Ước lượng**
  - Kỹ thuật: WBS, 工数 và 人月, phương pháp ước lượng, バッファ, 前提条件, 見積書
  - Tiếng Nhật: Trình bày và giải thích căn cứ ước lượng, trả lời khi khách ép giảm
- [ ] **B46 Lập kế hoạch và lịch trình**
  - Kỹ thuật: ガントチャート, マイルストーン, クリティカルパス, phụ thuộc giữa các việc
  - Tiếng Nhật: Trình bày lịch trình, thống nhất hạn (期限) và mốc bàn giao
- [ ] **B47 Theo dõi tiến độ và họp định kỳ**
  - Kỹ thuật: 進捗報告書, 定例会, EVM cơ bản, phát hiện chậm trễ sớm
  - Tiếng Nhật: Điều hành 定例会, báo cáo chậm tiến độ (遅延報告) kèm phương án bù
- [ ] **B48 Quản lý rủi ro và vấn đề**
  - Kỹ thuật: リスク管理表, 課題管理, mức độ ảnh hưởng, kế hoạch ứng phó, エスカレーション
  - Tiếng Nhật: Báo rủi ro sớm, xin quyết định từ khách, leo thang vấn đề
- [ ] **B49 Đổi lịch release và điều chỉnh phạm vi**
  - Kỹ thuật: Phân tích phương án (lùi lịch, cắt phạm vi, tăng người), tác động và điều kiện kèm theo
  - Tiếng Nhật: Xin lùi lịch release (リスケ), xin lỗi, đề xuất phương án và thuyết phục
- [ ] **B50 Truyền đạt cho đội offshore**
  - Kỹ thuật: Truyền đạt đặc tả cho dev, chống lệch nhận thức (認識齟齬), khác biệt văn hóa làm việc Nhật Việt
  - Tiếng Nhật: Thông dịch hai chiều trong họp, diễn đạt lại ý khách cho rõ
- [ ] **B51 Xử lý khiếu nại và tình huống khó**
  - Kỹ thuật: クレーム対応 theo bước, ghi nhận, phân tích, đề xuất; giữ quan hệ lâu dài
  - Tiếng Nhật: Tiếp nhận khiếu nại, xin lỗi nhiều mức độ, từ chối, thương lượng
- [ ] **B52 Checkpoint 8: Dự án trễ hạn** `checkpoint`
  - Kỹ thuật: Tổng ôn phần 8: lập lại kế hoạch và báo cáo cho một dự án mẫu đang chậm
  - Tiếng Nhật: Đóng vai báo cáo chậm tiến độ, xin lùi lịch và xử lý phản ứng của khách

### Phần 09: Cloud, AWS và vận hành (0/9)

Mục tiêu: Hiểu hạ tầng cloud đủ để trao đổi với khách và đội hạ tầng, chủ trì được release và xử lý sự cố.

- [ ] **B53 Hạ tầng cơ bản và các môi trường**
  - Kỹ thuật: Server, mạng, DNS, HTTPS, load balancer, môi trường 開発・検証・本番
  - Tiếng Nhật: Giải thích cấu hình môi trường (環境構成), xin cấp quyền truy cập
- [ ] **B54 AWS cốt lõi**
  - Kỹ thuật: EC2, RDS, S3, VPC, IAM, CloudFront, Lambda, đọc インフラ構成図
  - Tiếng Nhật: Giải thích sơ đồ hạ tầng, trao đổi về chi phí và cấu hình
- [ ] **B55 Container và Docker**
  - Kỹ thuật: Image, container, Dockerfile, docker compose, ECS và Fargate
  - Tiếng Nhật: Giải thích môi trường phát triển và khác biệt giữa các môi trường
- [ ] **B56 CI/CD**
  - Kỹ thuật: Pipeline, GitHub Actions, build, test tự động, blue-green và rolling deploy
  - Tiếng Nhật: Giải thích luồng deploy (デプロイフロー) và điều kiện để deploy
- [ ] **B57 Quy trình release**
  - Kỹ thuật: リリース計画書, リリース手順書, リハーサル, 切り戻し, リリース判定
  - Tiếng Nhật: Thông báo release, báo bắt đầu và hoàn thành thao tác, xin phê duyệt
- [ ] **B58 Giám sát và vận hành bảo trì**
  - Kỹ thuật: 監視, alert, log, SLA và SLO, バックアップ, 運用保守 và 問い合わせ対応
  - Tiếng Nhật: Trả lời yêu cầu hỗ trợ từ khách, báo cáo vận hành định kỳ
- [ ] **B59 Xử lý sự cố production**
  - Kỹ thuật: 初動対応, 一次報告, 暫定対応 và 恒久対応, 障害報告書
  - Tiếng Nhật: Liên lạc khẩn qua điện thoại và chat, báo cáo sự cố kèm xin lỗi
- [ ] **B60 Bảo mật cơ bản**
  - Kỹ thuật: OWASP Top 10, 脆弱性診断, 個人情報保護, ISMS và Pマーク
  - Tiếng Nhật: Trao đổi yêu cầu bảo mật, báo cáo sự cố an toàn thông tin
- [ ] **B61 Checkpoint 9: Đêm release và sự cố** `checkpoint`
  - Kỹ thuật: Tổng ôn phần 9: lập リリース手順書 và 障害報告書 cho một hệ thống mẫu
  - Tiếng Nhật: Đóng vai đêm release và cuộc gọi khẩn khi production gặp sự cố

### Phần 10: AI và 生成AI trong dự án (0/6)

Mục tiêu: Dùng AI để làm việc nhanh hơn một cách an toàn và tham gia được dự án tích hợp LLM.

- [ ] **B62 Nền tảng LLM**
  - Kỹ thuật: Token, context window, prompt, hallucination, các dòng model và cách chọn
  - Tiếng Nhật: Giải thích 生成AI cho khách, nói về khả năng và giới hạn
- [ ] **B63 AI trong công việc BrSE**
  - Kỹ thuật: Dùng AI để đọc code, dịch tài liệu, viết 議事録, review, tạo test case; kiểm tra lại kết quả
  - Tiếng Nhật: Trao đổi quy tắc dùng AI (AI利用ルール) và thông tin mật với khách
- [ ] **B64 AI coding agent trong phát triển**
  - Kỹ thuật: Claude Code, GitHub Copilot, Cursor; quy trình làm việc với agent, review mã do AI sinh, bảo mật
  - Tiếng Nhật: Giải thích cách đội dùng AI và cách đảm bảo chất lượng
- [ ] **B65 Dự án tích hợp LLM**
  - Kỹ thuật: RAG, embedding, vector database, agent, tool use, MCP, kiến trúc tham khảo
  - Tiếng Nhật: Hearing yêu cầu dự án AI, giải thích kiến trúc
- [ ] **B66 PoC, đánh giá và quản trị AI**
  - Kỹ thuật: PoC, 精度評価, chi phí, ガバナンス, AI事業者ガイドライン, rủi ro pháp lý
  - Tiếng Nhật: Đề xuất PoC (提案), báo cáo kết quả đánh giá
- [ ] **B67 Checkpoint 10: Đề xuất một tính năng AI** `checkpoint`
  - Kỹ thuật: Tổng ôn phần 10: thiết kế và ước lượng một tính năng RAG cho hệ thống nghiệp vụ
  - Tiếng Nhật: Đóng vai buổi đề xuất và trả lời lo ngại của khách về AI

### Phần 11: Hoàn thiện mức middle (0/5)

Mục tiêu: Chủ động đề xuất, xử lý trọn vẹn dự án từ đầu đến cuối và sẵn sàng cho phỏng vấn BrSE middle.

- [ ] **B68 Đề xuất và thuyết trình**
  - Kỹ thuật: Cấu trúc 提案書, 改善提案, trình bày số liệu, slide kiểu Nhật
  - Tiếng Nhật: Thuyết trình (プレゼン), trả lời hỏi đáp sau thuyết trình
- [ ] **B69 Điện thoại, onsite và giao tiếp ngoài công việc**
  - Kỹ thuật: 電話応対, đến thăm khách (訪問), danh thiếp, ăn uống với khách (会食)
  - Tiếng Nhật: Nghe gọi điện thoại, chào hỏi khi gặp trực tiếp, trò chuyện xã giao (雑談)
- [ ] **B70 Thông dịch họp nâng cao**
  - Kỹ thuật: 逐次通訳 nội dung kỹ thuật, ghi chú khi dịch, xử lý khi không hiểu hoặc dịch sai
  - Tiếng Nhật: Kỹ thuật tóm ý, diễn đạt lại, xin thời gian xác nhận
- [ ] **B71 Capstone 1: Dự án từ đầu đến cuối** `checkpoint`
  - Kỹ thuật: Mô phỏng một dự án: yêu cầu, thiết kế, ước lượng, test, release
  - Tiếng Nhật: Chuỗi tình huống liên tục với khách xuyên suốt dự án
- [ ] **B72 Capstone 2: Hồ sơ và phỏng vấn BrSE** `checkpoint`
  - Kỹ thuật: Viết 職務経歴書, tự đánh giá năng lực theo khung middle, kế hoạch học tiếp
  - Tiếng Nhật: Phỏng vấn (面接) vị trí BrSE: giới thiệu kinh nghiệm, trả lời tình huống
<!-- ROADMAP:END -->

## 5. Dự án mẫu dùng xuyên suốt

Hội thoại và bài tập của mọi bài dùng chung bối cảnh này để người học quen nhân vật và tình huống. Tất cả là giả định.

- **Dự án**: 勤怠管理システム刷新プロジェクト (làm mới hệ thống quản lý chấm công), hợp đồng ラボ型開発 (準委任契約).
- **Khách hàng**: 株式会社あおぞら商事, 情報システム部.
  - 佐藤 (部長, 責任者): quyết đoán, quan tâm thời hạn và chi phí.
  - 田中 (担当者, 窓口): tỉ mỉ, hay hỏi chi tiết đặc tả.
- **Bên phát triển**: VNテック (Việt Nam), 6 người.
  - フォン (PM).
  - **ミン (BrSE): vai của người học**, mã vai trong dữ liệu là `M`.
  - 3 developer, 1 tester.
- **Quy ước**: chat dự án là kênh chính; họp định kỳ thứ Ba 15:00 giờ Nhật; giờ hỗ trợ 10:00 đến 19:00 giờ Nhật.
- Khi bài cần nhân vật khác (bên thứ ba cung cấp API, người dùng cuối, cấp trên của 佐藤…) thì thêm nhân vật mới trong bài đó và ghi rõ trong phần tình huống.

## 6. Cấu trúc dự án

```
PLAN.md                     file này
CLAUDE.md                   quy tắc làm việc cho Claude trong dự án
content/curriculum.json     lộ trình: các phần, các bài, chủ đề từng bài
content/lessons/Bxx.json    nội dung từng bài (B01 là bài mẫu)
public/tai-lieu/Bxx.docx    tài liệu Word để in, sinh tự động
shared/furigana.js          cú pháp furigana dùng chung
scripts/validate.mjs        kiểm tra dữ liệu (npm run validate)
scripts/build-docs.mjs      xuất Word (npm run docs)
scripts/sync-plan.mjs       cập nhật mục 4 của file này (npm run plan)
scripts/list-vocab.mjs      liệt kê từ vựng đã dạy (npm run vocab)
src/                        web app React + Vite
.github/workflows/deploy.yml   tự deploy lên GitHub Pages khi push vào main
.claude/skills/             skill dựng bài và luyện hội thoại
```

Lệnh hay dùng:

| Lệnh | Tác dụng |
|---|---|
| `npm run check` | Kiểm tra dữ liệu, xuất Word, cập nhật PLAN.md, build web app. Chạy trước mỗi lần commit |
| `npm run dev` | Chạy web app trên máy tại http://localhost:5173 |
| `npm run vocab` | Liệt kê từ vựng đã dạy ở các bài trước, để bài mới không lặp |

## 7. Web app và deploy

<!-- DEPLOY:START -->
- **Web app**: https://anhhoang00374.github.io/brse-training/
- **Mã nguồn**: https://github.com/anhhoang00374/brse-training (public), tài khoản GitHub cá nhân `anhhoang00374`.
- **Remote git**: `git@github.com-personal:anhhoang00374/brse-training.git`. `github.com-personal` là bí danh SSH trên máy này trỏ tới khóa của tài khoản cá nhân; không đổi sang `github.com` vì khóa mặc định thuộc tài khoản khác.
- **Tài liệu Word của một bài**: `public/tai-lieu/Bxx.docx` trên máy, hoặc nút “Tải tài liệu Word để in” trong trang bài học.
<!-- DEPLOY:END -->

- Push vào nhánh `main` là GitHub Actions tự build và deploy, không cần token hay file env.
- Tiến độ học (phần đã xong, từ đã thuộc, bài làm) lưu trên trình duyệt của từng thiết bị. Trang Tiến độ có nút tải và nhập file sao lưu để chuyển sang thiết bị khác.

## 8. Các quyết định đã chốt

- 2026-12-19: nhịp học 3 giờ/ngày; deploy GitHub Pages (repo public); tiến độ lưu trên trình duyệt; chuyên sâu Web 業務システム, Cloud/AWS, AI/生成AI; nhấn mạnh giao tiếp tình huống với khách.
- 2026-12-19: mỗi lần dựng xong một bài thì commit và push thẳng vào `main` để deploy ngay, không cần hỏi lại.
- 2026-12-20: cải tiến web app do người học yêu cầu cũng deploy luôn sau khi kiểm tra xong, không cần hỏi lại.
- 2026-12-19, góp ý của người học sau bài B01:
  - Từ vựng và ngữ pháp nào có cách nói trùng nghĩa, gần nghĩa thì phải liệt kê luôn, kèm khác biệt, để biết nhiều cách diễn đạt.
  - File Word bỏ phần kiến thức kỹ thuật và bài tập ôn; chỉ giữ từ vựng, ngữ pháp, mẫu câu, hội thoại.
  - Phần ôn tập tiếng Nhật trên app có thêm hội thoại, tình huống xử lý và mẫu viết mail; mỗi bài mới phải có dữ liệu cho cả ba.
- 2026-12-19, góp ý lần hai của người học (thay cho ý đầu tiên của lần trước):
  - Từ đồng nghĩa phải thực sự thay thế được cho nhau, hoặc chỉ khác mức độ lịch sự. Từ khác nghĩa, gần nghĩa nhưng dùng khác thì bỏ, không liệt kê.
  - Từ, mẫu câu chỉ dùng khi nói hoặc chỉ dùng khi viết thì phải ghi rõ. Không ghi gì nghĩa là dùng được cả khi nói lẫn khi viết.
  - Mỗi bài phải có phần kinh nghiệm và lưu ý cho BrSE: cần chú ý gì, cẩn thận chỗ nào để đạt kết quả tốt nhất.
- 2026-12-19, góp ý lần ba: chỗ nào ghi chỉ dùng khi nói hoặc chỉ dùng khi viết thì phải nêu luôn chuyển sang văn viết hoặc văn nói sẽ diễn đạt thế nào.
