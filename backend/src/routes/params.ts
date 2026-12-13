import { badRequest } from '../errors.js';

// Turns a URL id like "12" into a number, or throws 400 for things like "abc".
export function parseId(value: string | string[] | undefined): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw badRequest('Id must be a positive whole number');
  return id;
}
