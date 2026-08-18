import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || 'http://localhost:54321';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

interface SeedUser {
  email: string;
  password: string;
  role: 'user' | 'team_lead' | 'admin';
  status: 'active' | 'pending' | 'inactive' | 'banned';
  name: string;
}

const seedUsers: SeedUser[] = [
  {
    email: 'admin@taskflow.com',
    password: 'Password123!',
    role: 'admin',
    status: 'active',
    name: 'Admin User',
  },
  {
    email: 'sarah@taskflow.com',
    password: 'Password123!',
    role: 'team_lead',
    status: 'active',
    name: 'Sarah Johnson',
  },
  {
    email: 'john@taskflow.com',
    password: 'Password123!',
    role: 'user',
    status: 'active',
    name: 'John Developer',
  },
  {
    email: 'mike@taskflow.com',
    password: 'Password123!',
    role: 'user',
    status: 'active',
    name: 'Mike Designer',
  },
];

async function main() {
  console.log('🌱 Starting TaskFlow database seed...\n');

  const createdUsers: Record<string, string> = {};
  const testCredentials: Array<{ email: string; password: string }> = [];

  // Step 1: Create auth users and update user table
  console.log('📝 Creating users...');
  for (const seedUser of seedUsers) {
    try {
      // Create user in auth
      const { data: authData, error: authError } =
        await supabase.auth.admin.createUser({
          email: seedUser.email,
          password: seedUser.password,
          email_confirm: true,
          user_metadata: {
            first_name: seedUser.name.split(' ')[0],
            last_name: seedUser.name.split(' ').slice(1).join(' '),
          },
        });

      if (authError) {
        // If user already exists, try to get them
        if (authError.message.includes('already exists')) {
          console.log(`  ⚠️  User ${seedUser.email} already exists, skipping auth creation`);
          
          // Try to get existing user via admin API
          const { data: existingUsers, error: listError } =
            await supabase.auth.admin.listUsers();
          
          if (!listError && existingUsers) {
            const existingUser = existingUsers.users.find(
              (u) => u.email === seedUser.email,
            );
            if (existingUser) {
              createdUsers[seedUser.email] = existingUser.id;
            }
          }
        } else {
          throw authError;
        }
      } else if (authData?.user) {
        createdUsers[seedUser.email] = authData.user.id;
        console.log(`  ✓ Created user: ${seedUser.email}`);
      }

      // Add to test credentials
      testCredentials.push({
        email: seedUser.email,
        password: seedUser.password,
      });

      // Update user role and status in public.users table
      if (createdUsers[seedUser.email]) {
        const { error: updateError } = await supabase
          .from('users')
          .upsert(
            {
              id: createdUsers[seedUser.email],
              email: seedUser.email,
              first_name: seedUser.name.split(' ')[0],
              last_name: seedUser.name.split(' ').slice(1).join(' '),
              role: seedUser.role,
              status: seedUser.status,
              auth_method: 'email',
            },
            { onConflict: 'id' },
          );

        if (updateError) {
          console.log(
            `  ⚠️  Error updating user ${seedUser.email}: ${updateError.message}`,
          );
        } else {
          console.log(
            `  ✓ Updated user role to '${seedUser.role}' and status to '${seedUser.status}'`,
          );
        }
      }
    } catch (error) {
      console.log(
        `  ✗ Error creating user ${seedUser.email}:`,
        error instanceof Error ? error.message : error,
      );
    }
  }

  console.log();

  // Step 2: Create profiles
  console.log('👤 Creating profiles...');
  const profileData = [
    {
      email: 'sarah@taskflow.com',
      bio: 'Project Manager at TaskFlow',
      timezone: 'America/New_York',
      preferences: {
        theme: 'light',
        notifications: {
          taskAssigned: true,
          taskUpdated: true,
        },
      },
    },
    {
      email: 'john@taskflow.com',
      bio: 'Senior Frontend Developer',
      timezone: 'America/Los_Angeles',
      preferences: {
        theme: 'dark',
        notifications: {
          taskAssigned: true,
          taskUpdated: false,
        },
      },
    },
  ];

  for (const profile of profileData) {
    try {
      const userId = createdUsers[profile.email];
      if (!userId) {
        console.log(`  ⚠️  Skipping profile for ${profile.email} (user not found)`);
        continue;
      }

      const { error } = await supabase.from('profiles').upsert(
        {
          user_id: userId,
          bio: profile.bio,
          timezone: profile.timezone,
          preferences: profile.preferences,
        },
        { onConflict: 'user_id' },
      );

      if (error) {
        console.log(`  ⚠️  Error creating profile for ${profile.email}: ${error.message}`);
      } else {
        console.log(`  ✓ Created profile for ${profile.email}`);
      }
    } catch (error) {
      console.log(
        `  ✗ Error creating profile:`,
        error instanceof Error ? error.message : error,
      );
    }
  }

  console.log();

  // Step 3: Create tasks
  console.log('📋 Creating tasks...');
  const taskData = [
    {
      title: 'Design the homepage UI',
      status: 'in_progress',
      priority: 'urgent',
      creator_email: 'sarah@taskflow.com',
      assignee_email: 'john@taskflow.com',
      due_date: '2025-02-15',
    },
    {
      title: 'Write unit tests for auth module',
      status: 'todo',
      priority: 'high',
      creator_email: 'sarah@taskflow.com',
      assignee_email: 'john@taskflow.com',
      due_date: '2025-02-20',
    },
    {
      title: 'Set up CI/CD pipeline',
      status: 'done',
      priority: 'high',
      creator_email: 'admin@taskflow.com',
      assignee_email: 'mike@taskflow.com',
      due_date: null,
      completed_at: new Date(),
    },
    {
      title: 'Implement push notifications',
      status: 'in_review',
      priority: 'medium',
      creator_email: 'sarah@taskflow.com',
      assignee_email: 'mike@taskflow.com',
      due_date: null,
    },
    {
      title: 'Write API documentation',
      status: 'todo',
      priority: 'low',
      creator_email: 'sarah@taskflow.com',
      assignee_email: null,
      due_date: null,
    },
  ];

  const createdTaskIds: string[] = [];

  for (const task of taskData) {
    try {
      const creatorId = createdUsers[task.creator_email];
      const assigneeId = task.assignee_email ? createdUsers[task.assignee_email] : null;

      if (!creatorId) {
        console.log(`  ⚠️  Skipping task '${task.title}' (creator not found)`);
        continue;
      }

      const taskPayload: Record<string, unknown> = {
        title: task.title,
        status: task.status,
        priority: task.priority,
        creator_id: creatorId,
        assignee_id: assigneeId,
        due_date: task.due_date || null,
      };

      if (task.completed_at) {
        taskPayload.completed_at = task.completed_at;
      }

      const { data, error } = await supabase
        .from('tasks')
        .insert([taskPayload])
        .select('id');

      if (error) {
        console.log(`  ⚠️  Error creating task '${task.title}': ${error.message}`);
      } else if (data && data.length > 0) {
        createdTaskIds.push(data[0].id);
        console.log(`  ✓ Created task: ${task.title}`);
      }
    } catch (error) {
      console.log(
        `  ✗ Error creating task:`,
        error instanceof Error ? error.message : error,
      );
    }
  }

  console.log();

  // Step 4: Create notifications
  console.log('🔔 Creating notifications...');
  if (createdTaskIds.length > 0) {
    const notificationData = [
      {
        user_id: createdUsers['john@taskflow.com'],
        task_id: createdTaskIds[0],
        type: 'task_assigned',
        title: 'Task Assigned',
        body: 'You have been assigned to "Design the homepage UI"',
      },
      {
        user_id: createdUsers['john@taskflow.com'],
        task_id: createdTaskIds[1],
        type: 'task_assigned',
        title: 'Task Assigned',
        body: 'You have been assigned to "Write unit tests for auth module"',
      },
      {
        user_id: createdUsers['mike@taskflow.com'],
        task_id: createdTaskIds[2],
        type: 'task_assigned',
        title: 'Task Assigned',
        body: 'You have been assigned to "Set up CI/CD pipeline"',
      },
    ];

    for (const notification of notificationData) {
      try {
        if (!notification.user_id) {
          console.log(`  ⚠️  Skipping notification (user not found)`);
          continue;
        }

        const { error } = await supabase.from('notifications').insert([
          {
            user_id: notification.user_id,
            task_id: notification.task_id,
            type: notification.type,
            title: notification.title,
            body: notification.body,
            is_read: false,
          },
        ]);

        if (error) {
          console.log(`  ⚠️  Error creating notification: ${error.message}`);
        } else {
          console.log(`  ✓ Created notification for task: ${notification.title}`);
        }
      } catch (error) {
        console.log(
          `  ✗ Error creating notification:`,
          error instanceof Error ? error.message : error,
        );
      }
    }
  }

  console.log();

  // Step 5: Summary
  console.log('═'.repeat(60));
  console.log('✅ Database seed completed successfully!\n');

  console.log('📊 Created Entities:');
  console.log(`  • Users: ${Object.keys(createdUsers).length}`);
  console.log(`  • Tasks: ${createdTaskIds.length}`);
  console.log(`  • Notifications: ${Math.min(3, createdTaskIds.length)}\n`);

  console.log('🔐 Test Credentials:');
  testCredentials.forEach((cred) => {
    console.log(`  Email: ${cred.email}`);
    console.log(`  Password: ${cred.password}\n`);
  });

  console.log('📝 User IDs:');
  Object.entries(createdUsers).forEach(([email, id]) => {
    console.log(`  ${email}: ${id}`);
  });

  console.log('\n📋 Task IDs:');
  createdTaskIds.forEach((id, index) => {
    console.log(`  Task ${index + 1}: ${id}`);
  });

  console.log('═'.repeat(60));
}

main()
  .then(() => {
    console.log('\n🎉 Seed script completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Seed script failed:', error);
    process.exit(1);
  });
