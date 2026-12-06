import type { Repository } from 'typeorm';
import type { Reservation } from '../reservations/reservation.entity.js';
import type { Concert } from './concert.entity.js';
import { ConcertsService } from './concerts.service.js';

const input = {
  name: 'Bangkok Jazz Night',
  description: 'Smooth jazz by the river.',
  totalSeats: 100,
};

describe('ConcertsService', () => {
  const concerts = { create: vi.fn(), save: vi.fn() };
  const reservations = {};
  const service = new ConcertsService(
    concerts as unknown as Repository<Concert>,
    reservations as unknown as Repository<Reservation>,
  );

  beforeEach(() => {
    vi.resetAllMocks();
    concerts.create.mockImplementation((entity: object) => entity);
  });

  describe('create', () => {
    it('CON-01 saves the concert and returns it without deletedAt', async () => {
      const createdAt = new Date();
      concerts.save.mockImplementation((entity: object) => ({
        ...entity,
        id: 'c1',
        createdAt,
        deletedAt: null,
      }));

      await expect(service.create(input)).resolves.toEqual({
        id: 'c1',
        ...input,
        createdAt,
      });
      expect(concerts.save).toHaveBeenCalledWith(input);
    });
  });
});
