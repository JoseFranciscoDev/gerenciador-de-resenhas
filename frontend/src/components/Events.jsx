import { useState } from 'react'
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Clock3, Compass, MapPin, Search, SlidersHorizontal, Sparkles, Ticket, UsersRound } from 'lucide-react'
import { dateText, initials, monthText, normalize, shortDate, timeText } from '../presentation'
import { pictures } from '../data/seed'
import { statuses } from '../data/rules'
import { EventImage, Status } from './Shared'

export function Featured({ event, place, open }) {
  return <section className="featured" aria-label="Resenha em destaque">
    <EventImage picture={event.picture} hero/>
    <div className="hero-shade"/>
    <div className="hero-content"><span className="feature-label"><Sparkles size={14}/> Em destaque</span>
      <h2>{event.name}</h2>
      <div className="hero-meta"><span><CalendarDays/>{shortDate(event.start)}</span><span><Clock3/>{timeText(event.start)}</span><span><MapPin/>{place.name}</span></div>
      <button className="hero-button" onClick={() => open(event.id)}><Ticket size={17}/>Ver resenha</button>
    </div>
  </section>
}

function EventCard({ event, place, people, open }) {
  const full = event.limit !== null && people.length >= event.limit
  const availability = event.status === 'AGENDADA' && new Date(event.start).getTime() > Date.now()
  return <article className="event-card"><button className="card-link" onClick={() => open(event.id)} aria-label={'Ver resenha ' + event.name}>
    <div className="card-image"><EventImage picture={event.picture}/><span className="date-tile"><b>{dateText(event.start, { day: '2-digit' })}</b><span>{monthText(event.start)}</span></span></div>
    <div className="card-body"><div className="card-kind">{pictures[event.picture]?.label || 'Encontro'}<Status value={event.status}/></div>
    <h3>{event.name}</h3><div className="card-meta"><MapPin/>{place.name}</div><div className="card-meta"><Clock3/>{timeText(event.start)}</div>
    <div className="card-foot"><span className="people-count"><span className="avatar-stack" aria-hidden="true">{people.slice(0, 3).map((p, i) => <span key={p.id} className={'mini-avatar tone-' + i}>{initials(p.name)}</span>)}</span>{!people.length && <UsersRound size={16}/>} {people.length}{event.limit !== null && ' / ' + event.limit}</span><span className="vacancy">{availability ? (full ? 'Lotada' : event.limit === null ? 'Sem limite' : (event.limit - people.length) + ' vagas livres') : 'Inscrições encerradas'}</span></div>
    </div></button></article>
}

export function EventList({ data, now, view, open }) {
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [scope, setScope] = useState('owner')
  const [page, setPage] = useState(1)
  const size = 6
  const { places, attendance, user, people } = data
  const scoped = data.events.filter(e => view === 'mural' || (scope === 'owner' ? e.ownerId === user.id : attendance.some(a => a.userId === user.id && a.eventId === e.id)))
  const placeFor = e => places.find(p => p.id === e.placeId)
  const filtered = scoped.filter(e => (!status || e.status === status) && normalize(e.name + ' ' + placeFor(e).name).includes(normalize(search))).sort((a, b) => {
    const aTime = Date.parse(a.start), bTime = Date.parse(b.start)
    if ((aTime >= now) !== (bTime >= now)) return aTime >= now ? -1 : 1
    return aTime >= now ? aTime - bTime : bTime - aTime
  })
  const total = Math.max(1, Math.ceil(filtered.length / size))
  const current = Math.min(page, total)
  return <section className="listing" aria-label="Listagem de resenhas">
    <div className="list-heading"><div className="heading-label"><span className="section-icon"><Compass size={20}/></span><h2>{view === 'mural' ? 'Explorar resenhas' : 'Meus encontros'}</h2></div>
      <div className="filters"><label className="search"><Search size={16}/><input aria-label="Buscar por nome ou local" value={search} placeholder="Buscar resenha..." onChange={e => { setSearch(e.target.value); setPage(1) }}/></label>
      <label className="select-filter"><SlidersHorizontal size={15}/><select aria-label="Filtrar por status" value={status} onChange={e => { setStatus(e.target.value); setPage(1) }}><option value="">Todos os status</option>{Object.entries(statuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select><ChevronDown className="down" size={14}/></label></div>
    </div>
    {view === 'agenda' && <div className="tabs">{[['owner','Organizadas por mim'],['joined','Presenças confirmadas']].map(([key, label]) => <button key={key} className={scope === key ? 'selected' : ''} aria-pressed={scope === key} onClick={() => { setScope(key); setPage(1) }}>{label}</button>)}</div>}
    {filtered.length ? <div className="card-grid">{filtered.slice((current - 1) * size, current * size).map(event => <EventCard key={event.id} event={event} place={placeFor(event)} people={people.filter(p => attendance.some(a => a.eventId === event.id && a.userId === p.id))} open={open}/>)}</div> : <div className="empty"><Search/><h3>Nenhuma resenha encontrada</h3><p>{search || status ? 'Experimente outro nome ou status.' : 'Os encontros desta lista vão aparecer aqui.'}</p></div>}
    {filtered.length > 0 && <div className="pagination"><span>{filtered.length} {filtered.length === 1 ? 'resenha' : 'resenhas'}</span><div><button className="icon-button" disabled={current === 1} onClick={() => setPage(current - 1)} aria-label="Página anterior"><ChevronLeft/></button><span>Página {current} de {total}</span><button className="icon-button" disabled={current === total} onClick={() => setPage(current + 1)} aria-label="Próxima página"><ChevronRight/></button></div></div>}
  </section>
}
