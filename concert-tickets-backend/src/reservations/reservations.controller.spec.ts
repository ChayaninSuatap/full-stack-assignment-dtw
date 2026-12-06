import {
  BadRequestException,
  type PipeTransform,
  type Type,
} from '@nestjs/common';
import { ROUTE_ARGS_METADATA } from '@nestjs/common/constants.js';
import { Role } from '../users/role.enum.js';
import { ReservationsController } from './reservations.controller.js';
import type { ReservationsService } from './reservations.service.js';

const user = { id: 'u1', email: 'user1@example.com', role: Role.USER };
const JAZZ = '11111111-1111-4111-8111-111111111111';

/** The pipes Nest runs on the handler's `:id` route param. */
const idPipes = (handler: string): PipeTransform[] => {
  const args = Reflect.getMetadata(
    ROUTE_ARGS_METADATA,
    ReservationsController,
    handler,
  ) as Record<string, { data?: string; pipes: Type<PipeTransform>[] }>;
  const id = Object.values(args).find((arg) => arg.data === 'id')!;
  return id.pipes.map((Pipe) => new Pipe());
};

/** Runs `value` through the `:id` pipes like Nest does before the handler. */
const parseId = async (handler: string, value: string) => {
  let result: unknown = value;
  for (const pipe of idPipes(handler)) {
    result = await pipe.transform(result, { type: 'param', data: 'id' });
  }
  return result;
};

describe('ReservationsController', () => {
  const reservations = { reserve: vi.fn() };
  const controller = new ReservationsController(
    reservations as unknown as ReservationsService,
  );

  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('reserve', () => {
    it('RES-01 reserves for the signed-in user', async () => {
      const reservation = { id: 'r1', concertId: JAZZ };
      reservations.reserve.mockResolvedValue(reservation);

      await expect(controller.reserve(user, JAZZ)).resolves.toBe(reservation);
      expect(reservations.reserve).toHaveBeenCalledWith('u1', JAZZ);
    });

    it('RES-07 bad concert id → 400', async () => {
      await expect(parseId('reserve', 'abc')).rejects.toThrow(
        BadRequestException,
      );
      await expect(parseId('reserve', JAZZ)).resolves.toBe(JAZZ);
    });
  });
});
