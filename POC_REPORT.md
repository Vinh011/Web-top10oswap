# Báo Cáo PoC — Project Pen (OWASP Top 10)

> Báo cáo PoC kèm giải thích nguyên nhân, cách khai thác, hình ảnh minh chứng (27 ảnh) và cách khắc phục. Toàn bộ chạy trên **lab cục bộ (Docker) cố tình chứa lỗ hổng**, dữ liệu giả lập, chỉ dùng cho học tập.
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

## Tổng kết bài học

| Nhóm | Bài học chính |
|---|---|
| A01 | Kiểm tra quyền **phía server** cho từng đối tượng và chức năng; deny by default; không tin dữ liệu/header từ client. |
| A02 | Encoding ≠ encryption; dùng hash mật khẩu chuyên dụng; secret mạnh và bảo mật; dùng mã hoá có xác thực (AEAD). |
