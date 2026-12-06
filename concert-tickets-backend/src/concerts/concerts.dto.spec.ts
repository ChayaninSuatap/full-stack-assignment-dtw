import { createConcertSchema } from './concerts.dto.js';

const valid = {
  name: 'Bangkok Jazz Night',
  description: 'Smooth jazz by the river.',
  totalSeats: 100,
};

/** The messages of a failed parse (empty when it passes). */
const errorsOf = (input: unknown) =>
  createConcertSchema.safeParse(input).error?.issues.map((i) => i.message) ??
  [];

describe('createConcertSchema', () => {
  it('CON-01 accepts a valid concert', () => {
    expect(createConcertSchema.parse(valid)).toEqual(valid);
  });

  it('CON-02 an empty body reports every missing field', () => {
    expect(errorsOf({})).toEqual([
      'Concert name is required',
      'Description is required',
      'Total seats is required and must be a number',
    ]);
  });

  it('CON-03 a name of only spaces is missing', () => {
    expect(errorsOf({ ...valid, name: '   ' })).toEqual([
      'Concert name is required',
    ]);
  });

  it.each([0, -1])('CON-04 seats %d → at least 1', (totalSeats) => {
    expect(errorsOf({ ...valid, totalSeats })).toEqual([
      'Total seats must be at least 1',
    ]);
  });

  it('CON-05 seats 1.5 → whole number', () => {
    expect(errorsOf({ ...valid, totalSeats: 1.5 })).toEqual([
      'Total seats must be a whole number',
    ]);
  });

  it('CON-06 seats 100001 → at most 100000', () => {
    expect(errorsOf({ ...valid, totalSeats: 100001 })).toEqual([
      'Total seats must be at most 100000',
    ]);
  });

  it('CON-07 a 101-character name is too long', () => {
    expect(errorsOf({ ...valid, name: 'a'.repeat(101) })).toEqual([
      'Concert name must be at most 100 characters',
    ]);
  });

  it('CON-08 a 1001-character description is too long', () => {
    expect(errorsOf({ ...valid, description: 'a'.repeat(1001) })).toEqual([
      'Description must be at most 1000 characters',
    ]);
  });

  it.each(['abc', '10'])('CON-09 seats as text (%s) → 400', (totalSeats) => {
    expect(errorsOf({ ...valid, totalSeats })).toEqual([
      'Total seats is required and must be a number',
    ]);
  });

  it('CON-10 a missing description is required', () => {
    expect(
      errorsOf({ name: valid.name, totalSeats: valid.totalSeats }),
    ).toEqual(['Description is required']);
  });

  it('CON-11 rejects an unknown field', () => {
    expect(createConcertSchema.safeParse({ ...valid, price: 0 }).success).toBe(
      false,
    );
  });

  it('CON-12 trims the name and description', () => {
    expect(
      createConcertSchema.parse({
        ...valid,
        name: '  Jazz  ',
        description: ' Live ',
      }),
    ).toMatchObject({ name: 'Jazz', description: 'Live' });
  });
});
