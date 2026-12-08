import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import PageNav from '../components/PageNav.jsx'
import { useStore } from '../context/StoreContext.jsx'
import { money } from '../data/products.js'

export default function ProductPage() {
  const params = useParams()
  const id = Number(params.id) || 1
  const { products, wishes, toggleWish, addToCart } = useStore()
  const p = products.find((x) => x.id === id) || products[0]
  const [added, setAdded] = useState(false)
  const wished = wishes.includes(p.id)

  useEffect(() => {
    document.title = p.name + ' | نوفا'
    setAdded(false)
    window.scrollTo(0, 0)
  }, [p.id, p.name])

  return (
    <>
      <PageNav
        links={[
          { to: '/', label: '← العودة للمتجر' },
          { to: '/favorites', label: 'المفضلة ♡' },
        ]}
      />
      <main className="page-wrap">
        <div className="product-page" id="product-detail">
          <div className="detail-image" style={{ backgroundImage: `url('${p.image}')` }}></div>
          <section className="detail-info">
            <p className="eyebrow">
              {p.category} {p.tag ? ' / ' + p.tag : ''}
            </p>
            <h1>{p.name}</h1>
            <div className="rating">★★★★★ <span>{p.rating} من 5</span></div>
            <div className="large-price">{money(p.price)}</div>
            <p>{p.description}</p>
            <div className="detail-meta">
              <span>✓ شحن سريع خلال 2–4 أيام</span>
              <span>✓ استبدال خلال 14 يومًا</span>
            </div>
            <div className="detail-actions">
              <button
                className="checkout-btn"
                onClick={() => {
                  addToCart(p.id, { silent: true })
                  setAdded(true)
                }}
              >
                {added ? 'تمت الإضافة ✓' : <>أضف إلى الحقيبة <span>←</span></>}
              </button>
              <button
                className={`wish-large ${wished ? 'is-wished' : ''}`}
                onClick={() => toggleWish(p.id)}
              >
                {wished ? '♥ في المفضلة' : '♡ أضف للمفضلة'}
              </button>
            </div>
          </section>
        </div>
      </main>
    </>
  )
}
