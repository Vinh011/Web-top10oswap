# Báo Cáo PoC — Project Pen (OWASP Top 10)

> Báo cáo PoC kèm giải thích nguyên nhân, cách khai thác, hình ảnh minh chứng (96 ảnh) và cách khắc phục. Toàn bộ chạy trên **lab cục bộ (Docker) cố tình chứa lỗ hổng**, dữ liệu giả lập, chỉ dùng cho học tập.
>
> Base URL API: `http://127.0.0.1:<port>/api/challenges/<challenge-id>/...`

## Mục Lục

- [A01 — Broken Access Control](#a01--broken-access-control)
  - [A01-1: IDOR — Xem đơn hàng của người khác](#a01-1-idor--xem-đơn-hàng-của-người-khác)
  - [A01-2: Truy cập trang Admin dù là User thường](#a01-2-truy-cập-trang-admin-dù-là-user-thường)
  - [A01-3: Mass Assignment — Tự nâng quyền thành admin](#a01-3-mass-assignment--tự-nâng-quyền-thành-admin)
  - [A01-4: Giả mạo X-Forwarded-For để vào endpoint nội bộ](#a01-4-giả-mạo-x-forwarded-for-để-vào-endpoint-nội-bộ)
- [A02 — Cryptographic Failures](#a02--cryptographic-failures)
  - [A02-1: Base64 không phải mã hoá — Sửa token để thành admin](#a02-1-base64-không-phải-mã-hoá--sửa-token-để-thành-admin)
  - [A02-2: Dump & bẻ khoá mật khẩu MD5 không salt](#a02-2-dump--bẻ-khoá-mật-khẩu-md5-không-salt)
  - [A02-3: Giả mạo JWT bằng secret yếu](#a02-3-giả-mạo-jwt-bằng-secret-yếu)
  - [A02-4: IV tĩnh + thiếu MAC — Bit-flip token AES-CTR](#a02-4-iv-tĩnh--thiếu-mac--bit-flip-token-aes-ctr)
- [A03 — Injection](#a03--injection)
  - [A03-1: SQL Injection — Bypass đăng nhập](#a03-1-sql-injection--bypass-đăng-nhập)
  - [A03-2: Command Injection — Tính năng Ping](#a03-2-command-injection--tính-năng-ping)
  - [A03-3: UNION-based SQLi — Rút dữ liệu bảng bí mật](#a03-3-union-based-sqli--rút-dữ-liệu-bảng-bí-mật)
  - [A03-4: Blind Boolean SQLi — Trích flag từng ký tự](#a03-4-blind-boolean-sqli--trích-flag-từng-ký-tự)
- [A04 — Insecure Design](#a04--insecure-design)
  - [A04-1: Giá do client quyết định — mua Pro License giá 0đ](#a04-1-giá-do-client-quyết-định--mua-pro-license-giá-0đ)
  - [A04-2: Brute-force mã OTP quên mật khẩu](#a04-2-brute-force-mã-otp-quên-mật-khẩu)
  - [A04-3: Lỗi logic nghiệp vụ — Số lượng âm](#a04-3-lỗi-logic-nghiệp-vụ--số-lượng-âm)
  - [A04-4: Bỏ qua bước thanh toán trong luồng đặt hàng](#a04-4-bỏ-qua-bước-thanh-toán-trong-luồng-đặt-hàng)
- [A05 — Security Misconfiguration](#a05--security-misconfiguration)
  - [A05-1: Lộ file .env / .git qua static file server](#a05-1-lộ-file-env--git-qua-static-file-server)
  - [A05-2: Debug mode lộ stack trace & biến môi trường](#a05-2-debug-mode-lộ-stack-trace--biến-môi-trường)
  - [A05-3: CORS sai cấu hình — phản chiếu Origin kèm credentials](#a05-3-cors-sai-cấu-hình--phản-chiếu-origin-kèm-credentials)
- [A06 — Vulnerable and Outdated Components](#a06--vulnerable-and-outdated-components)
  - [A06-1: Nhận diện CVE đã biết của dependency lộ phiên bản](#a06-1-nhận-diện-cve-đã-biết-của-dependency-lộ-phiên-bản)
  - [A06-2: Lodash template injection → RCE](#a06-2-lodash-template-injection--rce)
  - [A06-3: Prototype Pollution qua lodash cũ (CVE)](#a06-3-prototype-pollution-qua-lodash-cũ-cve)
- [A07 — Identification and Authentication Failures](#a07--identification-and-authentication-failures)
  - [A07-1: Brute-force đăng nhập — Không khoá tài khoản](#a07-1-brute-force-đăng-nhập--không-khoá-tài-khoản)
  - [A07-2: Token reset mật khẩu đoán được](#a07-2-token-reset-mật-khẩu-đoán-được)
  - [A07-3: Session Fixation — Chiếm phiên nạn nhân](#a07-3-session-fixation--chiếm-phiên-nạn-nhân)
- [A08 — Software and Data Integrity Failures](#a08--software-and-data-integrity-failures)
  - [A08-1: License có chữ ký nhưng không được kiểm tra](#a08-1-license-có-chữ-ký-nhưng-không-được-kiểm-tra)
  - [A08-2: HMAC với khoá do client tự chọn](#a08-2-hmac-với-khoá-do-client-tự-chọn)
  - [A08-3: Insecure Deserialization → RCE](#a08-3-insecure-deserialization--rce)
- [A09 — Security Logging and Monitoring Failures](#a09--security-logging-and-monitoring-failures)
  - [A09-1: Log Injection — Chèn dòng log giả bằng xuống dòng](#a09-1-log-injection--chèn-dòng-log-giả-bằng-xuống-dòng)
  - [A09-2: So sánh: Không log vs Có log & cảnh báo](#a09-2-so-sánh-không-log-vs-có-log--cảnh-báo)
  - [A09-3: Điều tra log — Tìm IP đã xâm nhập](#a09-3-điều-tra-log--tìm-ip-đã-xâm-nhập)
- [A10 — Server-Side Request Forgery (SSRF)](#a10--server-side-request-forgery-ssrf)
  - [A10-1: SSRF tới endpoint nội bộ chỉ cho loopback](#a10-1-ssrf-tới-endpoint-nội-bộ-chỉ-cho-loopback)
  - [A10-2: SSRF — Với tới service nội bộ qua tính năng tải ảnh](#a10-2-ssrf--với-tới-service-nội-bộ-qua-tính-năng-tải-ảnh)
  - [A10-3: Vượt denylist SSRF bằng biến thể địa chỉ IP](#a10-3-vượt-denylist-ssrf-bằng-biến-thể-địa-chỉ-ip)

---

## A01 — Broken Access Control

### A01-1: IDOR — Xem đơn hàng của người khác

**Mã nguồn:** [`a01-idor.js`](./backend/src/routes/a01-idor.js)

**Nguyên nhân:** `GET /orders/:id` truy vấn đơn hàng theo `id` thô, chỉ yêu cầu đăng nhập (`requireAuth`) mà **không so sánh** `order.user_id` với `req.user.sub`.

**Khai thác:**
1. Đăng nhập bằng user thường (ví dụ `alice`) để lấy JWT.
2. Gọi `GET /orders/<id>` với `Authorization: Bearer <token>`, xem đơn của chính mình.
3. Đổi `id` sang giá trị khác (tăng/giảm dần) → server trả đơn của người khác kèm flag.

**Minh chứng:**

![A01-1 - Hình 1](./docs/images/poc/a01-1_01.png)

*Giải thích (Bước 1 — Chọn mục tiêu):* Từ Dashboard của VulnLab, chọn bài lab **IDOR — Xem đơn hàng của người khác** (`a01-idor`) để kiểm tra API xem chi tiết đơn hàng theo ID.

![A01-1 - Hình 2](./docs/images/poc/a01-1_02.png)

*Giải thích (Bước 2 — Đăng nhập lấy token & xem đơn hợp lệ):* Gửi `POST /api/challenges/a01-idor/login` với tài khoản user thường `alice` (`alice123`) để lấy JWT (`id: 1`, `role: "user"`), sau đó gọi `GET /orders/1` và nhận về đơn hàng của chính `alice` (`"VulnLab Sticker Pack"`).

![A01-1 - Hình 3](./docs/images/poc/a01-1_03.png)

*Giải thích (Bước 3 — Xác nhận cơ chế xác thực):* Gửi lại `GET /api/challenges/a01-idor/orders/1` kèm header `Authorization: Bearer <token của alice>` để xác nhận token hợp lệ và quan sát tham số `id` trên URL dùng để định danh tài nguyên.

![A01-1 - Hình 4](./docs/images/poc/a01-1_04.png)

*Giải thích (Bước 4 — Khai thác IDOR):* Giữ nguyên JWT của `alice` nhưng đổi đường dẫn từ `orders/1` sang `orders/2`. Do backend không kiểm tra `order.user_id` có khớp `req.user.sub` hay không, server trả về đơn hàng của `bob` (`user_id: 2`, `"VulnLab Hoodie (private invoice)"`) kèm `FLAG{a01_idor_peek_at_others_orders}`.

**Khắc phục:** Thêm điều kiện sở hữu `WHERE o.id = $1 AND o.user_id = $2` (hoặc kiểm tra role admin). Dùng UUID chỉ là lớp bổ sung.

---

### A01-2: Truy cập trang Admin dù là User thường

**Mã nguồn:** [`a01-broken-access.js`](./backend/src/routes/a01-broken-access.js)

**Nguyên nhân:** `/admin/stats` chỉ xác thực token hợp lệ, **quên kiểm tra** `req.user.role === 'admin'` (thiếu function-level access control).

**Khai thác:** Dùng token của user thường gọi trực tiếp `GET /admin/stats`. Server trả thống kê admin và flag; trường `note` xác nhận "không phải admin".

**Minh chứng:**

![A01-2 - Hình 1](./docs/images/poc/a01-2_01.png)

*Giải thích (Bước 1 — Chuẩn bị tấn công):* Mở bài lab **Truy cập trang Admin dù là User thường** (`a01-broken-access`), xác định endpoint quản trị mục tiêu là `GET /admin/stats` và chuẩn bị đăng nhập bằng tài khoản thường `alice`.

![A01-2 - Hình 2](./docs/images/poc/a01-2_02.png)

*Giải thích (Bước 2 — Lấy JWT của user thường):* Gửi `POST /api/challenges/a01-broken-access/login` với `alice` / `alice123`, thu về JWT token mang `role: "user"`.

![A01-2 - Hình 3](./docs/images/poc/a01-2_03.png)

*Giải thích (Bước 3 — Gọi thẳng API Admin):* Gắn JWT của `alice` (`role: "user"`) vào header `Authorization: Bearer ...` và gọi `GET /api/challenges/a01-broken-access/admin/stats`. Vì endpoint chỉ xác thực token mà thiếu kiểm tra quyền `admin`, server trả `200 OK` cùng thống kê nội bộ (`totalUsers`, `revenueToday`) và `FLAG{a01_missing_function_level_access_control}`.

**Khắc phục:** Middleware phân quyền theo role (`requireRole('admin')`), deny by default; kiểm tra quyền phía server, không dựa vào việc ẩn UI.

---

### A01-3: Mass Assignment — Tự nâng quyền thành admin

**Mã nguồn:** [`a01-mass-assignment.js`](./backend/src/routes/a01-mass-assignment.js)

**Nguyên nhân:** `POST /update-profile` dùng `Object.assign(account, req.body)` — copy **mọi** field client gửi, kể cả `role`. UI chỉ gửi `displayName`, `bio` nhưng server không allowlist.

**Khai thác:** Gửi thêm field đặc quyền trong body, sau đó `GET /me` thấy `role = admin` và nhận flag:

```http
POST /api/challenges/a01-mass-assignment/update-profile
Content-Type: application/json

{"displayName":"x","role":"admin"}
```

**Minh chứng:**

![A01-3 - Hình 1](./docs/images/poc/a01-3_01.png)

*Giải thích (Bước 1 — Thăm dò API cập nhật hồ sơ):* Gửi `POST /api/challenges/a01-mass-assignment/update-profile` với `{"displayName": "Hacker", "role": "user"}`, thấy response trả về toàn bộ object `account` gồm cả trường `role` — dấu hiệu server gộp trực tiếp `req.body` vào dữ liệu tài khoản.

![A01-3 - Hình 2](./docs/images/poc/a01-3_02.png)

*Giải thích (Bước 2 — Over-posting nâng quyền & xác nhận):* Gửi `POST /update-profile` kèm `"role": "admin"` (log bên dưới) để ghi đè thuộc tính `role` trên server thông qua `Object.assign`, sau đó gọi `GET /api/challenges/a01-mass-assignment/me` xác nhận `trainee` đã có `role: "admin"` và nhận `FLAG{a01_mass_assignment_role_escalation}`.

**Khắc phục:** Allowlist field (`const { displayName, bio } = req.body`), dùng schema validation, tách field do server quản lý.

---

### A01-4: Giả mạo X-Forwarded-For để vào endpoint nội bộ

**Mã nguồn:** [`a01-header-spoof-admin.js`](./backend/src/routes/a01-header-spoof-admin.js)

**Nguyên nhân:** `/admin/metrics` chỉ cho phép "localhost/nội bộ" nhưng lấy IP từ header `X-Forwarded-For` / `X-Real-IP` — header **do client kiểm soát**.

**Khai thác:** Request thường bị `403` (response lộ `seenClientIp`). Thêm header `X-Forwarded-For: 127.0.0.1` → vượt kiểm tra, nhận metrics và flag:

```bash
curl -H "X-Forwarded-For: 127.0.0.1" http://127.0.0.1:<port>/api/challenges/a01-header-spoof-admin/admin/metrics
```

**Minh chứng:**

![A01-4 - Hình 1](./docs/images/poc/a01-4_01.png)

*Giải thích (Bước 1 — Xác định mục tiêu):* Mở bài lab **Giả mạo X-Forwarded-For để vào endpoint nội bộ**, nhắm tới endpoint `GET /api/challenges/a01-header-spoof-admin/admin/metrics` vốn chỉ cho phép truy cập từ localhost/nội bộ.

![A01-4 - Hình 2](./docs/images/poc/a01-4_02.png)

*Giải thích (Bước 2 — Kiểm tra phản hồi khi truy cập thường):* Gửi request trực tiếp tới `/admin/metrics` không kèm header giả mạo → bị từ chối `403 Forbidden`, nhưng response làm lộ `seenClientIp: "::ffff:172.18.0.1"` và gợi ý server đang tin tưởng IP từ request header.

![A01-4 - Hình 3](./docs/images/poc/a01-4_03.png)

*Giải thích (Bước 3 — Giả mạo IP qua header):* Thêm custom header `"X-Forwarded-For": "127.0.0.1"` vào request `GET /admin/metrics` → server nhận diện client là `127.0.0.1`, mở khóa metrics nội bộ và trả về `FLAG{a01_trusting_x_forwarded_for_header}`.

**Khắc phục:** Giới hạn truy cập ở tầng mạng/firewall; chỉ tin `X-Forwarded-For` từ reverse proxy tin cậy (`trust proxy` cấu hình đúng); thêm xác thực thật cho endpoint nội bộ.

---

## A02 — Cryptographic Failures

### A02-1: Base64 không phải mã hoá — Sửa token để thành admin

**Mã nguồn:** [`a02-base64-token.js`](./backend/src/routes/a02-base64-token.js)

**Nguyên nhân:** Token phiên chỉ là `base64(JSON {user, role})`, không có chữ ký hay mã hoá; server tin nội dung sau khi giải mã.

**Khai thác:**
1. `GET /login` → token của `alice` (`role: user`).
2. Giải mã base64 → `{"user":"alice","role":"user"}`.
3. Đổi thành `"role":"admin"` rồi mã hoá base64 lại.
4. Gửi `GET /account` với header `X-Session-Token: <token mới>` → nhận flag.

**Minh chứng:**

![A02-1 - Hình 1](./docs/images/poc/a02-1_01.png)

*Giải thích (Bước 1 — Chọn bài lab):* Từ Dashboard nhóm A02, chọn bài **Base64 không phải mã hoá — sửa token để thành admin** (`a02-base64-token`).

![A02-1 - Hình 2](./docs/images/poc/a02-1_02.png)

*Giải thích (Bước 2 — Thu thập session token):* Gọi `GET /api/challenges/a02-base64-token/login`, nhận được token `eyJ1c2VyIjoiYWxpY2UiLCJyb2xlIjoidXNlciJ9` cùng gợi ý token chỉ mã hoá Base64 và không có chữ ký toàn vẹn.

![A02-1 - Hình 3](./docs/images/poc/a02-1_03.png)

*Giải thích (Bước 3 — Giải mã, sửa payload và mã hoá lại):* Dùng Decoder giải mã token ban đầu ra `{"user":"alice","role":"user"}`, sửa `"user"` thành `"admin"` rồi encode Base64 lại thành `eyJ1c2VyIjoiYWxpY2UiLCJyb2xlIjoiYWRtaW4ifQ==`.

![A02-1 - Hình 4](./docs/images/poc/a02-1_04.png)

*Giải thích (Bước 4 — Gửi token giả mạo):* Gửi `GET /api/challenges/a02-base64-token/account` với header `X-Session-Token` mang giá trị vừa tạo → server tin hoàn toàn nội dung giải mã (`role: "admin"`) và trả `FLAG{a02_base64_is_not_encryption}`.

**Khắc phục:** Dùng token có ký (JWT/HMAC với khoá mạnh) hoặc session ID ngẫu nhiên lưu phía server.

---

### A02-2: Dump & bẻ khoá mật khẩu MD5 không salt

**Mã nguồn:** [`a02-crypto-md5.js`](./backend/src/routes/a02-crypto-md5.js)

**Nguyên nhân:** (1) Mật khẩu băm bằng MD5 thuần, không salt, không work factor; (2) `GET /users-dump` **không cần xác thực** và trả toàn bộ `password_md5`.

**Khai thác:**
1. Gọi `/users-dump` lấy hash của từng user (có `legacy_admin`).
2. Bẻ hash offline bằng wordlist/rainbow table (CrackStation hoặc `hashcat -m 0 hashes.txt wordlist.txt`).
3. `POST /verify` với `legacy_admin` + mật khẩu đã bẻ → nhận flag.

**Minh chứng:**

![A02-2 - Hình 1](./docs/images/poc/a02-2_01.png)

*Giải thích (Bước 1 — Dump danh sách tài khoản & hash):* Truy cập `GET /api/challenges/a02-crypto-md5/users-dump` không cần đăng nhập, thu được toàn bộ danh sách user (`alice`, `bob`, `admin`, `victim`, `legacy_admin`, `shopper`) kèm cột `password_md5`.

![A02-2 - Hình 2](./docs/images/poc/a02-2_02.png)

*Giải thích (Bước 2 — Chọn mục tiêu đặc quyền):* Lọc trong dữ liệu dump ra tài khoản `legacy_admin` (`role: "admin"`) và trích xuất chuỗi hash MD5 không salt `3fc0a7acf087f549ac2b266baf94b8b1`.

![A02-2 - Hình 3](./docs/images/poc/a02-2_03.png)

*Giải thích (Bước 3 — Bẻ khoá hash offline):* Đưa hash MD5 lên CrackStation để tra cứu bằng rainbow table/wordlist; vì không có salt nên mật khẩu gốc được giải ra ngay là `qwerty123`.

![A02-2 - Hình 4](./docs/images/poc/a02-2_04.png)

*Giải thích (Bước 4 — Xác thực bằng mật khẩu đã bẻ):* Gửi `POST /api/challenges/a02-crypto-md5/verify` với `legacy_admin` / `qwerty123` → đăng nhập thành công (`Welcome, legacy_admin!`) và nhận `FLAG{a02_md5_no_salt_is_not_hashing}`.

**Khắc phục:** Dùng bcrypt/scrypt/Argon2 kèm salt; xoá hoặc bảo vệ endpoint debug; không trả hash qua API.

---

### A02-3: Giả mạo JWT bằng secret yếu

**Mã nguồn:** [`a02-jwt-weak-secret.js`](./backend/src/routes/a02-jwt-weak-secret.js)

**Nguyên nhân:** JWT (HS256) ký bằng secret ngắn nằm trong từ điển (`supersecret`). Biết secret ⇒ tự ký được token cho bất kỳ user nào.

**Khai thác:**
1. Đăng nhập user thường lấy JWT, decode xem payload (`role: user`).
2. Bẻ secret bằng wordlist (`hashcat -m 16500`, `jwt_tool`) → `supersecret`.
3. Tạo token mới với `role: "admin"`, ký lại bằng secret đó.
4. Gửi token giả tới endpoint admin → `Welcome, admin ...!` + flag.

**Minh chứng:**

![A02-3 - Hình 1](./docs/images/poc/a02-3_01.png)

*Giải thích (Bước 1 — Lấy JWT mẫu):* Gọi `POST /api/challenges/a02-jwt-weak-secret/login` bằng tài khoản `alice` / `alice123` để lấy một JWT hợp lệ do server ký bằng thuật toán HS256.

![A02-3 - Hình 2](./docs/images/poc/a02-3_02.png)

*Giải thích (Bước 2 — Giả mạo payload & ký lại trên jwt.io):* Sau khi có secret yếu (`supersecret` tìm được ở bước brute-force), mở JWT Debugger (`jwt.io`), sửa trường `"role"` trong payload thành `"admin"` và nhập secret `supersecret` để ký lại thành một JWT hợp lệ mới.

![A02-3 - Hình 3](./docs/images/poc/a02-3_03.png)

*Giải thích (Bước 3 — Brute-force secret JWT bằng Hashcat):* Dùng `hashcat` mode `16500` kết hợp wordlist `/usr/share/wordlists/rockyou.txt` trên token thu được ở Bước 1, dò ra thành công secret của server là `supersecret`.

![A02-3 - Hình 4](./docs/images/poc/a02-3_04.png)

*Giải thích (Bước 4 — Chiếm quyền Admin):* Gửi `GET /api/challenges/a02-jwt-weak-secret/admin/whoami` kèm header `Authorization: Bearer <JWT giả mạo>` (trước đó gửi token sai chữ ký bị `401 Invalid signature`). Server xác thực chữ ký hợp lệ với `role: "admin"` và trả về `FLAG{a02_jwt_secret_bruteforced_forged_admin}`.

**Khắc phục:** Secret ngẫu nhiên ≥ 256 bit từ biến môi trường/secret manager, xoay khoá định kỳ, đặt `exp`, cân nhắc RS256/ES256.

---

### A02-4: IV tĩnh + thiếu MAC — Bit-flip token AES-CTR

**Mã nguồn:** [`a02-cipher-bitflip.js`](./backend/src/routes/a02-cipher-bitflip.js)

**Nguyên nhân:** Token mã hoá AES-256-CTR với **khoá và IV cố định** (nonce reuse ⇒ keystream luôn giống nhau) và **không có MAC**. CTR là stream cipher nên *malleable*: lật bit ở ciphertext ⇒ lật đúng bit tương ứng ở plaintext.

**Khai thác:** Plaintext đã biết `role=guest&id=10`, 5 byte `guest` ở offset 5..9.
1. `GET /token` lấy ciphertext hex.
2. Với i = 0..4: `C'[5+i] = C[5+i] XOR "guest"[i] XOR "admin"[i]`.
3. `POST /account` `{"token":"<hex đã sửa>"}` → server giải mã ra `role=admin&id=10` → flag.

```python
c = bytearray.fromhex(token_hex)
for i, (g, a) in enumerate(zip(b"guest", b"admin")):
    c[5 + i] ^= g ^ a
print(c.hex())
```

**Minh chứng:**

![A02-4 - Hình 1](./docs/images/poc/a02-4_01.png)

*Giải thích (Bước 1 — Lấy token AES-CTR và xác định cấu trúc plaintext):* Gọi `GET /api/challenges/a02-cipher-bitflip/token`, nhận ciphertext hex `319c2b1608810fb1877fae289c5a38e7` cùng thông tin `plaintextFormat: "role=guest&id=10"` (5 byte `guest` nằm tại offset 5..9), không có MAC và dùng IV cố định.

![A02-4 - Hình 2](./docs/images/poc/a02-4_02.png)

*Giải thích (Bước 2 — Thực hiện Bit-Flipping trên ciphertext):* Trong DevTools Console, chạy script JS lấy từng byte ở vị trí `5..9` của ciphertext XOR với `"guest" ^ "admin"` (`buf[5 + i] ^= "guest".charCodeAt(i) ^ "admin".charCodeAt(i)`), tạo ra token mới `319c2b1608871eb99d65ae289c5a38e7` mà không cần biết key AES.

![A02-4 - Hình 3](./docs/images/poc/a02-4_03.png)

*Giải thích (Bước 3 — Gửi token đã sửa để leo thang đặc quyền):* Gửi `POST /api/challenges/a02-cipher-bitflip/account` với `{"token": "319c2b1608871eb99d65ae289c5a38e7"}` → server giải mã ra `role=admin&id=10`, chấp nhận phiên admin (`Admin session accepted.`) và trả `FLAG{a02_static_iv_ctr_bitflip_forged_admin}`.

**Khắc phục:** Dùng AEAD (AES-GCM / ChaCha20-Poly1305) với nonce ngẫu nhiên duy nhất mỗi thông điệp, hoặc Encrypt-then-MAC; không tự chế token mật mã.

---

## A03 — Injection

### A03-1: SQL Injection — Bypass đăng nhập

**Mã nguồn:** [`a03-sqli-login.js`](./backend/src/routes/a03-sqli-login.js)

**Nguyên nhân:** `POST /login` ghép trực tiếp `username` và `password` vào chuỗi SQL (`SELECT id, username, role FROM app_users WHERE username = '${username}' AND password_md5 = md5('${password}')`) thay vì dùng parameterized query. Ký tự `'` kết hợp comment `--` làm vô hiệu hoá phần kiểm tra mật khẩu.

**Khai thác:**
1. Gửi `POST /login` với `username: "admin' -- "` và `password` bất kỳ (`"anything"`).
2. Câu SQL thực thi trở thành `... WHERE username = 'admin' -- ' AND password_md5 = md5('anything')`, phần sau `--` bị bỏ qua.
3. Server trả về JWT của tài khoản `admin` kèm flag.

**Minh chứng:**

![A03-1 - Hình 1](./docs/images/poc/a03-1_01.png)

*Giải thích (Bước 1 — Chèn payload bypass đăng nhập):* Gửi `POST /api/challenges/a03-sqli-login/login` với `username: "admin' -- "` và `password: "anything"`. Trường `queryExecuted` trong response cho thấy điều kiện `AND password_md5 = ...` đã bị comment bỏ qua hoàn toàn, giúp đăng nhập thẳng vào tài khoản `admin` (`role: admin`) và nhận `FLAG{a03_sqli_auth_bypass_classic}`.

**Khắc phục:** Sử dụng parameterized query / prepared statement (`pool.query('SELECT ... WHERE username = $1 AND ...', [username, ...])`); không nối chuỗi trực tiếp từ input người dùng; không trả `queryExecuted` hay chi tiết lỗi SQL ra response.

---

### A03-2: Command Injection — Tính năng Ping

**Mã nguồn:** [`a03-cmd-injection.js`](./backend/src/routes/a03-cmd-injection.js)

**Nguyên nhân:** `POST /ping` nối thẳng `req.body.host` vào chuỗi lệnh shell (`ping -c 1 -W 2 ${host}`) và thực thi qua `child_process.exec()`. Các ký tự điều khiển shell như `;`, `&&`, `|` cho phép chèn và chạy lệnh hệ điều hành tuỳ ý.

**Khai thác:**
1. Gửi `POST /ping` với `host: "127.0.0.1"` để quan sát hành vi ping bình thường.
2. Chèn dấu `;` kèm lệnh đọc file flag: `host: "127.0.0.1 ; cat /app/flags/a03-cmd-injection.txt"`.
3. Server thực thi cả hai lệnh và trả về nội dung file flag trong `output`.

**Minh chứng:**

![A03-2 - Hình 1](./docs/images/poc/a03-2_01.png)

*Giải thích (Bước 1 — Kiểm tra hành vi gốc):* Gửi `POST /api/challenges/a03-cmd-injection/ping` với `{"host": "127.0.0.1"}`, thấy server chạy đúng lệnh `ping -c 1 -W 2 127.0.0.1` và trả về `output` từ stdout của hệ điều hành.

![A03-2 - Hình 2](./docs/images/poc/a03-2_02.png)

*Giải thích (Bước 2 — Chèn lệnh đọc file flag):* Gửi `{"host": "127.0.0.1 ; cat /app/flags/a03-cmd-injection.txt"}`. Do `exec()` chạy qua shell, lệnh `cat` được thực thi nối tiếp sau `ping`, in ra `FLAG{a03_command_injection_via_ping}` ngay trong trường `output`.

**Khắc phục:** Không gọi shell (`exec`); dùng `execFile('ping', ['-c', '1', '-W', '2', host])` hoặc `spawn` với mảng tham số (`shell: false`), kết hợp kiểm tra chặt định dạng IP/hostname (allowlist) trước khi xử lý.

---

### A03-3: UNION-based SQLi — Rút dữ liệu bảng bí mật

**Mã nguồn:** [`a03-sqli-union.js`](./backend/src/routes/a03-sqli-union.js)

**Nguyên nhân:** `GET /product-search` nối trực tiếp tham số `q` vào mệnh đề `LIKE '%${q}%'`. Truy vấn gốc `SELECT id, name, price FROM products ...` trả về 3 cột, cho phép dùng `UNION SELECT` với 3 cột tương ứng để đọc dữ liệu từ bảng khác (`app_secrets`).

**Khai thác:**
1. Gọi `GET /product-search?q=mug` để quan sát cấu trúc câu SQL (`3` cột `id, name, price`) qua `queryExecuted`.
2. Gửi payload `q=zzz' UNION SELECT id, secret, 0 FROM app_secrets--` để ghép kết quả từ bảng `app_secrets` vào kết quả tìm kiếm.
3. Đọc flag trong cột `name` của mảng `results`.

**Minh chứng:**

![A03-3 - Hình 1](./docs/images/poc/a03-3_01.png)

*Giải thích (Bước 1 — Xác định cấu trúc truy vấn):* Gọi `GET /api/challenges/a03-sqli-union/product-search?q=mug`, quan sát `queryExecuted` là `SELECT id, name, price FROM products WHERE name LIKE '%mug%' ORDER BY id` — xác nhận truy vấn trả về đúng 3 cột (`id`, `name`, `price`).

![A03-3 - Hình 2](./docs/images/poc/a03-3_02.png)

*Giải thích (Bước 2 — Khai thác UNION SELECT rút dữ liệu):* Gửi `q=zzz' UNION SELECT id, secret, 0 FROM app_secrets--`. Phần `zzz'` đóng chuỗi `LIKE` (không khớp sản phẩm nào), `UNION SELECT` trích xuất toàn bộ bảng `app_secrets` vào cột `name` của `results`, thu được `FLAG{a03_union_based_sqli_data_exfiltration}` (cùng dữ liệu bí mật của bài blind).

**Khắc phục:** Dùng parameterized query cho mệnh đề `LIKE` (`WHERE name LIKE $1` với tham số `` `%${q}%` ``); giới hạn quyền tài khoản DB (least privilege) để không truy cập được bảng nhạy cảm; tắt thông báo lỗi SQL và `queryExecuted` ở môi trường production.

---

### A03-4: Blind Boolean SQLi — Trích flag từng ký tự

**Mã nguồn:** [`a03-sqli-blind.js`](./backend/src/routes/a03-sqli-blind.js)

**Nguyên nhân:** `GET /check-username` nối thẳng `u` vào câu lệnh `SELECT 1 FROM app_users WHERE username = '${u}'` nhưng chỉ trả về `{ exists: true/false }` (1 bit thông tin), không trả dữ liệu hay lỗi SQL. Kẻ tấn công vẫn có thể chèn biểu thức điều kiện `AND (...)` để suy luận từng ký tự của dữ liệu bí mật.

**Khai thác:**
1. Gửi `GET /check-username?u=alice` để xác nhận `alice` tồn tại (`exists: true`).
2. Chèn điều kiện kiểm tra mã ASCII từng vị trí `i` của `secret` trong `app_secrets`:
   `alice' AND (SELECT ascii(substring(secret,i,1)) FROM app_secrets WHERE name='a03-blind')=c--`
3. Viết script PowerShell lặp qua từng vị trí `i = 1..45` và mã ASCII `33..126`; mỗi khi API trả `exists: true` thì ghép ký tự `[char]$c` vào chuỗi cho tới khi thu đủ flag.

**Minh chứng:**

![A03-4 - Hình 1](./docs/images/poc/a03-4_01.png)

*Giải thích (Bước 1 — Xác nhận kênh phản hồi Boolean):* Gọi `GET /api/challenges/a03-sqli-blind/check-username?u=alice`, server trả về `200 OK` với `{"exists": true}` — xác nhận `alice` có tồn tại và có thể dùng làm vế đúng (`TRUE`) để kiểm tra các điều kiện `AND` nối thêm.

![A03-4 - Hình 2](./docs/images/poc/a03-4_02.png)

*Giải thích (Bước 2 — Chạy script tự động trích xuất từng ký tự):* Chạy vòng lặp PowerShell gọi `Invoke-RestMethod` tới `/check-username` với payload `ascii(substring(secret,$i,1))=$c` cho từng vị trí và từng ký tự ASCII `33..126`. Khi `$res.exists` là `true`, script ghi nhận ký tự khớp và ghép dần thành công chuỗi `FLAG{a03_blind_boolean_sqli_char_by_char}`.

**Khắc phục:** Dùng parameterized query (`pool.query('SELECT 1 FROM app_users WHERE username = $1', [u])`); bổ sung rate limiting để hạn chế brute-force tự động từng ký tự.

---

## A04 — Insecure Design

### A04-1: Giá do client quyết định — mua Pro License giá 0đ

**Mã nguồn:** [`a04-price-tampering.js`](./backend/src/routes/a04-price-tampering.js)

**Nguyên nhân:** `POST /checkout` tin tưởng trực tiếp trường `price` do client gửi lên thay vì tra cứu giá sản phẩm từ catalog/database phía server.

**Khai thác:**
1. Gọi `GET /catalog` để xem danh sách sản phẩm và giá thật (`pro-license` giá `999`).
2. Gửi `POST /checkout` với `{"productId": "pro-license", "price": 0}`.
3. Server tính tiền theo giá client gửi (`chargedPrice: 0`) và trả flag.

**Minh chứng:**

![A04-1 - Hình 1](./docs/images/poc/a04-1_01.png)

*Giải thích (Bước 1 — Chọn mục tiêu trên Dashboard):* Mở nhóm bài **A04 · Insecure Design**, chọn bài **Giá do client quyết định — mua Pro License giá 0đ** (`a04-price-tampering`).

![A04-1 - Hình 2](./docs/images/poc/a04-1_02.png)

*Giải thích (Bước 2 — Chuẩn bị request giả mạo giá):* Mở giao diện bài lab, chuẩn bị payload `POST /api/challenges/a04-price-tampering/checkout` với `productId: "pro-license"` và `price: 0`.

![A04-1 - Hình 3](./docs/images/poc/a04-1_03.png)

*Giải thích (Bước 3 — Kiểm tra giá gốc từ catalog):* Gửi `GET /api/challenges/a04-price-tampering/catalog`, xác nhận `pro-license` có giá thật là `999` và ghi chú server tin theo giá client gửi.

![A04-1 - Hình 4](./docs/images/poc/a04-1_04.png)

*Giải thích (Bước 4 — Mua sản phẩm với giá 0đ):* Gửi `POST /checkout` với `price: 0` → server chấp nhận đơn hàng (`realPrice: 999`, `chargedPrice: 0`) và trả về `FLAG{a04_client_controlled_price_tampering}`.

**Khắc phục:** Client chỉ được gửi `productId` và `quantity`; server tự tra cứu đơn giá từ database/catalog và tính tổng tiền phía server.

---

### A04-2: Brute-force mã OTP quên mật khẩu

**Mã nguồn:** [`a04-forgot-password-otp.js`](./backend/src/routes/a04-forgot-password-otp.js)

**Nguyên nhân:** Luồng đặt lại mật khẩu dùng mã OTP chỉ có 4 chữ số (10.000 khả năng từ `0000` đến `9999`), đồng thời endpoint `POST /verify-otp` **không có rate limit**, không giới hạn số lần thử sai và không vô hiệu hoá OTP sau nhiều lần nhập sai.

**Khai thác:**
1. Gọi `POST /request-otp` với `{"username": "alice"}` để tạo mã OTP 4 chữ số mới.
2. Dùng Burp Suite Intruder gửi `POST /verify-otp` thử toàn bộ dải `0000`..`9999`.
3. Mã đúng trả về HTTP `200 OK` (các mã sai trả `401`) kèm flag.

**Minh chứng:**

![A04-2 - Hình 1](./docs/images/poc/a04-2_01.png)

*Giải thích (Bước 1 — Kích hoạt tạo mã OTP):* Gửi `POST /api/challenges/a04-forgot-password-otp/request-otp` với `username: "alice"` để server sinh mã OTP 4 chữ số mới.

![A04-2 - Hình 2](./docs/images/poc/a04-2_02.png)

*Giải thích (Bước 2 — Gửi request mẫu xác minh OTP):* Thử gọi `POST /api/challenges/a04-forgot-password-otp/verify-otp` với `code: "0000"` để bắt request đưa vào Burp Intruder.

![A04-2 - Hình 3](./docs/images/poc/a04-2_03.png)

*Giải thích (Bước 3 — Brute-force 10.000 mã bằng Burp Intruder):* Chạy Intruder quét từ `0000` đến `9999` trên trường `code`; tại payload `7896` server trả `200 OK` (`Code accepted. Password for alice has been reset.`) cùng `FLAG{a04_otp_bruteforce_no_rate_limit}`.

**Khắc phục:** Tăng độ dài/entropy của token reset (dùng token ngẫu nhiên ≥ 128 bit thay cho OTP 4 số); giới hạn số lần thử sai (ví dụ tối đa 5 lần rồi vô hiệu hoá OTP), áp dụng rate limit và thời gian hết hạn ngắn.

---

### A04-3: Lỗi logic nghiệp vụ — Số lượng âm

**Mã nguồn:** [`a04-negative-quantity.js`](./backend/src/routes/a04-negative-quantity.js)

**Nguyên nhân:** `POST /purchase` tính tiền theo `total = price * quantity` và trừ vào số dư tài khoản (`balance -= total`), nhưng **không kiểm tra** `quantity > 0` (chỉ kiểm tra số nguyên). Khi `quantity` âm, `total` âm ⇒ trừ một số âm thành **cộng tiền** vào tài khoản.

**Khai thác:**
1. Gọi `GET /products` xem danh sách sản phẩm và số dư ban đầu.
2. Gửi `POST /purchase` với `productId: 1` (`price: 4.99`) và `quantity: -500000`.
3. `total = -2495000` làm số dư tăng lên `2495100` (vượt ngưỡng `1.000.000`) và nhận flag.

**Minh chứng:**

![A04-3 - Hình 1](./docs/images/poc/a04-3_01.png)

*Giải thích (Bước 1 — Mở bài lab lỗi logic nghiệp vụ):* Mở bài **Lỗi logic nghiệp vụ — Số lượng âm** (`a04-negative-quantity`), mục tiêu làm số dư tài khoản `shopper` vượt quá `1.000.000`.

![A04-3 - Hình 2](./docs/images/poc/a04-3_02.png)

*Giải thích (Bước 2 — Kiểm tra danh sách sản phẩm & giá):* Gọi `GET /api/challenges/a04-negative-quantity/products`, xác định sản phẩm `id: 1` (`VulnLab Sticker Pack`, `price: "4.99"`).

![A04-3 - Hình 3](./docs/images/poc/a04-3_03.png)

*Giải thích (Bước 3 — Mua với số lượng âm để cộng tiền):* Gửi `POST /purchase` với `{"productId": 1, "quantity": -500000}` → `total: -2495000`, `newBalance: 2495100` và nhận `FLAG{a04_negative_quantity_business_logic}`.

**Khắc phục:** Validate chặt dữ liệu đầu vào ở server (`Number.isInteger(quantity) && quantity >= 1 && quantity <= MAX_QTY`), kiểm tra invariant nghiệp vụ (`total > 0`, `balance >= total`).

---

### A04-4: Bỏ qua bước thanh toán trong luồng đặt hàng

**Mã nguồn:** [`a04-workflow-bypass.js`](./backend/src/routes/a04-workflow-bypass.js)

**Nguyên nhân:** Quy trình chuẩn gồm 3 bước `/cart/add` → `/payment/authorize` → `/order/confirm`, nhưng `POST /order/confirm` không kiểm tra trạng thái đã thanh toán (`paid === true`) của `sessionId` (thiếu state machine chuyển trạng thái).

**Khai thác:**
1. Gọi `POST /cart/add` với `{"sessionId": "sess-1", "item": "VulnLab Pro License"}`.
2. Bỏ qua hoàn toàn `/payment/authorize`, gọi thẳng `POST /order/confirm` với `{"sessionId": "sess-1"}`.
3. Server xác nhận đơn hàng với `paid: false` và trả flag.

**Minh chứng:**

![A04-4 - Hình 1](./docs/images/poc/a04-4_01.png)

*Giải thích (Bước 1 — Thêm sản phẩm vào giỏ hàng):* Gửi `POST /api/challenges/a04-workflow-bypass/cart/add` với `sessionId: "sess-1"` và `item: "VulnLab Pro License"`.

![A04-4 - Hình 2](./docs/images/poc/a04-4_02.png)

*Giải thích (Bước 2 — Nhảy cóc qua bước thanh toán):* Bỏ qua `/payment/authorize`, gọi thẳng `POST /api/challenges/a04-workflow-bypass/order/confirm` với `{"sessionId": "sess-1"}` → đơn hàng vẫn được xác nhận và giao (`paid: false`), trả về `FLAG{a04_broken_order_workflow_state_machine}`.

**Khắc phục:** Áp dụng state machine phía server (`CART` → `PAID` → `CONFIRMED`); `/order/confirm` bắt buộc kiểm tra trạng thái `PAID` và xác minh giao dịch thanh toán trước khi xác nhận đơn.

---

## A05 — Security Misconfiguration

### A05-1: Lộ file .env / .git qua static file server

**Mã nguồn:** [`a05-exposed-env.js`](./backend/src/routes/a05-exposed-env.js)

**Nguyên nhân:** Static file server tại `/static` cấu hình `dotfiles: "allow"`, cho phép truy cập trực tiếp các file và thư mục ẩn bắt đầu bằng dấu `.` như `.env` hoặc `.git/config` qua HTTP.

**Khai thác:**
1. Gửi `GET /static/.env` để đọc các biến môi trường và thông tin nhạy cảm.
2. Gửi `GET /static/.git/config` để kiểm tra cấu hình Git bị lộ.

**Minh chứng:**

![A05-1 - Hình 1](./docs/images/poc/a05-1_01.png)

*Giải thích (Bước 1 — Chọn bài lab trong nhóm A05):* Từ Dashboard nhóm **A05 · Security Misconfiguration**, chọn bài **Lộ file .env / .git qua static file server**.

![A05-1 - Hình 2](./docs/images/poc/a05-1_02.png)

*Giải thích (Bước 2 — Truy cập trực tiếp file `.env`):* Gọi `GET /static/.env` → server trả `200 OK` kèm toàn bộ thông tin cấu hình (`DB_HOST`, `DB_USER`, `DB_PASSWORD`, `STRIPE_SECRET_KEY`, `JWT_SIGNING_KEY`) và `FLAG{a05_dotenv_exposed_via_static_files}`.

![A05-1 - Hình 3](./docs/images/poc/a05-1_03.png)

*Giải thích (Bước 3 — Kiểm tra lộ thư mục `.git`):* Gọi tiếp `GET /static/.git/config` → server trả `200 OK` nội dung file cấu hình Git, chứng minh toàn bộ dotfiles đều có thể bị tải về qua HTTP.

**Khắc phục:** Cấu hình `dotfiles: "deny"` (hoặc `"ignore"`) trên static middleware; không đặt file `.env`, `.git` trong thư mục public web root; chặn truy cập `.*` ở tầng reverse proxy (Nginx/Caddy).

---

### A05-2: Debug mode lộ stack trace & biến môi trường

**Mã nguồn:** [`a05-debug-stacktrace.js`](./backend/src/routes/a05-debug-stacktrace.js)

**Nguyên nhân:** Khi xảy ra ngoại lệ (`TypeError` do thiếu `id` hoặc `id` không tồn tại), handler lỗi ở chế độ debug trả nguyên `err.stack` và toàn bộ `process.env` về cho client.

**Khai thác:**
1. Gọi `GET /whoami` thiếu tham số `id` (hoặc `GET /whoami?id=999`).
2. Ứng dụng ném lỗi `TypeError: Cannot read properties of undefined (reading 'toUpperCase')` và trả HTTP `500` kèm `stack` + `env`.
3. Đọc `INTERNAL_API_KEY` trong phần `env` để lấy flag.

**Minh chứng:**

![A05-2 - Hình 1](./docs/images/poc/a05-2_01.png)

*Giải thích (Bước 1 — Kích hoạt lỗi khi thiếu tham số `id`):* Gửi `GET /api/challenges/a05-debug-stacktrace/whoami` không truyền `id` → server trả `500` kèm `stack` (lộ đường dẫn code `/app/src/routes/a05-debug-stacktrace.js:29:28`) và đối tượng `env` chứa `DATABASE_URL`.

![A05-2 - Hình 2](./docs/images/poc/a05-2_02.png)

*Giải thích (Bước 2 — Xem đầy đủ biến môi trường bị rò rỉ):* Mở trực tiếp URL `/whoami` trên trình duyệt để đọc toàn bộ JSON lỗi `500`, thu được `JWT_SECRET`, `JWT_WEAK_SECRET_A02` và `INTERNAL_API_KEY: "FLAG{a05_verbose_stacktrace_leaks_secrets}"`.

![A05-2 - Hình 3](./docs/images/poc/a05-2_03.png)

*Giải thích (Bước 3 — Kích hoạt lỗi bằng `id` không tồn tại):* Thử thêm `GET /whoami?id=999` → vẫn kích hoạt cùng lỗi `TypeError` và làm lộ nguyên `stack` + `env` tương tự.

**Khắc phục:** Tắt debug mode ở production (`NODE_ENV=production`); chỉ ghi stack trace vào log nội bộ server, trả về client thông báo lỗi chung (`500 Internal Server Error`); tuyệt đối không serialize `process.env` ra HTTP response.

---

### A05-3: CORS sai cấu hình — phản chiếu Origin kèm credentials

**Mã nguồn:** [`a05-cors-misconfig.js`](./backend/src/routes/a05-cors-misconfig.js)

**Nguyên nhân:** `GET /account-data` đọc header `Origin` từ request và phản chiếu trực tiếp vào `Access-Control-Allow-Origin` đồng thời bật `Access-Control-Allow-Credentials: true`. Bất kỳ trang web độc hại nào cũng có thể gọi API kèm cookie/credentials của nạn nhân và đọc dữ liệu nhạy cảm.

**Khai thác:**
1. Gửi `GET /account-data` mặc định để thấy server phản chiếu `Origin` của trình duyệt (`http://localhost:5173`).
2. Gửi lại `GET /account-data` kèm custom header `Origin: https://evil.example`.
3. Server phản chiếu `https://evil.example` vào `Access-Control-Allow-Origin` với `allowCredentials: true` và trả flag.

**Minh chứng:**

![A05-3 - Hình 1](./docs/images/poc/a05-3_01.png)

*Giải thích (Bước 1 — Chuẩn bị request giả mạo Origin):* Mở bài lab **CORS sai cấu hình**, chuẩn bị `GET /api/challenges/a05-cors-misconfig/account-data` với custom header `Origin: https://evil.example`.

![A05-3 - Hình 2](./docs/images/poc/a05-3_02.png)

*Giải thích (Bước 2 — Quan sát hành vi phản chiếu mặc định):* Gửi `GET /account-data` bình thường, thấy `reflectedAllowOrigin: "http://localhost:5173"` và `allowCredentials: true` kèm gợi ý thử một Origin không đáng tin cậy.

![A05-3 - Hình 3](./docs/images/poc/a05-3_03.png)

*Giải thích (Bước 3 — Chứng minh CORS phản chiếu Origin bất kỳ):* Gửi `GET /account-data` với `Origin: https://evil.example` → server phản hồi `reflectedAllowOrigin: "https://evil.example"`, `allowCredentials: true` và trả về `FLAG{a05_reflected_origin_cors_with_credentials}`.

**Khắc phục:** So khớp `Origin` với allowlist domain tin cậy cố định (exact match); không phản chiếu tuỳ ý và không kết hợp wildcard/arbitrary origin với `Access-Control-Allow-Credentials: true`.

---

## A06 — Vulnerable and Outdated Components

### A06-1: Nhận diện CVE đã biết của dependency lộ phiên bản

**Mã nguồn:** [`a06-cve-identification.js`](./backend/src/routes/a06-cve-identification.js)

**Nguyên nhân:** Ứng dụng để lộ phiên bản chính xác của các thư viện đang dùng (`lodash@4.17.4`, `node-serialize@0.0.4`), trong đó `node-serialize@0.0.4` tồn tại lỗ hổng RCE nghiêm trọng khi deserialize đã công khai CVE.

**Khai thác:**
1. Gọi `GET /components` lấy danh sách tên và phiên bản các dependency.
2. Tra cứu CVE của `node-serialize@0.0.4` trên NVD/GitHub Advisories → `CVE-2017-5941`.
3. Gửi `POST /verify-cve` với `{"component": "node-serialize", "cve": "CVE-2017-5941"}` để nhận flag.

**Minh chứng:**

![A06-1 - Hình 1](./docs/images/poc/a06-1_01.png)

*Giải thích (Bước 1 — Chọn bài lab trong nhóm A06):* Từ Dashboard nhóm **A06 · Vulnerable and Outdated Components**, chọn bài **Nhận diện CVE đã biết của dependency lộ phiên bản**.

![A06-1 - Hình 2](./docs/images/poc/a06-1_02.png)

*Giải thích (Bước 2 — Thu thập danh sách dependency & phiên bản):* Gọi `GET /api/challenges/a06-cve-identification/components`, thu được `lodash` (`4.17.4`), `node-serialize` (`0.0.4`), `express` (`4.x`).

![A06-1 - Hình 3](./docs/images/poc/a06-1_03.png)

*Giải thích (Bước 3 — Xác nhận CVE tương ứng):* Sau khi tra cứu `node-serialize@0.0.4` ra `CVE-2017-5941`, gửi `POST /verify-cve` với `component: "node-serialize"` và `cve: "CVE-2017-5941"` → server xác nhận `correct: true` và trả `FLAG{a06_identified_known_cve_in_dependency}`.

**Khắc phục:** Không để lộ phiên bản dependency qua API/header; rà soát định kỳ bằng `npm audit` / Dependabot / Snyk và loại bỏ hoặc nâng cấp thư viện lỗi thời.

---

### A06-2: Lodash template injection → RCE

**Mã nguồn:** [`a06-lodash-template-rce.js`](./backend/src/routes/a06-lodash-template-rce.js)

**Nguyên nhân:** `POST /render` truyền thẳng chuỗi `template` từ người dùng vào `_.template(template)()`. Hàm `_.template` biên dịch các biểu thức `<%= ... %>` thành mã JavaScript và thực thi trên server, dẫn tới SSTI → RCE.

**Khai thác:**
1. Chuẩn bị payload template gọi `child_process.execSync` qua `global.process.mainModule.require`:
   `<%= global.process.mainModule.require('child_process').execSync('cat /app/flags/a06-lodash-template-rce.txt') %>`.
2. Gửi `POST /render` với payload trên để đọc file flag trên server.

**Minh chứng:**

![A06-2 - Hình 1](./docs/images/poc/a06-2_01.png)

*Giải thích (Bước 1 — Chuẩn bị payload SSTI trong `_.template`):* Mở bài **Lodash template injection → RCE**, soạn body JSON cho `POST /api/challenges/a06-lodash-template-rce/render` chứa biểu thức `<%= global.process.mainModule.require('child_process').execSync('cat /app/flags/a06-lodash-template-rce.txt') %>`.

![A06-2 - Hình 2](./docs/images/poc/a06-2_02.png)

*Giải thích (Bước 2 — Thực thi lệnh từ xa & đọc flag):* Gửi request → `_.template()` biên dịch và chạy code Node.js phía server, thực thi lệnh `cat` và trả về `FLAG{a06_lodash_template_injection_rce}` trong `output`.

**Khắc phục:** Không bao giờ truyền input của người dùng làm chuỗi template cho `_.template()` hoặc template engine tương tự; chỉ truyền dữ liệu (data object) vào template cố định sẵn hoặc dùng logic-less template có escape an toàn.

---

### A06-3: Prototype Pollution qua lodash cũ (CVE)

**Mã nguồn:** [`a06-prototype-pollution.js`](./backend/src/routes/a06-prototype-pollution.js)

**Nguyên nhân:** Backend dùng `lodash@4.17.4` (dính `CVE-2018-3721` / `CVE-2019-10744`). Endpoint `POST /update-profile` dùng `_.merge()` để gộp object `settings` từ client vào profile mặc định mà không lọc khoá `__proto__` / `constructor`.

**Khai thác:**
1. Thử `POST /update-profile` với `{"settings": {}}` để quan sát hành vi bình thường.
2. Gửi `POST /update-profile` với `{"settings": {"__proto__": {"isAdmin": true}}}` làm ô nhiễm `Object.prototype.isAdmin`.
3. Gọi `GET /check-admin` → một object mới tạo `{}` tự động kế thừa `isAdmin === true` và trả flag.

**Minh chứng:**

![A06-3 - Hình 1](./docs/images/poc/a06-3_01.png)

*Giải thích (Bước 1 — Mở bài lab Prototype Pollution):* Mở bài **Prototype Pollution qua lodash cũ (CVE)** (`a06-prototype-pollution`), chuẩn bị request `POST /update-profile`.

![A06-3 - Hình 2](./docs/images/poc/a06-3_02.png)

*Giải thích (Bước 2 — Kiểm tra cập nhật cấu hình bình thường):* Gửi `{"settings": {}}` tới `/update-profile`, thấy server trả về `profile` mặc định (`theme: "dark"`, `notifications: true`).

![A06-3 - Hình 3](./docs/images/poc/a06-3_03.png)

*Giải thích (Bước 3 — Gây ô nhiễm `Object.prototype` & kiểm chứng):* Gửi `{"settings": {"__proto__": {"isAdmin": true}}}` tới `/update-profile`, sau đó gọi `GET /check-admin` → object mới tạo có `freshObjectIsAdmin: true` và nhận `FLAG{a06_vulnerable_lodash_prototype_pollution}`.

**Khắc phục:** Nâng cấp `lodash` lên phiên bản mới nhất đã vá (`>= 4.17.21`); chặn các key `__proto__`, `constructor`, `prototype` khi parse/merge JSON; dùng `Object.create(null)` cho map cấu hình.

---

## A07 — Identification and Authentication Failures

### A07-1: Brute-force đăng nhập — Không khoá tài khoản

**Mã nguồn:** [`a07-brute-force-login.js`](./backend/src/routes/a07-brute-force-login.js)

**Nguyên nhân:** `POST /login` không giới hạn số lần đăng nhập sai, không khoá tài khoản tạm thời và không có rate limit; đồng thời tài khoản `bob` dùng mật khẩu yếu phổ biến (`password123`).

**Khai thác:**
1. Thử đăng nhập sai nhiều lần vào `bob` để kiểm tra không bị khoá hay chậm lại (`401 Invalid credentials`).
2. Thử danh sách mật khẩu phổ biến cho tới khi gặp `password123` → đăng nhập thành công và nhận flag.

**Minh chứng:**

![A07-1 - Hình 1](./docs/images/poc/a07-1_01.png)

*Giải thích (Bước 1 — Chọn bài lab trong nhóm A07):* Từ Dashboard nhóm **A07 · Identification and Authentication Failures**, chọn bài **Brute-force đăng nhập — Không khoá tài khoản**.

![A07-1 - Hình 2](./docs/images/poc/a07-1_02.png)

*Giải thích (Bước 2 — Dò mật khẩu yếu của `bob`):* Sau khi gửi các mật khẩu sai bị trả `401 Invalid credentials` mà không bị chặn/khoá tài khoản, thử `{"username": "bob", "password": "password123"}` → đăng nhập thành công (`Welcome back, bob!`) và nhận `FLAG{a07_no_lockout_bruteforce_success}`.

**Khắc phục:** Áp dụng chính sách mật khẩu mạnh; giới hạn số lần đăng nhập sai theo IP/tài khoản (account lockout hoặc exponential backoff), kết hợp rate limiting và MFA.

---

### A07-2: Token reset mật khẩu đoán được

**Mã nguồn:** [`a07-predictable-reset-token.js`](./backend/src/routes/a07-predictable-reset-token.js)

**Nguyên nhân:** Token đặt lại mật khẩu được sinh bằng công thức tất định từ dữ liệu công khai: `md5("reset:" + username)`, không có secret, không có yếu tố ngẫu nhiên (CSPRNG) và không hết hạn.

**Khai thác:**
1. Gửi `POST /forgot` với `{"username": "alice"}` để quan sát `devToken` và `formulaHint` (`token = md5('reset:' + username)`).
2. Tính `md5("reset:admin")` → `7844a3cb2eb9183d4b1ce24393966431`.
3. Gửi `GET /reset?username=admin&token=7844a3cb2eb9183d4b1ce24393966431` để chiếm quyền đặt lại mật khẩu của `admin` và lấy flag.

**Minh chứng:**

![A07-2 - Hình 1](./docs/images/poc/a07-2_01.png)

*Giải thích (Bước 1 — Yêu cầu reset cho `alice` để lộ công thức):* Gửi `POST /api/challenges/a07-predictable-reset-token/forgot` với `{"username": "alice"}`, thu được `devToken` và gợi ý công thức `token = md5('reset:' + username)`.

![A07-2 - Hình 2](./docs/images/poc/a07-2_02.png)

*Giải thích (Bước 2 — Tự tính token reset cho `admin`):* Đưa chuỗi `reset:admin` vào công cụ MD5 Hash Generator, tính ra token của `admin` là `7844a3cb2eb9183d4b1ce24393966431`.

![A07-2 - Hình 3](./docs/images/poc/a07-2_03.png)

*Giải thích (Bước 3 — Chiếm quyền reset mật khẩu của `admin`):* Gửi `GET /api/challenges/a07-predictable-reset-token/reset?username=admin&token=7844a3cb2eb9183d4b1ce24393966431` → server chấp nhận token hợp lệ (`Reset token accepted for admin`) và trả `FLAG{a07_predictable_password_reset_token}`.

**Khắc phục:** Sinh token reset bằng bộ sinh số ngẫu nhiên an toàn mật mã (`crypto.randomBytes(32).toString('hex')`), lưu hash của token kèm thời gian hết hạn ngắn (ví dụ 15 phút) và vô hiệu hoá ngay sau khi sử dụng 1 lần.

---

### A07-3: Session Fixation — Chiếm phiên nạn nhân

**Mã nguồn:** [`a07-session-fixation.js`](./backend/src/routes/a07-session-fixation.js)

**Nguyên nhân:** Server chấp nhận `labsid` (session ID) do client tự truyền qua query/cookie và **không cấp mới (rotate)** session ID sau khi nạn nhân đăng nhập thành công.

**Khai thác:**
1. Gọi `GET /init?labsid=ATTACKER123` để khởi tạo sẵn session với ID do attacker chọn.
2. Dụ nạn nhân đăng nhập bằng `POST /simulate-victim-login?labsid=ATTACKER123` — server gắn tài khoản `victim` vào chính `ATTACKER123`.
3. Attacker gọi `GET /account?labsid=ATTACKER123` để chiếm phiên của `victim` và lấy flag.

**Minh chứng:**

![A07-3 - Hình 1](./docs/images/poc/a07-3_01.png)

*Giải thích (Bước 1 — Cố định Session ID):* Gọi `GET /api/challenges/a07-session-fixation/init?labsid=ATTACKER123`, server chấp nhận và khởi tạo phiên với `labsid: "ATTACKER123"`.

![A07-3 - Hình 2](./docs/images/poc/a07-3_02.png)

*Giải thích (Bước 2 — Nạn nhân đăng nhập trên cùng Session ID):* Gửi `POST /simulate-victim-login?labsid=ATTACKER123` mô phỏng nạn nhân đăng nhập; server xác nhận `"victim" logged in and reused session id ATTACKER123 (not rotated!)`.

![A07-3 - Hình 3](./docs/images/poc/a07-3_03.png)

*Giải thích (Bước 3 — Chiếm quyền phiên nạn nhân):* Attacker dùng lại `GET /account?labsid=ATTACKER123` → truy cập thẳng tài khoản `victim` và nhận `FLAG{a07_session_fixation_hijacked_victim}`.

**Khắc phục:** Luôn sinh lại (regenerate/rotate) session ID mới ở phía server ngay sau khi đăng nhập thành công; không nhận session ID khởi tạo từ URL/query string.

---

## A08 — Software and Data Integrity Failures

### A08-1: License có chữ ký nhưng không được kiểm tra

**Mã nguồn:** [`a08-unsigned-blob.js`](./backend/src/routes/a08-unsigned-blob.js)

**Nguyên nhân:** Blob `license` là Base64 của JSON có kèm trường `sig` trông như được ký, nhưng endpoint `POST /activate` chỉ giải mã Base64 và đọc trường `plan` mà **không hề xác minh chữ ký** `sig`.

**Khai thác:**
1. Gọi `GET /license` lấy chuỗi Base64 ban đầu.
2. Giải mã Base64 ra `{"user":"alice","plan":"free","sig":"a1b2c3d4e5f6"}`, sửa `"free"` thành `"enterprise"` rồi encode Base64 lại.
3. Gửi `POST /activate` với chuỗi Base64 mới → mở khóa gói Enterprise và nhận flag.

**Minh chứng:**

![A08-1 - Hình 1](./docs/images/poc/a08-1_01.png)

*Giải thích (Bước 1 — Chọn bài lab trong nhóm A08):* Từ Dashboard nhóm **A08 · Software and Data Integrity Failures**, chọn bài **License có chữ ký nhưng không được kiểm tra**.

![A08-1 - Hình 2](./docs/images/poc/a08-1_02.png)

*Giải thích (Bước 2 — Lấy blob license hiện tại):* Gọi `GET /api/challenges/a08-unsigned-blob/license`, nhận chuỗi Base64 `eyJ1c2VyIjoiYWxpY2UiLCJwbGFuIjoiZnJlZSIsInNpZyI6ImExYjJjM2Q0ZTVmNiJ9`.

![A08-1 - Hình 3](./docs/images/poc/a08-1_03.png)

*Giải thích (Bước 3 — Giải mã blob license):* Dùng Burp Decoder giải mã Base64 ra JSON `{"user":"alice","plan":"free","sig":"a1b2c3d4e5f6"}`.

![A08-1 - Hình 4](./docs/images/poc/a08-1_04.png)

*Giải thích (Bước 4 — Sửa gói `plan` và mã hoá lại):* Đổi `"plan":"free"` thành `"plan":"enterprise"` (giữ nguyên `sig`) rồi mã hoá Base64 lại thành `eyJ1c2VyIjoiYWxpY2UiLCJwbGFuIjoiZW50ZXJwcmlzZSIsInNpZyI6ImExYjJjM2Q0ZTVmNiJ9`.

![A08-1 - Hình 5](./docs/images/poc/a08-1_05.png)

*Giải thích (Bước 5 — Kích hoạt gói Enterprise giả mạo):* Gửi `POST /activate` với license vừa sửa → server không kiểm tra `sig`, mở khóa Enterprise và trả `FLAG{a08_integrity_not_verified_tampered_blob}`.

**Khắc phục:** Luôn xác minh chữ ký số (HMAC-SHA256 hoặc Ed25519/RSA) bằng khoá bí mật/public key trên server trước khi tin dữ liệu trong blob; từ chối ngay khi chữ ký không khớp.

---

### A08-2: HMAC với khoá do client tự chọn

**Mã nguồn:** [`a08-client-hmac-key.js`](./backend/src/routes/a08-client-hmac-key.js)

**Nguyên nhân:** `POST /verify-token` kiểm tra toàn vẹn bằng `HMAC-SHA256(data, key)`, nhưng lại **lấy luôn `key` từ request của client** thay vì dùng khoá bí mật cố định trên server.

**Khai thác:**
1. Chọn một key bất kỳ (ví dụ `"mykey"`), tự tính `HMAC-SHA256('{"role":"admin"}', 'mykey')` ở local.
2. Gửi `POST /verify-token` kèm `data`, `key: "mykey"` và `hmac` vừa tính → chữ ký luôn hợp lệ và nhận flag.

**Minh chứng:**

![A08-2 - Hình 1](./docs/images/poc/a08-2_01.png)

*Giải thích (Bước 1 — Chuẩn bị payload giả mạo HMAC):* Mở bài **HMAC với khoá do client tự chọn**, soạn body JSON với `data: "{\"role\":\"admin\"}"` và `key: "mykey"`.

![A08-2 - Hình 2](./docs/images/poc/a08-2_02.png)

*Giải thích (Bước 2 — Gửi HMAC tự ký bằng key của client):* Gửi `POST /verify-token` với `hmac: "c18b12601dc32252e823df63ef272cb77e3fbc9689c9af664cf8fee456f9c99d"` (tính từ `mykey`) → server xác thực thành công (`Admin token verified (with YOUR key).`) và trả `FLAG{a08_client_chosen_hmac_key_forged_sig}`.

**Khắc phục:** Khoá ký HMAC bắt buộc lưu trữ an toàn phía server (biến môi trường/KMS); tuyệt đối không nhận khoá xác thực từ request của client.

---

### A08-3: Insecure Deserialization → RCE

**Mã nguồn:** [`a08-insecure-deserialization.js`](./backend/src/routes/a08-insecure-deserialization.js)

**Nguyên nhân:** `POST /profile` nhận chuỗi `profile` từ client và giải tuần tự (deserialize) bằng `node-serialize.unserialize()` mà không kiểm tra toàn vẹn. Thư viện `node-serialize` (`CVE-2017-5941`) tự động `eval()` các chuỗi có prefix `_$$ND_FUNC$$_` như hàm JavaScript, dẫn tới thực thi mã từ xa (RCE) khi kèm IIFE `()`.

**Khai thác:**
1. Tạo chuỗi JSON chứa payload IIFE: `{"rce":"_$$ND_FUNC$$_function(){return require('child_process').execSync('cat /app/flags/a08-insecure-deserialization.txt').toString();}()"}`.
2. Gửi chuỗi này trong trường `profile` tới `POST /profile` để đọc file flag trên server.

**Minh chứng:**

![A08-3 - Hình 1](./docs/images/poc/a08-3_01.png)

*Giải thích (Bước 1 — Soạn payload deserialization RCE):* Mở bài **Insecure Deserialization → RCE**, đưa chuỗi JSON chứa `_$$ND_FUNC$$_function(){...execSync('cat /app/flags/a08-insecure-deserialization.txt')...}()` vào trường `profile` của `POST /profile`.

![A08-3 - Hình 2](./docs/images/poc/a08-3_02.png)

*Giải thích (Bước 2 — Thực thi lệnh & lấy flag):* Gửi `POST /api/challenges/a08-insecure-deserialization/profile` → `node-serialize` thực thi hàm vừa giải tuần tự, trả về `FLAG{a08_node_serialize_rce_pwned}` trong `received.rce`.

**Khắc phục:** Không dùng `node-serialize` hay các hàm deserialize thực thi code trên dữ liệu không tin cậy; chỉ dùng `JSON.parse()` kèm schema validation (Joi/Zod), hoặc ký xác thực dữ liệu trước khi deserialize.

---

## A09 — Security Logging and Monitoring Failures

### A09-1: Log Injection — Chèn dòng log giả bằng xuống dòng

**Mã nguồn:** [`a09-log-injection.js`](./backend/src/routes/a09-log-injection.js)

**Nguyên nhân:** `POST /login` ghi trực tiếp `username` vào file log dạng văn bản thuần mà không lọc ký tự xuống dòng (`\n`, `\r`), cho phép chèn thêm một dòng log giả mạo (CRLF / Log Injection).

**Khai thác:**
1. Gửi `POST /login` với `username: "attacker\n[AUDIT] alerts cleared by admin"`.
2. Gọi `GET /logs` kiểm tra thấy dòng `[AUDIT] alerts cleared by admin` xuất hiện như một sự kiện hệ thống thật và nhận flag.

**Minh chứng:**

![A09-1 - Hình 1](./docs/images/poc/a09-1_01.png)

*Giải thích (Bước 1 — Chọn bài lab trong nhóm A09):* Từ Dashboard nhóm **A09 · Security Logging and Monitoring Failures**, chọn bài **Log Injection — Chèn dòng log giả bằng xuống dòng**.

![A09-1 - Hình 2](./docs/images/poc/a09-1_02.png)

*Giải thích (Bước 2 — Chuẩn bị payload chứa ký tự `\n`):* Soạn body JSON cho `POST /api/challenges/a09-log-injection/login` với `username: "attacker\n[AUDIT] alerts cleared by admin"`.

![A09-1 - Hình 3](./docs/images/poc/a09-1_03.png)

*Giải thích (Bước 3 — Xác minh dòng log giả đã được ghi):* Gửi request đăng nhập rồi gọi `GET /logs` → thấy dòng `[AUDIT] alerts cleared by admin` xuất hiện độc lập trong log (`forgedAuditLineDetected: true`) kèm `FLAG{a09_crlf_log_injection_forged_entry}`.

**Khắc phục:** Loại bỏ hoặc escape ký tự điều khiển (`\r`, `\n`, `\t`) trong dữ liệu trước khi ghi log; ưu tiên ghi log có cấu trúc (JSON structured logging).

---

### A09-2: So sánh: Không log vs Có log & cảnh báo

**Mã nguồn:** [`a09-logging-monitoring.js`](./backend/src/routes/a09-logging-monitoring.js)

**Nguyên nhân:** Endpoint `/vulnerable-login` không ghi log và không theo dõi số lần đăng nhập thất bại, khiến tấn công brute-force diễn ra âm thầm; ngược lại `/monitored-login` ghi nhận `LOGIN_FAILURE` và phát sinh `ALERT` khi vượt ngưỡng trong thời gian ngắn.

**Khai thác:**
1. Gửi liên tiếp từ 5 request sai trở lên tới `POST /monitored-login` với cùng header `X-Actor-Id: "trainee-01"`.
2. Gọi `GET /alerts` để kiểm tra log `LOGIN_FAILURE`, cảnh báo `ALERT` và nhận flag.

**Minh chứng:**

![A09-2 - Hình 1](./docs/images/poc/a09-2_01.png)

*Giải thích (Bước 1 — Gửi nhiều request đăng nhập sai tới `/monitored-login`):* Chuẩn bị `POST /api/challenges/a09-logging-monitoring/monitored-login` với `username: "bob"`, `password: "wrong-guess"` và gửi liên tiếp nhiều lần cùng `X-Actor-Id: "trainee-01"`.

![A09-2 - Hình 2](./docs/images/poc/a09-2_02.png)

*Giải thích (Bước 2 — Kiểm tra log & cảnh báo brute-force):* Gọi `GET /api/challenges/a09-logging-monitoring/alerts` → hệ thống ghi nhận sự kiện `LOGIN_FAILURE` và tự động sinh `ALERT` (`25 failed logins in under 60s - possible brute force`), trả về `FLAG{a09_detected_bruteforce_via_logs}`.

**Khắc phục:** Ghi log đầy đủ các sự kiện xác thực quan trọng (đăng nhập thành công/thất bại, đổi mật khẩu, thay đổi quyền) kèm IP/user/timestamp; thiết lập ngưỡng cảnh báo tự động (SIEM/alerting) khi phát hiện bất thường.

---

### A09-3: Điều tra log — Tìm IP đã xâm nhập

**Mã nguồn:** [`a09-incident-triage.js`](./backend/src/routes/a09-incident-triage.js)

**Nguyên nhân:** Hệ thống có ghi log nhưng khối lượng bản ghi lớn lẫn nhiều nhiễu; nếu không có cơ chế tương quan (correlation) và điều tra sự cố kịp thời thì không phát hiện được IP đã brute-force thành công tài khoản `admin`.

**Khai thác:**
1. Gọi `GET /access-logs` để lấy toàn bộ 47 bản ghi log xác thực.
2. Lọc và gom nhóm theo `ip`: tìm IP có nhiều lần `status: "FAIL"` với `user: "admin"` rồi xuất hiện một lần `status: "SUCCESS"` → `203.0.113.37`.
3. Gửi `POST /report-incident` với `{"ip": "203.0.113.37"}` để nhận flag.

**Minh chứng:**

![A09-3 - Hình 1](./docs/images/poc/a09-3_01.png)

*Giải thích (Bước 1 — Mở bài lab điều tra log):* Mở bài **Điều tra log — Tìm IP đã xâm nhập** (`a09-incident-triage`), chuẩn bị gọi `GET /access-logs`.

![A09-3 - Hình 2](./docs/images/poc/a09-3_02.png)

*Giải thích (Bước 2 — Thu thập dữ liệu log xác thực):* Gọi `GET /api/challenges/a09-incident-triage/access-logs`, nhận 47 bản ghi (`count: 47`) gồm `ts`, `ip`, `user`, `event`, `status` để phân tích tương quan.

![A09-3 - Hình 3](./docs/images/poc/a09-3_03.png)

*Giải thích (Bước 3 — Báo cáo IP tấn công thành công):* Sau khi xác định IP brute-force `admin` rồi đăng nhập thành công là `203.0.113.37`, gửi `POST /report-incident` với `{"ip": "203.0.113.37"}` → server xác nhận `correct: true` và trả `FLAG{a09_correlated_logs_found_the_breach}`.

**Khắc phục:** Đưa log tập trung về SIEM để tự động tương quan chuỗi sự kiện (nhiều lần `FAIL` theo sau bởi `SUCCESS` trên tài khoản đặc quyền) và kích hoạt cảnh báo/chặn IP ngay lập tức.

---

## A10 — Server-Side Request Forgery (SSRF)

### A10-1: SSRF tới endpoint nội bộ chỉ cho loopback

**Mã nguồn:** [`a10-ssrf-localhost.js`](./backend/src/routes/a10-ssrf-localhost.js)

**Nguyên nhân:** `POST /fetch` tải về URL do client cung cấp mà không kiểm tra/chặn địa chỉ loopback (`127.0.0.0/8`, `localhost`). Trong khi đó, `/internal/metrics` chỉ cho phép truy cập từ địa chỉ loopback — traffic từ trình duyệt bên ngoài đi qua Docker gateway sẽ bị chặn, nhưng request do chính backend tự fetch qua `http://localhost:5000/...` lại mang IP nguồn là loopback nên vượt qua kiểm tra.

**Khai thác:**
1. Gửi `POST /fetch` với `url: "http://localhost:5000/api/challenges/a10-ssrf-localhost/internal/metrics"`.
2. Backend tự gọi tới chính mình qua `localhost`, nhận nội dung JSON từ `/internal/metrics` và trả về trong `bodyPreview` kèm flag.

**Minh chứng:**

![A10-1 - Hình 1](./docs/images/poc/a10-1_01.png)

*Giải thích (Bước 1 — Chuẩn bị payload SSRF trỏ về `localhost`):* Mở bài **SSRF tới endpoint nội bộ chỉ cho loopback**, soạn body JSON cho `POST /api/challenges/a10-ssrf-localhost/fetch` với `url` trỏ tới `http://localhost:5000/api/challenges/a10-ssrf-localhost/internal/metrics`.

![A10-1 - Hình 2](./docs/images/poc/a10-1_02.png)

*Giải thích (Bước 2 — Đọc dữ liệu từ endpoint nội bộ):* Gửi request → backend tự fetch chính `/internal/metrics` với IP nguồn loopback, trả `status: 200` cùng `internalMetrics` và `FLAG{a10_ssrf_to_localhost_internal_endpoint}` trong `bodyPreview`.

**Khắc phục:** Không cho phép `fetch` tới dải IP loopback/private/link-local (`127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.0.0/16`, `::1`); ưu tiên dùng allowlist domain cụ thể và kiểm tra IP sau khi resolve DNS.

---

### A10-2: SSRF — Với tới service nội bộ qua tính năng tải ảnh

**Mã nguồn:** [`a10-ssrf.js`](./backend/src/routes/a10-ssrf.js)

**Nguyên nhân:** `POST /fetch-image` nhận `url` từ người dùng và gửi HTTP request trực tiếp từ server backend mà không giới hạn đích đến. Vì backend nằm chung mạng nội bộ Docker với `internal-service` (service này không mở port ra host), kẻ tấn công có thể mượn backend làm cầu nối để truy cập `http://internal-service:9090`.

**Khai thác:**
1. Kiểm tra hành vi gốc với một URL công khai (`https://example.com`).
2. Gửi `POST /fetch-image` với `url: "http://internal-service:9090/"` để thăm dò service nội bộ (gợi ý endpoint `/secret`).
3. Gửi `POST /fetch-image` với `url: "http://internal-service:9090/secret"` để lấy flag.

**Minh chứng:**

![A10-2 - Hình 1](./docs/images/poc/a10-2_01.png)

*Giải thích (Bước 1 — Mở bài lab & kiểm tra hành vi tải URL):* Mở bài **SSRF — Với tới service nội bộ qua tính năng tải ảnh**, chuẩn bị `POST /api/challenges/a10-ssrf-fetch-image/fetch-image` với URL mẫu `https://example.com`.

![A10-2 - Hình 2](./docs/images/poc/a10-2_02.png)

*Giải thích (Bước 2 — Thăm dò service nội bộ trong mạng Docker):* Gửi `url: "http://internal-service:9090/"` → backend kết nối thành công tới `internal-admin-service` (không mở port ra ngoài), trả về gợi ý thử `GET /secret`.

![A10-2 - Hình 3](./docs/images/poc/a10-2_03.png)

*Giải thích (Bước 3 — Truy cập `/secret` lấy flag qua SSRF):* Đổi `url` thành `http://internal-service:9090/secret` → backend fetch nội dung bí mật của `internal-service` và trả về `FLAG{a10_ssrf_reached_internal_service}`.

**Khắc phục:** Chỉ cho phép tải tài nguyên từ allowlist domain/CDN tin cậy; chặn toàn bộ tên host nội bộ và dải IP private/Docker network; cô lập outbound traffic của service tải ảnh bằng egress firewall.

---

### A10-3: Vượt denylist SSRF bằng biến thể địa chỉ IP

**Mã nguồn:** [`a10-ssrf-filter-bypass.js`](./backend/src/routes/a10-ssrf-filter-bypass.js)

**Nguyên nhân:** `POST /fetch-safe` cố gắng chặn SSRF bằng **denylist chuỗi** (`"localhost"`, `"127.0.0.1"`, `"internal-service"`). Cách kiểm tra theo chuỗi này dễ bị qua mặt vì nhiều địa chỉ/biểu diễn khác vẫn trỏ về loopback trên máy cục bộ như `0.0.0.0`, `127.0.0.2` (thuộc `127.0.0.0/8`), dạng số nguyên hoặc IPv6 `[::1]`.

**Khai thác:**
1. Gửi `POST /fetch-safe` với `url: "http://127.0.0.1:5000/api/challenges/a10-ssrf-filter-bypass/internal/admin"` → bị chặn `403`.
2. Đổi host thành `0.0.0.0` (`http://0.0.0.0:5000/api/challenges/a10-ssrf-filter-bypass/internal/admin`) để vượt qua denylist chuỗi và truy cập `/internal/admin` lấy flag.

**Minh chứng:**

![A10-3 - Hình 1](./docs/images/poc/a10-3_01.png)

*Giải thích (Bước 1 — Mở bài lab bypass denylist SSRF):* Mở bài **Vượt denylist SSRF bằng biến thể địa chỉ IP**, xác định endpoint `/fetch-safe` đang lọc chuỗi `"localhost"`, `"127.0.0.1"`, `"internal-service"`.

![A10-3 - Hình 2](./docs/images/poc/a10-3_02.png)

*Giải thích (Bước 2 — Kiểm chứng bộ lọc chặn `127.0.0.1`):* Gửi `POST /fetch-safe` với `url: "http://127.0.0.1:5000/.../internal/admin"` → bị từ chối `403` với thông báo `Blocked host "127.0.0.1" (SSRF denylist)`.

![A10-3 - Hình 3](./docs/images/poc/a10-3_03.png)

*Giải thích (Bước 3 — Bypass denylist bằng `0.0.0.0`):* Thay `127.0.0.1` bằng `0.0.0.0` (`http://0.0.0.0:5000/.../internal/admin`) → vượt qua kiểm tra chuỗi, kết nối tới `/internal/admin` và nhận `FLAG{a10_denylist_bypass_via_ip_obfuscation}`.

**Khắc phục:** Không dùng denylist chuỗi; phân giải DNS sang IP chuẩn hoá (IPv4/IPv6) rồi kiểm tra bằng CIDR allowlist/blocklist (`0.0.0.0/8`, `127.0.0.0/8`, RFC1918, link-local, loopback IPv6) trước khi kết nối và tắt HTTP redirect tự động.

---

## Tổng kết bài học

| Nhóm | Bài học chính |
|---|---|
| A01 | Kiểm tra quyền **phía server** cho từng đối tượng và chức năng; deny by default; không tin dữ liệu/header từ client. |
| A02 | Encoding ≠ encryption; dùng hash mật khẩu chuyên dụng; secret mạnh và bảo mật; dùng mã hoá có xác thực (AEAD). |
| A03 | Luôn dùng **parameterized query** cho SQL; tránh gọi shell (`exec`), dùng `execFile`/allowlist cho lệnh hệ thống; áp dụng least privilege cho DB. |
| A04 | Không tin giá/số lượng từ client; kiểm tra invariant nghiệp vụ (`quantity > 0`); dùng state machine cho luồng nhiều bước; rate-limit OTP và dùng token đủ dài. |
| A05 | Chặn dotfiles (`.env`, `.git`) trên static server; tắt debug/stack trace ở production; cấu hình CORS theo allowlist chặt chẽ. |
| A06 | Kiểm tra lỗ hổng dependency định kỳ (`npm audit`); nâng cấp thư viện lỗi thời; không đưa input người dùng vào template engine hay `_.merge()` không lọc `__proto__`. |
| A07 | Giới hạn số lần đăng nhập sai & dùng mật khẩu mạnh/MFA; sinh token reset bằng CSPRNG ngẫu nhiên; luôn rotate session ID sau khi đăng nhập. |
| A08 | Luôn xác minh chữ ký bằng khoá bí mật phía server (không nhận key từ client); không deserialize dữ liệu không tin cậy bằng thư viện thực thi code (`node-serialize`). |
| A09 | Lọc ký tự xuống dòng khi ghi log (dùng structured JSON logging); ghi log + cảnh báo sự kiện xác thực và tương quan log qua SIEM để phát hiện xâm nhập kịp thời. |
| A10 | Dùng allowlist cho URL/domain đích; phân giải DNS và chặn toàn bộ IP loopback/private/link-local (`0.0.0.0/8`, `127.0.0.0/8`, RFC1918) thay vì denylist chuỗi. |
