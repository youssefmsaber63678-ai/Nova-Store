import { createContext, useContext, useEffect, useState } from 'react'
import { api, getToken, setToken } from '../api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  // لو مفيش توكن يبقى مفيش حاجة نستنّاها
  const [ready, setReady] = useState(() => !getToken())

  useEffect(() => {
    if (!getToken()) return
    let alive = true
    api
      .get('/me')
      .then((d) => alive && setUser(d.user))
      .catch((e) => {
        if (e.status === 401) setToken(null) // توكن منتهي أو غير صالح
      })
      .finally(() => alive && setReady(true))
    return () => {
      alive = false
    }
  }, [])

  const start = (d) => {
    setToken(d.token)
    setUser(d.user)
    return d.user
  }

  const login = async (email, password) => start(await api.post('/login', { email, password }))
  const register = async (name, email, password) =>
    start(await api.post('/register', { name, email, password }))

  const logout = () => {
    api.post('/logout').catch(() => {}) // الطلب بيتبني قبل مسح التوكن
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, ready, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
