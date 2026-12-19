import { describe, expect, it } from 'vitest';
import { UpdateSocketSchema } from '@/features/sockets/socket.types.js';

describe('UpdateSocketSchema', () => {
  it('accepts control fields independently and trims an optional name', () => {
    expect(UpdateSocketSchema.parse({ name: '  Desk  ', isActive: false })).toEqual({
      name: 'Desk',
      isActive: false,
    });
    expect(UpdateSocketSchema.parse({ isActive: true })).toEqual({ isActive: true });
  });

  it('rejects a non-boolean active state', () => {
    expect(UpdateSocketSchema.safeParse({ isActive: 'false' }).success).toBe(false);
  });
});
