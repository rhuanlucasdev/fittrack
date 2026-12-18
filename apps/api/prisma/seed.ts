import { PrismaPg } from '@prisma/adapter-pg';
import dotenv from 'dotenv';
import { Pool } from 'pg';
import { PrismaClient } from '../generated/prisma/client.js';

dotenv.config({ path: '../../.env' });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const muscles = [
  'Peitoral',
  'Dorsais',
  'Trapézio',
  'Bíceps',
  'Tríceps',
  'Deltoides',
  'Quadríceps',
  'Posterior de coxa',
  'Glúteos',
  'Panturrilhas',
  'Abdômen',
  'Antebraços',
];

const equipment = [
  'Barra',
  'Halteres',
  'Anilhas',
  'Máquina',
  'Polia',
  'Banco',
  'Peso corporal',
  'Kettlebell',
  'Elástico',
  'Smith',
];

async function main() {
  console.log('Iniciando seed do FitTrack...');

  for (const name of muscles) {
    await prisma.muscle.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  console.log(`${muscles.length} músculos cadastrados.`);

  for (const name of equipment) {
    await prisma.equipment.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  console.log(`${equipment.length} equipamentos cadastrados.`);

  const sharedExercise = await prisma.exercise.findFirst({
    where: {
      name: 'Agachamento livre',
      createdById: null,
    },
  });

  if (!sharedExercise) {
    await prisma.exercise.create({
      data: {
        name: 'Agachamento livre',
        description: 'Exercicio composto para membros inferiores.',
        type: 'WEIGHT_REPS',
        createdById: null,

        muscles: {
          create: [
            {
              role: 'PRIMARY',
              muscle: {
                connect: { name: 'Quadríceps' },
              },
            },
            {
              role: 'SECONDARY',
              muscle: {
                connect: { name: 'Glúteos' },
              },
            },
          ],
        },

        equipment: {
          create: [
            {
              equipment: {
                connect: { name: 'Barra' },
              },
            },
            {
              equipment: {
                connect: { name: 'Anilhas' },
              },
            },
          ],
        },
      },
    });
  }

  console.log('Exercicio compartilhado cadastrado.');

  console.log('Seed concluído com sucesso!');
}

main()
  .catch((error: unknown) => {
    console.error('Erro ao executar seed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
