# Routines Module

## 1. Objetivo

O módulo Routines gerencia as fichas de treino dos usuários.

Permite:

- Criar várias fichas (A, B, C, D, E etc.).
- Organizar fichas em pastas.
- Adicionar e organizar exercícios.
- Configurar séries, repetições, cargas e descansos.
- Criar supersets e circuitos.
- Duplicar e arquivar fichas.

Uma ficha representa um modelo reutilizável de treino, não uma sessão executada.

## 2. Entidades

### RoutineFolder

Representa uma pasta de organização.

| Campo     | Tipo     | Obrigatório |
| --------- | -------- | ----------- |
| id        | UUID     | Sim         |
| userId    | UUID     | Sim         |
| name      | String   | Sim         |
| position  | Int      | Sim         |
| createdAt | DateTime | Sim         |
| updatedAt | DateTime | Sim         |

### Routine

Representa uma ficha de treino.

| Campo       | Tipo     | Obrigatório |
| ----------- | -------- | ----------- |
| id          | UUID     | Sim         |
| userId      | UUID     | Sim         |
| folderId    | UUID     | Não         |
| name        | String   | Sim         |
| description | String   | Não         |
| notes       | String   | Não         |
| position    | Int      | Sim         |
| isArchived  | Boolean  | Sim         |
| createdAt   | DateTime | Sim         |
| updatedAt   | DateTime | Sim         |

Uma ficha poderá existir sem pertencer a uma pasta.

### RoutineExercise

Representa um exercício dentro de uma ficha.

| Campo                | Tipo         | Obrigatório |
| -------------------- | ------------ | ----------- |
| id                   | UUID         | Sim         |
| routineId            | UUID         | Sim         |
| exerciseId           | UUID         | Sim         |
| exerciseNameSnapshot | String       | Sim         |
| exerciseTypeSnapshot | ExerciseType | Sim         |
| position             | Int          | Sim         |
| notes                | String       | Não         |
| groupId              | UUID         | Não         |
| createdAt            | DateTime     | Sim         |

Os campos de snapshot preservam as informações utilizadas pela ficha caso os dados originais do exercício sejam alterados.

### RoutineSet

Representa uma série planejada.

| Campo                 | Tipo    | Obrigatório |
| --------------------- | ------- | ----------- |
| id                    | UUID    | Sim         |
| routineExerciseId     | UUID    | Sim         |
| position              | Int     | Sim         |
| type                  | SetType | Sim         |
| targetReps            | Int     | Não         |
| minReps               | Int     | Não         |
| maxReps               | Int     | Não         |
| targetWeight          | Decimal | Não         |
| targetDurationSeconds | Int     | Não         |
| restSeconds           | Int     | Não         |
| targetRpe             | Decimal | Não         |

Os campos permitem configurar:

- Quantidade de repetições.
- Faixa mínima e máxima de repetições.
- Carga planejada.
- Duração planejada.
- Tempo de descanso.
- Esforço esperado (RPE).

### RoutineExerciseGroup

Representa um agrupamento de exercícios.

| Campo     | Tipo              | Obrigatório |
| --------- | ----------------- | ----------- |
| id        | UUID              | Sim         |
| routineId | UUID              | Sim         |
| type      | ExerciseGroupType | Sim         |
| position  | Int               | Sim         |

Os exercícios pertencentes ao grupo serão identificados pelo campo `groupId` de `RoutineExercise`.

## 3. Enums utilizados

### ExerciseType

- WEIGHT_REPS
- BODYWEIGHT_REPS
- DURATION

### SetType

- NORMAL
- WARMUP
- DROP
- FAILURE

### ExerciseGroupType

- SUPERSET
- CIRCUIT

## 4. Regras de negócio

### Propriedade

- Cada ficha pertence a um usuário.
- Cada pasta pertence a um usuário.
- Usuários só podem consultar e modificar suas próprias fichas e pastas.
- O backend deverá validar a propriedade em todas as operações.

### Pastas

- Um usuário poderá criar várias pastas.
- Uma pasta poderá conter várias fichas.
- Uma ficha poderá existir sem pasta.
- Ao excluir uma pasta, suas fichas deverão permanecer e ficar sem pasta.
- A posição das pastas poderá ser alterada.

### Fichas

- Um usuário poderá possuir várias fichas.
- O nome da ficha será definido pelo usuário.
- Fichas poderão ser duplicadas.
- Fichas poderão ser arquivadas.
- Fichas arquivadas não aparecerão na listagem padrão.
- O arquivamento não apagará sessões de treino anteriores.

### Exercícios

- Uma ficha poderá possuir vários exercícios.
- Exercícios poderão ser adicionados, removidos e reordenados.
- O mesmo exercício poderá aparecer em fichas diferentes.
- Exercícios compartilhados poderão ser utilizados por todos.
- Exercícios personalizados só poderão ser utilizados pelo proprietário.
- O backend deverá validar a propriedade do exercício antes de associá-lo à ficha.
- Exercícios arquivados não poderão ser adicionados a novas fichas.

### Séries

- Cada exercício poderá possuir várias séries.
- As séries poderão ser adicionadas, removidas e reordenadas.
- Cada série poderá possuir configurações próprias.
- Séries poderão ter metas de repetições, carga, duração, descanso e RPE.
- Campos incompatíveis com o tipo de exercício não deverão ser aceitos.

### Agrupamentos

- Exercícios poderão ser agrupados em supersets ou circuitos.
- Um agrupamento pertencerá a uma única ficha.
- Um exercício poderá pertencer a apenas um agrupamento por vez.
- Os agrupamentos poderão ser reorganizados.

## 5. Duplicação de fichas

Ao duplicar uma ficha, o sistema deverá copiar:

- Nome e descrição.
- Exercícios associados.
- Ordem dos exercícios.
- Séries e suas configurações.
- Agrupamentos.
- Observações.

A nova ficha deverá possuir um novo identificador e pertencer ao usuário autenticado.

A duplicação não deverá copiar sessões de treino ou histórico de desempenho.

## 6. Preservação histórica

A ficha será um modelo reutilizável.

Quando uma sessão de treino for iniciada:

1. O sistema criará uma nova sessão.
2. Copiará o nome da ficha.
3. Copiará os exercícios e seus dados necessários.
4. Copiará as configurações das séries.
5. Criará os snapshots correspondentes.

Alterações posteriores na ficha não deverão modificar sessões anteriores.

A exclusão ou arquivamento de uma ficha também não deverá apagar seu histórico.

## 7. Endpoints planejados

### Fichas

| Método | Endpoint                | Descrição       |
| ------ | ----------------------- | --------------- |
| GET    | /routines               | Listar fichas   |
| GET    | /routines/:id           | Consultar ficha |
| POST   | /routines               | Criar ficha     |
| PATCH  | /routines/:id           | Atualizar ficha |
| DELETE | /routines/:id           | Arquivar ficha  |
| POST   | /routines/:id/duplicate | Duplicar ficha  |

### Pastas

| Método | Endpoint                 | Descrição        |
| ------ | ------------------------ | ---------------- |
| GET    | /routine-folders         | Listar pastas    |
| POST   | /routine-folders         | Criar pasta      |
| PATCH  | /routine-folders/:id     | Atualizar pasta  |
| DELETE | /routine-folders/:id     | Excluir pasta    |
| PATCH  | /routine-folders/reorder | Reordenar pastas |

### Exercícios da ficha

| Método | Endpoint                            | Descrição            |
| ------ | ----------------------------------- | -------------------- |
| POST   | /routines/:id/exercises             | Adicionar exercício  |
| PATCH  | /routines/:id/exercises/:exerciseId | Atualizar exercício  |
| DELETE | /routines/:id/exercises/:exerciseId | Remover exercício    |
| PATCH  | /routines/:id/exercises/reorder     | Reordenar exercícios |

### Séries

As operações de criação, atualização, remoção e reordenação de séries deverão ser disponibilizadas para cada exercício da ficha.

### Agrupamentos

As operações de criação, atualização e remoção de agrupamentos deverão ser disponibilizadas para cada ficha.

## 8. Segurança

- Todos os endpoints exigirão autenticação.
- O proprietário será identificado pelo JWT.
- O backend não deverá confiar em `userId` enviado pelo cliente.
- A propriedade da ficha deverá ser validada antes de qualquer alteração.
- A propriedade dos exercícios personalizados também deverá ser validada.
- Não será permitido associar exercícios personalizados de outros usuários.

## 9. Dependências

- UsersModule
- ExercisesModule
- PrismaModule
- AuthModule

## 10. Fora do escopo inicial

- Compartilhamento de fichas entre usuários.
- Fichas públicas da comunidade.
- Recomendações automáticas de treinos.
- Montagem de fichas por inteligência artificial.
- Acompanhamento de alunos por treinadores.
