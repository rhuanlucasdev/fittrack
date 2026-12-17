# Modelo de Dados — FitTrack

## 1. Objetivo

Este documento define a estrutura conceitual do banco de dados do FitTrack.

O modelo foi pensado para permitir:

- Cadastro e gerenciamento de exercícios.
- Biblioteca compartilhada de exercícios.
- Exercícios personalizados por usuário.
- Criação de fichas de treino.
- Organização de fichas em pastas.
- Agrupamentos de exercícios em supersets e circuitos.
- Registro de treinos realizados.
- Acompanhamento do histórico e da evolução.
- Preservação dos registros históricos, mesmo quando fichas ou exercícios forem alterados ou arquivados.

**Banco de dados:** PostgreSQL  
**ORM:** Prisma

---

## 2. Convenções

- Identificadores devem utilizar UUID.
- Datas devem ser armazenadas em UTC.
- Campos de criação e atualização devem utilizar `createdAt` e `updatedAt`.
- Relacionamentos devem possuir integridade referencial.
- Exclusões devem preservar o histórico sempre que houver registros dependentes.
- Campos opcionais devem aceitar `null`.

---

## 3. Entidades

### 3.1. User

Representa um usuário cadastrado no FitTrack.

Principais campos:

| Campo        | Tipo      | Descrição           |
| ------------ | --------- | ------------------- |
| id           | UUID      | Identificador       |
| name         | String    | Nome                |
| email        | String    | E-mail único        |
| passwordHash | String    | Senha criptografada |
| dateOfBirth  | DateTime? | Data de nascimento  |
| createdAt    | DateTime  | Data de criação     |
| updatedAt    | DateTime  | Última atualização  |

Um usuário pode possuir:

- Várias fichas.
- Várias pastas de fichas.
- Vários treinos.
- Vários exercícios personalizados.

---

### 3.2. Exercise

Representa um exercício disponível na biblioteca.

| Campo       | Tipo         | Descrição            |
| ----------- | ------------ | -------------------- |
| id          | UUID         | Identificador        |
| name        | String       | Nome do exercício    |
| description | String?      | Descrição            |
| type        | ExerciseType | Tipo de exercício    |
| createdById | UUID?        | Usuário criador      |
| isActive    | Boolean      | Indica se está ativo |
| createdAt   | DateTime     | Data de criação      |
| updatedAt   | DateTime     | Última atualização   |

#### Biblioteca compartilhada e exercícios personalizados

A biblioteca terá dois tipos de exercícios:

**Compartilhados:**

- Disponíveis para todos os usuários.
- `createdById = null`.
- Não podem ser editados ou excluídos pelos usuários comuns.

**Personalizados:**

- Criados por usuários.
- `createdById` contém o ID do proprietário.
- Somente o proprietário pode visualizar, editar e arquivar seus exercícios personalizados.

A identificação será feita pelo campo `createdById`, sem necessidade de um campo adicional `isCustom`.

#### ExerciseType

- `WEIGHT_REPS`: exercícios com peso e repetições.
- `BODYWEIGHT_REPS`: exercícios com peso corporal e repetições.
- `DURATION`: exercícios controlados por duração.

---

### 3.3. Muscle

Representa um grupo muscular.

| Campo     | Tipo     | Descrição       |
| --------- | -------- | --------------- |
| id        | UUID     | Identificador   |
| name      | String   | Nome            |
| createdAt | DateTime | Data de criação |

Exemplos:

- Peitoral.
- Costas.
- Bíceps.
- Tríceps.
- Ombros.
- Quadríceps.
- Posterior de coxa.
- Glúteos.
- Panturrilhas.
- Abdômen.

#### ExerciseMuscle

Relacionamento entre exercícios e músculos.

| Campo      | Tipo       | Descrição        |
| ---------- | ---------- | ---------------- |
| exerciseId | UUID       | Exercício        |
| muscleId   | UUID       | Músculo          |
| role       | MuscleRole | Papel do músculo |

#### MuscleRole

- `PRIMARY`: músculo principal.
- `SECONDARY`: músculo secundário.

Um exercício pode trabalhar vários músculos.

Um músculo pode estar relacionado a vários exercícios.

---

### 3.4. Equipment

Representa um equipamento utilizado nos exercícios.

