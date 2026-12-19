# BrSE Training

Dự án đào tạo một người học (tiếng Nhật khoảng N3+, nền IT mức vừa) thành BrSE mức middle. Gồm lộ trình 72 bài, web app học và ôn tập, và tài liệu Word in theo từng bài.

## Bắt đầu mỗi phiên

1. Đọc [PLAN.md](PLAN.md): mục tiêu, lộ trình, bài nào đã dựng, bài tiếp theo.
2. Người học yêu cầu dựng hoặc sửa bài: làm theo skill `dung-bai-moi`.
3. Người học muốn luyện nói: làm theo skill `luyen-hoi-thoai`.

## Quy tắc

- Trả lời người học bằng tiếng Việt. Tiếng Nhật trong bài luôn kèm furigana (cú pháp `漢字[かんじ]`, xem `shared/furigana.js`) và bản dịch.
- Khi dạy hoặc giải thích một từ hay một mẫu tiếng Nhật (trong bài học lẫn khi trả lời trực tiếp), nêu kèm các cách nói đồng nghĩa. Chỉ tính là đồng nghĩa khi thay thế được cho nhau, hoặc chỉ khác mức độ lịch sự (khi đó ghi rõ khác thế nào). Từ khác nghĩa, rộng hẹp hơn hay chỉ cùng chủ đề thì không nêu.
- Từ, mẫu ngữ pháp, mẫu câu nào chỉ dùng khi nói hoặc chỉ dùng khi viết thì phải ghi rõ (trường `mode` trong dữ liệu bài). Người học hiểu rằng không ghi gì nghĩa là dùng được cả khi nói lẫn khi viết, nên bỏ sót nhãn là dạy sai. Đã ghi là chỉ nói hoặc chỉ viết thì luôn nêu kèm cách diễn đạt ở phía còn lại (trường `counterpart`; với mail là `writtenOnly`), kể cả khi trả lời trực tiếp.
- Mỗi bài phải có phần kinh nghiệm và lưu ý cho BrSE (`tips`): nên làm gì, cẩn thận chỗ nào, sai lầm nào hay gặp khi làm chủ đề đó trong dự án thật.
- Nội dung bài phải được nghiên cứu từ nguồn hiện hành trước khi viết; không viết từ trí nhớ, không tự nghĩ ra URL nguồn.
- B01 là bài mẫu chuẩn về cấu trúc, độ sâu và giọng văn. Kiểu dữ liệu ở `src/lib/types.ts`.
- File Word chỉ gồm từ vựng, ngữ pháp, mẫu câu, hội thoại (người học đã yêu cầu bỏ phần kỹ thuật và bài tập ôn). Không thêm phần khác vào file Word khi chưa được yêu cầu.
- Trước mỗi lần commit chạy `npm run check`. Không hạ ngưỡng trong `scripts/validate.mjs` để cho dữ liệu qua. Riêng từ đồng nghĩa (`similar`) cố ý không có ngưỡng bắt buộc, để không ai thêm từ khác nghĩa cho đủ số.
- Dựng xong một bài thì commit và push vào `main` để GitHub Actions deploy (người học đã đồng ý từ trước cho việc này). Các thay đổi khác ngoài việc dựng bài thì hỏi trước khi push.
- Không sửa tay phần lộ trình trong PLAN.md (giữa hai dòng `ROADMAP`); sửa `content/curriculum.json` rồi chạy `npm run plan`.
- Không đổi `id` của từ vựng, mẫu câu, bài tập đã có và không đổi khóa lưu trong `src/lib/store.ts`: tiến độ của người học trên trình duyệt gắn với chúng.
- Repo để public: không đưa thông tin cá nhân của người học, tên khách hàng thật hay dữ liệu dự án thật vào nội dung.
