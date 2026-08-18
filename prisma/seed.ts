import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const password = 'Password123!';

async function main(): Promise<void> {
  const now = new Date();
  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@taskflow.com' },
    update: {},
    create: {
      name: 'TaskFlow Admin',
      email: 'admin@taskflow.com',
      passwordHash,
      role: 'admin',
      status: 'active',
      emailVerifiedAt: now
    }
  });

  const sarah = await prisma.user.upsert({
    where: { email: 'sarah@taskflow.com' },
    update: {},
    create: {
      name: 'Sarah Chen',
      email: 'sarah@taskflow.com',
      passwordHash,
      role: 'team_lead',
      status: 'active',
      emailVerifiedAt: now
    }
  });

  const john = await prisma.user.upsert({
    where: { email: 'john@taskflow.com' },
    update: {},
    create: {
      name: 'John Rivera',
      email: 'john@taskflow.com',
      passwordHash,
      role: 'user',
      status: 'active',
      emailVerifiedAt: now
    }
  });

  const mike = await prisma.user.upsert({
    where: { email: 'mike@taskflow.com' },
    update: {},
    create: {
      name: 'Mike Patel',
      email: 'mike@taskflow.com',
      passwordHash,
      role: 'user',
      status: 'active',
      emailVerifiedAt: now
    }
  });

  await prisma.profile.upsert({
    where: { userId: sarah.id },
    create: {
      userId: sarah.id,
      bio: 'Project Manager',
      timezone: 'America/New_York'
    },
    update: {
      bio: 'Project Manager',
      timezone: 'America/New_York'
    }
  });

  await prisma.profile.upsert({
    where: { userId: john.id },
    create: {
      userId: john.id,
      bio: 'Senior Frontend Dev',
      timezone: 'America/Los_Angeles',
      preferences: {
        theme: 'dark'
      }
    },
    update: {
      bio: 'Senior Frontend Dev',
      timezone: 'America/Los_Angeles',
      preferences: {
        theme: 'dark'
      }
    }
  });

  const task1 = await prisma.task.create({
    data: {
      title: 'Design the homepage UI',
      description: 'Create a clean and responsive homepage experience for TaskFlow.',
      status: 'in_progress',
      priority: 'urgent',
      creatorId: sarah.id,
      assigneeId: john.id,
      dueDate: new Date('2025-02-15T00:00:00.000Z')
    }
  });

  const task2 = await prisma.task.create({
    data: {
      title: 'Write unit tests for auth module',
      description: 'Cover login, registration, token refresh, and password reset flows.',
      status: 'todo',
      priority: 'high',
      creatorId: sarah.id,
      assigneeId: john.id,
      dueDate: new Date('2025-02-20T00:00:00.000Z')
    }
  });

  const task3 = await prisma.task.create({
    data: {
      title: 'Set up CI/CD pipeline',
      description: 'Add automated checks and deployments for the API and web app.',
      status: 'done',
      priority: 'high',
      creatorId: admin.id,
      assigneeId: mike.id,
      completedAt: now,
      dueDate: new Date('2025-01-20T00:00:00.000Z')
    }
  });

  const task4 = await prisma.task.create({
    data: {
      title: 'Implement push notifications',
      description: 'Send assignment, due date, and comment notifications to mobile clients.',
      status: 'in_review',
      priority: 'medium',
      creatorId: sarah.id,
      assigneeId: mike.id,
      dueDate: new Date('2025-02-25T00:00:00.000Z')
    }
  });

  const task5 = await prisma.task.create({
    data: {
      title: 'Write API documentation',
      description: 'Document REST endpoints, auth headers, and common error responses.',
      status: 'todo',
      priority: 'low',
      creatorId: sarah.id,
      assigneeId: null
    }
  });

  const comments = await Promise.all([
    prisma.comment.create({
      data: {
        taskId: task1.id,
        userId: sarah.id,
        body: 'Please keep the first pass focused on the dashboard handoff.'
      }
    }),
    prisma.comment.create({
      data: {
        taskId: task1.id,
        userId: john.id,
        body: 'I will share a clickable prototype before the end of the day.'
      }
    }),
    prisma.comment.create({
      data: {
        taskId: task2.id,
        userId: john.id,
        body: 'Starting with refresh token edge cases.'
      }
    }),
    prisma.comment.create({
      data: {
        taskId: task3.id,
        userId: mike.id,
        body: 'Pipeline is green for lint, typecheck, and build.'
      }
    }),
    prisma.comment.create({
      data: {
        taskId: task4.id,
        userId: sarah.id,
        body: 'Please verify Firebase credentials before final review.'
      }
    })
  ]);

  const notifications = await Promise.all([
    prisma.notification.create({
      data: {
        userId: john.id,
        title: 'Task assigned',
        body: 'Sarah assigned you Design the homepage UI.',
        type: 'task_assigned',
        referenceType: 'task',
        referenceId: task1.id,
        actorId: sarah.id
      }
    }),
    prisma.notification.create({
      data: {
        userId: john.id,
        title: 'Task assigned',
        body: 'Sarah assigned you Write unit tests for auth module.',
        type: 'task_assigned',
        referenceType: 'task',
        referenceId: task2.id,
        actorId: sarah.id
      }
    }),
    prisma.notification.create({
      data: {
        userId: mike.id,
        title: 'Task assigned',
        body: 'Sarah assigned you Implement push notifications.',
        type: 'task_assigned',
        referenceType: 'task',
        referenceId: task4.id,
        actorId: sarah.id
      }
    })
  ]);

  console.info('TaskFlow seed complete');
  console.table([
    { email: admin.email, id: admin.id, password },
    { email: sarah.email, id: sarah.id, password },
    { email: john.email, id: john.id, password },
    { email: mike.email, id: mike.id, password }
  ]);
  console.table([
    { task: task1.title, id: task1.id },
    { task: task2.title, id: task2.id },
    { task: task3.title, id: task3.id },
    { task: task4.title, id: task4.id },
    { task: task5.title, id: task5.id }
  ]);
  console.info('Comment IDs:', comments.map((comment) => comment.id));
  console.info('Notification IDs:', notifications.map((notification) => notification.id));
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
