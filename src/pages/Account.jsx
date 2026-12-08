import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import PageNav from '../components/PageNav.jsx'
import { useStore } from '../context/StoreContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../api.js'
import { money } from '../data/products.js'

const nf = (n) => new Intl.NumberFormat('ar-EG').format(n)

export default function Account() {
  const { cart, wishes } = useStore()
  const { user, ready, logout } = useAuth()
  const [orders, setOrders] = useState(null) // null = جارٍ التحميل

  useEffect(() => {
    document.title = 'حسابي | نوفا'
  }, [])

  useEffect(() => {
    if (!user) return
    let alive = true
    api
      .get('/orders')
      .then((list) => alive && setOrders(list))
      .catch(() => alive && setOrders([]))
    return () => {
      alive = false
    }
  }, [user])

  if (!ready) return null
  if (!user) return <Navigate to="/login" state={{ from: '/account' }} replace />

  return (
    <>
      <PageNav links={[{ to: '/', label: '← متابعة التسوق' }]} />
      <main className="page-wrap">
        <h1 className="page-title">مرحبًا، <span>{user.name}</span> ✦</h1>
        <p className="page-subtitle">هنا تجدين ملخص حسابك وطلباتك.</p>
        <div className="account-layout">
          <aside className="account-menu">
            <div className="avatar">{user.name[0]}</div>
            <h3>{user.name}</h3>
            <p>{user.email}</p>
            <Link to="/account">نظرة عامة</Link>
            <Link to="/favorites">المفضلة</Link>
            <Link to="/">التسوق</Link>
            <Link to="/login" onClick={logout}>تسجيل الخروج</Link>
          </aside>
          <section className="account-main">
            <h2>نظرة عامة</h2>
            <div className="stat-grid">
              <div className="stat"><b>{nf(orders ? orders.length : 0)}</b><span>طلبات مكتملة</span></div>
              <div className="stat"><b>{nf(wishes.length)}</b><span>منتجات مفضلة</span></div>
              <div className="stat">
                <b>{nf(cart.reduce((n, x) => n + x.qty, 0))}</b>
                <span>في حقيبة التسوق</span>
              </div>
            </div>
            <div className="info-card">
              <h3>بيانات الحساب</h3>
              <p>{user.name}<br />{user.email}</p>
            </div>
            <div className="info-card">
              <h3>طلباتي</h3>
              {orders === null ? (
                <p>جارٍ التحميل...</p>
              ) : !orders.length ? (
                <p>لا توجد طلبات بعد. ابدأ التسوق وستظهر طلباتك هنا.</p>
              ) : (
                <div className="order-list">
                  {orders.map((o) => (
                    <article className="order-card" key={o.id}>
                      <div className="order-head">
                        <b>طلب #{o.id.slice(0, 8)}</b>
                        <span>{new Date(o.date).toLocaleDateString('ar-EG')}</span>
                      </div>
                      <ul>
                        {o.items.map((i) => (
                          <li key={i.id}>
                            {i.name} × {nf(i.qty)}
                            <span>{money(i.price * i.qty)}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="order-total">
                        <span>الإجمالي</span>
                        <strong>{money(o.total)}</strong>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </>
  )
}
