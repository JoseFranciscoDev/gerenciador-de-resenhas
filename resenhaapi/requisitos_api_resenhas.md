# API de resenhas — Trabalho Final de Desenvolvimento Web II

**Stack definida:** Kotlin e Spring Boot. A entrega é uma API REST em camadas para organizar encontros entre amigos.

## Objetivo

Um colega da turma organiza um encontro, como “Vôlei depois da aula”. Ele informa o local, a data e o horário, escreve uma breve descrição e, se quiser, define um limite de participantes. A turma consulta as resenhas e cada pessoa confirma a própria presença.

## Requisitos funcionais e regras de negócio

| ID | Requisito |
|---|---|
| RF01 | Permitir cadastro de uma conta comum e login. |
| RF02 | Permitir que qualquer usuário logado liste as resenhas, consulte seus detalhes e veja quem confirmou presença. A lista é compartilhada entre os usuários autenticados. |
| RF03 | Permitir que qualquer usuário logado crie uma resenha com nome, breve descrição, data e horário de início, um local cadastrado e um limite opcional de participantes. Os nomes podem se repetir. |
| RF04 | Permitir que o organizador gerencie as resenhas que criou, incluindo edição, cancelamento e registro de realização. As regras de exclusão do registro serão detalhadas junto do CRUD. |
| RF05 | Permitir que um usuário logado confirme a própria presença em qualquer resenha disponível. Cada conta pode ter uma confirmação ativa por resenha. |
| RF06 | Cada confirmação ocupa uma vaga. Se houver limite e todas as vagas estiverem ocupadas, a API recusa novas inscrições. Se o limite estiver ausente, a capacidade é ilimitada. |
| RF07 | Quem cria uma resenha precisa confirmar presença para ocupar uma vaga, pelo mesmo fluxo dos demais usuários. |
| RF08 | Permitir que o usuário desista da própria participação até uma hora antes do início, inclusive. A desistência libera a vaga imediatamente. Em uma resenha que começa às 20h, a desistência é aceita até as 19h. |
| RF09 | Permitir que somente o perfil `ADMIN` cadastre locais. Os demais usuários autenticados podem consultar os locais cadastrados e escolher um ao criar a resenha. |
| RF10 | Ao cancelar uma resenha, o organizador muda seu status para `CANCELADA`. A resenha permanece visível e novas inscrições ficam bloqueadas. |
| RF11 | O organizador confirma manualmente que a resenha aconteceu, mudando o status para `REALIZADA`. A chegada do horário de início, por si só, não registra a realização. |

### Estado da resenha

| Valor de `StatusResenha` | Significado | Novas inscrições |
|---|---|---|
| `AGENDADA` | Estado inicial da resenha. | Aceitas enquanto houver vaga e antes do início, conforme a proposta abaixo. |
| `CANCELADA` | O organizador desmarcou o encontro. | Bloqueadas. |
| `REALIZADA` | O organizador confirmou que o encontro aconteceu. | Bloqueadas. |

O papel de organizador vem do vínculo com a resenha. Um usuário comum pode organizar a própria resenha e participar da resenha de outra pessoa. O papel de administrador, por sua vez, dá acesso à operação de cadastro de locais.

## Modelo de dados inicial

| Model | Dados e relacionamentos |
|---|---|
| `Local` | Identificador, nome e endereço ou referência. Um local pode ser usado em várias resenhas. |
| `Resenha` | Identificador, nome, descrição, data e horário de início, limite opcional de participantes, status, local e organizador. Cada resenha aponta para um `Local` e um `Usuario` organizador. |
| `Participacao` | Identificador e vínculos com `Resenha` e `Usuario`. Cada resenha pode ter várias participações, e cada usuário pode participar de várias resenhas. |
| `Usuario` | Conta que se autentica e pode criar resenhas, confirmar presença e ter um perfil de acesso. A senha é armazenada como hash BCrypt. |
| `Role` | Perfil que define permissões. Dois perfis bastam para o escopo atual, um de usuário comum e um de administrador. |

A relação entre `Resenha` e `Local` é um exemplo natural de `@ManyToOne` / `@OneToMany`. Cada participação tem duas referências `@ManyToOne`, uma para a resenha e outra para o usuário. A proposta para garantir uma vaga por conta é adicionar unicidade ao par `(resenha_id, usuario_id)` na tabela de participações.

## Requisitos técnicos do enunciado

