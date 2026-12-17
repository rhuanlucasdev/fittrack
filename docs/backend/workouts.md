# Workouts Module

## 1. Objetivo

O módulo Workouts gerencia as sessões de treino dos usuários.

Permite:

- Iniciar treinos a partir de uma ficha.
- Iniciar treinos livres.
- Registrar séries executadas.
- Registrar cargas, repetições, duração e RPE.
- Controlar intervalos de descanso.
- Criar supersets e circuitos.
- Consultar histórico de treinos.
- Acompanhar evolução de desempenho.

Uma sessão representa um treino efetivamente iniciado pelo usuário.

## 2. Entidades

### Workout

Representa uma sessão de treino.

| Campo               | Tipo          | Obrigatório |
| ------------------- | ------------- | ----------- |
| id                  | UUID          | Sim         |
| userId              | UUID          | Sim         |
| routineId           | UUID          | Não         |
| routineNameSnapshot | String        | Não         |
| name                | String        | Sim         |
| status              | WorkoutStatus | Sim         |
| startedAt           | DateTime      | Sim         |
| completedAt         | DateTime      | Não         |
| durationSeconds     | Int           | Não         |
| notes               | String        | Não         |
| createdAt           | DateTime      | Sim         |
| updatedAt           | DateTime      | Sim         |

A sessão poderá ter origem em uma ficha ou ser criada livremente.

### WorkoutExercise

Representa um exercício executado durante a sessão.

| Campo                | Tipo         | Obrigatório |
| -------------------- | ------------ | ----------- |
| id                   | UUID         | Sim         |
| workoutId            | UUID         | Sim         |
| exerciseId           | UUID         | Não         |
| exerciseNameSnapshot | String       | Sim         |
| exerciseTypeSnapshot | ExerciseType | Sim         |
| position             | Int          | Sim         |
| notes                | String       | Não         |
| groupId              | UUID         | Não         |
| createdAt            | DateTime     | Sim         |

O snapshot preserva o nome e o tipo do exercício utilizados durante a sessão.

### WorkoutSet

Representa uma série executada.

| Campo                  | Tipo     | Obrigatório |
| ---------------------- | -------- | ----------- |
| id                     | UUID     | Sim         |
| workoutExerciseId      | UUID     | Sim         |
| position               | Int      | Sim         |
| type                   | SetType  | Sim         |
| plannedReps            | Int      | Não         |
| plannedWeight          | Decimal  | Não         |
| plannedDurationSeconds | Int      | Não         |
| plannedRestSeconds     | Int      | Não         |
| weight                 | Decimal  | Não         |
| reps                   | Int      | Não         |
| durationSeconds        | Int      | Não         |
| rpe                    | Decimal  | Não         |
| isCompleted            | Boolean  | Sim         |
| completedAt            | DateTime | Não         |
| restSeconds            | Int      | Não         |
| notes                  | String   | Não         |
| plannedMinReps         | Int      | Não         |
| plannedMaxReps         | Int      | Não         |
| plannedRpe             | Decimal  | Não         |

Os campos `planned` representam os valores planejados na ficha.

Os demais representam os resultados efetivamente registrados.

### WorkoutExerciseGroup

Representa agrupamentos de exercícios durante a sessão.

| Campo     | Tipo              | Obrigatório |
| --------- | ----------------- | ----------- |
| id        | UUID              | Sim         |
| workoutId | UUID              | Sim         |
| type      | ExerciseGroupType | Sim         |
| position  | Int               | Sim         |

Os exercícios pertencentes ao grupo serão identificados pelo campo `groupId` de `WorkoutExercise`.

## 3. Enums

### WorkoutStatus

- IN_PROGRESS
- COMPLETED
- CANCELLED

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

### Iniciar uma sessão

O usuário poderá iniciar uma sessão de duas maneiras:

**A partir de uma ficha:**

1. Selecionar uma ficha.
2. Criar uma sessão.
3. Copiar o nome da ficha.
4. Copiar os exercícios.
5. Copiar as séries e configurações planejadas.
6. Criar os snapshots necessários.
7. Definir o status como `IN_PROGRESS`.

**Treino livre:**

1. Criar uma sessão sem ficha de origem.
2. Informar o nome do treino.
3. Adicionar exercícios manualmente.
4. Configurar as séries.
5. Definir o status como `IN_PROGRESS`.

### Execução dos exercícios

Durante uma sessão, o usuário poderá:

