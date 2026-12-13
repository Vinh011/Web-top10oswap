# VulnLab — Phòng Lab Thực Hành OWASP Top 10 (2021)

VulnLab là một ứng dụng web **cố tình chứa lỗ hổng bảo mật** dùng để thực hành khai thác
OWASP Top 10 (2021), được xây dựng để chạy **hoàn toàn cục bộ (local) qua Docker**. Dự án phục vụ
cho việc tự học và thực hành bảo mật — không dùng cho môi trường production và không triển khai công khai.

![Giao diện VulnLab — OWASP Top 10 Security Lab](./docs/images/dashboard_preview.jpg)

---

## Lưu ý

- **Toàn bộ dữ liệu đều là giả lập.** Mọi tài khoản người dùng, mật khẩu và "secret" khởi tạo sẵn
  đều là dữ liệu giả và an toàn nếu bị lộ.
- Mọi trang trong ứng dụng cũng hiển thị thanh cảnh báo cố định để nhắc nhở điều này.

---

## Kiến trúc hệ thống

```
frontend/           React (Vite) + TailwindCSS — giao diện dashboard tối phong cách "cyber"
backend/            Node.js + Express API — toàn bộ lỗ hổng nằm ở đây, mỗi thử thách một file
internal-service/   Service nội bộ tối giản dùng cho lab SSRF (không mở port ra ngoài)
db/init/            Schema + dữ liệu mẫu PostgreSQL, tự động nạp ở lần chạy đầu tiên
docker-compose.yml  frontend + backend + db + internal-service, đều bind về 127.0.0.1
reset.sh / Makefile Đặt lại DB và trạng thái trong bộ nhớ của các thử thách về ban đầu
```

- **Backend**: Node.js/Express, kết nối PostgreSQL qua `pg`. Mỗi thử thách là một file route độc lập
  trong `backend/src/routes/` để nút "Xem source code" trong ứng dụng luôn hiển thị *toàn bộ*
  logic dễ bị tấn công của bài lab đó.
- **Frontend**: React + Vite + Tailwind, giao diện tối (dark theme) với điểm nhấn màu neon cyan/tím
  và một HTTP console dạng monospace để tự tạo request thô gửi tới API.
- **Database**: PostgreSQL chứa dữ liệu giả lập về người dùng/đơn hàng/sản phẩm.
- **internal-service**: một service nhỏ **không mở port ra host** — không thể truy cập từ máy thật
  của bạn, chỉ có thể truy cập từ các container khác trong mạng Docker. Service này chỉ tồn tại
  để làm mục tiêu SSRF cho bài lab A10.

---

## Bắt đầu nhanh

```bash
docker compose up -d --build
```

Sau đó mở **http://localhost:3000** trên trình duyệt. Backend API chạy tại
`http://localhost:5000` và cơ sở dữ liệu có thể truy cập tại `127.0.0.1:5432` nếu bạn muốn kiểm tra
bằng DB client (user/pass/db mặc định là `vulnlab` / `vulnlab_password` / `vulnlab` — xem thêm
trong `.env.example`).

Lần khởi động đầu tiên sẽ mất vài giây để Postgres khởi tạo và nạp dữ liệu mẫu. Nếu frontend chưa
kết nối được với backend ngay, chỉ cần tải lại trang sau một lát.

### Đặt lại trạng thái (Reset)

Nhiều thử thách cố tình làm thay đổi dữ liệu (rút cạn/tăng số dư, dùng hết mã OTP, gây ô nhiễm
`Object.prototype` cho toàn bộ tiến trình backend, làm đầy log brute-force, v.v.).
Để xoá sạch database và khởi động lại tất cả container về trạng thái dữ liệu mẫu ban đầu:

```bash
./reset.sh   # trên Linux/macOS có thể cần chạy: chmod +x reset.sh
# hoặc
make reset
```

Trên Windows, chạy lệnh qua Git Bash / WSL (`bash reset.sh`) — bản thân `docker compose` hoạt động giống nhau trên mọi hệ điều hành.

Lệnh này chạy `docker compose down -v && docker compose up -d --build` — xoá volume Postgres và
trạng thái trong bộ nhớ, sau đó build lại.

---

## Danh sách thử thách (34 bài — OWASP Top 10)

