# Resenha

Cliente React com Vite para o [gerenciador de encontros da turma](../resenhaapi/requisitos_api_resenhas.md).

## Executar

Na pasta `frontend`, use Node.js 22.12 ou superior e execute:

```sh
npm ci
npm run dev
```

Abra o endereço localhost impresso pelo Vite. Para rodar os testes das regras de negócio e do cliente, use `npm test`. Para gerar os arquivos de produção em `dist/`, use `npm run build`.

## Experimentar os perfis

A primeira visita inicia uma sessão fictícia de Beatriz. No menu do perfil, escolha **Sair da conta** para cadastrar uma conta comum ou usar os atalhos de demonstração.

| Perfil | E-mail | Senha de demonstração |
| --- | --- | --- |
| Conta comum | bia@resenha.demo | resenha123 |
| Administrador | rafa@resenha.demo | resenha123 |

- Em **Mural**, abra uma resenha para ver os detalhes, as pessoas confirmadas e as vagas. A busca, o filtro de status e a paginação também permitem consultar o histórico.
- Em **Minha agenda**, Beatriz pode editar a **Noite de jogos** ou registrar manualmente a realização de **Treino da turma**, cujo horário de início já passou.
- Ao criar uma resenha, o organizador começa sem presença confirmada. Para experimentar a exclusão, crie um encontro sem participantes. O cancelamento preserva as participações e o registro no mural.
- Em **Locais**, todas as contas consultam endereços. O perfil administrador também pode cadastrar um local e disponibilizá-lo para os demais usuários.

## Dados e futura integração

O adaptador assíncrono em `src/data/client.js` concentra as operações que serão substituídas pelas chamadas à API Spring. Nesta etapa, os dados são compartilhados entre contas no mesmo navegador e origem por `localStorage`. A sessão fica em `sessionStorage` por aba. As operações de escrita usam Web Locks para preservar a capacidade inclusive quando duas abas disputam a última vaga. Use localhost ou HTTPS.

As senhas fictícias são armazenadas com BCrypt. Na integração, autenticação por JWT, autorização, persistência, paginação e validação transacional passam ao backend. O mock mantém os horários como instantes e a interface os exibe no fuso local do navegador.
