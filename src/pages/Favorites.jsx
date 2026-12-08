import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PageNav from '../components/PageNav.jsx'
import { useStore } from '../context/StoreContext.jsx'
import { money } from '../data/products.js'

export default function Favorites() {
  const { products, wishes, toggleWish, addToCart } = useStore()
  const [addedIds, setAddedIds] = useState([])
  const items = products.filter((p) => wishes.includes(p.id))

  useEffect(() => {
    document.title = 'المفضلة | نوفا'
  }, [])

  return (
    <>
      <PageNav
        links={[
          { to: '/', label: '← متابعة التسوق' },
          { to: '/account', label: 'حسابي ◉' },
        ]}
      />
      <main className="page-wrap">
        <h1 className="page-title">قائمة المفضلة</h1>
        <p className="page-subtitle">كل القطع التي أحببتها، في مكان واحد.</p>
        {!items.length ? (
          <div id="favorites-list" className="empty-page">
            <h2>لا توجد مفضلات بعد</h2>
            <p>اضغط على ♡ بجانب أي منتج ليظهر هنا.</p>
            <Link className="primary-btn" to="/">اكتشف المنتجات ←</Link>
          </div>
        ) : (
          <div id="favorites-list" className="favorites-grid">
            {items.map((p) => (
              <article className="favorite-card" key={p.id}>
                <Link to={`/product/${p.id}`}>
                  <img src={p.image} alt={p.name} />
                </Link>
                <div>
                  <h3>{p.name}</h3>
                  <p>{money(p.price)}</p>
                  <div className="small-actions">
                    <button
                      onClick={() => {
                        addToCart(p.id, { silent: true })
                        setAddedIds((a) => [...a, p.id])
                      }}
                    >
                      {addedIds.includes(p.id) ? 'تمت الإضافة ✓' : 'أضف للحقيبة'}
                    </button>
                    <button className="remove-fav" onClick={() => toggleWish(p.id)}>
                      إزالة
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </>
  )
}
