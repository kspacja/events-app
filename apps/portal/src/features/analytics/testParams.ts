const KEY = 'events-app.analytics-test';
const PARTICIPANT = /^[A-Za-z0-9_-]{1,20}$/;

export interface TestParams {
  /** `?uczestnik=P03`: ties a moderated test's numbers and recording to one person. */
  readonly participant?: string;
  /** `?ga_debug=1`: hits show in GA's DebugView. */
  readonly debug: boolean;
  /** `?wewnetrzny=1`: our own visits, filtered out of reports. */
  readonly internal: boolean;
}

function stored(): TestParams {
  try {
    const value: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? 'null');
    if (value && typeof value === 'object') {
      const { participant, debug, internal } = value as Record<string, unknown>;
      return {
        ...(typeof participant === 'string' && PARTICIPANT.test(participant) ? { participant } : {}),
        debug: debug === true,
        internal: internal === true,
      };
    }
  } catch {
    // Nothing stored or no storage: start from the address alone
  }
  return { debug: false, internal: false };
}

/** The test switches from the address, kept for the rest of the tab's session so later pages still carry them. */
export function readTestParams(search: string): TestParams {
  const query = new URLSearchParams(search);
  const before = stored();
  const participant = query.get('uczestnik');
  const params: TestParams = {
    ...before,
    ...(participant && PARTICIPANT.test(participant) ? { participant } : {}),
    debug: before.debug || query.get('ga_debug') === '1',
    internal: before.internal || query.get('wewnetrzny') === '1',
  };
  try {
    sessionStorage.setItem(KEY, JSON.stringify(params));
  } catch {
    // Private mode: the switches last for this page only
  }
  return params;
}
