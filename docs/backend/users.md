# UsersModule -- FitTrack

## 1. Objetivo

O UsersModule e responsavel pelo gerenciamento basico dos usuarios do FitTrack.

Atualmente, permite criar, consultar e atualizar dados de perfil.

## 2. Endpoints implementados

| Método | Rota         | Responsabilidade          |
| ------ | ------------ | ------------------------- |
| POST   | `/users`     | Criar usuário             |
| GET    | `/users/:id` | Buscar usuário por ID     |
| PATCH  | `/users/:id` | Atualizar dados do perfil |

## 3. Criacao de usuario

Endpoint: `POST /users`

Dados recebidos:

- `name`: nome do usuario.
- `email`: endereco de e-mail.
- `password`: senha com pelo menos 8 caracteres.
- `dateOfBirth`: data de nascimento (opcional).

Regras implementadas:

- Validacao dos campos recebidos.
- Normalizacao do e-mail para letras minusculas.
- Hash da senha utilizando Argon2
- E-mail duplicado retorna `HTTP 409`.
- Senha e hash nao sao incluidos na resposta.

## 4. Consulta de usuario

Endpoint: `GET /users/:id`

Busca um usuario pelo identificador.

- Retorna os dados publicos do perfil.
- Nao retorna a senha nem seu hash.
- Usuario inexistente retorna `HTTP 404`.

## 5. Atualizacao de usuario

Endpoint: `PATCH /users/:id`

Campos permitidos:

- `name`
- `dateOfBirth`

Regras:

- Os campos sao opcionais.
- Campos invalidos sao rejeitados.
- E-mail nao pode ser alterado diretamente por este endpoint.
- A alteracao de e-mail devera ser realizada pelo AuthModule, com confirmacao do novo endereco.

## 6. Validacao global

A API utiliza o ValidationPipe do NestJS com:

- `whitelist`: remove propriedades que nao fazem parte do DTO.
- `forbidNonWhitelisted`: rejeita propriedades nao permitidas.
- `transform`: permite tranformar os dados recebidos.

Exemplo: enviar `email` no PATCH retorna `HTTP 400`.

## 7. Tratamento de erros

| Situação                  | HTTP |
| ------------------------- | ---- |
| Dados inválidos           | 400  |
| Propriedade não permitida | 400  |
| Usuário não encontrado    | 404  |
| E-mail já cadastrado      | 409  |

## 8. Testes realizados manualmente

- Criacao de usuario com sucesso.
- Rejeicao de e-mail invalido.
- Rejeicao de senha com menos de 8 caracteres.
- Rejeicao de e-mail duplicado.
- Consulta de usuario por ID.
- Atualizacao do nome.
- Verificacao de que os demais dados permaneceram inalterados.
- Bloqueio de alteração direta do e-mail.

## 9. Próximas melhorias

- Validar UUID dos parâmetros com ParseUUIDPipe.
- Implementar autenticação e autorização.
- Restringir consultas e atualizações ao próprio usuário autenticado.
- Implementar fluxo de alteração de e-mail com confirmação.
- Implementar desativação e exclusão programada da conta.

## 10. Observação de segurança

Os endpoints atuais ainda não possuem autenticação e autorização. Portanto, não devem ser considerados prontos para exposição em produção.

### Validacao dos parametros

As rotas `GET /users/:id` e `PATCH /users/:id` utilizam ParseUUIDPipe.

- UUID invalido: retorna `HTTP 400`.
- UUID valido sem usuario correspondente: retorna `HTTP 404`.
- UUID valido com usuario existente: retorna `HTTP 200`.

Testes manuais realizados:

- GET /users/123 retornou 400.
- GET /users/00000000-0000-4000-8000-000000000000 retornou 404.

## Testes automatizados

Os testes automatizados utilizam Vitest e mocks para isolar as regras de negócio, sem depender de um banco PostgreSQL real.

### UsersService

- Verifica se o serviço é inicializado.
- Cria usuário com senha protegida por Argon2.
- Normaliza o e-mail para letras minúsculas.
- Rejeita e-mail duplicado (409).
- Busca usuário existente.
- Retorna 404 quando o usuário não existe.
- Atualiza os dados do usuário.
- Retorna 404 ao tentar atualizar usuário inexistente.

### UsersController

- Verifica se o controller é inicializado.
- Encaminha os dados de cadastro ao serviço.
- Encaminha o ID para consulta.
- Encaminha o ID e os dados para atualização.

### Resultado

Execução completa:

`pnpm --filter api test`

- 3 arquivos de teste aprovados.
- 12 testes aprovados.
- Nenhum teste falhou.
