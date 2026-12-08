import { Link } from 'react-router-dom'

export default function PageNav({ links = [] }) {
  return (
    <header className="page-nav">
      <Link className="brand" to="/">
        نوفا<span>•</span>{' '}
      </Link>
      {links.map((l) => (
        <Link key={l.to} className="back-link" to={l.to} state={l.state}>
          {l.label}
        </Link>
      ))}
    </header>
  )
}
