import type { Request, Response } from 'express';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { getValidatedInput, validateRequest } from '../../../src/shared/http/middleware/validateRequest.js';

describe('validateRequest', () => {
  it('stores the parsed and transformed request body for the controller', () => {
    const request = { body: { name: '  Desk  ' } } as Request;
    const response = { locals: {} } as Response;
    const next = vi.fn();
    const schema = z.object({ name: z.string().trim() });

    validateRequest(schema)(request, response, next);

    expect(next).toHaveBeenCalledOnce();
    expect(getValidatedInput<{ name: string }>(response)).toEqual({ name: 'Desk' });
  });

  it('validates query input and forwards structured validation errors', () => {
    const request = { query: { count: 'not-a-number' } } as unknown as Request;
    const response = { locals: {} } as Response;
    const next = vi.fn();
    const schema = z.object({ count: z.coerce.number() });

    validateRequest(schema, 'query')(request, response, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        code: 'VALIDATION_ERROR',
        details: [expect.objectContaining({ field: 'count' })],
      }),
    );
    expect(response.locals.validatedInput).toBeUndefined();
  });

  it('reports a missing validated input instead of returning an invalid value', () => {
    const response = { locals: {} } as Response;

    expect(() => getValidatedInput(response)).toThrow('Validated request input is unavailable.');
  });
});
