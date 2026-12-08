import { useEffect, useMemo, useState } from 'react'
import Navbar from '../components/Navbar.jsx'
import SearchPanel from '../components/SearchPanel.jsx'
import ProductCard from '../components/ProductCard.jsx'
import CartSidebar from '../components/CartSidebar.jsx'
import Toast from '../components/Toast.jsx'
import { useStore } from '../context/StoreContext.jsx'
import { buildCategories } from '../data/products.js'
import { scrollToId } from '../utils.js'

const benefits = [
  ['01', 'اختيارات منتقاة', 'منتجات مميزة نختارها بعناية لتضيف شيئًا جميلًا ليومك.'],
  ['02', 'شحن سريع', 'نوصّل طلبك لباب البيت خلال 2 إلى 4 أيام عمل.'],
  ['03', 'استبدال سهل', 'لديك 14 يومًا للاستبدال بكل بساطة وراحة.'],
  ['04', 'دعم قريب', 'فريقنا هنا ليساعدك في اختيارك قبل وبعد الطلب.'],
]

const testimonials = [
  ['“الخامات أجمل من الصور، والتغليف وحده تجربة لطيفة.”', 'مي - القاهرة'],
  ['“أحببت سهولة التصفح وسرعة التوصيل. أكيد سأطلب مرة أخرى.”', 'سارة - الجيزة', true],
  ['“كل قطعة وصلت كما توقعت تمامًا، والأسعار مناسبة جدًا.”', 'نور - الإسكندرية'],
]

export default function Home() {
  const { toast, products } = useStore()
  const [category, setCategory] = useState('الكل')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('featured')
  const [shown, setShown] = useState(4)
  const [searchOpen, setSearchOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [email, setEmail] = useState('')

  useEffect(() => {
    document.title = 'نوفا | متجر عصري'
  }, [])

  const categories = useMemo(() => buildCategories(products), [products])

  const list = useMemo(() => {
    const q = query.trim()
    const a = products.filter(
      (p) => (category === 'الكل' || p.category === category) && p.name.includes(q)
    )
    if (sort === 'low') a.sort((x, y) => x.price - y.price)
    if (sort === 'high') a.sort((x, y) => y.price - x.price)
    if (sort === 'rating') a.sort((x, y) => y.rating - x.rating)
    return a
  }, [products, category, query, sort])

  const pickCategory = (name) => {
    setCategory(name)
    setShown(4)
    scrollToId('products')
  }

  return (
    <>
      <div className="announcement">
        شحن مجاني للطلبات فوق 1,500 ج.م <span>✦</span> تسوّق بأناقة كل يوم
      </div>
      <Navbar onSearch={() => setSearchOpen(true)} onCart={() => setCartOpen(true)} />
      <SearchPanel
        open={searchOpen}
        value={query}
        onChange={(v) => {
          setQuery(v)
          setShown(4)
        }}
        onClose={() => setSearchOpen(false)}
      />

      <main>
        <section className="hero" id="home">
          <div className="hero-copy">
            <p className="eyebrow">مجموعة خريف / شتاء 2026</p>
            <h1>أسلوبك يبدأ<br />من <em>هنا.</em></h1>
            <p>قطع مختارة بعناية تجمع بين الراحة والتصميم الذي لا يشبه أحدًا.</p>
            <a
              className="primary-btn"
              href="#products"
              onClick={(e) => {
                e.preventDefault()
                scrollToId('products')
              }}
            >
              تسوّق المجموعة <span>←</span>
            </a>
          </div>
          <div className="hero-image">
            <div className="hero-label">
              <b>خصم حتى 30%</b>
              <span>على مختارات الموسم</span>
            </div>
          </div>
        </section>

        <section className="categories section" id="categories">
          <div className="section-heading">
            <div>
              <p className="eyebrow">تسوّق بطريقتك</p>
              <h2>اكتشف التصنيفات</h2>
            </div>
            <a href="#products" onClick={(e) => { e.preventDefault(); scrollToId('products') }}>
              عرض الكل ←
            </a>
          </div>
          <div className="category-grid">
            {categories.map((c) => (
              <button
                key={c.name}
                className={`category-card${category === c.name ? ' active' : ''}`}
                onClick={() => pickCategory(c.name)}
              >
                <span>{c.icon}</span>
                <b>{c.name}</b>
                <small>{c.count}</small>
              </button>
            ))}
          </div>
        </section>

        <section className="shop section" id="products">
          <div className="section-heading">
            <div>
              <p className="eyebrow">اختيارات نوفا</p>
              <h2>الأكثر طلبًا</h2>
            </div>
            <div className="filters">
              <span id="result-count">{list.length} منتج</span>
              <select
                id="sort-select"
                aria-label="ترتيب المنتجات"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="featured">ترتيب حسب: المميز</option>
                <option value="low">السعر: من الأقل</option>
                <option value="high">السعر: من الأعلى</option>
                <option value="rating">الأعلى تقييمًا</option>
              </select>
            </div>
          </div>
          <div className="product-grid" id="product-grid">
            {list.slice(0, shown).map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
          <button
            className="outline-btn"
            id="load-more"
            style={{ display: list.length > shown ? 'block' : 'none' }}
            onClick={() => setShown((s) => s + 4)}
          >
            اكتشف المزيد
          </button>
        </section>

        <section className="benefits section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">تجربة نوفا</p>
              <h2>كل التفاصيل محسوبة</h2>
            </div>
          </div>
          <div className="benefit-grid">
            {benefits.map(([n, t, d]) => (
              <article className="benefit-item" key={n}>
                <span>{n}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="testimonials section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">قالوا عن نوفا</p>
              <h2>اختيارات أحبّوها</h2>
            </div>
          </div>
          <div className="testimonial-grid">
            {testimonials.map(([q, who, featured]) => (
              <article
                key={who}
                className={`testimonial-card${featured ? ' featured-testimonial' : ''}`}
              >
                <div className="testimonial-rating">★★★★★</div>
                <blockquote>{q}</blockquote>
                <cite>{who}</cite>
              </article>
            ))}
          </div>
        </section>

        <section className="newsletter">
          <div>
            <p className="eyebrow">ابقَ قريبًا</p>
            <h2>خصم 10% على طلبك الأول</h2>
            <p>اشترك ليصلك كل جديد وعروض نوفا الحصرية.</p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              setEmail('')
              toast('شكرًا! خصمك في الطريق إليك ✦')
            }}
          >
            <input
              required
              type="email"
              placeholder="بريدك الإلكتروني"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button>اشترك الآن ←</button>
          </form>
        </section>
      </main>

      <footer id="about">
        <a className="brand" href="#home" onClick={(e) => { e.preventDefault(); scrollToId('home') }}>
          نوفا<span>•</span>{' '}
        </a>
        <p>مساحتك للاكتشاف والاختيار الجميل.</p>
        <small>© 2026 نوفا. صُنع بحب.</small>
      </footer>

      <CartSidebar open={cartOpen} onClose={() => setCartOpen(false)} />
      <Toast />
    </>
  )
}
