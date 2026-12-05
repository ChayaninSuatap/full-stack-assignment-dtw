import bcrypt from 'bcryptjs';
import { Concert } from '../concerts/concert.entity.js';
import { Role } from '../users/role.enum.js';
import { User } from '../users/user.entity.js';
import dataSource from './data-source.js';

// Demo data for local use and review. Idempotent: existing emails are skipped,
// concerts are added only while the table is empty.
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

const concerts = [
  {
    name: 'Bangkok Jazz Night',
    description:
      'An evening of smooth jazz by the river with local and international trios.',
    totalSeats: 100,
  },
  {
    name: 'Indie Rock Live',
    description:
      'Three up-and-coming indie bands, one stage, no tickets to pay for.',
    totalSeats: 50,
  },
  {
    name: 'Symphony in the Park',
    description:
      'The city orchestra plays classics under the stars. Bring a mat and a friend.',
    totalSeats: 500,
  },
  {
    name: 'Acoustic Sessions',
    description:
      'A small, quiet room and an acoustic set. Only a handful of seats.',
    totalSeats: 2,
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

  const concertRepo = dataSource.getRepository(Concert);
  if (await concertRepo.exists({ withDeleted: true })) {
    console.log('= concerts exist, skipped');
  } else {
    await concertRepo.insert(concerts);
    console.log(`+ ${concerts.length} concerts`);
  }
} finally {
  await dataSource.destroy();
}
