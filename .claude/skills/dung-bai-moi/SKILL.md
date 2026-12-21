---
name: dung-bai-moi
description: Dựng một bài học mới của lộ trình BrSE (nghiên cứu, viết dữ liệu bài, xuất Word, deploy web app, cập nhật PLAN.md). Dùng khi người học nói "dựng bài tiếp theo", "dựng bài Bxx", "đọc plan rồi làm bài mới", "tạo bài học mới", hoặc yêu cầu sửa, bổ sung nội dung một bài đã có.
---

# Dựng một bài học mới

Kết quả của skill này: một file `content/lessons/Bxx.json` đạt chuẩn, file Word `public/tai-lieu/Bxx.docx`, web app đã deploy có bài mới, và `PLAN.md` đã đánh dấu bài đó.

Người học là người Việt, tiếng Nhật khoảng N3+, đang học để thành BrSE middle. Mọi lời giải thích viết bằng tiếng Việt. Bài phải dùng được ngay trong công việc thật, không viết chung chung.

## Bước 1. Xác định bài cần dựng

1. Đọc `PLAN.md` mục 4. Bài cần dựng là bài người học chỉ định, nếu không thì là bài đầu tiên chưa được tích.
2. Chạy `npm run validate` để chắc dữ liệu hiện tại sạch và mã bài tiếp theo khớp với PLAN.md.
3. Lấy chủ đề của bài trong `content/curriculum.json` (trường `tech` và `jp`). Đây là phạm vi bắt buộc của bài; không tự đổi chủ đề. Nếu thấy lộ trình cần sửa thì nói với người học trước.
4. Không dựng nhảy cóc: nếu bài trước đó chưa có thì dựng bài trước, trừ khi người học yêu cầu rõ.

## Bước 2. Đọc bài mẫu và bối cảnh

1. Đọc `content/lessons/B01.json` để nắm cấu trúc, độ sâu và giọng văn. Đọc `src/lib/types.ts` để nắm kiểu dữ liệu.
2. Đọc bài liền trước để nối mạch (thuật ngữ đã dạy, tình huống dự án đang ở đâu).
3. Chạy `npm run vocab` để xem các từ đã dạy. Bài mới không dạy lại các từ đó trong danh sách từ vựng (vẫn được dùng chúng trong câu ví dụ và hội thoại).
4. Bối cảnh dự án mẫu và nhân vật nằm ở `PLAN.md` mục 5. Vai của người học luôn là ミン, mã vai `M`.

## Bước 3. Nghiên cứu

Không viết từ trí nhớ. Với mỗi bài:

1. Tìm bằng WebSearch, ưu tiên truy vấn tiếng Nhật, cho cả phần kỹ thuật và cách người Nhật thực sự diễn đạt trong tình huống đó (mẫu mail, mẫu tài liệu, cách nói trong họp).
2. Ưu tiên nguồn gốc: IPA, デジタル庁, tài liệu chính thức của sản phẩm (AWS, GitHub, Atlassian, Backlog…), tiêu chuẩn (JSTQB, PMBOK, Scrum Guide), sau đó mới tới blog kỹ thuật uy tín.
3. Kiểm tra thông tin có còn đúng ở thời điểm hiện tại: phiên bản, tên dịch vụ, luật và hướng dẫn mới. Thông tin phụ thuộc thời điểm thì ghi rõ năm trong bài.
4. Điều gì chỉ có một nguồn hoặc các nguồn mâu thuẫn thì kiểm tra thêm; không chắc thì không đưa vào bài.
5. `tech.sources` chỉ ghi các trang đã thực sự mở hoặc được trả về trong kết quả tìm kiếm của phiên này. Không tự nghĩ ra URL.

## Bước 4. Viết `content/lessons/Bxx.json`

Theo đúng cấu trúc của B01. `title` phải trùng với `content/curriculum.json`. `updatedAt` là ngày hôm nay.

### Phần kỹ thuật (`tech`)