- Adicionar exercícios.
- Remover exercícios.
- Reordenar exercícios.
- Adicionar séries.
- Remover séries.
- Reordenar séries.
- Registrar cargas e repetições.
- Registrar duração.
- Registrar RPE.
- Adicionar observações.

### Registro das séries

- Cada série poderá ser marcada como concluída.
- Séries pendentes não deverão ser consideradas concluídas.
- O registro deverá preservar os valores efetivamente executados.
- Séries poderão possuir cargas e repetições diferentes.
- O sistema deverá registrar o momento de conclusão de cada série.

### Descanso

- Cada série poderá possuir um tempo de descanso.
- O tempo planejado poderá ser copiado da ficha.
- O usuário poderá ajustar o descanso durante a sessão.
- O controle do temporizador será responsabilidade da aplicação cliente.

### Supersets e circuitos

- Exercícios poderão ser agrupados.
- Um agrupamento pertencerá a uma única sessão.
- Um exercício poderá pertencer a apenas um agrupamento por vez.
- Os agrupamentos poderão ser reorganizados.

### Finalizar uma sessão

Ao finalizar:

- O status será alterado para `COMPLETED`.
- `completedAt` será preenchido.
- `durationSeconds` será calculado.
- Os dados registrados serão preservados.
- A sessão passará a fazer parte do histórico.

### Cancelar uma sessão

- O status será alterado para `CANCELLED`.
- A sessão não será considerada um treino concluído.
- Os registros poderão ser preservados para auditoria.
- Sessões canceladas não deverão ser contabilizadas como treinos concluídos.

## 5. Preservação histórica

As sessões deverão ser independentes das fichas atuais.

Ao iniciar uma sessão, o sistema deverá copiar:

- Nome da ficha.
- Nome e tipo dos exercícios.
- Ordem dos exercícios.
- Configurações planejadas das séries.
- Agrupamentos.
- Observações aplicáveis.

Alterações posteriores nas fichas ou nos exercícios originais não deverão modificar sessões anteriores.

A referência `routineId` será opcional e servirá apenas para identificar a ficha de origem.

O histórico deverá continuar acessível mesmo que a ficha seja arquivada ou excluída.

## 6. Histórico e desempenho

O módulo deverá permitir:

- Listar sessões anteriores.
- Consultar detalhes de uma sessão.
- Consultar exercícios executados.
- Consultar séries e resultados.
- Comparar desempenho em exercícios.
- Consultar cargas e repetições anteriores.

As consultas deverão respeitar o usuário autenticado.

## 7. Endpoints planejados

### Sessões

| Método | Endpoint               | Descrição                        |
| ------ | ---------------------- | -------------------------------- |
| GET    | /workouts              | Listar sessões                   |
| GET    | /workouts/:id          | Consultar sessão                 |
| POST   | /workouts              | Criar treino livre               |
| POST   | /routines/:id/start    | Iniciar treino a partir de ficha |
| PATCH  | /workouts/:id          | Atualizar sessão                 |
| POST   | /workouts/:id/complete | Finalizar sessão                 |
| POST   | /workouts/:id/cancel   | Cancelar sessão                  |

### Exercícios da sessão

| Método | Endpoint                            | Descrição            |
| ------ | ----------------------------------- | -------------------- |
| POST   | /workouts/:id/exercises             | Adicionar exercício  |
| PATCH  | /workouts/:id/exercises/:exerciseId | Atualizar exercício  |
| DELETE | /workouts/:id/exercises/:exerciseId | Remover exercício    |
| PATCH  | /workouts/:id/exercises/reorder     | Reordenar exercícios |

### Séries

As operações de criação, atualização, remoção e reordenação de séries deverão estar disponíveis para cada exercício da sessão.

### Agrupamentos

As operações de criação, atualização e remoção de agrupamentos deverão estar disponíveis para cada sessão.

## 8. Segurança

- Todos os endpoints exigirão autenticação.
- O proprietário será identificado pelo JWT.
- O backend não deverá confiar em `userId` enviado pelo cliente.
- O usuário só poderá consultar e modificar suas próprias sessões.
- A propriedade dos exercícios personalizados deverá ser validada.
- Sessões de outros usuários não poderão ser acessadas.

## 9. Dependências

- UsersModule
- ExercisesModule
- RoutinesModule
- PrismaModule
- AuthModule

## 10. Fora do escopo inicial

- Sincronização com relógios inteligentes.
- Integração com aplicativos de saúde.
- Compartilhamento social de sessões.
- Recomendações automáticas de carga.
- Treinadores e acompanhamento remoto.