| Campo | Tipo   | Descrição     |
| ----- | ------ | ------------- |
| id    | UUID   | Identificador |
| name  | String | Nome          |

Exemplos:

- Halteres.
- Barra.
- Anilhas.
- Máquina.
- Polia.
- Banco.
- Peso corporal.

#### ExerciseEquipment

Relacionamento entre exercícios e equipamentos.

| Campo       | Tipo | Descrição   |
| ----------- | ---- | ----------- |
| exerciseId  | UUID | Exercício   |
| equipmentId | UUID | Equipamento |

Um exercício pode utilizar mais de um equipamento.

Um equipamento pode estar relacionado a vários exercícios.

---

### 3.5. ExerciseMedia

Representa imagens ou vídeos associados a um exercício.

| Campo      | Tipo      | Descrição           |
| ---------- | --------- | ------------------- |
| id         | UUID      | Identificador       |
| exerciseId | UUID      | Exercício           |
| url        | String    | Endereço do arquivo |
| type       | MediaType | Tipo de mídia       |
| position   | Int       | Ordem de exibição   |
| createdAt  | DateTime  | Data de criação     |

#### MediaType

- `IMAGE`
- `VIDEO`

---

## 4. Fichas de treino

### 4.1. RoutineFolder

Representa uma pasta utilizada para organizar fichas.

| Campo     | Tipo     | Descrição          |
| --------- | -------- | ------------------ |
| id        | UUID     | Identificador      |
| userId    | UUID     | Proprietário       |
| name      | String   | Nome da pasta      |
| position  | Int      | Ordem de exibição  |
| createdAt | DateTime | Data de criação    |
| updatedAt | DateTime | Última atualização |

Um usuário pode possuir várias pastas.

Uma pasta pode conter várias fichas.

Uma ficha também pode existir sem uma pasta.

---

### 4.2. Routine

Representa uma ficha de treino reutilizável.

| Campo       | Tipo     | Descrição                |
| ----------- | -------- | ------------------------ |
| id          | UUID     | Identificador            |
| userId      | UUID     | Proprietário             |
| folderId    | UUID?    | Pasta                    |
| name        | String   | Nome da ficha            |
| description | String?  | Descrição                |
| notes       | String?  | Observações              |
| position    | Int      | Ordem de exibição        |
| isArchived  | Boolean  | Indica se está arquivada |
| createdAt   | DateTime | Data de criação          |
| updatedAt   | DateTime | Última atualização       |

Exemplos:

- Treino A — Peito e tríceps.
- Treino B — Costas e bíceps.
- Treino C — Pernas.
- Treino D — Ombros.

Uma ficha pertence a um único usuário.

Um usuário pode possuir várias fichas.

---

### 4.3. RoutineExercise

Representa um exercício dentro de uma ficha.

| Campo                | Tipo         | Descrição          |
| -------------------- | ------------ | ------------------ |
| id                   | UUID         | Identificador      |
| routineId            | UUID         | Ficha              |
| exerciseId           | UUID?        | Exercício original |
| exerciseNameSnapshot | String       | Nome preservado    |
| exerciseTypeSnapshot | ExerciseType | Tipo preservado    |
| position             | Int          | Ordem na ficha     |
| notes                | String?      | Observações        |
| groupId              | UUID?        | Agrupamento        |
| createdAt            | DateTime     | Data de criação    |
| updatedAt            | DateTime     | Última atualização |

Os campos `exerciseNameSnapshot` e `exerciseTypeSnapshot` preservam as informações do exercício utilizadas na ficha.

Isso evita que alterações futuras no catálogo modifiquem inesperadamente os dados históricos ou a configuração existente.

---

### 4.4. RoutineSet

Representa uma série planejada dentro de um exercício da ficha.

| Campo                 | Tipo     | Descrição             |
| --------------------- | -------- | --------------------- |
| id                    | UUID     | Identificador         |
| routineExerciseId     | UUID     | Exercício da ficha    |
| position              | Int      | Ordem da série        |
| targetReps            | Int?     | Repetições planejadas |
| minReps               | Int?     | Mínimo de repetições  |
| maxReps               | Int?     | Máximo de repetições  |
| targetWeight          | Decimal? | Peso planejado        |
| targetDurationSeconds | Int?     | Duração planejada     |
| restSeconds           | Int?     | Descanso planejado    |
| targetRpe             | Decimal? | RPE planejado         |
| type                  | SetType  | Tipo de série         |
| createdAt             | DateTime | Data de criação       |
| updatedAt             | DateTime | Última atualização    |

