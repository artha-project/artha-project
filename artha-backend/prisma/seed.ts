import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // -------------------------
  // 1️⃣ Create Exam (UPDATED)
  // -------------------------
  const exam = await prisma.exam.create({
    data: {
      name: 'SSC CGL',
      category: 'central_govt',
      subCategory: 'SSC',
      totalMarks: 200,
      durationMinutes: 180,
      totalQuestions: 100,
    },
  });

  console.log('✅ Exam created');

  // -------------------------
  // 2️⃣ Create Subject
  // -------------------------
  const subject = await prisma.subject.create({
    data: {
      examId: exam.id,
      subjectName: 'Quantitative Aptitude',
      weightage: 30,
    },
  });

  console.log('✅ Subject created');

  // -------------------------
  // 3️⃣ Create Syllabus
  // -------------------------
  const syllabus = await prisma.syllabus.create({
    data: {
      subjectId: subject.id,
      chapterName: 'Percentage',
      weightage: 10,
    },
  });

  console.log('✅ Syllabus created');

  // -------------------------
  // 4️⃣ Create Question
  // -------------------------
  await prisma.question.create({
    data: {
      syllabusId: syllabus.id,
      question: 'What is 20% of 200?',
      options: {
        A: '20',
        B: '30',
        C: '40',
        D: '50',
      },
      correctAnswer: 'C',
      explanation: '20% of 200 = 40',
      difficulty: 'easy',
    },
  });

  console.log('✅ Question created');

  // -------------------------
  // 5️⃣ Create Admin User
  // -------------------------
  await prisma.user.create({
    data: {
      email: 'admin@artha.com',
      password: await bcrypt.hash('Admin@123', 10),
      name: 'Admin',
      role: 'ADMIN',
      currentStatus: 'active',
    },
  });

  console.log('✅ Admin created');
  console.log('🎉 Database seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });