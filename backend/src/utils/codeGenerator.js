import { randomInt } from 'node:crypto';

export function generateCode(prefix) {
  return `${prefix}-${randomInt(100000, 1000000)}`;
}

export function generateGatePassCode() {
  return String(randomInt(100000, 1000000));
}