Os campos de repetição permitem trabalhar com metas fixas ou intervalos.

Exemplo:

- 3 séries de 10 repetições.
- 3 séries de 8 a 10 repetições.
- 3 séries com duração de 30 segundos.

---

### 4.5. RoutineExerciseGroup

Representa um agrupamento de exercícios dentro de uma ficha.

Utilizado para:

- Supersets.
- Circuitos.

| Campo     | Tipo              | Descrição            |
| --------- | ----------------- | -------------------- |
| id        | UUID              | Identificador        |
| routineId | UUID              | Ficha                |
| type      | ExerciseGroupType | Tipo de agrupamento  |
| position  | Int               | Ordem do agrupamento |
| createdAt | DateTime          | Data de criação      |
| updatedAt | DateTime          | Última atualização   |

#### ExerciseGroupType

- `SUPERSET`
- `CIRCUIT`

Regras:

- Um agrupamento pertence a uma ficha.
- Um agrupamento pode conter dois ou mais exercícios.
- Um exercício pode pertencer a apenas um agrupamento.
- Exercícios fora de agrupamentos continuam sendo permitidos.
- A posição do agrupamento representa sua ordem na ficha.
- A posição dos exercícios determina a ordem de execução.
- Os exercícios de um agrupamento devem permanecer em posições consecutivas.
- Ao iniciar uma sessão, os agrupamentos e suas posições devem ser copiados.

---

## 5. Treinos realizados

### 5.1. Workout

Representa uma sessão de treino realizada ou em andamento.

| Campo               | Tipo          | Descrição              |
| ------------------- | ------------- | ---------------------- |
| id                  | UUID          | Identificador          |
| userId              | UUID          | Proprietário           |
| routineId           | UUID?         | Ficha de origem        |
| routineNameSnapshot | String?       | Nome original da ficha |
| name                | String        | Nome do treino         |
| status              | WorkoutStatus | Situação do treino     |
| startedAt           | DateTime      | Início                 |
| completedAt         | DateTime?     | Conclusão              |
| durationSeconds     | Int?          | Duração total          |
| notes               | String?       | Observações            |
| createdAt           | DateTime      | Data de criação        |
| updatedAt           | DateTime      | Última atualização     |

#### WorkoutStatus

- `IN_PROGRESS`
- `COMPLETED`
- `CANCELLED`

Um treino pode ser iniciado a partir de uma ficha ou criado livremente.

O relacionamento com `Routine` é opcional porque um treino pode não possuir uma ficha de origem.

---

### 5.2. WorkoutExercise

Representa um exercício executado durante um treino.

| Campo                | Tipo         | Descrição          |
| -------------------- | ------------ | ------------------ |
| id                   | UUID         | Identificador      |
| workoutId            | UUID         | Treino             |
| exerciseId           | UUID?        | Exercício original |
| exerciseNameSnapshot | String       | Nome preservado    |
| exerciseTypeSnapshot | ExerciseType | Tipo preservado    |
| position             | Int          | Ordem de execução  |
| notes                | String?      | Observações        |
| groupId              | UUID?        | Agrupamento        |
| createdAt            | DateTime     | Data de criação    |
| updatedAt            | DateTime     | Última atualização |

Os campos de snapshot preservam os dados do exercício no momento em que o treino foi iniciado.

Dessa forma, alterações posteriores no catálogo não modificam os treinos anteriores.

---

### 5.3. WorkoutSet

Representa uma série planejada e/ou executada durante um treino.

Os campos planejados são copiados da ficha de origem.

Os campos de execução registram o que realmente aconteceu.

