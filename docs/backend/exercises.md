# Exercises Module

## 1. Objetivo

O módulo Exercises gerencia a biblioteca de exercícios do FitTrack.

A biblioteca terá dois tipos de exercícios:

- **Compartilhados:** disponíveis para todos os usuários.
- **Personalizados:** criados e gerenciados exclusivamente pelo usuário proprietário.

O módulo também gerencia músculos, equipamentos e mídias demonstrativas.

## 2. Entidades

### Exercise

Representa um exercício.

| Campo       | Tipo         | Obrigatório |
| ----------- | ------------ | ----------- |
| id          | UUID         | Sim         |
| name        | String       | Sim         |
| description | String       | Não         |
| type        | ExerciseType | Sim         |
| createdById | UUID         | Não         |
| isActive    | Boolean      | Sim         |
| createdAt   | DateTime     | Sim         |
| updatedAt   | DateTime     | Sim         |

**Origem do exercício:**

- `createdById = null`: exercício compartilhado.
- `createdById = UUID`: exercício personalizado.

Não será utilizado um campo `isCustom`, pois a origem já pode ser identificada pelo proprietário.

### Muscle

Representa um músculo ou grupo muscular.

| Campo     | Tipo     | Obrigatório |
| --------- | -------- | ----------- |
| id        | UUID     | Sim         |
| name      | String   | Sim         |
| createdAt | DateTime | Sim         |

### ExerciseMuscle

Relaciona exercícios aos músculos trabalhados.

| Campo      | Tipo       | Obrigatório |
| ---------- | ---------- | ----------- |
| id         | UUID       | Sim         |
| exerciseId | UUID       | Sim         |
| muscleId   | UUID       | Sim         |
| role       | MuscleRole | Sim         |

Um exercício poderá possuir vários músculos primários e secundários.

### Equipment

Representa um equipamento do catálogo compartilhado.

| Campo     | Tipo     | Obrigatório |
| --------- | -------- | ----------- |
| id        | UUID     | Sim         |
| name      | String   | Sim         |
| createdAt | DateTime | Sim         |

### ExerciseEquipment

Relaciona exercícios aos equipamentos utilizados.

| Campo       | Tipo | Obrigatório |
| ----------- | ---- | ----------- |
| id          | UUID | Sim         |
| exerciseId  | UUID | Sim         |
| equipmentId | UUID | Sim         |

Um exercício poderá utilizar vários equipamentos, e um equipamento poderá estar associado a vários exercícios.

### ExerciseMedia

Armazena referências às mídias demonstrativas.

| Campo      | Tipo      | Obrigatório |
| ---------- | --------- | ----------- |
| id         | UUID      | Sim         |
| exerciseId | UUID      | Sim         |
| url        | String    | Sim         |
| mediaType  | MediaType | Sim         |
| createdAt  | DateTime  | Sim         |

## 3. Enums

### ExerciseType

- WEIGHT_REPS
- BODYWEIGHT_REPS
- DURATION

### MuscleRole

- PRIMARY
- SECONDARY

### MediaType

- IMAGE
- VIDEO

## 4. Regras de negócio

### Biblioteca compartilhada

- Exercícios compartilhados ficam disponíveis para todos.
- Usuários comuns não podem editar ou arquivar exercícios compartilhados.
- Alterações no catálogo compartilhado serão responsabilidade administrativa.

### Exercícios personalizados

- Qualquer usuário autenticado poderá criar exercícios personalizados.
- Um exercício personalizado deverá possuir `createdById`.
- Somente o proprietário poderá consultar, editar ou arquivar seu exercício personalizado.
- Outros usuários não poderão utilizar exercícios personalizados de terceiros.

### Integridade

Antes de associar um exercício a uma ficha ou sessão, o backend deverá verificar:

1. Se o exercício existe.
2. Se está ativo.
3. Se é compartilhado ou pertence ao usuário autenticado.

### Arquivamento

- Exercícios utilizados em fichas ou sessões não deverão ser excluídos fisicamente.
- O arquivamento será realizado por meio de `isActive = false`.
- Exercícios arquivados não poderão ser adicionados a novas fichas.
- Referências históricas deverão continuar funcionando.

### Músculos e equipamentos

- Músculos e equipamentos serão catálogos compartilhados.
- Um exercício poderá estar associado a vários músculos.
- Um exercício poderá estar associado a vários equipamentos.
- Não poderão existir associações duplicadas.

### Mídias

- Um exercício poderá possuir várias mídias.
- As mídias serão armazenadas por referência de URL.
- O banco não armazenará diretamente os arquivos de imagem ou vídeo.

## 5. Endpoints planejados

### Exercícios

| Método | Endpoint       | Descrição                     |
| ------ | -------------- | ----------------------------- |
| GET    | /exercises     | Listar exercícios             |
| GET    | /exercises/:id | Consultar exercício           |
| POST   | /exercises     | Criar exercício personalizado |
| PATCH  | /exercises/:id | Atualizar exercício próprio   |
| DELETE | /exercises/:id | Arquivar exercício próprio    |

### Catálogos

| Método | Endpoint   | Descrição           |
| ------ | ---------- | ------------------- |
| GET    | /muscles   | Listar músculos     |
| GET    | /equipment | Listar equipamentos |

### Filtros e consultas

A listagem de exercícios deverá permitir:

- Busca por nome.
- Filtro por tipo.
- Filtro por músculo.
- Filtro por equipamento.
- Paginação.
- Consulta de exercícios compartilhados e personalizados do usuário autenticado.

## 6. Segurança

- Endpoints de criação e alteração exigirão autenticação.
- O proprietário será identificado pelo JWT.
- O backend não deverá confiar em `createdById` enviado pelo cliente.
- A propriedade deverá ser validada em todas as operações.
- Exercícios compartilhados serão somente leitura para usuários comuns.
- A API não poderá permitir acesso a exercícios personalizados de outros usuários.

## 7. Dependências

- UsersModule
- PrismaModule
- AuthModule

## 8. Fora do escopo inicial

- Upload e processamento de vídeos.
- Recomendações automáticas de exercícios.
- Inteligência artificial para classificação muscular.
- Biblioteca pública de exercícios enviados pela comunidade.
- Avaliações e comentários de exercícios.
