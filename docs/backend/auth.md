# Autenticacao (AuthModule)

## Objetivo

O AuthModule e responsavel pela autenticacao dos usuarios do FitTrack por meio de e-mail e senha, emissao de tokens JWT e protecao de rotas privadas.

## Funcionalidades

- Login com e-mail e senha.
- Verificacao de senha utilizando Argon2.
- Emissao de JWT (JSON Web Token).
- Validacao de tokens em rotas protegidas.
- Bloqueio de usuarios inexistentes ou desativados.
- Protecao de dados utilizando a identidade do usuario autenticado.

## Endpoints

### POST /auth/login

Autentica um usuario utilizando e-mail e senha.

**Corpo da requisicao:**

```json
{
  "email": "usuario@fittrack.com",
  "password": "senha123456"
}
```

**Resposta de sucesso (200)**

```json
{
  "access_token": "<jwt>",
  "user": {
    "id": "<uuid>",
    "name": "Usuario Teste",
    "email": "usuario@fittrack.com",
    "dateOfBirth": null,
    "createdAt": "<datetime>"
  }
}
```

**Possiveis erros:**

- `400 Bad Request`: dados invalidos.
- `401 Unauthorized`: credenciais invalidas ou conta desativada.

O sistema retorna a mesma mensagem para e-mail inexistente, senha incorreta e conta desativada, evitando revelar informacoes sobre a existencia da conta.

## JWT

O sistema utiliza JWT para identificar usuarios autenticados.

- Algoritmo e assinatura gerenciados pela biblioteca `@nestjs/jwt`.
- Segredo armazenado na variavel de ambiente `JWT_SECRET`.
- Validade atual: 15 minutos.
- Identificador do usuario armazenado na propriedade `sub`.
- O token deve ser enviado no cabecalho `Authorization`.

**Exemplo:**

```http
Authorization: Bearer <jwt>
```

O segredo JWT nunca deve ser versionado ou exposto ao cliente.

## AuthGuard

O AuthGuard protege endpoints que exigem autenticacao.

Fluxo de validacao:

1. Verifica a existencia do cabecalho Authorization.
2. Verifica o formato Bearer.
3. Valida assinatura e expiracao do JWT.
4. Consulta o usuario no PostgreSQL pelo identificador `sub`.
5. Verifica se o usuario existe e nao esta desativado.
6. Anexa a identidade atual do usuaio em `request.user`.

Se alguma validacao falhar, a requisicao recebe `401 Unauthorized`.

## Integracao com UsersModule

As rotas privadas do UsersModule utilizam o AuthGuard.

- `GET /users/me`: consulta o perfil do usuario autenticado.
- `PATCH /users/me`: atualiza o perfil do usuario autenticado.

O identificador utilizado nas operacoes vem de `request.user.id`, nunca de um ID informado pelo cliente.

## Variaveis de ambiente

| Variável         | Descrição                                             |
| ---------------- | ----------------------------------------------------- |
| `JWT_SECRET`     | Segredo utilizado para assinar e verificar tokens JWT |
| `JWT_EXPIRES_IN` | Variável atualmente presente no ambiente de exemplo   |

## Testes automatizados

Os testes do AuthModule cobrem:

### AuthService

- Login bem-sucedido.
- Usuario inexistente.
- Senha incorreta.
- Conta desativada.
- Usuario sem senha local (OAuth).
- Emissao de token e retorno dos dados do usuario.

### AuthController

- Encaminhamento dos dados de login ao AuthService.

### AuthGuard

- Existencia do guard.
- Ausencia do token.
- Formato de autorizacao invalido.
- Token invalido.
- Usuario ativo.
- Usuario desativado.
- Usuario inexistente.

## Execucao

```bash
pnpm --filter api test
```

Verificacao de tipos:

```bash
pnpm --filter api exec tsc --noEmit
```

## Melhorias futuras

- Integracao com Google OAuth.
- Refresh tokens.
- Recuperacao de senha.
- Verificacao de e-mail.
- Configuracao da validade do JWT por variavel de ambiente.
- Estrategia de invalidacao de sessoes e tokens.
