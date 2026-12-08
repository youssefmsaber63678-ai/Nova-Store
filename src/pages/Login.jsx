import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import PageNav from '../components/PageNav.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function Login() {
  const { user, login, register } = useAuth()
  const location = useLocation()
  const from = location.state?.from || '/account'
  const [mode, setMode] = useState('login') // login | register
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const isRegister = mode === 'register'

  useEffect(() => {
    document.title = (isRegister ? 'إنشاء حساب' : 'تسجيل الدخول') + ' | نوفا'
  }, [isRegister])

  // بعد نجاح الدخول/التسجيل المستخدم بيتحط في الـ context فنتحول تلقائيًا
  if (user) return <Navigate to={from} replace />

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      if (isRegister) await register(name, email, password)
      else await login(email, password)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  const switchMode = () => {
    setMode(isRegister ? 'login' : 'register')
    setError('')
  }

  return (
    <>
      <PageNav links={[{ to: '/', label: '← العودة للرئيسية' }]} />
      <main className="login-layout">
        <section className="login-art">
          <h1>أهلًا بك في<br />مساحتك الجميلة.</h1>
        </section>
        <section className="login-box">
          <form className="auth-form" onSubmit={submit}>
            <h1>{isRegister ? 'إنشاء حساب' : 'تسجيل الدخول'}</h1>
            <p>
              {isRegister
                ? 'أنشئ حسابك لتحفظ سلتك ومفضلاتك وتتابع طلباتك.'
                : 'سجّل دخولك لتتابع طلباتك ومفضلاتك.'}
            </p>
            {isRegister && (
              <label className="field">
                الاسم
                <input
                  required
                  minLength={2}
                  maxLength={60}
                  placeholder="الاسم الكامل"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
            )}
            <label className="field">
              البريد الإلكتروني
              <input
                required
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label className="field">
              كلمة المرور
              <input
                required
                type="password"
                minLength={6}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            {error && <div className="form-error" role="alert">{error}</div>}
            <button className="checkout-btn" disabled={busy}>
              {busy ? 'لحظة...' : <>{isRegister ? 'إنشاء الحساب' : 'دخول'} <span>←</span></>}
            </button>
            <p className="auth-note">
              {isRegister ? 'لديك حساب بالفعل؟ ' : 'ليس لديك حساب؟ '}
              <button type="button" className="link-btn" onClick={switchMode}>
                {isRegister ? 'سجّل دخولك' : 'أنشئ حسابًا جديدًا'}
              </button>
            </p>
          </form>
        </section>
      </main>
    </>
  )
}
