# انجمن مشاهیر — Cloudflare Phase 1

این بسته، فاز اول انتقال زیرساخت نسخهٔ موجود به Cloudflare Workers + D1 است. رابط فعلی بدون بازنویسی و با همان قراردادهای API نگه داشته شده تا مهاجرت تدریجی باشد.

## معماری این فاز

- رابط کاربری: `public/index.html` (نسخهٔ فعلی پروژه)
- API: `src/worker.js` با مسیرهای سازگار `/api/auth`، `/api/admin-auth` و `/api/state`
- ذخیره‌سازی: Cloudflare D1؛ داده‌ها فعلاً به شکل JSON کامل در یک رکورد نگهداری می‌شوند تا ساختار و سوابق قدیمی در مهاجرت نخست دست‌نخورده بمانند.
- کنترل هم‌زمانی: شمارهٔ revision و به‌روزرسانی شرطی برای جلوگیری از بازنویسی بی‌صدای تغییرات هم‌زمان
- احراز هویت: کوکی HttpOnly، Secure و SameSite=Strict؛ رمزها فقط به شکل SHA-256 در متغیرهای محیطی نگهداری می‌شوند.

## راه‌اندازی

1. در Cloudflare یک D1 Database با نام `anjoman-moshaheer-db` بسازید.
2. شناسهٔ D1 را در `wrangler.toml` جایگزین `REPLACE_WITH_D1_DATABASE_ID` کنید.
3. با Wrangler وارد حساب Cloudflare شوید و migration را اجرا کنید:

   ```bash
   npx wrangler login
   npx wrangler d1 migrations apply anjoman-moshaheer-db --remote
   ```

4. رمز ورود عمومی، رمز مدیریت و کلید نشست را به صورت SHA-256 hash در Cloudflare تنظیم کنید. برای ساخت hash از Node استفاده کنید:

   ```bash
   node -e "console.log(require('node:crypto').createHash('sha256').update(process.argv[1]).digest('hex'))" "YOUR_PASSWORD"
   ```

   سپس:

   ```bash
   npx wrangler secret put SITE_PASSWORD_SHA256
   npx wrangler secret put ADMIN_PASSWORD_SHA256
   npx wrangler secret put SESSION_SECRET
   ```

   برای `SESSION_SECRET` یک مقدار تصادفی بلند و یکتا استفاده کنید. رمز خام را در GitHub یا فایل‌های پروژه قرار ندهید.

5. مقداردهی اولیهٔ پایگاه داده:

   ```bash
   npx wrangler d1 execute anjoman-moshaheer-db --remote --command "INSERT INTO app_state (id, state_json, initial_state_json, revision) VALUES (1, '{\"members\":[],\"speeches\":[],\"extras\":[],\"calendar\":[],\"topics\":[],\"weekly\":[],\"org\":[],\"audit\":[]}', '{\"members\":[],\"speeches\":[],\"extras\":[],\"calendar\":[],\"topics\":[],\"weekly\":[],\"org\":[],\"audit\":[]}', 1);"
   ```

6. پیش از هر تغییر دستی، نسخهٔ کامل پشتیبان JSON را با قابلیت «بازیابی نسخه پشتیبان» در پنل مدیریت وارد کنید. اولین ذخیرهٔ مدیر به‌عنوان مبنای بازیابی ثبت می‌شود. فایل پشتیبان شامل اطلاعات شخصی اعضاست و نباید در مخزن عمومی GitHub قرار گیرد.
7. انتشار:

   ```bash
   npx wrangler deploy
   ```

## نکتهٔ مهم دربارهٔ داده‌ها

`private-migration/` در `.gitignore` قرار دارد و نباید در مخزن عمومی بارگذاری شود. نسخهٔ اولیهٔ داده‌ها فقط برای بررسی و مهاجرت خصوصی نگهداری می‌شود. قبل از انتقال نهایی، باید آن را با آخرین نسخهٔ واقعی اطلاعات سرور و فایل Excel تطبیق داد؛ در این فاز هیچ‌کدام از منابع به‌صورت خودکار روی دیگری نوشته نمی‌شوند.

## محدودیت فاز اول

این بسته زیرساخت API و ذخیره‌سازی سازگار را فراهم می‌کند، اما هنوز همهٔ ماژول‌های بیست‌وهشت‌گانهٔ سند ارتقا پیاده‌سازی نشده‌اند. توسعهٔ ماژول‌ها و تبدیل JSON مرکزی به جداول رابطه‌ای مستقل در فازهای بعدی انجام می‌شود.
