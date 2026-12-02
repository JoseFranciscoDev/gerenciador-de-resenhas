import { useState } from 'react'
import { CalendarPlus, MapPin, ShieldCheck, UserRound } from 'lucide-react'
import { demoAccounts } from '../data/seed'
import { localInput } from '../presentation'
import { Brand, Notice } from './Shared'

export function EventForm({ event, places, submit, busy, error, back }) {
  return <form className="form" onSubmit={e => { e.preventDefault(); submit(Object.fromEntries(new FormData(e.currentTarget))) }}>
    <label>Nome da resenha<input name="name" required maxLength={120} defaultValue={event?.name} placeholder="Como vai se chamar o encontro?" /></label>
    <label>Descrição<textarea name="description" required maxLength={500} rows={3} defaultValue={event?.description} placeholder="Conte o que a turma precisa saber" /></label>
    <label>Local<select name="placeId" required defaultValue={event?.placeId || ''}><option value="" disabled>Escolha um local cadastrado</option>{places.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
    <div className="form-row"><label>Data e horário de início<input type="datetime-local" required name="start" defaultValue={localInput(event?.start)}/></label>
    <label>Limite de participantes<input type="number" min="1" step="1" name="limit" defaultValue={event?.limit ?? ''} placeholder="Sem limite"/></label></div>
    <Notice error={error}/><div className="actions"><button className="secondary" type="button" onClick={back}>Voltar</button><button className="primary" disabled={busy}><CalendarPlus size={17}/>{event ? 'Salvar alterações' : 'Criar resenha'}</button></div>
  </form>
}

export function PlaceForm({ submit, busy, error }) {
  return <form className="form" onSubmit={e => { e.preventDefault(); submit(Object.fromEntries(new FormData(e.currentTarget))) }}>
    <label>Nome do local<input name="name" required maxLength={120}/></label>
    <label>Endereço ou referência<textarea name="address" required maxLength={255} rows={3}/></label>
    <Notice error={error}/><button className="primary" disabled={busy}><MapPin size={17}/>Cadastrar local</button>
  </form>
}

export function Auth({ submit, busy, error, clearError }) {
  const [register, setRegister] = useState(false)
  const demo = email => submit('login', { email, password: demoAccounts.password })
  return <main className="auth-layout"><div className="auth-photo"><Brand/><h2>Vôlei de fim de tarde</h2></div><div className="auth-panel"><div>
    <Brand/><h1>{register ? 'Crie sua conta' : 'Entre na resenha'}</h1><p>{register ? 'Cadastre-se para organizar encontros e confirmar presença.' : 'Acesse o mural de encontros da sua turma.'}</p>
    <form key={String(register)} className="form" onSubmit={e => { e.preventDefault(); submit(register ? 'register' : 'login', Object.fromEntries(new FormData(e.currentTarget))) }}>
      {register && <label>Nome<input name="name" autoComplete="name" maxLength={120} required/></label>}
      <label>E-mail<input name="email" type="email" autoComplete="email" maxLength={254} required/></label>
      <label>Senha<input name="password" type="password" autoComplete={register ? 'new-password' : 'current-password'} required minLength={register ? 6 : 1}/></label>
      <Notice error={error}/><button className="primary" disabled={busy}>{register ? 'Criar conta' : 'Entrar'}</button>
    </form><button className="text-button auth-switch" onClick={() => { setRegister(!register); clearError() }}>{register ? 'Já tenho uma conta' : 'Criar uma conta'}</button>
    <div className="demo"><strong>Testar com uma conta de demonstração</strong><div><button disabled={busy} className="secondary" onClick={() => demo(demoAccounts.user)}><UserRound size={16}/>Conta comum</button><button disabled={busy} className="secondary" onClick={() => demo(demoAccounts.admin)}><ShieldCheck size={16}/>Administrador</button></div></div>
  </div></div></main>
}
