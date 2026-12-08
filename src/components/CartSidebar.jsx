import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { money } from '../data/products.js'

export default function CartSidebar({ open, onClose }) {
  const { cart, changeQty, removeFromCart, toast, placeOrder } = useStore()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const count = cart.reduce((n, x) => n + x.qty, 0)
  const total = cart.reduce((n, x) => n + x.qty * x.price, 0)

  const checkout = async () => {
    if (!cart.length) return toast('حقيبتك فارغة.')
    if (!user) {
      onClose()
      toast('سجّل دخولك أولًا لإتمام الطلب')
      navigate('/login', { state: { from: '/' } })
      return
    }
    setBusy(true)
    try {
      const order = await placeOrder()
      onClose()
      toast(`تم استلام طلبك ✦ رقم ${order.id.slice(0, 8)}`)
    } catch (e) {
      toast(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <aside className={`cart-sidebar${open ? ' open' : ''}`} id="cart-sidebar">
        <div className="cart-header">
          <h2>حقيبة التسوق <span>({count})</span></h2>
          <button className="close-cart" onClick={onClose}>×</button>
        </div>
        <div className="cart-items" id="cart-items">
          {cart.length ? (
            cart.map((x) => (
              <div className="cart-item" key={x.id}>
                <img src={x.image} alt={x.name} />
                <div>
                  <h3>{x.name}</h3>
                  <span className="price">{money(x.price)}</span>
                  <div className="quantity">
                    <button onClick={() => changeQty(x.id, 1)}>+</button>
                    <span>{x.qty}</span>
                    <button onClick={() => changeQty(x.id, -1)}>−</button>
                  </div>
                </div>
                <button className="remove" onClick={() => removeFromCart(x.id)}>×</button>
              </div>
            ))
          ) : (
            <p className="empty">
              حقيبتك فارغة الآن.<br />ابدأ باكتشاف قطعك المفضلة ✦
            </p>
          )}
        </div>
        <div className="cart-footer">
          <div className="total">
            <span>الإجمالي</span>
            <strong>{money(total)}</strong>
          </div>
          <p>يُحتسب الشحن عند إتمام الطلب.</p>
          <button className="checkout-btn" disabled={busy} onClick={checkout}>
            {busy ? 'جارٍ إرسال الطلب...' : <>إتمام الطلب <span>←</span></>}
          </button>
        </div>
      </aside>
      <div className={`overlay${open ? ' open' : ''}`} onClick={onClose}></div>
    </>
  )
}
