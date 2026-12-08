import express from 'express'
import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import { fileURLToPath } from 'url'

const dir = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(dir, 'data')
const DB_FILE = path.join(DATA_DIR, 'db.json')
fs.mkdirSync(DATA_DIR, { recursive: true })

const products = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'products.json'), 'utf8'))
const productById = new Map(products.map((p) => [p.id, p]))

const db = fs.existsSync(DB_FILE) ? JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) : {}
db.users ??= []
db.orders ??= []

// كتابة آمنة: ملف مؤقت ثم rename عشان الملف ميبوظش لو السيرفر وقع أثناء الكتابة
const save = () => {
  const tmp = DB_FILE + '.tmp'
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2))
  fs.renameSync(tmp, DB_FILE)
}

// ---------- أدوات ----------
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex')
const hashPw = (pw, salt) => crypto.scryptSync(pw, salt, 32)
const verifyPw = (pw, user) => {
  const a = hashPw(pw, user.salt)
  const b = Buffer.from(user.password, 'hex')
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email })

// التوكن بيتخزن مهشّر (sha256)، وكل مستخدم يقدر يبقى عنده أكتر من جلسة (حد أقصى 5 أجهزة)
const issueSession = (user) => {
  const token = crypto.randomBytes(24).toString('hex')
  user.sessions = [...(user.sessions || []), sha(token)].slice(-5)
  return token
}

// تنظيف سلة الشراء: [{id, qty}] بمنتجات موجودة فعلًا وكمية 1..99
const cleanLines = (arr) => {
  if (!Array.isArray(arr)) return null
  const m = new Map()
  for (const x of arr) {
    const id = Number(x?.id)
    const qty = Math.floor(Number(x?.qty))
    if (!productById.has(id) || !(qty >= 1)) continue
    m.set(id, Math.min(99, (m.get(id) || 0) + qty))
  }
  return [...m].map(([id, qty]) => ({ id, qty }))
}
const cleanWishes = (arr) =>
  Array.isArray(arr) ? [...new Set(arr.map(Number))].filter((id) => productById.has(id)) : null

// حد بسيط لمحاولات الدخول/التسجيل (في الذاكرة)
const hits = new Map()
setInterval(() => hits.clear(), 60 * 60 * 1000).unref()
const limit = (max, windowMs) => (req, res, next) => {
  const now = Date.now()
  const arr = (hits.get(req.ip) || []).filter((t) => now - t < windowMs)
  if (arr.length >= max) return res.status(429).json({ error: 'محاولات كثيرة، حاول بعد قليل' })
  arr.push(now)
  hits.set(req.ip, arr)
  next()
}

const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '100kb' }))

// CORS (مفيد لو الفرونت شغال على بورت تاني). بنستخدم Bearer token مش كوكيز، فالـ * آمن هنا
app.use((req, res, next) => {
  res.set({
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,OPTIONS',
  })
  if (req.method === 'OPTIONS') return res.sendStatus(204)
  next()
})

// التحقق من التوكن
const auth = (req, res, next) => {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '')
  const h = token && sha(token)
  const user = h && db.users.find((u) => u.sessions?.includes(h))
  if (!user) return res.status(401).json({ error: 'غير مسجل الدخول' })
  req.user = user
  req.tokenHash = h
  next()
}

app.get('/api/health', (req, res) => res.json({ ok: true }))

// ---------- المنتجات ----------
app.get('/api/products', (req, res) => {
  const { category } = req.query
  const q = String(req.query.q || '').trim()
  let list = products
  if (category) list = list.filter((p) => p.category === category)
  if (q) list = list.filter((p) => p.name.includes(q))
  res.json(list)
})

app.get('/api/products/:id', (req, res) => {
  const p = productById.get(Number(req.params.id))
  p ? res.json(p) : res.status(404).json({ error: 'المنتج غير موجود' })
})

