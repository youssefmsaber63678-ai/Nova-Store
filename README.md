# نوفا | Nova Store

متجر إلكتروني عربي (RTL) بواجهة React + Vite وباك إند Express.

## التشغيل أثناء التطوير
```bash
# 1) الباك إند (بورت 3000)
cd nova-backend
npm install
npm start

# 2) الفرونت (في Terminal تاني من فولدر المشروع الرئيسي)
npm install
npm run dev
```
الفرونت بيحوّل أي طلب `/api` للباك إند تلقائيًا (إعداد proxy في `vite.config.js`).

## التشغيل كموقع واحد (production)
```bash
npm install && npm run build     # بيطلع فولدر dist
cd nova-backend && npm install && npm start
```
السيرفر بيقدّم `dist` + الـ API على نفس البورت: http://localhost:3000

لو الباك إند على دومين مختلف: انسخ `.env.example` إلى `.env` واكتب `VITE_API_URL`.

## الـ API
| Method | Path | الوصف |
|---|---|---|
| GET | /api/products?category=&q= | المنتجات |
| GET | /api/products/:id | منتج واحد |
| POST | /api/register | إنشاء حساب `{name,email,password}` |
| POST | /api/login | دخول `{email,password}` |
| POST | /api/logout | خروج (يلغي التوكن الحالي) |
| GET | /api/me | بيانات المستخدم + السلة + المفضلة |
| PUT | /api/me/state | حفظ السلة والمفضلة `{cart:[{id,qty}], wishes:[id]}` |
| POST | /api/orders | إتمام الطلب `{items:[{id,qty}]}` (السعر بيتحسب من السيرفر) |
| GET | /api/orders | طلبات المستخدم |

التوكن بيتبعت في الهيدر `Authorization: Bearer <token>`.

## الهيكل
- `src/api.js`: طبقة الاتصال بالـ API
- `src/context/AuthContext.jsx`: المستخدم، تسجيل الدخول/الخروج
- `src/context/StoreContext.jsx`: المنتجات، السلة، المفضلة، الطلبات (زائر ← LocalStorage، مسجّل ← السيرفر)
- `nova-backend/server.js`: الـ API، والبيانات في `nova-backend/data/` (`products.json` و`db.json`)