| Campo                  | Tipo      | Descrição               |
| ---------------------- | --------- | ----------------------- |
| id                     | UUID      | Identificador           |
| workoutExerciseId      | UUID      | Exercício do treino     |
| position               | Int       | Ordem da série          |
| type                   | SetType   | Tipo da série           |
| plannedReps            | Int?      | Repetições planejadas   |
| plannedMinReps         | Int?      | Mínimo planejado        |
| plannedMaxReps         | Int?      | Máximo planejado        |
| plannedWeight          | Decimal?  | Peso planejado          |
| plannedDurationSeconds | Int?      | Duração planejada       |
| plannedRestSeconds     | Int?      | Descanso planejado      |
| plannedRpe             | Decimal?  | RPE planejado           |
| reps                   | Int?      | Repetições realizadas   |
| weight                 | Decimal?  | Peso utilizado          |
| durationSeconds        | Int?      | Duração realizada       |
| restSeconds            | Int?      | Descanso realizado      |
| rpe                    | Decimal?  | RPE realizado           |
| isCompleted            | Boolean   | Indica se foi concluída |
| completedAt            | DateTime? | Momento da conclusão    |
| notes                  | String?   | Observações             |
| createdAt              | DateTime  | Data de criação         |
| updatedAt              | DateTime  | Última atualização      |

A separação entre campos planejados e realizados é importante.

Exemplo:

Uma série foi planejada com 10 repetições e 20 kg, mas o usuário realizou 8 repetições com 20 kg.

O FitTrack deve preservar:

- Planejado: 10 repetições e 20 kg.
- Realizado: 8 repetições e 20 kg.

Assim, é possível comparar o planejamento com a execução.

---

### 5.4. WorkoutExerciseGroup

Representa um agrupamento de exercícios durante uma sessão de treino.

| Campo     | Tipo              | Descrição            |
| --------- | ----------------- | -------------------- |
| id        | UUID              | Identificador        |
| workoutId | UUID              | Treino               |
| type      | ExerciseGroupType | Tipo de agrupamento  |
| position  | Int               | Ordem do agrupamento |
| createdAt | DateTime          | Data de criação      |
| updatedAt | DateTime          | Última atualização   |

Regras:

- Um agrupamento pertence a um treino.
- Um agrupamento pode conter dois ou mais exercícios.
- Um exercício pode pertencer a apenas um agrupamento.
- A posição do agrupamento representa sua ordem no treino.
- A posição dos exercícios determina a ordem de execução.
- Os exercícios de um agrupamento devem permanecer em posições consecutivas.
- Os agrupamentos são copiados da ficha quando um treino é iniciado a partir dela.

---

## 6. Enums

### ExerciseType

- `WEIGHT_REPS`
- `BODYWEIGHT_REPS`
- `DURATION`

### MuscleRole

- `PRIMARY`
- `SECONDARY`

### SetType

- `NORMAL`
- `WARMUP`
- `DROP`
- `FAILURE`

### ExerciseGroupType

- `SUPERSET`
- `CIRCUIT`

### WorkoutStatus

- `IN_PROGRESS`
- `COMPLETED`
- `CANCELLED`

### MediaType

- `IMAGE`
- `VIDEO`

---

## 7. Relacionamentos

| Origem               | Destino              | Relacionamento       |
| -------------------- | -------------------- | -------------------- |
| User                 | Routine              | 1:N                  |
| User                 | RoutineFolder        | 1:N                  |
| User                 | Workout              | 1:N                  |
| User                 | Exercise             | 1:N (personalizados) |
| RoutineFolder        | Routine              | 1:N                  |
| Routine              | RoutineExercise      | 1:N                  |
| RoutineExercise      | Exercise             | N:1 opcional         |
| RoutineExercise      | RoutineSet           | 1:N                  |
| Routine              | RoutineExerciseGroup | 1:N                  |
| RoutineExerciseGroup | RoutineExercise      | 1:N                  |
| Workout              | WorkoutExercise      | 1:N                  |
| Workout              | Routine              | N:1 opcional         |
| WorkoutExercise      | Exercise             | N:1 opcional         |
| WorkoutExercise      | WorkoutSet           | 1:N                  |
| Workout              | WorkoutExerciseGroup | 1:N                  |
| WorkoutExerciseGroup | WorkoutExercise      | 1:N                  |
| Exercise             | Muscle               | N:N                  |
| Exercise             | Equipment            | N:N                  |
| Exercise             | ExerciseMedia        | 1:N                  |

---

## 8. Regras de integridade e preservação de histórico

### 8.1. Exercícios

