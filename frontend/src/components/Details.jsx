import { useState } from 'react'
import { Ban, CalendarCheck, CalendarDays, Check, Clock3, MapPin, Pencil, Trash2, UserRound, UserRoundCheck, UsersRound } from 'lucide-react'
import { dateText, initials, timeText } from '../presentation'
import { participation } from '../data/rules'
import { Notice, Status } from './Shared'

const prompts = {
  leave: ['Desistir da participação?', 'Sua vaga ficará disponível para a turma.', 'Confirmar desistência'],
  cancel: ['Cancelar esta resenha?', 'Ela continuará no mural como cancelada e as inscrições serão encerradas.', 'Cancelar resenha'],
  finish: ['Esta resenha aconteceu?', 'Ela ficará registrada como realizada no mural.', 'Registrar realização'],
  delete: ['Excluir esta resenha?', 'O encontro será removido permanentemente do mural.', 'Excluir resenha'],
}

export function Details({ event, data, now, act, edit, error, busy }) {
  const [confirm, setConfirm] = useState(null)
  const members = data.attendance.filter(p => p.eventId === event.id)
  const people = data.people.filter(p => members.some(m => m.userId === p.id))
  const owner = data.people.find(p => p.id === event.ownerId)
  const place = data.places.find(p => p.id === event.placeId)
  const { joined, reason } = participation(event, members, data.user.id, now)
  const organized = event.ownerId === data.user.id
  const scheduled = event.status === 'AGENDADA'
  const execute = async action => { if (await act(action)) setConfirm(null) }
  if (confirm) return <div className="confirm"><h3>{prompts[confirm][0]}</h3><p>{prompts[confirm][1]}</p><Notice error={error}/><div className="actions"><button className="secondary" disabled={busy} onClick={() => setConfirm(null)}>Voltar</button><button className={confirm === 'finish' ? 'primary' : 'danger'} disabled={busy} onClick={() => execute(confirm)}>{prompts[confirm][2]}</button></div></div>
  return <div className="detail"><Status value={event.status}/><p className="description">{event.description}</p>
    <div className="detail-info"><div><CalendarDays/><span>{dateText(event.start, { dateStyle: 'long' })}</span></div><div><Clock3/>{timeText(event.start)}</div><div><MapPin/><span>{place.name}<small>{place.address}</small></span></div><div><UserRound/><span>{owner.name}<small>Organização</small></span></div></div>
    <section className="participants"><h3><UsersRound size={18}/>Presenças confirmadas <span>{members.length}{event.limit !== null ? ' / ' + event.limit : ' · sem limite'}</span></h3>
      {people.length ? <ul>{people.map(p => <li key={p.id}><span className="mini-avatar">{initials(p.name)}</span>{p.name}</li>)}</ul> : <p>Ainda sem presenças confirmadas.</p>}
    </section>
    {joined && <p className="joined"><UserRoundCheck size={17}/>Sua presença está confirmada.</p>}
    <button className={joined ? 'secondary wide' : 'primary wide'} disabled={busy || !!reason} onClick={() => joined ? setConfirm('leave') : execute('join')}>{joined ? 'Desistir da participação' : <><Check size={17}/>Confirmar presença</>}</button>
    {reason && <small className="reason">{reason}</small>}
    {organized && <section className="organize"><h3>Gerenciar resenha</h3><div className="manage-buttons">{scheduled && <>
      <button className="secondary" disabled={busy} onClick={edit}><Pencil/>Editar</button>
      <button className="secondary" disabled={busy} onClick={() => setConfirm('cancel')}><Ban/>Cancelar</button>
      <button className="secondary" disabled={busy || now < Date.parse(event.start)} onClick={() => setConfirm('finish')}><CalendarCheck/>Marcar como realizada</button></>}
      <button className="secondary danger-text" disabled={busy || members.length > 0} onClick={() => setConfirm('delete')}><Trash2/>Excluir</button>
    </div>{scheduled && now < Date.parse(event.start) && <small className="reason">A realização pode ser registrada a partir do início.</small>}{members.length > 0 && <small className="reason">A exclusão exige que a resenha esteja sem presenças vinculadas.</small>}</section>}
    <Notice error={error}/>
  </div>
}