- `sections`: 4 đến 6 mục, viết bằng Markdown. Đi từ “vì sao BrSE cần biết” tới “áp dụng thế nào trong việc hằng ngày”. Dùng bảng khi so sánh, dùng ví dụ lấy từ dự án mẫu. Thuật ngữ tiếng Nhật viết kèm cách đọc ở lần xuất hiện đầu, ví dụ `体制図 (たいせいず)`.
- `keyPoints`: 6 đến 8 ý, mỗi ý một câu tự đứng được.
- `exercises`: từ 3 bài, phải là việc làm ra sản phẩm (viết một tài liệu, một câu SQL, một ticket, một mail, xử lý một tình huống), có `hint` và `answer` mẫu đầy đủ. Ít nhất một bài yêu cầu viết hoặc nói tiếng Nhật, ít nhất một bài là tình huống phải ra quyết định.
- Bài kỹ thuật thực hành (SQL, Git, API, Docker…) phải cho người học lệnh và dữ liệu chạy được trên máy cá nhân bằng công cụ miễn phí.

### Yêu cầu riêng theo loại bài (`track`)

Xem `track` của bài trong `content/curriculum.json`. Mọi loại bài đều dùng chung khung dữ liệu và chung ngưỡng kiểm tra; khác nhau ở nội dung phần `tech` và trọng tâm phần tiếng Nhật.

**Bài lập trình (`code`)**. Người học đã làm lập trình viên dưới 2 năm: không dạy lại khái niệm lập trình cơ bản, đi thẳng vào cách làm trong dự án nghiệp vụ. Đích của cả tuyến: tự làm trọn một chức năng từ database, API tới màn hình, có test; đọc, review và debug được code của đội.

- Ngôn ngữ chính là Java và Spring Boot. Trước khi viết, tra tài liệu chính thức (spring.io, docs.oracle.com, tài liệu của thư viện) để dùng đúng bản LTS và bản phát hành ổn định hiện hành; ghi rõ phiên bản trong bài. Không viết API theo trí nhớ.
- Mọi bài lập trình cùng xây một ứng dụng: hệ thống 勤怠管理 của dự án mẫu. Mã nguồn mẫu nằm ở `labs/kintai-app/` trong repo này (tạo ở bài lập trình đầu tiên). Bài sau viết tiếp trên trạng thái code của bài trước; đầu bài ghi rõ điểm xuất phát, cuối bài ghi trạng thái đạt được.
- **Code phải chạy thật**: build, chạy test và chạy thử chức năng trên máy trước khi đưa vào bài. Máy chưa có JDK hoặc công cụ cần thiết thì báo người học, không đưa code chưa chạy vào bài mà không nói rõ.
- `tech.sections`: vì sao BrSE cần tự làm được việc này, thiết kế trước khi code (bám tài liệu thiết kế của các bài trước), từng bước hiện thực kèm code đầy đủ trong khối Markdown có ghi ngôn ngữ, cách chạy và kiểm tra, lỗi hay gặp.
- `tech.exercises`: ít nhất một bài tự viết thêm một phần chức năng (đáp án là code đầy đủ), một bài đọc hoặc sửa một đoạn code có lỗi, một bài giải thích hoặc báo cáo bằng tiếng Nhật về phần vừa làm.
- Phần tiếng Nhật: từ vựng lập trình và thuật ngữ của công nghệ đó bằng tiếng Nhật; hội thoại là trao đổi kỹ thuật thật (giải thích cách hiện thực cho kỹ sư phía khách, nhận xét review, báo cáo điều tra, demo); mail là mail kỹ thuật.
- Bài dùng dịch vụ có tính phí (AWS, LLM API) phải nêu cách làm miễn phí hoặc chi phí ước tính và cách dọn tài nguyên sau khi học.

**Bài công cụ (`tool`)**. Phần `tech` là thao tác thật theo từng bước trên công cụ miễn phí hoặc có sẵn, làm ra một sản phẩm dùng được trong dự án mẫu (một QA表, một sơ đồ, một môi trường chạy được). Tra tên menu, phím tắt và tính năng theo phiên bản hiện hành, kể cả tên giao diện tiếng Nhật của công cụ vì khách dùng bản tiếng Nhật. Phần tiếng Nhật dạy từ chỉ thành phần và thao tác trên công cụ, và cách chỉ dẫn hoặc nhờ người khác thao tác.

**Bài kỹ năng mềm (`soft`)**. Phần `tech` trình bày khung tư duy và cách làm cụ thể, luôn kèm ví dụ trước và sau (một câu trả lời lan man và bản đã sửa, một buổi họp hỏng và cách dẫn lại). Bài tập là tình huống phải tự xử lý, không phải câu hỏi lý thuyết. Phần `tips` và `situations` là trọng tâm: nên nhiều hơn mức tối thiểu. Tránh lời khuyên chung chung; mỗi ý phải gắn với một việc BrSE thật sự gặp.

