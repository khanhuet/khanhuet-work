# KHANHUET · khanhuet.work

Website cá nhân của Nguyen Van Khanh. Code viết bằng Next.js 15 và chạy trên Vercel.

---

## 1. Đưa code lên GitHub (khoảng 5 phút)

1. Vào https://github.com/new và tạo repo tên `khanhuet-site`. Chọn **Private** hoặc **Public** đều được. **Không** tick "Add a README".
2. Giải nén file zip trên máy.
3. Trong repo mới, bấm **"uploading an existing file"**, rồi kéo **toàn bộ nội dung bên trong** thư mục `khanhuet-site` vào. Phải kéo các thư mục `app`, `components`, `content`… chứ không kéo cả thư mục ngoài cùng.
4. Bấm **Commit changes**.

> Nếu bạn dùng Git trên máy:
> `git init && git add . && git commit -m "first" && git branch -M main && git remote add origin https://github.com/khanhuet/khanhuet-site.git && git push -u origin main`

## 2. Chạy website trên Vercel

1. Vào https://vercel.com/new, chọn repo `khanhuet-site` và bấm **Import**, rồi **Deploy**.
   Lúc này web đã chạy. Blog, tường GM và form thì cần làm tiếp bước 3.
2. **Database:** vào project trên Vercel → **Storage** → **Create Database** → chọn **Neon (Postgres)** → **Connect**. Vercel tự thêm `DATABASE_URL`.
3. **Lưu ảnh** (ảnh bìa blog, ảnh bài X): **Storage** → **Create** → **Blob** → **Connect**. Vercel tự thêm `BLOB_READ_WRITE_TOKEN`.

## 3. Mật khẩu admin

Vào **Settings → Environment Variables** và thêm:

| Tên | Giá trị |
|---|---|
| `ADMIN_PASSWORD` | mật khẩu của bạn, ít nhất 8 ký tự |
| `AUTH_SECRET` | một chuỗi ngẫu nhiên dài từ 40 ký tự, ví dụ gõ bừa chữ và số |

Sau đó vào **Deployments**, bấm **⋯** ở bản mới nhất → **Redeploy**.

Các mục khác là tùy chọn, xem file `.env.example`:
- `ANTHROPIC_API_KEY`: bật "Ask my AI". Phần này tính tiền theo lượt hỏi, nhưng rất ít.
- `RESEND_API_KEY`: nhận email khi có người gửi form "Work with me". Không có key thì tin nhắn vẫn được lưu và xem được trong /admin.
- `GITHUB_TOKEN`: hiện ô xanh hoạt động GitHub.
- `YOUTUBE_CHANNEL_ID`: hiện video YouTube mới nhất. ID này bắt đầu bằng `UC…`, xem ở YouTube Studio → Settings → Channel → Advanced.

## 4. Gắn tên miền khanhuet.work

1. Trên Vercel: **Settings → Domains** → gõ `khanhuet.work` → **Add**. Thêm cả `www.khanhuet.work` nếu muốn.
2. Vercel sẽ hiện các bản ghi DNS (loại **A** và **CNAME**). Vào trang quản lý tên miền nơi bạn mua khanhuet.work, mục **DNS**, rồi thêm **đúng** các bản ghi đó.
3. Chờ vài phút đến vài giờ. Khi Vercel báo **Valid Configuration** là xong, HTTPS được bật tự động.

---

## Dùng hằng ngày

### Viết blog
- Vào **khanhuet.work/blog/login**, nhập mật khẩu, rồi bấm **New post**.
- Kéo ảnh bìa vào ô 16:9. Ảnh được tự cắt đúng khung.
- Dùng **H2** cho các mục chính, mục lục sẽ tự tạo từ các H2 này.
- Bấm **Save draft** để lưu nháp, hoặc **Publish** để đăng.

### Hiện bài X trên trang chủ
- Vào **/admin** → tab **X posts** → dán link bài, ví dụ `https://x.com/0xKevin42069/status/…`.
- Nội dung bài được **lấy tự động** từ X (miễn phí, không cần API).
- Bấm **Picture** để thêm ảnh của bài, vì X không cho lấy ảnh tự động miễn phí.
- Trang chủ hiện 4 bài mới nhất. Bấm vào bài nào thì mở bài đó trên X.

### Sửa chữ, link, dự án
Toàn bộ nội dung nằm trong **`content/site.js`**. Mở file đó trên GitHub, bấm ✏️, sửa, rồi Commit. Vercel tự cập nhật web sau khoảng 1 phút.
- Link ngắn (khanhuet.work/x, /tg…): file `content/shortlinks.json`
- Logo dự án: file `content/logos.js`

### Thêm ảnh chân dung (chạy 5 giây/ảnh)
Thêm file vào `public/portraits/` (ví dụ `2.webp`, `3.webp`), rồi liệt kê trong `site.portraits` ở `content/site.js`.

---

## Việc để làm sau (làm cùng đợt tải ảnh du lịch)
- [ ] Ảnh du lịch: khoảng 20 ảnh mỗi nơi, thêm vào `trips` trong `content/site.js`. Cần chỗ lưu riêng (Cloudflare R2, gói miễn phí 10 GB).
- [ ] Ý tưởng "Story" cho từng chuyến đi, và thống kê số nơi đã đi
- [ ] Ảnh cho phần Journey (`journey[].photo`)
- [ ] Thêm 5 ảnh chân dung
- [ ] Địa chỉ hợp đồng đã xác minh của từng dự án (`projects[].contracts`)
- [ ] Ảnh chụp màn hình dự án (`projects[].screenshots`)
- [ ] Bot Telegram riêng cho ZeroBots (hiện đang dùng chung @ZeroBotsAlphaBot)

## Cấu trúc thư mục
```
app/            các trang (trang chủ, /[dự án], /blog, /admin, /press, /travel) và API
components/     các phần giao diện (header, bản đồ, iPhone chat, trình viết bài…)
content/        NỘI DUNG: site.js, logos.js, shortlinks.json, vn.json (bản đồ)
lib/            database, đăng nhập, dữ liệu sống (X, YouTube, GitHub)
public/         ảnh, icon, logo
```

Chạy thử trên máy (cần Node 18.18 trở lên): `npm install` rồi `npm run dev`, và mở http://localhost:3000
