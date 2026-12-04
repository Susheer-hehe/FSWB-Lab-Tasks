import { BadRequestException, PipeTransform } from '@nestjs/common';

type Rule = (value: unknown) => boolean;
type Schema = Record<string, Rule>;

const text: Rule = (value) => typeof value === 'string' && value.trim().length > 0;
const positiveInteger: Rule = (value) =>
  typeof value === 'number' && Number.isSafeInteger(value) && value > 0;

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

const orderItem: Schema = { productId: positiveInteger, quantity: positiveInteger };
const name: Schema = { firstname: text, lastname: text };

export const loginBody: Schema = { username: text, password: text };
export const cartQuantityBody: Schema = { quantity: positiveInteger };
export const checkoutBody: Schema = { userId: positiveInteger };

function matches(value: unknown, schema: Schema): boolean {
  return isObject(value) && Object.entries(schema).every(([key, rule]) => rule(value[key]));
}

export const productBody: Schema = {
  title: text,
  price: (value) => typeof value === 'number' && Number.isFinite(value) && value >= 0,
  description: text,
  category: text,
  image: text,
};

export const userBody: Schema = {
  username: text,
  email: (value) => typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
  password: text,
  name: (value) => matches(value, name),
  phone: text,
};

export const cartBody: Schema = { userId: positiveInteger, ...orderItem };
export const orderBody: Schema = {
  userId: positiveInteger,
  products: (value) =>
    Array.isArray(value) && value.length > 0 && value.every((item) => matches(item, orderItem)),
};

export const orderStatusBody: Schema = {
  status: (value) =>
    value === 'pending' || value === 'processing' || value === 'shipped' || value === 'delivered',
};

export class BodyValidationPipe implements PipeTransform {
  constructor(private readonly schema: Schema, private readonly partial = false) {}

  transform(value: unknown) {
    if (!isObject(value)) {
      throw new BadRequestException('Request body must be a JSON object');
    }

    const body: Record<string, unknown> = {};
    for (const [field, validate] of Object.entries(this.schema)) {
      if (this.partial && !Object.prototype.hasOwnProperty.call(value, field)) continue;
      if (!validate(value[field])) {
        throw new BadRequestException(`Invalid or missing field: ${field}`);
      }
      body[field] = value[field];
    }
    return body;
  }
}