**Bài nghiệp vụ (`domain`)**. Phần `tech` giải thích nghiệp vụ theo luồng công việc của người dùng hệ thống, kèm quy tắc và ngoại lệ mà hệ thống phải xử lý. Quy định pháp luật và chế độ của Nhật (労働基準法, 36協定, インボイス制度…) phải tra nguồn chính thức (厚生労働省, 国税庁, e-Gov) và ghi năm áp dụng. Bài tập là đọc một yêu cầu nghiệp vụ rồi tìm chỗ thiếu, hoặc chuyển quy tắc nghiệp vụ thành điều kiện xử lý.

### Kinh nghiệm và lưu ý cho BrSE (`tips`)

Người học yêu cầu mỗi bài phải có phần này: làm chủ đề của bài trong dự án thật thì cần chú ý gì, cẩn thận chỗ nào để đạt kết quả tốt nhất.

- Từ 5 mục (bài thường nên có 8 đến 11), mỗi mục gồm `id` (`Bxx-T1`…), `kind`, `title`, `body` và `say` (không bắt buộc).
- `kind`: `"do"` (nên làm), `"caution"` (cẩn thận), `"mistake"` (sai lầm hay gặp). Mỗi bài phải có cả việc nên làm lẫn chỗ dễ vấp; không viết toàn lời khuyên chung chung.
- `title` là một câu ngắn nhớ được. `body` từ 2 đến 4 câu tiếng Việt: chuyện gì xảy ra nếu làm sai, vì sao, và làm cụ thể thế nào. Viết như người đi trước kể lại, gắn với dự án mẫu khi được.
- `say`: câu tiếng Nhật nên dùng đúng lúc đó (`jp` có furigana, `vi`, và `mode` nếu chỉ dùng khi nói hoặc khi viết). Mục nào có câu nói đi kèm thì nên có.
- Nội dung phải bám chủ đề của bài (bài SQL thì là kinh nghiệm khi BrSE đụng tới dữ liệu, bài release thì là kinh nghiệm quanh việc release) và phủ cả hai mặt: việc kỹ thuật và việc giao tiếp với khách, với đội.
- Kinh nghiệm cũng phải được nghiên cứu ở bước 3: tìm bài viết của người làm BrSE, PM offshore, công ty offshore (truy vấn kiểu `ブリッジSE 注意点`, `オフショア開発 失敗 原因`, `<chủ đề của bài> 失敗例`). Nguồn đã dùng ghi vào `tech.sources`. Không bịa “chuyện thật” và không gán số liệu không có nguồn.
- Không lặp lại `tech.keyPoints`: `keyPoints` là kiến thức cần nhớ, `tips` là cách hành xử trong thực tế.

### Phần tiếng Nhật (`jp`)

- `vocab`: từ 35 từ, là từ thật sự xuất hiện trong chủ đề của bài. `word` không có furigana, `reading` viết bằng kana, `example` là câu công việc tự nhiên có furigana. Dùng `note` cho chỗ dễ nhầm (đọc sai, dễ dùng sai).
- `grammar`: từ 4 mẫu, chọn mẫu phục vụ đúng chức năng giao tiếp của bài (nhờ vả, xin lỗi, báo cáo, đề xuất, từ chối…). Mỗi mẫu có ý nghĩa, cách dùng (khi nào dùng, khi nào không) và từ 2 ví dụ.
- `similar` (**cách nói đồng nghĩa**; người học yêu cầu rõ điều này và đã siết lại định nghĩa):
  - Với **mỗi** từ vựng và **mỗi** mẫu ngữ pháp, tự hỏi: người Nhật còn cách nào khác để nói đúng ý này không? Có thì liệt kê vào `similar`, mỗi mục gồm `jp` (có furigana), `note` (không bắt buộc) và `mode` (không bắt buộc).
  - **Chỉ đưa vào hai loại**: (1) cách nói thay thế được cho nhau trong cùng câu mà nghĩa không đổi; (2) cách nói cùng nghĩa nhưng khác mức độ lịch sự, trang trọng. Phép thử: thay vào câu ví dụ của từ đó, câu vẫn đúng và vẫn cùng ý.
  - **Không đưa vào**: từ khác nghĩa, nghĩa rộng hơn hoặc hẹp hơn, từ chỉ cùng chủ đề, từ đối nghĩa, cặp dễ nhầm. Ví dụ với 納品 thì 提出, 引き渡し, リリース đều không phải đồng nghĩa; với 仕様 thì 要件 không phải đồng nghĩa. Người học đã nói rõ: khác nhau thì bỏ qua.
  - `note`: loại (1) thì bỏ trống (người học hiểu không ghi gì là thay thế được hoàn toàn); loại (2) thì ghi ngắn gọn khác nhau về mức độ lịch sự: lịch sự hơn, thân mật hơn, dùng trong nội bộ, dùng với khách.
  - Gồm cả: từ Hán, từ thuần Nhật và từ katakana cùng nghĩa (確認・確かめる・チェック); cách viết tắt (MTG); cặp nói và viết (御社・貴社).
  - Không có từ đồng nghĩa thật thì bỏ trống. Không đặt chỉ tiêu số lượng và không thêm từ cho đủ số; `validate` chỉ nhắc khi cả bài có quá ít để soát lại.