- Exercícios compartilhados não podem ser alterados por usuários comuns.
- Exercícios personalizados pertencem exclusivamente ao usuário criador.
- O backend deve validar a propriedade do exercício antes de permitir alterações.
- Exercícios utilizados em fichas ou treinos não devem ser excluídos definitivamente por padrão.
- A operação padrão de exclusão deve arquivar o exercício (`isActive = false`).
- Se um exercício precisar ser excluído definitivamente, suas referências em `RoutineExercise` e `WorkoutExercise` devem receber `null` (`ON DELETE SET NULL`).
- Os campos `exerciseNameSnapshot` e `exerciseTypeSnapshot` devem preservar as informações originais.
- A exclusão de um exercício nunca deve apagar séries, fichas ou treinos históricos.

### 8.2. Fichas

- Uma ficha pertence a um único usuário.
- O usuário só pode visualizar e modificar suas próprias fichas.
- Arquivar uma ficha não deve excluir seus treinos.
- A exclusão de uma ficha deve ser tratada como arquivamento por padrão.
- Se uma rotina precisar ser excluída definitivamente, o relacionamento com os treinos deve ser preservado por meio de `ON DELETE SET NULL`.
- O campo `routineNameSnapshot` deve preservar o nome original da ficha.
- A exclusão de uma ficha nunca deve apagar treinos realizados a partir dela.

### 8.3. Treinos

- Um treino pertence a um único usuário.
- Um treino pode existir sem uma ficha de origem.
- Um treino iniciado a partir de uma ficha deve copiar seus exercícios, séries, agrupamentos e configurações.
- Alterações posteriores na ficha não devem modificar treinos anteriores.
- Alterações posteriores no exercício original não devem modificar treinos anteriores.
- Treinos concluídos devem preservar os dados registrados.
- A correção de informações deve atualizar o registro original, sem criar um novo treino ou uma nova série automaticamente.

### 8.4. Preservação de snapshots

Snapshots são cópias de informações importantes no momento de uma operação.

No FitTrack, eles são utilizados para preservar:

- Nome original da ficha.
- Nome original do exercício.
- Tipo original do exercício.
- Configurações planejadas das séries.

Essas informações garantem que o histórico continue correto mesmo quando os dados originais forem alterados ou arquivados.

---

## 9. Regras de exclusão e comportamento dos relacionamentos

Comportamentos esperados:

| Situação                             | Comportamento                           |
| ------------------------------------ | --------------------------------------- |
| Usuário arquiva exercício            | Exercício fica inativo                  |
| Usuário arquiva ficha                | Ficha fica arquivada                    |
| Usuário exclui ficha definitivamente | `Workout.routineId` recebe `null`       |
| Exercício é excluído definitivamente | Referências opcionais recebem `null`    |
| Ficha é alterada                     | Treinos anteriores permanecem intactos  |
| Exercício é alterado                 | Snapshots preservam os dados históricos |
| Treino é concluído                   | Dados da execução são preservados       |

Relacionamentos históricos devem utilizar `ON DELETE SET NULL` quando a exclusão definitiva do registro original for permitida e os dados históricos puderem continuar existindo sem ele.

Registros dependentes que não possuem valor histórico independente podem utilizar `ON DELETE CASCADE`, desde que isso não provoque a exclusão de fichas ou treinos históricos.

---

## 10. Observações para implementação

- Validar a propriedade de fichas, pastas, treinos e exercícios personalizados no backend.
- Utilizar transações ao iniciar um treino a partir de uma ficha.
- Copiar os exercícios, séries, agrupamentos e configurações para o treino.
- Não utilizar os dados atuais da ficha para reconstruir treinos antigos.
- Manter os campos de snapshot mesmo quando o relacionamento com o registro original for removido.
- Utilizar paginação nas consultas de histórico.
- Garantir que usuários não consigam acessar dados pertencentes a outros usuários.
- Definir índices para os campos utilizados frequentemente em filtros e relacionamentos.

---

## 11. Escopo futuro

As seguintes funcionalidades poderão exigir novas entidades ou alterações no modelo:

- Métricas corporais.
- Histórico de peso corporal.
- Percentual de gordura corporal.
- Medidas corporais.
- Fotografias de evolução.
- Gráficos de evolução.
- Recordes pessoais.
- Estatísticas de volume de treino.
- Histórico de desempenho por exercício.

Essas funcionalidades serão modeladas em etapas posteriores, evitando adicionar complexidade desnecessária à primeira versão do FitTrack.
