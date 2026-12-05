import bcrypt from 'bcryptjs';
import { Role } from '../users/role.enum.js';
import { User } from '../users/user.entity.js';
import dataSource from './data-source.js';

// Demo accounts for local use and review. Idempotent: existing emails are skipped.
const accounts = [
  {
    email: 'admin@example.com',
    name: 'Admin',
    password: 'Admin@1234',
    role: Role.ADMIN,
  },
  {
    email: 'user1@example.com',
    name: 'Sara Somchai',
    password: 'User@1234',
    role: Role.USER,
  },
  {
    email: 'user2@example.com',
    name: 'Tom Thongdee',
    password: 'User@1234',
    role: Role.USER,
  },
];

await dataSource.initialize();
try {
  const users = dataSource.getRepository(User);
  for (const { password, ...account } of accounts) {
    if (await users.existsBy({ email: account.email })) {
      console.log(`= ${account.email} exists, skipped`);
      continue;
    }
    await users.insert({
      ...account,
      passwordHash: await bcrypt.hash(password, 10),
    });
    console.log(`+ ${account.email} (${account.role})`);
  }
} finally {
  await dataSource.destroy();
}
