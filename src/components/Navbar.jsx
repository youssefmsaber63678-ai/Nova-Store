import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { scrollToId } from '../utils.js'

export default function Navbar({ onSearch, onCart }) {
  const { cart, wishes } = useStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const count = cart.reduce((n, x) => n + x.qty, 0)
  const go = (id) => (e) => {
    e.preventDefault()
    scrollToId(id)
  }
  return (
    <header className="navbar">
      <a className="brand" href="#home" onClick={go('home')}>
        نوفا<span>•</span>{' '}
      </a>
      <nav id="main-nav" className={menuOpen ? 'open' : ''}>
        <a href="#home" onClick={go('home')}>الرئيسية</a>
        <a href="#categories" onClick={go('categories')}>التصنيفات</a>
        <a href="#products" onClick={go('products')}>المتجر</a>
        <a href="#about" onClick={go('about')}>عن نوفا</a>
        <Link className="account-nav-link" to="/account">حسابي</Link>
      </nav>
      <div className="nav-actions">
        <button className="icon-btn" aria-label="بحث" onClick={onSearch}>⌕</button>
        <Link className="icon-btn nav-link-icon" to="/favorites" aria-label="المفضلة">
          ♡<span className="badge">{wishes.length}</span>
        </Link>
        <button className="icon-btn cart-trigger" aria-label="السلة" onClick={onCart}>
          🛍<span className="badge">{count}</span>
        </button>
        <Link className="account-link" to="/account" aria-label="حسابي">◉</Link>
        <button className="menu-btn" aria-label="القائمة" onClick={() => setMenuOpen((o) => !o)}>
          ☰
        </button>
      </div>
    </header>
  )
}
