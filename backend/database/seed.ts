import { DataSource } from 'typeorm';
import { User } from '../src/auth/entities/user.entity';
import { Workspace } from '../src/organization/entities/workspace.entity';
import { WorkspaceMember } from '../src/organization/entities/workspace_member.entity';
import { Task } from '../src/tasks/entities/task.entity';
import { Comment } from '../src/tasks/entities/comment.entity';

async function seed() {
  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'postgres',
    entities: [User, Workspace, WorkspaceMember, Task, Comment],
    synchronize: true, // Use for seeding, but never in production!
  });

  try {
    await dataSource.initialize();
    console.log('Data Source initialized!');

    const userRepository = dataSource.getRepository(User);
    const workspaceRepository = dataSource.getRepository(Workspace);
    const workspaceMemberRepository = dataSource.getRepository(WorkspaceMember);
    const taskRepository = dataSource.getRepository(Task);
    const commentRepository = dataSource.getRepository(Comment);

    // 1. Create Users
    console.log('Seeding users...');
    const adminUser = await userRepository.save({
      name: 'Admin User',
      email: 'admin@example.com',
      authProvider: 'password',
      role: 'admin',
      locale: 'ja',
      timeZone: 'Asia/Tokyo',
    });

    const regularUser = await userRepository.save({
      name: 'Regular User',
      email: 'user@example.com',
      authProvider: 'password',
      role: 'user',
      locale: 'ja',
      timeZone: 'Asia/Tokyo',
    });

    // 2. Create Workspace
    console.log('Seeding workspaces...');
    const workspace = await workspaceRepository.save({
      name: 'Sample Workspace',
      plan: 'free',
      ownerId: adminUser.id,
    });

    // 3. Add Users to Workspace
    console.log('Seeding workspace members...');
    await workspaceMemberRepository.save([
      {
        workspaceId: workspace.id,
        userId: adminUser.id,
        role: 'admin',
      },
      {
        workspaceId: workspace.id,
        userId: regularUser.id,
        role: 'member',
      },
    ]);

    // 4. Create Tasks
    console.log('Seeding tasks...');
    const task = await taskRepository.save({
      workspaceId: workspace.id,
      creatorId: adminUser.id,
      title: 'Initial Task',
      description: 'This is a sample task created by the admin.',
      status: 'todo',
      priority: 'medium',
      position: 0,
    });

    // 5. Create Comments
    console.log('Seeding comments...');
    await commentRepository.save({
      taskId: task.id,
      authorId: regularUser.id,
      body: 'Hello, I am a comment from the regular user.',
    });

    console.log('Seeding completed successfully!');
  } catch (error) {
    console.error('Error during seeding:', error);
  } finally {
    await dataSource.destroy();
  }
}

seed();
