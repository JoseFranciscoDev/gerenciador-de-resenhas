import { hashSync } from 'bcryptjs'

export const demoAccounts = {
  user: 'bia@resenha.demo',
  admin: 'rafa@resenha.demo',
  password: 'resenha123',
}

export const pictures = {
  volei: { file: 'volei', label: 'Esporte' },
  churrasco: { file: 'churrasco', label: 'Gastronomia' },
  jogos: { file: 'jogos', label: 'Jogos' },
  futsal: { file: 'futsal', label: 'Esporte' },
  cafe: { file: 'cafe', label: 'Café' },
  musica: { file: 'musica', label: 'Música' },
}

export function seed(now = new Date()) {
  const date = (days, hour, minute = 0) => {
    const start = new Date(now)
    start.setDate(start.getDate() + days)
    start.setHours(hour, minute, 0, 0)
    return start.toISOString()
  }
  const hash = hashSync(demoAccounts.password, 10)
  const names = ['Beatriz Lima', 'Rafael Costa', 'Marina Alves', 'Pedro Santos', 'Lívia Rocha', 'João Melo', 'Ana Souza', 'Davi Gomes', 'Isa Reis', 'Caio Silva']
  const accounts = names.map((name, index) => ({
    id: String(index + 1), name, role: index === 1 ? 'ADMIN' : 'USER', hash,
    email: [demoAccounts.user, demoAccounts.admin][index] ?? ('colega' + index + '@resenha.demo'),
  }))
  const places = [
    ['Arena do Parque', 'Quadra de areia, ao lado da entrada principal do parque.'],
    ['Quintal do Pedro', 'Rua das Mangueiras, 42 · Centro'],
    ['Casa da Lívia', 'Rua dos Ipês, 180 · Primavera'],
    ['Quadra do IFPI', 'Campus Central, bloco de esportes.'],
    ['Café da Praça', 'Praça da Liberdade, 18 · Centro'],
    ['Espaço Cultural', 'Rua das Flores, 95 · Centro'],
  ].map(([name, address], i) => ({ id: String(i + 1), name, address }))
  const rows = [
    ['Vôlei de fim de tarde', 'Bora aproveitar o fim de tarde na areia? A Marina leva a bola. Traga água e chegue um pouco antes para a gente dividir os times.', date(1, 17, 30), 12, '3', 'volei', 'AGENDADA', ['3','4','5','6','7','8']],
    ['Churrasco da turma', 'Almoço no quintal do Pedro. Combine com a turma o que cada pessoa vai levar.', date(3, 12), 16, '4', 'churrasco', 'AGENDADA', ['4','2','7','8']],
    ['Noite de jogos', 'Separe seu jogo favorito e venha passar a noite com a gente. Vai ter mesa para quem está começando também.', date(4, 19), 8, '1', 'jogos', 'AGENDADA', ['5','6','7']],
    ['Futsal depois da aula', 'A quadra está reservada para o nosso jogo da semana.', date(5, 18), 10, '6', 'futsal', 'AGENDADA', names.map((_, i) => String(i + 1))],
    ['Café sem pressa', 'Uma pausa para colocar a conversa em dia na praça.', date(6, 15), null, '7', 'cafe', 'AGENDADA', ['1','7']],
    ['Som de sábado', 'Encontro acústico com a turma. Quem toca pode trazer o violão.', date(7, 16), null, '2', 'musica', 'AGENDADA', ['2','6']],
    ['Treino da turma', 'Treino livre na quadra. Quem participou já pode conferir a lista.', date(-1, 17), 12, '1', 'futsal', 'AGENDADA', ['1','3']],
    ['Café depois da prova', 'Um café para conversar depois da prova.', date(-3, 15), null, '3', 'cafe', 'REALIZADA', ['1','3','4']],
    ['Roda de violão', 'A roda de violão deste mês foi desmarcada.', date(-4, 16), 15, '2', 'musica', 'CANCELADA', []],
  ]
  const placeIds = ['1','2','3','4','5','6','4','5','6']
  const events = rows.map(([name, description, start, limit, ownerId, picture, status], index) =>
    ({ id: String(index + 1), name, description, start, limit, ownerId, picture, status, placeId: placeIds[index] }))
  const attendance = rows.flatMap((row, index) => row[7].map(userId => ({ eventId: String(index + 1), userId })))
  return { accounts, places, events, attendance }
}