| Seção | O que a entrega precisa demonstrar |
|---|---|
| 2.1 — Domínio e persistência | Usar Spring Data JPA e `JpaRepository`. Ter pelo menos três entidades de negócio além de `Usuario` e `Role`, pelo menos um relacionamento `@ManyToOne` / `@OneToMany` e uma `enum class` com `@Enumerated(EnumType.STRING)`. Criar pelo menos uma consulta de filtro com JPQL via `@Query` ou SQL nativo. |
| 2.2 — Flyway | Criar as tabelas e popular os dados de teste por migrations SQL versionadas em `src/main/resources/db/migration/`. Incluir perfis e usuários com senhas em hash BCrypt na carga inicial. Configurar `spring.jpa.hibernate.ddl-auto` como `none` ou `validate`. |
| 2.3 — Web e DTOs | Implementar o CRUD de `Resenha` com GET de listagem, GET por ID, POST, PUT e DELETE. Receber e devolver DTOs de Request e Response, com conversões por funções de extensão como `.toEntity()` e `.toResponse()`. Validar POST e PUT com `@Valid` e anotações do Jakarta Validation. |
| 2.3 — Semântica HTTP | Retornar `201 Created` com cabeçalho `Location` montado com `UriComponentsBuilder` na criação de recurso e `204 No Content` no DELETE bem-sucedido. Paginar a listagem principal com `Page<T>`, `Pageable` e `@PageableDefault`. Receber filtro opcional com `@RequestParam(required = false)`. |
| 2.4 — Erros | Centralizar o tratamento com `@RestControllerAdvice` e `ProblemDetail` no padrão RFC 9457. Retornar 404 via `NotFoundException` para recurso inexistente consultado, editado ou excluído por ID. Retornar 400 em falhas de validação do DTO com `MethodArgumentNotValidException`, incluindo campos inválidos e mensagens. |
| 2.5 — Cache | Habilitar Spring Cache com `@EnableCaching`, usar `@Cacheable` na listagem paginada principal e invalidar suas entradas com `@CacheEvict(..., allEntries = true)` nas escritas que alteram o resultado. Se a lista mostrar vagas restantes, confirmações e desistências também alteram o resultado armazenado. |
| 2.6 — Segurança | Usar Spring Security e autenticação stateless. Implementar `POST /login` com e-mail ou login e senha, validação com `BCryptPasswordEncoder` e retorno de JWT. Implementar `JwtAuthenticationFilter` com `OncePerRequestFilter` para preencher o `SecurityContextHolder`. Configurar pelo menos dois perfis no `SecurityConfig` e restringir rotas por verbo HTTP, como o POST de locais exclusivo de `ADMIN`. |

Na apresentação, o professor dá a maior parte da nota ao domínio técnico individual sobre o código entregue. As etapas abaixo servem para implementar e explicar uma decisão de cada vez.

## Propostas para fechar durante a implementação

- Aceitar confirmações até o horário de início, com o instante de início excluído. Permitir que o organizador marque a resenha como `REALIZADA` a partir desse horário. A confirmação de realização continua manual.
- Se o organizador editar uma resenha, aceitar um limite novo somente quando ele comportar todas as participações já confirmadas.
- Começar com filtro opcional por status na listagem, usando `StatusResenha` e uma consulta JPQL. O filtro permite conferir, por exemplo, quais resenhas foram canceladas.
- Definir ao montar o CRUD como o DELETE afeta as participações existentes. O cancelamento do encontro é uma mudança de status que mantém o registro visível. O DELETE é a operação de exclusão prevista no enunciado.

## Ordem sugerida para implementar

1. **Desenhar os models.** Começar por `Local`, depois `StatusResenha` e `Resenha`, e por fim `Participacao`. Rascunhar `Usuario` e `Role` junto, porque `Resenha` precisa apontar para o organizador e `Participacao` precisa apontar para quem confirmou.
2. **Validar a persistência.** Escolher o banco para a entrega, escrever as primeiras migrations e subir o Spring com o mapeamento do JPA validado contra as tabelas do Flyway.
3. **Entregar um primeiro fluxo vertical.** Implementar a criação e a consulta de uma resenha, passando por controller, DTO, service e repository. Depois completar edição, exclusão, filtro, paginação e tratamento de erros.
4. **Conectar a autenticação e as permissões.** Implementar cadastro, login, JWT, regras por perfil e verificação do organizador da resenha.
5. **Implementar o restante das regras de negócio.** Cobrir confirmação, desistência e mudanças de status. Verificar o caso de duas pessoas tentando ocupar a última vaga ao mesmo tempo. A unicidade do par de IDs protege contra duplicidade por usuário, e o limite de vagas precisa de proteção própria.
6. **Aplicar o cache e conferir o roteiro da apresentação.** Demonstrar o CRUD, a paginação, os erros, as permissões e as regras de inscrição.

### Primeira etapa prática

Rascunhar `Local` e `Resenha` com seus campos. Para cada campo, decidir se é obrigatório, se pode se repetir e, quando representa outra entidade, quantos registros de cada lado podem se relacionar. Um exemplo para validar o desenho é cadastrar a Quadra do IFPI uma vez e usá-la em dois encontros chamados “Vôlei de sexta”, cada um com seu próprio ID e horário.