- `mode` (**chỉ dùng khi nói hoặc chỉ dùng khi viết**; người học yêu cầu rõ điều này):
  - Quy ước với người học: **không ghi gì nghĩa là dùng được cả khi nói lẫn khi viết**. Vì vậy mọi từ, mẫu ngữ pháp, mẫu câu và mục `similar` chỉ dùng được ở một phía đều **bắt buộc** phải có `mode`: `"spoken"` (chỉ khi nói: họp, điện thoại, gặp trực tiếp) hoặc `"written"` (chỉ khi viết: mail, tài liệu, chat).
  - Ví dụ `spoken`: 御社, câu hỏi lại khi nghe không kịp (もう一度おっしゃっていただけますでしょうか). Ví dụ `written`: 貴社, 〜いただけますと幸いです, 下記のとおり, 添付にて, cách viết tắt như MTG. (ご査収ください chủ yếu gặp trong mail nhưng cũng được dùng khi nói điện thoại, nên không gắn `written`.)
  - **Có `mode` thì bắt buộc có `counterpart`** (người học yêu cầu rõ): cách diễn đạt cùng ý ở phía còn lại, viết bằng tiếng Nhật có furigana. Mục `spoken` thì `counterpart` là cách viết; mục `written` thì `counterpart` là cách nói. Ví dụ: 御社 → `counterpart` là 貴社; 〜いただけますと幸いです → 〜いただけますでしょうか; với cả một câu thì viết lại cả câu. `validate` báo lỗi nếu thiếu. Áp dụng cho `vocab`, `grammar`, `phrases`, từng mục `similar` và `tips[].say`.
  - Chỉ gắn `mode` khi **bản thân cách nói** không dùng được ở phía kia. Câu chỉ gắn với hoàn cảnh (câu mở đầu buổi họp, câu mời xem màn hình) mà viết ra vẫn không sai thì không gắn; nếu không tìm được `counterpart` hợp lý thì đó là dấu hiệu mục ấy không nên có `mode`.
  - Soát cả `phrases`: câu nào có từ hoặc mẫu chỉ nói (御社, おっしゃって…) hay chỉ viết (貴社, 幸いです…) thì gắn `mode` và viết `counterpart`.
  - Với mail: trường `writtenOnly` liệt kê các cách nói chỉ dùng khi viết có trong mail đó, mỗi mục gồm `jp` (trích đúng như trong mail), `spoken` (khi nói thì diễn đạt thế nào) và `note` (không bắt buộc). Mail nào cũng phải soát mục này.
  - Không chắc một cách nói có bị giới hạn hay không thì tra cứu trước khi gắn nhãn; không gắn theo cảm giác.
- `phrases`: từ 15 câu nói sẵn, chia `group` theo tình huống, tên nhóm dạng `日本語 — Tiếng Việt`.
- `dialogues`: từ 2 hội thoại, mỗi hội thoại từ 8 lượt lời, người học (`you`) có ít nhất 3 lượt. Yêu cầu:
  - Tình huống cụ thể trong dự án mẫu, có mục đích rõ và có ít nhất một chỗ khó (khách hỏi vặn, không đồng ý, hỏi điều chưa biết, tin xấu).
  - Lời của ミン thể hiện cách xử lý đúng của một BrSE middle, dùng lại từ vựng và ngữ pháp của bài.
  - Trong hội thoại phải có chỗ ミン giải thích nội dung kỹ thuật của bài bằng tiếng Nhật.
  - `notes`: 2 đến 4 ý phân tích vì sao nói như vậy.
  - Tùy chủ đề, thay hội thoại nói bằng trao đổi chat hoặc đọc to một mail là được, nhưng mỗi bài phải có ít nhất một hội thoại nói.
