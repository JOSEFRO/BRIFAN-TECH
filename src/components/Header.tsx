import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, FileText, CircleUserRound, LogOut, Menu, Search, Settings, ShieldCheck, X } from 'lucide-react'
import type { Session } from '@supabase/supabase-js'

const links = [
  ['inicio', 'Inicio'],
  ['categorias', 'Categorías'],
  ['explorar', 'Biblioteca'],
  ['aprendizaje', 'Rutas'],
  ['comunidad', 'Comunidad'],
]

type HeaderProps = {
  session: Session | null
  isAdmin: boolean
  onPublish: () => void
  onMyPosts: () => void
  onAdmin: () => void
  onSettings: () => void
  onSignIn: () => void
  onSignUp: () => void
  onSignOut: () => void
}

export default function Header({
  session,
  isAdmin,
  onPublish,
  onMyPosts,
  onAdmin,
  onSettings,
  onSignIn,
  onSignUp,
  onSignOut,
}: HeaderProps) {
  const [menu, setMenu] = useState(false)

  const trigger = useRef<HTMLButtonElement>(null)
  const [current, setCurrent] = useState('inicio')

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll('main > section[id]'))
    const update = () => {
      const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2
      const visible = sections.filter(section => section && section.getBoundingClientRect().top < innerHeight * 0.35)
      const id = visible.at(-1)?.id
      setCurrent(atEnd ? 'comunidad' : id === 'panorama' ? 'categorias' : id || 'inicio')
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  useEffect(() => {
    if (!menu) return
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenu(false)
        trigger.current?.focus()
      }
    }
    const outside = (event: Event) => {
      if (!(event.target as Element).closest('.site-header')) setMenu(false)
    }
    document.addEventListener('keydown', close)
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      document.removeEventListener('keydown', close)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [menu])

  const navigation = links.map(([id, label]) => (
    <a key={id} href={'#' + id} aria-current={current === id ? 'location' : undefined}
      onClick={() => setMenu(false)}>{label}</a>
  ))
  const signup = <button className="btn-primary" onClick={onSignUp}>Únete gratis <ArrowUpRight size={17}/></button>
  return (
    <header className="site-header">
      <div className="wrap header-row">
        <a className="brand" href="#inicio" aria-label="BRIFAN TECH, inicio" onClick={() => setMenu(false)}>
          <img width="40" height="36" src={import.meta.env.BASE_URL + 'brifan.svg'} alt=""/>
          <span>BRIFAN<span> TECH</span></span>
        </a>
        <nav className="main-links" aria-label="Principal">{navigation}</nav>
        <div className="account-actions">
          <a className="search-shortcut" aria-label="Buscar en la biblioteca" href="#explorar" onClick={event => {
            event.preventDefault()
            setMenu(false)
            document.getElementById('explorar')?.scrollIntoView()
            document.getElementById('library-search')?.focus({preventScroll: true})
          }}><Search size={20}/></a>
          {session
            ? <button className="btn-primary wide-action" onClick={onPublish}><FileText size={16}/>Publicar</button>
            : <><button className="login-link" onClick={onSignIn}>Iniciar sesión</button>{signup}</>}
          <button ref={trigger} className={'menu-trigger' + (session ? ' signed-in' : '')}
            onClick={() => setMenu(!menu)} aria-label={menu ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={menu} aria-controls="account-menu">
            {menu ? <X/> : session ? <CircleUserRound/> : <Menu/>}
          </button>
        </div>
        <div className="header-menu" id="account-menu" hidden={!menu} onClick={() => setMenu(false)}>
          <nav aria-label="Secciones">{navigation}<a href="#nosotros">Acerca de</a></nav>
          {session ? <>
            <span className="break-all text-sm text-slate-400">{session.user.email}</span>
            <button onClick={onPublish}><FileText size={16}/>Publicar contenido</button>
            <button onClick={onMyPosts}><FileText size={16}/>Mis publicaciones</button>
            {isAdmin && <button onClick={onAdmin}><ShieldCheck size={16}/>Administración</button>}
            <button onClick={onSettings}><Settings size={16}/>Configuración</button>
            <button onClick={onSignOut}><LogOut size={16}/>Cerrar sesión</button>
          </> : <><button onClick={onSignIn}>Iniciar sesión</button>{signup}</>}
        </div>
      </div>
    </header>
  )
}