// ---------- الحساب ----------
app.post('/api/register', limit(20, 15 * 60 * 1000), (req, res) => {
  const name = String(req.body?.name || '').trim()
  const email = String(req.body?.email || '').trim().toLowerCase()
  const password = req.body?.password
  if (name.length < 2 || name.length > 60) return res.status(400).json({ error: 'الاسم لازم يكون من حرفين لـ 60 حرف' })
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'البريد الإلكتروني غير صالح' })
  if (typeof password !== 'string' || password.length < 6 || password.length > 200)
    return res.status(400).json({ error: 'كلمة المرور لازم تكون 6 أحرف على الأقل' })
  if (db.users.some((u) => u.email === email)) return res.status(409).json({ error: 'الإيميل مستخدم بالفعل' })

  const salt = crypto.randomBytes(16).toString('hex')
  const user = {
    id: crypto.randomUUID(),
    name,
    email,
    salt,
    password: hashPw(password, salt).toString('hex'),
    sessions: [],
    cart: [],
    wishes: [],
  }
  const token = issueSession(user)
  db.users.push(user)
  save()
  res.status(201).json({ token, user: publicUser(user) })
})

app.post('/api/login', limit(20, 15 * 60 * 1000), (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase()
  const password = typeof req.body?.password === 'string' ? req.body.password : ''
  const user = db.users.find((u) => u.email === email)
  if (!user || !verifyPw(password, user))
    return res.status(401).json({ error: 'الإيميل أو كلمة المرور غير صحيحة' })
  const token = issueSession(user)
  save()
  res.json({ token, user: publicUser(user) })
})

app.post('/api/logout', auth, (req, res) => {
  req.user.sessions = (req.user.sessions || []).filter((h) => h !== req.tokenHash)
  save()
  res.json({ ok: true })
})

// بيانات المستخدم + السلة والمفضلة
app.get('/api/me', auth, (req, res) => {
  res.json({ user: publicUser(req.user), cart: req.user.cart, wishes: req.user.wishes })
})

// مزامنة السلة والمفضلة
app.put('/api/me/state', auth, (req, res) => {
  const cart = cleanLines(req.body?.cart)
  const wishes = cleanWishes(req.body?.wishes)
  if (cart) req.user.cart = cart
  if (wishes) req.user.wishes = wishes
  save()
  res.json({ ok: true })
})

// ---------- الطلبات ----------
app.post('/api/orders', auth, (req, res) => {
  // لو العميل بعت items بنستخدمها، وإلا بنستخدم السلة المحفوظة على السيرفر
  const lines = req.body?.items !== undefined ? cleanLines(req.body.items) : req.user.cart
  const items = (lines || []).map((c) => {
    const p = productById.get(c.id)
    return { id: p.id, name: p.name, price: p.price, qty: c.qty } // السعر من السيرفر مش من العميل
  })
  if (!items.length) return res.status(400).json({ error: 'السلة فارغة' })
  const order = {
    id: crypto.randomUUID(),
    userId: req.user.id,
    items,
    total: items.reduce((n, x) => n + x.price * x.qty, 0),
    date: new Date().toISOString(),
  }
  db.orders.push(order)
  req.user.cart = []
  save()
  res.status(201).json(order)
})

app.get('/api/orders', auth, (req, res) => {
  res.json(
    db.orders
      .filter((o) => o.userId === req.user.id)
      .sort((a, b) => b.date.localeCompare(a.date))
  )
})

app.use('/api', (req, res) => res.status(404).json({ error: 'المسار غير موجود' }))

// تقديم الفرونت بعد البناء (اختياري): مجلد dist بجانب nova-backend
const dist = path.join(dir, '..', 'dist')
if (fs.existsSync(dist)) app.use(express.static(dist))

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'صيغة الطلب غير صحيحة' })
  console.error(err)
  res.status(500).json({ error: 'خطأ في السيرفر' })
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => console.log(`Nova API running on http://localhost:${PORT}`))
