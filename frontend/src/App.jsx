import { useCallback, useEffect, useRef, useState } from 'react'
import { CheckCircle2, MapPin, Plus, RotateCcw, X } from 'lucide-react'
import { client } from './data/client'
import { Brand, Header, Modal, Notice } from './components/Shared'
import { Auth, EventForm, PlaceForm } from './components/Forms'
import { Featured, EventList } from './components/Events'
import { Details } from './components/Details'

const headings = {
  mural: ['Mural de resenhas', 'Descubra os encontros da turma e confirme sua presença.'],
  agenda: ['Minha agenda', 'Acompanhe as resenhas que você organiza ou vai participar.'],
  locais: ['Locais', 'Consulte os espaços cadastrados para os encontros da turma.'],
}
const messages = { join: 'Presença confirmada!', leave: 'Vaga liberada.', cancel: 'Resenha cancelada.', finish: 'Realização registrada.', delete: 'Resenha excluída.' }
const currentView = () => Object.hasOwn(headings, location.hash.slice(1)) ? location.hash.slice(1) : 'mural'

export default function App() {
  const [data, setData] = useState(undefined)
  const [view, setView] = useState(currentView)
  const [modal, setModal] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const working = useRef(false)
  const [toast, setToast] = useState('')
  const [now, setNow] = useState(Date.now)
  const refresh = useCallback(async () => { setData(await client.snapshot()); setNow(Date.now()) }, [])
  useEffect(() => {
    client.initialize().then(refresh).catch(e => setError(e.message))
    return client.subscribe(() => { refresh().catch(e => setError(e.message)) })
  }, [refresh])
  useEffect(() => {
    const navigate = () => { setView(currentView()); setModal(null); setError('') }
    window.addEventListener('hashchange', navigate)
    const tick = setInterval(() => setNow(Date.now()), 1000)
    return () => { window.removeEventListener('hashchange', navigate); clearInterval(tick) }
  }, [])
  useEffect(() => {
    if (!toast) return
    const timeout = setTimeout(() => setToast(''), 4500)
    return () => clearTimeout(timeout)
  }, [toast])
  const go = next => { location.hash = next; setView(next); setModal(null); setError(''); window.scrollTo(0, 0) }
  const show = (type, id) => { setModal({ type, id }); setError('') }
  const close = () => { if (!working.current) { setModal(null); setError('') } }
  async function run(task, success, after) {
    if (working.current) return false
    working.current = true
    setBusy(true); setError('')
    try {
      const result = await task()
      await refresh()
      if (success) setToast(success)
      after?.(result)
      return true
    } catch (e) {
      setError(e.message)
      return false
    } finally { working.current = false; setBusy(false) }
  }

  if (data === undefined) return <main className="loading"><Brand/>{error ? <><Notice error={error}/><button className="secondary" onClick={() => location.reload()}><RotateCcw size={16}/>Tentar novamente</button></> : <p>Carregando mural…</p>}</main>
  if (data === null) return <Auth busy={busy} error={error} clearError={() => setError('')} submit={(mode, input) => run(() => mode === 'register' ? client.register(input) : client.login(input.email, input.password), '', () => go('mural'))}/>

  const featured = data.events.filter(e => e.status === 'AGENDADA' && Date.parse(e.start) > now && e.picture).sort((a, b) => Date.parse(a.start) - Date.parse(b.start))[0]
  const selected = data.events.find(e => e.id === modal?.id)
  const open = id => show('detail', id)
  let dialogTitle = ''
  let body = null
  if (modal?.type === 'create' || (modal?.type === 'edit' && selected)) {
    const edit = modal.type === 'edit'
    dialogTitle = edit ? 'Editar resenha' : 'Nova resenha'
    body = <EventForm event={edit ? selected : null} places={data.places} busy={busy} error={error} back={() => edit ? open(selected.id) : close()} submit={input => run(() => edit ? client.eventAction(selected.id, 'edit', input) : client.createEvent(input), edit ? 'Alterações salvas.' : 'Resenha criada!', id => open(edit ? selected.id : id))}/>
  } else if (modal?.type === 'place') {
    dialogTitle = 'Cadastrar local'
    body = <PlaceForm busy={busy} error={error} submit={input => run(() => client.createPlace(input), 'Local cadastrado!', () => setModal(null))}/>
  } else if (modal && selected) {
    dialogTitle = selected.name
    body = <Details event={selected} data={data} now={now} busy={busy} error={error} edit={() => show('edit', selected.id)} act={action => run(() => client.eventAction(selected.id, action), messages[action], () => { if (action === 'delete') setModal(null) })}/>
  } else if (modal) {
    dialogTitle = 'Resenha não encontrada'
    body = <p>O encontro foi removido do mural.</p>
  }
  return <><Header view={view} go={go} user={data.user} logout={() => run(() => client.logout(), '', () => go('mural'))}/>
    <main className="shell main">
      <div className="page-heading"><div><h1>{headings[view][0]}</h1><p>{headings[view][1]}</p></div>
      {view !== 'locais' ? <button className="primary" onClick={() => show('create')}><Plus size={18}/>Nova resenha</button> : data.user.role === 'ADMIN' && <button className="primary" onClick={() => show('place')}><Plus size={18}/>Cadastrar local</button>}</div>
      {view === 'mural' && featured && <Featured event={featured} place={data.places.find(p => p.id === featured.placeId)} open={open}/>}
      {view !== 'locais' ? <EventList key={view} view={view} data={data} now={now} open={open}/> : <div className="places">{data.places.map(p => <article key={p.id}><span className="place-icon"><MapPin/></span><div><h2>{p.name}</h2><p>{p.address}</p></div></article>)}</div>}
      {!modal && <Notice error={error}/>}
    </main>
    {modal && <Modal key={modal.type + (modal.id ?? '')} title={dialogTitle} onClose={close}>{body}</Modal>}
    {toast && <div className="toast" role="status"><CheckCircle2 size={18}/>{toast}<button className="icon-button" onClick={() => setToast('')} aria-label="Dispensar aviso"><X size={16}/></button></div>}
  </>
}
