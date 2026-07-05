import { PrismaClient, Role, TaskPriority, TaskStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seed...');

  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
  const empPasswordHash = await bcrypt.hash('Employee@123', 10);

  // ─── Admin User ───────────────────────────────────────────────────────
  console.log('Upserting Admin user...');
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: { fullName: 'System Administrator', password: adminPasswordHash, role: Role.ADMIN },
    create: {
      fullName: 'System Administrator',
      email: 'admin@example.com',
      password: adminPasswordHash,
      role: Role.ADMIN
    }
  });

  // ─── Employee 1: Sakshi Gadikar ───────────────────────────────────────
  console.log('Upserting Employee 1: Sakshi Gadikar...');
  const emp1User = await prisma.user.upsert({
    where: { email: 'sakshi@example.com' },
    update: { fullName: 'Sakshi Gadikar', password: empPasswordHash, role: Role.EMPLOYEE },
    create: {
      fullName: 'Sakshi Gadikar',
      email: 'sakshi@example.com',
      password: empPasswordHash,
      role: Role.EMPLOYEE
    }
  });
  const employee1 = await prisma.employee.upsert({
    where: { userId: emp1User.id },
    update: { name: 'Sakshi Gadikar', email: 'sakshi@example.com', department: 'Engineering', designation: 'Senior Software Engineer' },
    create: {
      userId: emp1User.id,
      name: 'Sakshi Gadikar',
      email: 'sakshi@example.com',
      department: 'Engineering',
      designation: 'Senior Software Engineer'
    }
  });

  // ─── Employee 2: Prajwal Akre ─────────────────────────────────────────
  console.log('Upserting Employee 2: Prajwal Akre...');
  const emp2User = await prisma.user.upsert({
    where: { email: 'prajwal@example.com' },
    update: { fullName: 'Prajwal Akre', password: empPasswordHash, role: Role.EMPLOYEE },
    create: {
      fullName: 'Prajwal Akre',
      email: 'prajwal@example.com',
      password: empPasswordHash,
      role: Role.EMPLOYEE
    }
  });
  const employee2 = await prisma.employee.upsert({
    where: { userId: emp2User.id },
    update: { name: 'Prajwal Akre', email: 'prajwal@example.com', department: 'Design', designation: 'Lead UI/UX Designer' },
    create: {
      userId: emp2User.id,
      name: 'Prajwal Akre',
      email: 'prajwal@example.com',
      department: 'Design',
      designation: 'Lead UI/UX Designer'
    }
  });

  // ─── Employee 3: Shreyashi Gadikar ────────────────────────────────────
  console.log('Upserting Employee 3: Shreyashi Gadikar...');
  const emp3User = await prisma.user.upsert({
    where: { email: 'shreyashi@example.com' },
    update: { fullName: 'Shreyashi Gadikar', password: empPasswordHash, role: Role.EMPLOYEE },
    create: {
      fullName: 'Shreyashi Gadikar',
      email: 'shreyashi@example.com',
      password: empPasswordHash,
      role: Role.EMPLOYEE
    }
  });
  const employee3 = await prisma.employee.upsert({
    where: { userId: emp3User.id },
    update: { name: 'Shreyashi Gadikar', email: 'shreyashi@example.com', department: 'Marketing', designation: 'Marketing Manager' },
    create: {
      userId: emp3User.id,
      name: 'Shreyashi Gadikar',
      email: 'shreyashi@example.com',
      department: 'Marketing',
      designation: 'Marketing Manager'
    }
  });

  // ─── Sample Tasks ─────────────────────────────────────────────────────
  console.log('Creating sample tasks...');
  const now = new Date();

  // Only create tasks if none exist (avoid duplicates on re-seed)
  const existingTaskCount = await prisma.task.count();
  if (existingTaskCount === 0) {
    // Completed Task
    const startCompleted = new Date();
    startCompleted.setDate(now.getDate() - 10);
    const dueCompleted = new Date();
    dueCompleted.setDate(now.getDate() - 5);
    await prisma.task.create({
      data: {
        title: 'Database Schema Optimization',
        description: 'Review queries and add proper indices for performance tuning of user listings.',
        priority: TaskPriority.HIGH,
        status: TaskStatus.COMPLETED,
        startDate: startCompleted,
        dueDate: dueCompleted,
        assignedEmployeeId: employee1.id,
        createdById: adminUser.id
      }
    });

    // Pending Task
    const startPending = new Date();
    startPending.setDate(now.getDate() - 1);
    const duePending = new Date();
    duePending.setDate(now.getDate() + 5);
    await prisma.task.create({
      data: {
        title: 'Design Dashboard Mockups',
        description: 'Draft initial wireframes and interactive mockups for the client dashboard page.',
        priority: TaskPriority.MEDIUM,
        status: TaskStatus.PENDING,
        startDate: startPending,
        dueDate: duePending,
        assignedEmployeeId: employee2.id,
        createdById: adminUser.id
      }
    });

    // In-Progress Task
    const startInProgress = new Date();
    startInProgress.setDate(now.getDate() - 2);
    const dueInProgress = new Date();
    dueInProgress.setDate(now.getDate() + 3);
    await prisma.task.create({
      data: {
        title: 'Q3 Product Strategy Presentation',
        description: 'Assemble slide deck outlining marketing strategy and objectives for Q3 release.',
        priority: TaskPriority.LOW,
        status: TaskStatus.IN_PROGRESS,
        startDate: startInProgress,
        dueDate: dueInProgress,
        assignedEmployeeId: employee3.id,
        createdById: adminUser.id
      }
    });

    // Overdue Task
    const startOverdue = new Date();
    startOverdue.setDate(now.getDate() - 7);
    const dueOverdue = new Date();
    dueOverdue.setDate(now.getDate() - 2);
    await prisma.task.create({
      data: {
        title: 'Setup API Documentation',
        description: 'Write Swagger annotations and document authentication guidelines for external APIs.',
        priority: TaskPriority.HIGH,
        status: TaskStatus.PENDING,
        startDate: startOverdue,
        dueDate: dueOverdue,
        assignedEmployeeId: employee1.id,
        createdById: adminUser.id
      }
    });

    // Upcoming Overdue (Due in 2 hours for Cron test)
    const startCronTest = new Date();
    startCronTest.setDate(now.getDate() - 1);
    const dueCronTest = new Date();
    dueCronTest.setHours(now.getHours() + 2);
    await prisma.task.create({
      data: {
        title: 'Review Security Patches',
        description: 'Verify security patches for vulnerabilities and update dependencies.',
        priority: TaskPriority.HIGH,
        status: TaskStatus.IN_PROGRESS,
        startDate: startCronTest,
        dueDate: dueCronTest,
        assignedEmployeeId: employee1.id,
        createdById: adminUser.id
      }
    });

    console.log('Sample tasks created.');
  } else {
    console.log(`Skipping task creation — ${existingTaskCount} tasks already exist.`);
  }

  // ─── Sample Notifications ─────────────────────────────────────────────
  console.log('Seeding notifications...');
  const existingNotifCount = await prisma.notification.count();
  if (existingNotifCount === 0) {
    await prisma.notification.create({
      data: {
        userId: adminUser.id,
        title: 'System Startup',
        message: 'System initialization and default seeding successfully finished.',
        type: 'SYSTEM_SEEDED'
      }
    });

    await prisma.notification.create({
      data: {
        userId: emp1User.id,
        title: 'New Task Assigned',
        message: 'You have been assigned a new task: "Database Schema Optimization".',
        type: 'TASK_ASSIGNED',
        isRead: true
      }
    });

    await prisma.notification.create({
      data: {
        userId: emp1User.id,
        title: 'New Task Assigned',
        message: 'You have been assigned a new task: "Setup API Documentation".',
        type: 'TASK_ASSIGNED',
        isRead: false
      }
    });

    await prisma.notification.create({
      data: {
        userId: emp2User.id,
        title: 'New Task Assigned',
        message: 'You have been assigned a new task: "Design Dashboard Mockups".',
        type: 'TASK_ASSIGNED',
        isRead: false
      }
    });

    await prisma.notification.create({
      data: {
        userId: emp3User.id,
        title: 'New Task Assigned',
        message: 'You have been assigned a new task: "Q3 Product Strategy Presentation".',
        type: 'TASK_ASSIGNED',
        isRead: false
      }
    });
    console.log('Notifications seeded.');
  } else {
    console.log(`Skipping notification creation — ${existingNotifCount} already exist.`);
  }

  console.log('Database seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
