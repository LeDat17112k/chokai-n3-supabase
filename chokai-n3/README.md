# Chōkai · Luyện nghe JLPT N3

## Chạy trên máy cá nhân

Cài Node.js 24 LTS, giải nén và bấm đúp `START-WINDOWS.cmd`. Trên macOS hoặc Linux, chạy `node server/start.mjs` trong thư mục đã giải nén rồi mở <http://localhost:8787>.

- Bản này chạy bằng Node.js và SQLite. Bạn có thể học và chấm bài mà không cần đăng nhập ChatGPT.
- Thư mục `data/` được tạo tự động và giữ tiến độ riêng cho bản tự chạy. Sao lưu thư mục khi đã dừng server, hoặc xuất bản sao từ mục **Ôn lại**.
- Nếu muốn mang tiến độ hiện có từ trang ChatGPT Sites sang, dùng **Xuất bản sao tiến độ** bên trang hiện tại và **Nhập bản sao** trong bản tự chạy một lần.
- Audio tích hợp đã nằm trong thư mục `dist/client/media/`. Riêng track 31–58 của Speed Master đề 2 vẫn phát trực tuyến từ SoundCloud hoặc YouTube.

## Dùng chung tiến độ giữa hai máy

Cả hai máy cần mở cùng một máy chủ Chōkai. Nếu mỗi máy mở một bản chạy riêng trên `localhost`, mỗi bản có cơ sở dữ liệu SQLite riêng. Mặc định, máy chủ chỉ nhận kết nối từ chính máy đang chạy.

Khi tự vận hành cho nhiều máy, đặt `CHOKAI_HOST`, `CHOKAI_PASSWORD` và tùy chọn `CHOKAI_PORT` trên máy chủ. Tên người dùng là `chokai`. Dùng HTTPS khi truy cập qua mạng, bằng chứng chỉ riêng (`CHOKAI_TLS_CERT` và `CHOKAI_TLS_KEY`) hoặc proxy HTTPS. Nếu proxy và máy chủ Chōkai ở cùng máy, có thể giữ Chōkai trên loopback và đặt `CHOKAI_TRUST_PROXY=1` để nhận giao thức HTTPS do proxy cung cấp. Bản tự chạy có một hồ sơ học tập dùng chung cho chủ máy.

## Mã nguồn

- `dist/client/` chứa HTML, CSS, JavaScript và tài liệu học.
- `server/start.mjs` chạy bản riêng. `server/worker.mjs` và `server/build.mjs` dùng khi triển khai bản ChatGPT Sites.
- `drizzle/` chứa cấu trúc cơ sở dữ liệu. Bản xuất không chứa tiến độ cá nhân, mật khẩu hoặc thông tin đăng nhập.

## Đưa lên Vercel và đồng bộ qua Supabase

Bản Vercel dùng Supabase Auth và Postgres. Bản chạy riêng vẫn dùng SQLite, theo hướng dẫn trên.

### 1. Tạo cơ sở dữ liệu và tài khoản

1. Tạo một project riêng trên [Supabase](https://supabase.com/dashboard). Mở **SQL Editor → New query**, dán toàn bộ nội dung `supabase/001_learning_progress.sql` rồi bấm **Run**.
2. Vào **Authentication → Users → Add user → Create new user**. Tạo email và mật khẩu học của bạn, bật **Auto Confirm User** nếu có và sao chép **User UID** sau khi tạo. Trang chỉ cho phép UID này đăng nhập. Dùng cùng tài khoản trên cả hai máy. Vì đây là project riêng, có thể tắt đăng ký công khai trong cấu hình Auth sau khi tạo tài khoản.
3. Trong **Connect** hoặc **Project Settings → API Keys**, lấy **Project URL** và **Publishable key** bắt đầu bằng `sb_publishable_`. Giữ mật khẩu tài khoản trong trình quản lý mật khẩu.

### 2. Kết nối GitHub và Vercel

1. Mở thư mục có `vercel.json` bằng GitHub Desktop, tạo repo tại đây và chọn **Keep this code private** khi bấm **Publish repository**. Repo cần chứa cả `api/`, `dist/client/`, `server/` và `supabase/`. Giữ `data/` và các file `.env` riêng tư.
2. Trước khi deploy repo có PDF và audio, bật **Vercel Authentication → All Deployments** ở **Deployment Protection** để cả link chính cũng yêu cầu đăng nhập. Chế độ riêng tư của GitHub chỉ áp dụng cho repo.
3. Trong Vercel, chọn **Add New → Project → Import** repo. Chọn **Other** và giữ **Root Directory** ở gốc repo. `vercel.json` đã đặt thư mục xuất là `dist/client` và bỏ qua bước build. Nếu bạn cập nhật repo Vercel cũ, kiểm tra cấu hình cũ giữ **Root Directory** ở gốc, **Output Directory** là `dist/client` và **Build Command** trống.
4. Trong **Environment Variables**, đặt ba biến dưới đây cho **Production**. Chỉ bật thêm **Preview** nếu muốn bản preview dùng chung tiến độ với bản chính. Nếu thêm biến sau khi deploy, hãy **Redeploy**.

| Biến | Giá trị |
| --- | --- |
| `SUPABASE_URL` | Project URL, ví dụ `https://<project-ref>.supabase.co` |
| `SUPABASE_PUBLISHABLE_KEY` | Publishable key bắt đầu bằng `sb_publishable_` |
| `CHOKAI_SUPABASE_USER_ID` | User UID của tài khoản đã tạo |

### 3. Kiểm tra và chuyển tiến độ cũ

- Đăng nhập trên máy A, làm thử một câu rồi đợi thanh bên báo **Đã đồng bộ**. Mở cùng URL Vercel trên máy B, đăng nhập cùng tài khoản rồi thử **Học tiếp**.
- Để mang tiến độ từ bản ChatGPT Sites sang, dùng **Ôn lại → Xuất bản sao tiến độ** ở trang cũ và **Ôn lại → Nhập bản sao** trên trang Vercel một lần. Các buổi học tiếp theo tự đồng bộ.
- Nếu đăng nhập được nhưng tiến độ chỉ báo lưu trên máy, kiểm tra SQL đã chạy trong đúng project Supabase và ba biến đã được áp dụng cho lần deploy hiện tại.

## Luyện đọc N3

Mở **Luyện đọc** trong thanh điều hướng. Chọn sách, tuần hoặc dạng bài, rồi chuyển trang bằng hai nút mũi tên hoặc danh sách số trang. Các số hiển thị là số trang PDF.

- Bấm từ tiếng Nhật trong phần chữ nhận dạng để tra và lưu vào **Ôn lại**. Nếu chữ khó đọc, có biểu đồ hoặc cần xem bố cục, dùng **Xem trang gốc** hoặc **Mở PDF gốc**.
- Các bài đã đối chiếu đáp án có nút **Nộp bài**. Trang khác cho lưu lựa chọn và mở đáp án gốc để tự kiểm tra. Đồng hồ của Speed Master chạy xuyên các trang trong cùng một bài.
- Tiến độ đọc, từ đã lưu và bài đang mở đồng bộ cùng dữ liệu luyện nghe. Bản này dùng bảng Supabase hiện có.
- File Speed Master bắt đầu ở phần bài đọc đoạn ngắn và thiếu bài 9, 10 của phần này. Giữ số bài theo sách gốc.

## Focus Mode — luyện quyết đoán

Bật trực tiếp thanh **Focus Mode** ở đầu bài có đáp án, không cần tạo tài khoản mới.
- Đọc hiểu (Shin Kanzen, Speed Master, Sō-Matome) và các bài nghe trắc nghiệm: sau khi chọn đủ đáp án, có 3 giây để đổi ý hoặc giữ lại; sau khi chấm, có 10 giây chữa bài trước khi sang bài chưa nộp tiếp theo cùng sách/mục.
- Câu nghe ở chế độ Thi thử không tự nộp; đề mô phỏng có thể tự chuyển câu nhưng vẫn phải nộp đề thủ công. Các bài tự đánh giá hoặc chọn nhiều trường không tự nộp.
- Dùng **Tạm dừng**, **Giữ lại** hoặc **Nộp ngay/Bài tiếp ngay**. Bộ đếm chờ khi audio đang phát, tab bị ẩn hoặc có hộp thoại. Không phục hồi bộ đếm khi tải lại.
- Thống kê lần chọn đầu, kết quả cuối và số lần đổi đáp án được lưu cùng tiến độ của bài; thao tác làm lại bắt đầu lượt đo mới. Thiết lập bật/tắt lưu riêng trên từng trình duyệt.

Kiểm thử không cần cài thư viện: chạy `node --test tests/focus.test.mjs` ở thư mục này.

## Giai đoạn 7–14 (31/12/2026)

- **Kho đề**: tích hợp danh mục nghe từ kho HTML người dùng lưu, 33 kỳ (32 kỳ được ghi nhận có nguồn nghe, 1 kỳ chỉ có nguồn đáp án) và 896 ô theo dõi theo khung 28 ô/kỳ. 111 mốc tham khảo từ kho gốc trong 4 kỳ; mã nguồn không lưu URL hoặc ID nguồn riêng; không xác nhận nội dung/đáp án khi chưa nhập tài liệu. Bộ lọc theo năm, phần, trạng thái, lựa chọn và đánh dấu ôn được lưu cùng tiến độ.
- **Nhập tài liệu riêng**: chọn kỳ → Nhập tài liệu riêng → Nhập JSON hoặc audio. JSON theo mẫu trong giao diện, `period` dạng YYYY-MM, `part` 1–5, `number` thứ tự trong phần hoặc `index` từ 0, `answer` là 1–4, `start/end` tính bằng giây, các trường văn bản tùy chọn. Tệp max 2 MB; audio max 150 MB. Dữ liệu gốc chỉ lưu IndexedDB trên thiết bị, không tải audio hoặc lời thoại lên GitHub/Supabase; chỉ lựa chọn/trạng thái/đáp án đã dùng chấm được đồng bộ. Mốc nguồn tham khảo không dùng để cắt MP3 tự động vì có thể khác thời lượng.
- **Nghe thông minh**: phát đoạn có mốc nhập, lặp 1/2/3/∞, đặt A/B và lưu mốc theo câu, tốc độ và lùi 3 giây; bài nghe giáo trình có nút câu trước/sau trong trình nghe câu. Không tự phát bài mới để tránh lỗi autoplay Safari.
- **Kiểm tra tài liệu**: kiểm kê dữ liệu OCR 458 trang, 183 bài đọc/403 câu đã có đáp án. Báo cáo phân biệt lớp chữ đã có, lớp chữ đã đối chiếu, hướng dẫn và nguồn giải thích; không phải chứng nhận OCR chính xác 100%. Đánh dấu lại tài liệu còn nghi ngờ. Furigana dùng chung thiết lập toàn web cho các token có dữ liệu, không tự đoán cách đọc còn thiếu.
- **Ôn sai**: gom câu sai đã chấm của giáo trình và kho đề; trạng thái tự đánh dấu chưa chấm không tính vào độ chính xác. Hẹn ôn 1/3/7/14/30 ngày, hoặc ôn hôm nay, mở lại bài/câu đúng vị trí.
- **Thống kê**: tỷ lệ đúng có đáp án, từng sách và dạng câu hỏi, ưu tiên dạng có ít nhất 3 lượt chấm; dữ liệu Focus Mode lần đầu/cuối và lần đổi đáp án. Không suy diễn điểm thang 180.
- **Mô phỏng**: hai chế độ nghe–đọc (mini 20+15 phút hoặc 70+40 phút), lấy câu được chấm từ giáo trình hiện có, không bật Focus Mode/chữa bài trong lượt, có lịch sử và tổng kết điểm thô. N3 chính thức còn phần từ vựng 30 phút và ngữ pháp trong phần 70 phút; bản này không giả lập phần chưa có dữ liệu. Xem https://www.jlpt.jp/e/guideline/testsections.html.
- **Mobile**: thanh điều hướng dưới cùng, vùng chạm lớn, hỗ trợ vuốt ngang thẻ kho đề, safe-area cho iPhone, tránh trùng lớp Focus.
- **Offline**: Service Worker chỉ cache shell và gói tài liệu cùng origin đã tải; không cache API đăng nhập/tiến độ. Chọn tải từng gói đọc/nghe hoặc từ điển, kiểm tra số file đã lưu, tải tiếp hoặc gỡ. Audio cached hỗ trợ HTTP byte range dùng trên Safari. Nguồn ngoài không tự động tải offline. iOS có thể xóa cache khi thiếu bộ nhớ; tiến độ chờ đồng bộ sau khi có mạng.
- Kiểm thử: `node --test tests/*.test.mjs`. Không phát sinh dịch vụ AI/API trả phí hoặc bảng Supabase mới.

## Giai đoạn 15–18

- **Học hôm nay**: chọn 10/20/30 phút (tối đa 3/5/8 mục học), ưu tiên ôn đến hạn, xen kẽ nghe/đọc và bài chưa làm. Một bài có thể gồm nhiều câu; thời lượng chỉ là gợi ý. Kế hoạch và trạng thái đã học/bỏ qua lưu theo ngày, đồng bộ qua progress records hiện có, không tự chấm đúng khi người học bấm đã học. Nếu Focus Mode đang bật, nút/timer Bài tiếp sau khi chấm chuyển đến mục kế hoạch tiếp theo khi có. Không tự bật Focus.
- **Lịch ôn**: lưu câu từng sai ngay khi chấm, ngay cả khi làm lại và đúng; lịch 1/3/7/14/30 ngày vẫn đưa câu đã sửa đúng trở lại. Sau khi làm đúng lần đầu và đến hạn, lịch giãn dần; chọn Đã học & tiếp chỉ dời những mục đã chấm đúng và đến hạn. Ghi nhận thủ công không làm tăng điểm.
- **Nhập kho đề hàng loạt**: chọn nhiều audio/JSON đã giải nén, xem trước kỳ và lỗi, xác nhận nhập. Tên audio phải chứa YYYY-MM rõ ràng; JSON có period đúng, tệp trùng không nhập. Mặc định giữ audio đã có; muốn thay phải bật tùy chọn. JSON bổ sung giữ trường trước đó nếu không có dữ liệu mới. Kiểm kê số câu/đáp án/audio đã lưu trên thiết bị. Không công khai liên kết nguồn, không đưa nguyên liệu lên server.
- **Offline**: thêm Dừng tải, tiếp tục với các file đã cache, nâng phiên bản shell đồng bộ script. Không gỡ tài liệu đã cache khi chỉ dừng một lượt.
- Kiểm thử: node --test tests/*.test.mjs. Không có phụ thuộc/API mới phải trả phí.
