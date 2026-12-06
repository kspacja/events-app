import { describe, expect, it } from 'vitest';
import { markDemoLogin, takeLoginMethod } from './loginMethod';

describe('takeLoginMethod', () => {
  it('says demo once after the demo button, then the e-mail link again', () => {
    markDemoLogin();

    expect(takeLoginMethod()).toBe('demo');
    expect(takeLoginMethod()).toBe('email_link');
  });
});
