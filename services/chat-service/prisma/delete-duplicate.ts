import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Deleting duplicate Jennifer Smith conversation...');

  // Delete messages first (foreign key constraint)
  await prisma.message.deleteMany({
    where: {
      conversationId: '71ad4870-5f11-4c8c-9193-971a88eae15d',
    },
  });

  // Delete conversation
  await prisma.conversation.delete({
    where: {
      id: '71ad4870-5f11-4c8c-9193-971a88eae15d',
    },
  });

  console.log('✅ Deleted duplicate conversation');
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
