// Preloaded into the e2e server (NODE_OPTIONS=--import): the clock starts at E2E_NOW, so the sample data,
// which is relative to today, is the same on every run. It still ticks from there.
const start = Date.parse(process.env.E2E_NOW ?? '');

if (!Number.isNaN(start)) {
  const RealDate = Date;
  const offset = start - RealDate.now();
  const now = () => RealDate.now() + offset;

  function ShiftedDate(...args) {
    if (new.target === undefined) return new RealDate(now()).toString();
    return Reflect.construct(RealDate, args.length === 0 ? [now()] : args, new.target);
  }

  // Same prototype and statics as the real Date: libraries patch methods found on Date.prototype
  // (@date-fns/tz does), and Next wraps Date by copying its own statics
  const statics = Object.getOwnPropertyDescriptors(RealDate);
  statics.now = { ...statics.now, value: now };
  Object.defineProperties(ShiftedDate, statics);
  Object.defineProperty(RealDate.prototype, 'constructor', { value: ShiftedDate, writable: true, configurable: true });

  globalThis.Date = ShiftedDate;
}