- `situations` (**tình huống xử lý**): từ 3 tình huống ngắn, khác với các hội thoại, mỗi tình huống là một khoảnh khắc khó mà BrSE phải phản ứng ngay. Gồm `context` (bối cảnh, có thể trích lời khách bằng tiếng Nhật có furigana), `approach` (2 đến 4 bước xử lý đúng), `model` (1 đến 3 câu trả lời mẫu) và `avoid` (câu người mới hay nói sai, kèm lý do). Chọn tình huống đúng chủ đề kỹ thuật và chức năng giao tiếp của bài.
- `mails` (**mẫu viết mail**): từ 1 mail hoàn chỉnh gắn với chủ đề của bài (bài về báo cáo thì mail báo cáo, bài về sự cố thì mail báo sự cố…). Gồm `situation`, `subject` và `subjectVi`, `body` (mỗi phần tử là một dòng hoặc một đoạn, có bản dịch: 宛名, lời chào, nội dung, lời kết, chữ ký) và `points` (ghi chú về cấu trúc và cách diễn đạt). Trong mail dùng văn viết: 貴社, 〜いただけますと幸いです, 〜申し上げます. Bài mà kênh chính là chat thì thêm một mail vẫn bắt buộc, có thể thêm mẫu tin nhắn chat như một mail thứ hai (ghi rõ trong `title`).
- `practice`: từ 15 câu. Câu `choice` kiểm tra cách đọc, nghĩa, kính ngữ và kiến thức kỹ thuật, luôn có `explain`. Ít nhất 5 câu `write` yêu cầu nói/viết câu tiếng Nhật trong tình huống.

### Cú pháp furigana (bắt buộc ở mọi câu tiếng Nhật trong `jp`)

- `漢字[かんじ]`: chuỗi kanji liền nhau rồi tới cách đọc trong ngoặc vuông. Okurigana để ngoài: `申[もう]し上[あ]げます`.
- `{3月|さんがつ}`: dùng khi phần gốc không chỉ gồm kanji.
- Số đi với trợ từ đếm: chỉ gắn furigana cho phần kanji, ví dụ `3名[めい]`, `10時[じ]`.
- Mọi kanji đều phải có furigana; `npm run validate` sẽ báo lỗi nếu thiếu.

### Chuẩn tiếng Nhật

- Kính ngữ đúng vai: nói về phía mình dùng khiêm nhường ngữ, không gắn さん cho người cùng công ty; nói về khách dùng tôn kính ngữ. ミン tự xưng `私[わたくし]`.
- Cách đọc phải đúng theo ngữ cảnh: 行[おこな]う và 行[い]く, 後[のち]ほど và 後[あと]で, 方[かた] và 方[ほう], 本日[ほんじつ], 明日[あす] trong công việc.
- Câu phải là câu người Nhật trong ngành IT thực sự dùng. Không dịch từng chữ từ tiếng Việt. Tránh lạm dụng させていただく.
- Bản dịch tiếng Việt tự nhiên, giữ đúng mức độ lịch sự.

### Bài checkpoint

Bài có `"checkpoint": true` trong lộ trình không dạy kiến thức mới. Phần kỹ thuật là một đề bài tổng hợp có tiêu chí tự chấm; phần tiếng Nhật có từ 3 hội thoại dài nối tiếp nhau thành một câu chuyện, từ 3 tình huống xử lý và 1 mail tổng hợp, từ vựng là các từ quan trọng nhất của phần đó (được lặp lại từ các bài trước), bài tập ôn phủ toàn bộ phần. Ngưỡng kiểm tra của bài checkpoint nằm trong `scripts/validate.mjs`.

## Bước 5. Tự soát trước khi chạy kiểm tra

Đọc lại toàn bộ bài một lượt với vai người học và trả lời:

