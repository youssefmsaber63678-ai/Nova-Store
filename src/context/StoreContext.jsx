import { createContext, useContext, useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { products as staticProducts } from '../data/products.js'
import { api } from '../api.js'
import { useAuth } from './AuthContext.jsx'

const StoreContext = createContext(null)

const readList = (key) => {
  try {
    const v = JSON.parse(localStorage.getItem(key))
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}
// بنخزّن في السلة {id, qty} بس، وبياناتها (الاسم/السعر/الصورة) بتتركّب من المنتجات
const toLines = (arr) =>
  arr.filter((x) => x && Number.isInteger(x.id) && x.qty >= 1).map((x) => ({ id: x.id, qty: x.qty }))

const mergeLines = (a, b) => {
  const m = new Map()
  for (const { id, qty } of [...a, ...b]) m.set(id, (m.get(id) || 0) + qty)
  return [...m].map(([id, qty]) => ({ id, qty }))
}

export function StoreProvider({ children }) {
  const { user, ready } = useAuth()
  // نبدأ بالمنتجات المحلية (الموقع يشتغل حتى لو السيرفر واقف) وبعدين نحدّثها من الـ API
  const [products, setProducts] = useState(staticProducts)
  const [lines, setLines] = useState(() => toLines(readList('nova-cart')))
  const [wishes, setWishes] = useState(() => readList('nova-wishes').filter(Number.isInteger))
  const [toastText, setToastText] = useState('')
  const [toastShow, setToastShow] = useState(false)
  const timer = useRef(null)
  const hydrated = useRef(false)
  const wasUser = useRef(false)

  // 1) المنتجات من السيرفر
  useEffect(() => {
    let alive = true
    api
      .get('/products')
      .then((list) => alive && Array.isArray(list) && list.length && setProducts(list))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  // 2) الزائر (غير مسجل): الحفظ في LocalStorage زي الأول
  useEffect(() => {
    if (user || !ready) return
    try {
      localStorage.setItem('nova-cart', JSON.stringify(lines))
      localStorage.setItem('nova-wishes', JSON.stringify(wishes))
    } catch {
      /* ignore */
    }
  }, [lines, wishes, user, ready])

  // 3) بعد تسجيل الدخول: نجيب سلة ومفضلة السيرفر وندمجها مع اللي أضافه الزائر
  useEffect(() => {
    hydrated.current = false
    if (!user) return
    let alive = true
    api
      .get('/me')
      .then((d) => {
        if (!alive) return
        setLines((local) => mergeLines(toLines(d.cart || []), local))
        setWishes((local) => [...new Set([...(d.wishes || []), ...local])])
        try {
          localStorage.removeItem('nova-cart')
          localStorage.removeItem('nova-wishes')
        } catch {
          /* ignore */
        }
        hydrated.current = true
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [user?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  // 4) المستخدم المسجل: أي تغيير في السلة/المفضلة بيتبعت للسيرفر (debounce)
  useEffect(() => {
    if (!user || !hydrated.current) return
    const t = setTimeout(() => {
      api.put('/me/state', { cart: lines, wishes }).catch(() => {})
    }, 500)
    return () => clearTimeout(t)
  }, [lines, wishes, user])

  // 5) تسجيل الخروج: نفضّي السلة والمفضلة من الشاشة (هي محفوظة على حسابه)
  useEffect(() => {
    if (user) {
      wasUser.current = true
    } else if (wasUser.current) {
      wasUser.current = false
      setLines([])
      setWishes([])
    }
  }, [user])

  const toast = useCallback((text) => {
    setToastText(text)
    setToastShow(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setToastShow(false), 2300)
  }, [])

  const cart = useMemo(
    () =>
      lines
        .map((l) => {
          const p = products.find((x) => x.id === l.id)
          return p && { ...p, qty: l.qty }
        })
        .filter(Boolean),
    [lines, products]
  )

  const addToCart = useCallback(
    (id, { silent = false } = {}) => {
      if (!products.some((x) => x.id === id)) return
      setLines((c) =>
        c.some((x) => x.id === id)
          ? c.map((x) => (x.id === id ? { ...x, qty: Math.min(99, x.qty + 1) } : x))
          : [...c, { id, qty: 1 }]
      )
      if (!silent) toast('تمت إضافة المنتج إلى الحقيبة')
    },
    [products, toast]
  )

  const changeQty = (id, change) =>
    setLines((c) =>
      c
        .map((x) => (x.id === id ? { ...x, qty: Math.min(99, x.qty + change) } : x))
        .filter((x) => x.qty >= 1)
    )

  const removeFromCart = (id) => setLines((c) => c.filter((x) => x.id !== id))

  const toggleWish = (id) =>
    setWishes((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]))

  // إتمام الطلب: بنبعت السلة للسيرفر (هو اللي بيحسب السعر) وبعدين نفضّيها
  const placeOrder = async () => {
    const order = await api.post('/orders', { items: lines })
    setLines([])
    return order
  }

  const value = {
    products, cart, wishes, addToCart, changeQty, removeFromCart, toggleWish, placeOrder,
    toast, toastText, toastShow,
  }
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export const useStore = () => useContext(StoreContext)
