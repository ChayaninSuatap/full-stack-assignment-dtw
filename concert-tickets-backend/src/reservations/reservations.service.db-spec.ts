import { ConflictException, NotFoundException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { createConcert, createUser } from '../../test/factories.js';
import { useTestDb } from '../../test/test-db.js';
import { Concert } from '../concerts/concert.entity.js';
import type { User } from '../users/user.entity.js';
import { ReservationAction } from './reservation-action.enum.js';
import { ReservationLog } from './reservation-log.entity.js';
import { ReservationStatus } from './reservation-status.enum.js';
import { Reservation } from './reservation.entity.js';
import { ReservationsService } from './reservations.service.js';

const MISSING = '99999999-9999-4999-8999-999999999999';
const CONCERT_FULL = new ConflictException('Concert is full');

describe('ReservationsService', () => {
  const db = useTestDb();
  let service: ReservationsService;
  let jazz: Concert;
  let acoustic: Concert;
  let user1: User;
  let user2: User;
  let user3: User;

  beforeAll(() => {
    service = new ReservationsService(db, db.getRepository(ReservationLog));
  });

  beforeEach(async () => {
    jazz = await createConcert(db);
    acoustic = await createConcert(db, {
      name: 'Acoustic Sessions',
      totalSeats: 2,
    });
    [user1, user2, user3] = await Promise.all([
      createUser(db),
      createUser(db),
      createUser(db),
    ]);
  });

  const active = (concertId: string) =>
    db.getRepository(Reservation).findBy({
      concertId,
      status: ReservationStatus.ACTIVE,
    });
  const logs = () =>
    db.getRepository(ReservationLog).find({ order: { createdAt: 'ASC' } });

  /** Starts every call at once; resolves when all have settled. */
  const rush = <T>(calls: (() => Promise<T>)[]) =>
    Promise.allSettled(calls.map((call) => call()));
  const fulfilled = (results: PromiseSettledResult<unknown>[]) =>
    results.filter((r) => r.status === 'fulfilled').length;
  const rejectedWith = (
    results: PromiseSettledResult<unknown>[],
    error: Error,
  ) =>
    results.filter(
      (r) =>
        r.status === 'rejected' &&
        r.reason instanceof error.constructor &&
        (r.reason as Error).message === error.message,
    ).length;

  describe('reserve', () => {
    it('RES-01 books a seat and writes a RESERVE log', async () => {
      const result = await service.reserve(user1.id, jazz.id);

      expect(result).toEqual({
        id: expect.any(String),
        concertId: jazz.id,
        status: ReservationStatus.ACTIVE,
        createdAt: expect.any(Date),
      });
      await expect(active(jazz.id)).resolves.toEqual([
        expect.objectContaining({ id: result.id, userId: user1.id }),
      ]);
      await expect(logs()).resolves.toEqual([
        expect.objectContaining({
          userId: user1.id,
          concertId: jazz.id,
          action: ReservationAction.RESERVE,
        }),
      ]);
    });

    it('RES-02 reserving twice → 409', async () => {
      await service.reserve(user1.id, jazz.id);

      await expect(service.reserve(user1.id, jazz.id)).rejects.toThrow(
        new ConflictException('You have already reserved this concert'),
      );
      await expect(active(jazz.id)).resolves.toHaveLength(1);
      await expect(logs()).resolves.toHaveLength(1);
    });

    it('RES-03 full concert → 409, no reservation or log written', async () => {
      await service.reserve(user1.id, acoustic.id);
      await service.reserve(user2.id, acoustic.id);

      await expect(service.reserve(user3.id, acoustic.id)).rejects.toThrow(
        CONCERT_FULL,
      );
      await expect(active(acoustic.id)).resolves.toHaveLength(2);
      await expect(logs()).resolves.toHaveLength(2);
    });

    it('RES-04 takes the last seat, then the next user → 409', async () => {
      await service.reserve(user1.id, acoustic.id);

      await expect(
        service.reserve(user2.id, acoustic.id),
      ).resolves.toMatchObject({ concertId: acoustic.id });
      await expect(service.reserve(user3.id, acoustic.id)).rejects.toThrow(
        CONCERT_FULL,
      );
    });

    it('RES-05 concert not found → 404', async () => {
      await expect(service.reserve(user1.id, MISSING)).rejects.toThrow(
        new NotFoundException('Concert not found'),
      );
      await expect(logs()).resolves.toHaveLength(0);
    });

    it('RES-06 deleted concert → 404', async () => {
      await db.getRepository(Concert).softDelete(jazz.id);

      await expect(service.reserve(user1.id, jazz.id)).rejects.toThrow(
        new NotFoundException('Concert not found'),
      );
      await expect(active(jazz.id)).resolves.toHaveLength(0);
    });

    it('RES-08 can reserve again after cancel', async () => {
      await service.reserve(user1.id, jazz.id);
      await service.cancel(user1.id, jazz.id);

      await expect(service.reserve(user1.id, jazz.id)).resolves.toMatchObject({
        concertId: jazz.id,
        status: ReservationStatus.ACTIVE,
      });
      await expect(active(jazz.id)).resolves.toHaveLength(1);
      expect((await logs()).map((l) => l.action)).toEqual([
        ReservationAction.RESERVE,
        ReservationAction.CANCEL,
        ReservationAction.RESERVE,
      ]);
    });

    it('RES-09 a cancelled seat frees space at a full concert', async () => {
      await service.reserve(user1.id, acoustic.id);
      await service.reserve(user2.id, acoustic.id);
      await service.cancel(user1.id, acoustic.id);

      await expect(
        service.reserve(user3.id, acoustic.id),
      ).resolves.toMatchObject({ concertId: acoustic.id });
      const holders = (await active(acoustic.id)).map((r) => r.userId);
      expect(holders.sort()).toEqual([user2.id, user3.id].sort());
    });
  });

  describe('cancel', () => {
    const NO_RESERVATION = new NotFoundException('Reservation not found');
    const cancels = async () =>
      (await logs()).filter((l) => l.action === ReservationAction.CANCEL);

    it('CAN-02 cancels the seat, frees it and writes a CANCEL log', async () => {
      const { id } = await service.reserve(user1.id, jazz.id);

      await expect(service.cancel(user1.id, jazz.id)).resolves.toBeUndefined();

      await expect(
        db.getRepository(Reservation).findOneBy({ id }),
      ).resolves.toMatchObject({
        status: ReservationStatus.CANCELLED,
        cancelledAt: expect.any(Date),
      });
      await expect(active(jazz.id)).resolves.toHaveLength(0);
      await expect(cancels()).resolves.toEqual([
        expect.objectContaining({ userId: user1.id, concertId: jazz.id }),
      ]);
    });

    it('CAN-03 no active reservation → 404, no log written', async () => {
      await expect(service.cancel(user1.id, jazz.id)).rejects.toThrow(
        NO_RESERVATION,
      );

      // An already cancelled seat is not active either
      await service.reserve(user1.id, jazz.id);
      await service.cancel(user1.id, jazz.id);
      await expect(service.cancel(user1.id, jazz.id)).rejects.toThrow(
        NO_RESERVATION,
      );
      await expect(cancels()).resolves.toHaveLength(1);
    });

    it("CAN-04 cannot cancel another user's seat → 404", async () => {
      await service.reserve(user1.id, jazz.id);

      await expect(service.cancel(user2.id, jazz.id)).rejects.toThrow(
        NO_RESERVATION,
      );
      await expect(active(jazz.id)).resolves.toEqual([
        expect.objectContaining({ userId: user1.id }),
      ]);
      await expect(cancels()).resolves.toHaveLength(0);
    });
  });

  describe('findMyHistory', () => {
    it('HIS-01 returns own logs with concert names, newest first', async () => {
      await service.reserve(user1.id, jazz.id);
      await service.reserve(user1.id, acoustic.id);

      await expect(service.findMyHistory(user1.id)).resolves.toEqual([
        {
          id: expect.any(String),
          action: ReservationAction.RESERVE,
          createdAt: expect.any(Date),
          concertName: 'Acoustic Sessions',
        },
        {
          id: expect.any(String),
          action: ReservationAction.RESERVE,
          createdAt: expect.any(Date),
          concertName: 'Bangkok Jazz Night',
        },
      ]);
    });

    it('HIS-02 each user sees only own rows', async () => {
      await service.reserve(user1.id, jazz.id);
      await service.reserve(user2.id, acoustic.id);

      await expect(service.findMyHistory(user1.id)).resolves.toEqual([
        expect.objectContaining({ concertName: 'Bangkok Jazz Night' }),
      ]);
      await expect(service.findMyHistory(user2.id)).resolves.toEqual([
        expect.objectContaining({ concertName: 'Acoustic Sessions' }),
      ]);
      await expect(service.findMyHistory(user3.id)).resolves.toEqual([]);
    });

    it('HIS-03 reserve then cancel → CANCEL on top, then RESERVE', async () => {
      await service.reserve(user1.id, jazz.id);
      await service.cancel(user1.id, jazz.id);

      const history = await service.findMyHistory(user1.id);
      expect(history.map((h) => h.action)).toEqual([
        ReservationAction.CANCEL,
        ReservationAction.RESERVE,
      ]);
    });

    it('HIS-04 a deleted concert keeps its name', async () => {
      await service.reserve(user1.id, jazz.id);
      await db.getRepository(Concert).softDelete(jazz.id);

      await expect(service.findMyHistory(user1.id)).resolves.toEqual([
        expect.objectContaining({ concertName: 'Bangkok Jazz Night' }),
      ]);
    });
  });

  describe('findAllHistory', () => {
    it('AUD-01 returns every user’s logs, newest first', async () => {
      await service.reserve(user1.id, jazz.id);
      await service.reserve(user2.id, acoustic.id);
      await service.cancel(user1.id, jazz.id);

      const history = await service.findAllHistory();
      expect(history.map((h) => [h.action, h.concertName])).toEqual([
        [ReservationAction.CANCEL, 'Bangkok Jazz Night'],
        [ReservationAction.RESERVE, 'Acoustic Sessions'],
        [ReservationAction.RESERVE, 'Bangkok Jazz Night'],
      ]);
    });

    it('AUD-02 shows the user’s name, not email', async () => {
      const sara = await createUser(db, { name: 'Sara Somchai' });
      await service.reserve(sara.id, jazz.id);

      await expect(service.findAllHistory()).resolves.toEqual([
        {
          id: expect.any(String),
          action: ReservationAction.RESERVE,
          createdAt: expect.any(Date),
          concertName: 'Bangkok Jazz Night',
          userName: 'Sara Somchai',
        },
      ]);
    });

    it('AUD-03 a deleted concert keeps its name', async () => {
      await service.reserve(user1.id, jazz.id);
      await db.getRepository(Concert).softDelete(jazz.id);

      await expect(service.findAllHistory()).resolves.toEqual([
        expect.objectContaining({ concertName: 'Bangkok Jazz Night' }),
      ]);
    });
  });

  describe('getStats', () => {
    it('STA-02 seats and active reservations skip deleted concerts; cancels count all', async () => {
      const deleted = await createConcert(db, { totalSeats: 50 });
      await service.reserve(user1.id, jazz.id);
      await service.reserve(user2.id, acoustic.id);
      await service.reserve(user3.id, acoustic.id);
      await service.cancel(user3.id, acoustic.id);
      await service.reserve(user1.id, deleted.id);
      await service.cancel(user1.id, deleted.id);
      await service.reserve(user1.id, deleted.id);
      await db.getRepository(Concert).softDelete(deleted.id);

      await expect(service.getStats()).resolves.toEqual({
        totalSeats: 102, // jazz 100 + acoustic 2
        reserved: 2, // user1 jazz + user2 acoustic
        cancelled: 2, // user3 acoustic + user1 on the deleted concert
      });
    });

    it('STA-02 no concerts left → all zero', async () => {
      await db.getRepository(Concert).softDelete([jazz.id, acoustic.id]);

      await expect(service.getStats()).resolves.toEqual({
        totalSeats: 0,
        reserved: 0,
        cancelled: 0,
      });
    });
  });

  describe('concurrency', () => {
    const users = (count: number) =>
      Promise.all(Array.from({ length: count }, () => createUser(db)));

    it('CCY-01 20 users rush a 5-seat concert → exactly 5 booked', async () => {
      const concert = await createConcert(db, { totalSeats: 5 });
      const rushers = await users(20);

      const results = await rush(
        rushers.map((u) => () => service.reserve(u.id, concert.id)),
      );

      expect(fulfilled(results)).toBe(5);
      expect(rejectedWith(results, CONCERT_FULL)).toBe(15);
      await expect(active(concert.id)).resolves.toHaveLength(5);
      await expect(logs()).resolves.toHaveLength(5);
    });

    it('CCY-02 one user sends 10 reserves at once → 1 seat', async () => {
      const results = await rush(
        Array.from(
          { length: 10 },
          () => () => service.reserve(user1.id, jazz.id),
        ),
      );

      expect(fulfilled(results)).toBe(1);
      expect(
        rejectedWith(
          results,
          new ConflictException('You have already reserved this concert'),
        ),
      ).toBe(9);
      await expect(active(jazz.id)).resolves.toHaveLength(1);
    });

    it('CCY-03 the DB rejects a 2nd ACTIVE row for the same user + concert', async () => {
      const reservations = db.getRepository(Reservation);
      await reservations.insert({ userId: user1.id, concertId: jazz.id });

      const error = await reservations
        .insert({ userId: user1.id, concertId: jazz.id })
        .catch((e: unknown) => e);

      expect(error).toBeInstanceOf(QueryFailedError);
      expect((error as QueryFailedError).driverError).toMatchObject({
        code: '23505',
        constraint: 'UQ_reservations_user_concert_active',
      });
    });
  });
});
