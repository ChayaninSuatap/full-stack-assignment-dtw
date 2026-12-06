import { createConcert, createUser } from '../../test/factories.js';
import { useTestDb } from '../../test/test-db.js';
import { ReservationStatus } from '../reservations/reservation-status.enum.js';
import { Reservation } from '../reservations/reservation.entity.js';
import { Concert } from './concert.entity.js';
import { ConcertsService } from './concerts.service.js';

const input = {
  name: 'Bangkok Jazz Night',
  description: 'Smooth jazz by the river.',
  totalSeats: 100,
};

describe('ConcertsService', () => {
  const db = useTestDb();
  let service: ConcertsService;

  beforeAll(() => {
    service = new ConcertsService(
      db.getRepository(Concert),
      db.getRepository(Reservation),
    );
  });

  const reserve = (
    userId: string,
    concertId: string,
    status = ReservationStatus.ACTIVE,
  ) => db.getRepository(Reservation).insert({ userId, concertId, status });

  describe('create', () => {
    it('CON-01 saves the concert and returns it without deletedAt', async () => {
      const concert = await service.create(input);

      expect(concert).toEqual({
        id: expect.any(String),
        ...input,
        createdAt: expect.any(Date),
      });
      await expect(
        db.getRepository(Concert).findOneBy({ id: concert.id }),
      ).resolves.toMatchObject(input);
    });
  });

  describe('findAll', () => {
    it('LIST-01 lists concerts newest first', async () => {
      const old = await createConcert(db, {
        name: 'Old',
        createdAt: new Date('2026-01-01T00:00:00Z'),
      });
      const newest = await createConcert(db, {
        name: 'Newest',
        createdAt: new Date('2026-03-01T00:00:00Z'),
      });
      const middle = await createConcert(db, {
        name: 'Middle',
        createdAt: new Date('2026-02-01T00:00:00Z'),
      });
      const user = await createUser(db);

      const list = await service.findAll(user.id);

      expect(list.map((c) => c.id)).toEqual([newest.id, middle.id, old.id]);
    });

    it('LIST-02 keeps a full concert in the list, reservable by others', async () => {
      const acoustic = await createConcert(db, {
        name: 'Acoustic Sessions',
        totalSeats: 2,
      });
      const [user1, user2, user3] = await Promise.all([
        createUser(db),
        createUser(db),
        createUser(db),
      ]);
      await reserve(user1.id, acoustic.id);
      await reserve(user2.id, acoustic.id);

      const list = await service.findAll(user3.id);

      expect(list).toEqual([
        expect.objectContaining({ id: acoustic.id, isReservedByMe: false }),
      ]);
    });

    it('LIST-03 leaves soft-deleted concerts out', async () => {
      const jazz = await createConcert(db);
      const deleted = await createConcert(db, { name: 'Indie Rock Live' });
      await db.getRepository(Concert).softDelete(deleted.id);
      const user = await createUser(db);

      const list = await service.findAll(user.id);

      expect(list.map((c) => c.id)).toEqual([jazz.id]);
    });

    it("LIST-04 flags only the caller's active reservations", async () => {
      const jazz = await createConcert(db);
      const indie = await createConcert(db, { name: 'Indie Rock Live' });
      const [user1, user2] = await Promise.all([
        createUser(db),
        createUser(db),
      ]);
      await reserve(user1.id, jazz.id);
      await reserve(user1.id, indie.id, ReservationStatus.CANCELLED);

      const user1List = await service.findAll(user1.id);
      const user2List = await service.findAll(user2.id);

      const flags = (list: { id: string; isReservedByMe: boolean }[]) =>
        Object.fromEntries(list.map((c) => [c.id, c.isReservedByMe]));
      expect(flags(user1List)).toEqual({ [jazz.id]: true, [indie.id]: false });
      expect(flags(user2List)).toEqual({ [jazz.id]: false, [indie.id]: false });
    });

    it('LIST-07 returns the list item shape (no deletedAt)', async () => {
      const jazz = await createConcert(db);
      const user = await createUser(db);

      const [item] = await service.findAll(user.id);

      expect(item).toEqual({
        id: jazz.id,
        name: jazz.name,
        description: jazz.description,
        totalSeats: jazz.totalSeats,
        createdAt: jazz.createdAt,
        isReservedByMe: false,
      });
    });
  });
});