| Mã | Nhóm lỗ hổng OWASP | Các bài thử thách (Độ khó) |
|----|--------------------|----------------------------|
| **A01** | **Broken Access Control**<br>*(Kiểm soát truy cập bị lỗi)* | • IDOR — Xem đơn hàng của người khác *(Dễ)*<br>• Truy cập trang Admin dù là User thường *(Dễ)*<br>• Mass Assignment — Tự nâng quyền thành admin *(Trung bình)*<br>• Giả mạo `X-Forwarded-For` để vào endpoint nội bộ *(Khó)* |
| **A02** | **Cryptographic Failures**<br>*(Lỗi liên quan đến mã hoá)* | • Base64 không phải mã hoá — Sửa token để thành admin *(Dễ)*<br>• Dump & bẻ khoá mật khẩu MD5 không salt *(Trung bình)*<br>• Giả mạo JWT bằng secret yếu *(Trung bình)*<br>• IV tĩnh + thiếu MAC — Bit-flip token AES-CTR *(Khó)* |
| **A03** | **Injection**<br>*(Chèn mã độc)* | • SQL Injection — Bypass đăng nhập *(Dễ)*<br>• Command Injection — Tính năng Ping *(Dễ)*<br>• UNION-based SQLi — Rút dữ liệu bảng bí mật *(Trung bình)*<br>• Blind Boolean SQLi — Trích flag từng ký tự *(Khó)* |
| **A04** | **Insecure Design**<br>*(Thiết kế không an toàn)* | • Giá do client quyết định — Mua Pro License giá 0đ *(Dễ)*<br>• Brute-force mã OTP quên mật khẩu *(Trung bình)*<br>• Lỗi logic nghiệp vụ — Số lượng âm *(Trung bình)*<br>• Bỏ qua bước thanh toán trong luồng đặt hàng *(Khó)* |
| **A05** | **Security Misconfiguration**<br>*(Cấu hình bảo mật sai)* | • Lộ file `.env` / `.git` qua static file server *(Dễ)*<br>• Debug mode lộ stack trace & biến môi trường *(Trung bình)*<br>• CORS sai cấu hình — Phản chiếu Origin kèm credentials *(Khó)* |
| **A06** | **Vulnerable & Outdated Components**<br>*(Thành phần dễ tổn thương/lỗi thời)* | • Nhận diện CVE đã biết của dependency lộ phiên bản *(Dễ)*<br>• Lodash template injection → RCE *(Trung bình)*<br>• Prototype Pollution qua lodash cũ (CVE) *(Khó)* |
| **A07** | **Identification & Auth Failures**<br>*(Lỗi xác thực & định danh)* | • Brute-force đăng nhập — Không khoá tài khoản *(Dễ)*<br>• Token reset mật khẩu đoán được *(Trung bình)*<br>• Session Fixation — Chiếm phiên nạn nhân *(Khó)* |
| **A08** | **Software & Data Integrity Failures**<br>*(Lỗi toàn vẹn phần mềm & dữ liệu)* | • License có chữ ký nhưng không được kiểm tra *(Dễ)*<br>• HMAC với khoá do client tự chọn *(Trung bình)*<br>• Insecure Deserialization → RCE *(Khó)* |
| **A09** | **Logging & Monitoring Failures**<br>*(Thiếu ghi log & giám sát bảo mật)* | • Log Injection — Chèn dòng log giả bằng xuống dòng *(Dễ)*<br>• So sánh: Không log vs Có log & cảnh báo *(Trung bình)*<br>• Điều tra log — Tìm IP đã xâm nhập *(Khó)* |
| **A10** | **Server-Side Request Forgery**<br>*(Giả mạo yêu cầu phía máy chủ — SSRF)* | • SSRF tới endpoint nội bộ chỉ cho loopback *(Dễ)*<br>• SSRF — Với tới service nội bộ qua tính năng tải ảnh *(Trung bình)*<br>• Vượt denylist SSRF bằng biến thể địa chỉ IP *(Khó)* |

Mỗi trang thử thách bao gồm: kịch bản (scenario), HTTP console tương tác (tự chỉnh sửa method/path/body/header
và theo dõi log request/response), các gợi ý tăng dần, bài giải chi tiết (ẩn cho đến khi bấm xem),
và nút "Xem source code" hiển thị trực tiếp mã nguồn backend chứa lỗ hổng.

### A06 — Tự tìm kiếm CVE

Backend cố tình cài đặt các gói thư viện cũ có lỗ hổng (`lodash@4.17.4`, `node-serialize@0.0.4`).
Để kiểm tra giống như trong một buổi audit thực tế:

```bash
docker compose exec backend npm audit
```

Hãy tra cứu các CVE được báo cáo (ví dụ: lodash prototype pollution) để hiểu rõ bản tin bảo mật
trước khi làm bài lab.

---

## Cấu trúc dự án

```
Web-top10oswap/
├── docker-compose.yml
├── reset.sh / Makefile
├── .env.example
├── db/init/                  # SQL tạo schema + dữ liệu mẫu (tự chạy ở lần khởi động đầu)
├── backend/
│   ├── src/
│   │   ├── index.js          # Khởi tạo và kết nối ứng dụng Express
│   │   ├── db.js / flags.js
│   │   ├── middleware/auth.js
│   │   └── routes/           # Mỗi thử thách là một file độc lập
│   └── public/               # Các file mồi giả (decoy) phục vụ lab cấu hình sai A05
├── internal-service/         # Mục tiêu SSRF, không mở port ra ngoài
└── frontend/
    └── src/
        ├── data/challenges.js       # Metadata / gợi ý / payload của từng thử thách
        ├── data/owaspCategories.js  # Nội dung trang Lý thuyết (Theory)
        ├── components/              # Banner, HttpConsole, HintPanel, ...
        └── pages/                   # Dashboard, ChallengeDetail, Theory
```
