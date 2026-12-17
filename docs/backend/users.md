# UsersModule — FitTrack

## 1. Objetivo

O UsersModule é responsável pelo gerenciamento dos usuários do FitTrack.

Atualmente, permite cadastrar usuários, consultar o próprio perfil e atualizar dados pessoais.

## 2. Endpoints implementados

| Método | Rota        | Autenticação | Responsabilidade           |
| ------ | ----------- | ------------ | -------------------------- |
| POST   | `/users`    | Pública      | Criar usuário              |
| GET    | `/users/me` | JWT          | Consultar o próprio perfil |
| PATCH  | `/users/me` | JWT          | Atualizar o próprio perfil |

## 3. Criação de usuário

Endpoint: `POST /users`

Dados recebidos:

- `name`: nome do usuário.
- `email`: endereço de e-mail.
- `password`: senha com pelo menos 8 caracteres.
- `dateOfBirth`: data de nascimento (opcional).

Regras implementadas:

- Validação dos campos recebidos.
- Normalização do e-mail para letras minúsculas.
- Hash da senha utilizando Argon2.
- E-mail duplicado retorna `HTTP 409`.
- Senha e hash não são incluídos na resposta.

## 4. Consulta do próprio usuário

Endpoint: `GET /users/me`

Requer autenticação por JWT.

Regras:

- Identifica o usuário por meio de `request.user.id`.
- Não recebe o ID do usuário pela URL.
- Retorna os dados do próprio perfil.
- Não retorna a senha nem seu hash.
- Usuário inexistente retorna `HTTP 404`.

## 5. Atualização do próprio usuário

Endpoint: `PATCH /users/me`

Requer autenticação por JWT.

Campos permitidos:

- `name`
- `dateOfBirth`

Regras:

- Os campos são opcionais.
- Campos inválidos são rejeitados.
- O usuário só pode atualizar o próprio perfil.
- A identificação vem de `request.user.id`.
- E-mail não pode ser alterado diretamente por este endpoint.
- A alteração de e-mail deverá ser realizada pelo AuthModule, com confirmação do novo endereço.

## 6. Autenticação e segurança

As rotas `GET /users/me` e `PATCH /users/me` utilizam o AuthGuard.

O guard:

- Valida a assinatura e a expiração do JWT.
- Consulta o usuário no PostgreSQL.
- Rejeita usuários inexistentes.
- Rejeita contas desativadas.
- Anexa a identidade atual do usuário em `request.user`.

Requisições sem token válido retornam `HTTP 401`.

O endpoint de cadastro permanece público.

Mais detalhes estão documentados em [auth.md](./auth.md).

## 7. Validação global

A API utiliza o ValidationPipe do NestJS com:

- `whitelist`: remove propriedades que não fazem parte do DTO.
- `forbidNonWhitelisted`: rejeita propriedades não permitidas.
- `transform`: permite transformar os dados recebidos.

Exemplo: enviar `email` no PATCH retorna `HTTP 400`.

## 8. Tratamento de erros

| Situação                  | HTTP |
| ------------------------- | ---- |
| Dados inválidos           | 400  |
| Propriedade não permitida | 400  |
| Token ausente ou inválido | 401  |
| Usuário não encontrado    | 404  |
| E-mail já cadastrado      | 409  |

## 9. Testes manuais realizados

- Criação de usuário com sucesso.
- Rejeição de e-mail inválido.
- Rejeição de senha com menos de 8 caracteres.
- Rejeição de e-mail duplicado.
- Consulta do próprio perfil com JWT.
- Atualização do próprio perfil com JWT.
- Verificação de que os demais dados permaneceram inalterados.
- Bloqueio de acesso sem token.
- Bloqueio de atualização sem token.

## 10. Testes automatizados

Os testes utilizam Vitest e mocks para isolar as regras de negócio, sem depender de um banco PostgreSQL real.

### UsersService

- Inicialização do serviço.
- Criação de usuário com senha protegida por Argon2.
- Normalização do e-mail.
- Rejeição de e-mail duplicado.
- Busca de usuário existente.
- Retorno 404 para usuário inexistente.
- Atualização de dados.
- Retorno 404 ao atualizar usuário inexistente.

### UsersController

- Inicialização do controller.
- Encaminhamento dos dados de cadastro ao serviço.
- Encaminhamento do ID autenticado para consulta.
- Encaminhamento do ID autenticado e dos dados para atualização.
- Isolamento do AuthGuard por mock nos testes do controller.

### Execução

```bash
pnpm --filter api test
```

### Verificação de tipos

```bash
pnpm --filter api exec tsc --noEmit
```

## 11. Próximas melhorias

- Fluxo de alteração de e-mail com confirmação.
- Desativação e exclusão programada da conta.
- Integração com Google OAuth.
- Melhorias futuras no gerenciamento de sessões e tokens.
