import { useStore } from '../context/StoreContext.jsx'

export default function Toast() {
  const { toastText, toastShow } = useStore()
  return <div className={`toast${toastShow ? ' show' : ''}`}>{toastText}</div>
}
