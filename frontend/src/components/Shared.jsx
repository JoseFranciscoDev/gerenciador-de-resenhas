import { useEffect, useRef, useState } from 'react'
import { CalendarDays, CalendarCheck, ChevronDown, CircleUserRound, LayoutGrid, LogOut, MapPin, X } from 'lucide-react'
import { initials } from '../presentation'
import { statuses } from '../data/rules'

export function Brand() {
  return <span className="brand"><img src="/marca.svg" alt="" />resenha<span className="brand-dot">.</span></span>
}

export function Header({ view, go, user, logout }) {
  const [menu, setMenu] = useState(false)
  const menuRef = useRef(null)
  useEffect(() => {
    if (!menu) return
    const dismiss = e => { if (!menuRef.current?.contains(e.target) || e.key === 'Escape') setMenu(false) }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', dismiss)
    return () => { document.removeEventListener('pointerdown', dismiss); document.removeEventListener('keydown', dismiss) }
  }, [menu])
  return <header className="header"><div className="shell header-inner">
    <button className="brand-button" onClick={() => go('mural')} aria-label="Resenha, ir ao mural"><Brand /></button>
    <nav aria-label="Navegação principal">{[['mural', 'Mural', LayoutGrid], ['agenda', 'Minha agenda', CalendarCheck], ['locais', 'Locais', MapPin]].map(([key, label, Icon]) =>
      <button key={key} aria-current={view === key ? 'page' : undefined} className={view === key ? 'nav-link active' : 'nav-link'} onClick={() => go(key)}><Icon size={17} />{label}</button>)}</nav>
    <div className="profile" ref={menuRef}><button className="profile-button" aria-label="Menu da conta" aria-expanded={menu} onClick={() => setMenu(!menu)}><span className="avatar">{initials(user.name)}</span><span>{user.name.split(' ')[0]}</span><ChevronDown size={15}/></button>
    {menu && <div className="profile-menu"><strong>{user.name}</strong><small>{user.email}</small><span><CircleUserRound size={14}/>{user.role === 'ADMIN' ? 'Administrador' : 'Conta comum'}</span><button onClick={logout}><LogOut size={16}/>Sair da conta</button></div>}</div>
  </div></header>
}

export function Status({ value }) {
  return <span className={'status ' + value.toLowerCase()}><i />{statuses[value]}</span>
}

export function EventImage({ picture, hero = false }) {
  if (!picture) return <div className="image-fallback" aria-hidden="true"><CalendarDays size={54}/></div>
  const src = '/images/' + (hero && picture === 'volei' ? 'hero' : picture) + '.jpg'
  return <img className="event-photo" src={src} alt="" loading={hero ? 'eager' : 'lazy'} />
}

export function Modal({ title, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { dialog.close(); document.body.style.overflow = previous }
  }, [])
  return <dialog ref={ref} aria-labelledby="dialog-title" onCancel={e => { e.preventDefault(); onClose() }} onClick={e => { if (e.target === ref.current) onClose() }}>
    <div className="modal-inner"><div className="modal-heading"><h2 id="dialog-title">{title}</h2><button type="button" className="icon-button" onClick={onClose} aria-label="Fechar"><X size={20}/></button></div>{children}</div>
  </dialog>
}

export function Notice({ error }) { return error ? <p className="error" role="alert">{error}</p> : null }