- Học xong phần tiếng Nhật, người học có tự nói được về đúng chủ đề kỹ thuật này với khách không? Nếu thiếu từ hay mẫu câu nào để làm việc đó thì bổ sung.
- Có câu tiếng Nhật nào nghe như dịch máy, sai kính ngữ, sai cách đọc không? Đọc thầm từng câu hội thoại.
- Rà lại từng mục `similar`: thay vào câu ví dụ có còn đúng và cùng ý không? Không thì bỏ. Còn từ đồng nghĩa thật nào thông dụng mà chưa có không?
- Rà lại từng từ, mẫu ngữ pháp, mẫu câu: cái nào chỉ dùng khi nói hoặc chỉ dùng khi viết mà chưa có `mode`? Người học sẽ hiểu mọi thứ không có nhãn là dùng được cả hai. Mục nào có `mode` thì `counterpart` có đúng là cách người Nhật diễn đạt ý đó ở phía còn lại không?
- Phần `tips` có đúng là điều một BrSE làm chủ đề này cần được dặn trước không, hay chỉ là lời khuyên chung chung dùng cho bài nào cũng được?
- Mỗi con số, tên dịch vụ, quy định trong phần kỹ thuật có nguồn trong `tech.sources` hoặc là kiến thức nền chắc chắn không?
- Bài tập có làm được với những gì bài đã dạy không? Đáp án mẫu có đúng không?

## Bước 6. Kiểm tra, xuất tài liệu, build

```
npm run check
```

Lệnh này chạy lần lượt: kiểm tra dữ liệu, xuất Word cho mọi bài, cập nhật PLAN.md, build web app. Có lỗi thì sửa dữ liệu rồi chạy lại cho tới khi sạch. Không hạ ngưỡng trong `validate.mjs` để cho qua.

File Word chỉ gồm phần để học thuộc: từ vựng (kèm cách nói đồng nghĩa và nhãn chỉ nói / chỉ viết), ngữ pháp, mẫu câu, hội thoại. Người học đã yêu cầu **không** đưa phần kỹ thuật và bài tập ôn vào file Word; kinh nghiệm BrSE, tình huống, mail và bài tập học trên web app.

Nếu máy có Word hoặc LibreOffice và có điều kiện, mở thử `public/tai-lieu/Bxx.docx` để xem furigana và bảng hiển thị đúng.

## Bước 7. Commit, push, xác nhận deploy

Người học đã đồng ý từ trước: dựng xong bài thì commit và push thẳng vào `main`.

```
git add -A
git commit -m "Thêm bài Bxx: <tên bài>"
git push
gh run watch --repo anhhoang00374/brse-training --exit-status
```

Repo thuộc tài khoản cá nhân `anhhoang00374`. Push đi qua bí danh SSH `github.com-personal` đã cấu hình sẵn trong remote `origin`; không đổi remote và không đổi tài khoản đang đăng nhập của `gh` (repo public nên `gh run watch` đọc được bằng tài khoản nào cũng được).

Sau khi workflow xong, kiểm tra trang web đã có bài mới (địa chỉ ở `PLAN.md` mục 7). Deploy lỗi thì đọc log bằng `gh run view --log-failed`, sửa rồi push lại.

## Bước 8. Báo lại cho người học

Ngắn gọn, bằng tiếng Việt:

- Bài vừa dựng và những gì bài có (số từ, số mục kinh nghiệm, số hội thoại, số tình huống, số mail, số bài tập).
- Link trang bài học và đường dẫn file Word.
- Gợi ý chia thời gian học cho 2 đến 3 ngày.
- Bài tiếp theo trong lộ trình.
- Điều gì chưa kiểm chứng được hoặc bước nào không chạy được thì nói rõ.

## Khi sửa hoặc bổ sung một bài đã có

Sửa trực tiếp file bài đó, cập nhật `updatedAt`, giữ nguyên `id` của các mục cũ (tiến độ của người học gắn với `id`), mục mới dùng số thứ tự kế tiếp. Sau đó chạy từ bước 6.

## Khi cần sửa khung (web app, script, cấu trúc dữ liệu)

Thay đổi cấu trúc dữ liệu phải cập nhật đồng thời: `src/lib/types.ts`, `scripts/validate.mjs`, `scripts/build-docs.mjs`, phần hiển thị trong `src/pages/`, bài mẫu B01 và file này. Không đổi khóa lưu tiến độ trong `src/lib/store.ts` vì sẽ làm mất tiến độ của người học.
