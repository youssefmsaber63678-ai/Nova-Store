import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { money } from '../data/products.js'

export default function ProductCard({ p }) {
  const { wishes, toggleWish, addToCart } = useStore()
  const wished = wishes.includes(p.id)
  return (
    <article className="product-card">
      <div className="product-visual">
        <Link
          className="product-image product-link"
          to={`/product/${p.id}`}
          style={{ backgroundImage: `url('${p.image}')` }}
        >
          {p.tag ? <span className="product-tag">{p.tag}</span> : null}
        </Link>
        <button
          className={`wish-btn ${wished ? 'is-wished' : ''}`}
          aria-label="مفضلة"
          onClick={() => toggleWish(p.id)}
        >
          {wished ? '♥' : '♡'}
        </button>
        <button className="quick-add" onClick={() => addToCart(p.id)}>
          <span className="bag-plus">＋</span> أضف إلى الحقيبة
        </button>
      </div>
      <div className="product-info">
        <small>{p.category}</small>
        <Link className="product-name-link" to={`/product/${p.id}`}>
          <h3>{p.name}</h3>
        </Link>
        <div className="product-bottom">
          <span className="price">{money(p.price)}</span>
          <span className="rating">★ {p.rating}</span>
        </div>
      </div>
    </article>
  )
}
