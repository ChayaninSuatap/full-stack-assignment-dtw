import { loginSchema, registerSchema } from './auth.dto.js';

const valid = {
  name: 'Sara Somchai',
  email: 'user1@example.com',
  password: 'User@1234',
};

/** The messages of a failed parse (empty when it passes). */
const errorsOf = (result: { error?: { issues: { message: string }[] } }) =>
  result.error?.issues.map((issue) => issue.message) ?? [];

describe('registerSchema', () => {
  it('REG-01 accepts a valid sign-up', () => {
    expect(registerSchema.parse(valid)).toEqual(valid);
  });

  it('REG-03 rejects a bad email', () => {
    const result = registerSchema.safeParse({ ...valid, email: 'abc' });
    expect(errorsOf(result)).toEqual(['Invalid email address']);
  });

  it('REG-04 rejects a password shorter than 8', () => {
    const result = registerSchema.safeParse({ ...valid, password: '1234567' });
    expect(errorsOf(result)).toEqual([
      'Password must be at least 8 characters',
    ]);
  });

  it('REG-05 rejects a password longer than 72', () => {
    const result = registerSchema.safeParse({
      ...valid,
      password: 'a'.repeat(73),
    });
    expect(errorsOf(result)).toEqual([
      'Password must be at most 72 characters',
    ]);
  });

  it('REG-08 trims and lower-cases the email', () => {
    const result = registerSchema.parse({
      ...valid,
      email: '  User1@Example.COM ',
    });
    expect(result.email).toBe('user1@example.com');
  });

  it('REG-09 rejects a role field (no sign-up as ADMIN)', () => {
    const result = registerSchema.safeParse({ ...valid, role: 'ADMIN' });
    expect(result.success).toBe(false);
  });

  it('REG-10 rejects an unknown field', () => {
    const result = registerSchema.safeParse({ ...valid, foo: 'bar' });
    expect(result.success).toBe(false);
  });

  it('REG-11 rejects a name of only spaces', () => {
    const result = registerSchema.safeParse({ ...valid, name: '   ' });
    expect(errorsOf(result)).toEqual(['Name is required']);
  });
});

describe('loginSchema', () => {
  it('LOG-05 rejects an empty password', () => {
    const result = loginSchema.safeParse({ email: valid.email, password: '' });
    expect(errorsOf(result)).toEqual(['Password is required']);
  });

  it('LOG-06 trims and lower-cases the email', () => {
    const result = loginSchema.parse({
      email: ' USER1@EXAMPLE.COM ',
      password: valid.password,
    });
    expect(result.email).toBe('user1@example.com');
  });

  it('REG-10 rejects an unknown field', () => {
    const result = loginSchema.safeParse({
      email: valid.email,
      password: valid.password,
      role: 'ADMIN',
    });
    expect(result.success).toBe(false);
  });
});
