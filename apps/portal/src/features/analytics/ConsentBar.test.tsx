import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ConsentBar, type GaSettings } from './ConsentBar';
import { CONSENT_LABELS as LABELS } from './labels';

vi.mock('next/navigation', () => ({ usePathname: () => '/2026-12' }));

const GA: GaSettings = { measurementId: 'G-TEST', dataSource: 'mocks', catalogVersion: '2026-12-06' };
const clarityTag = () => document.head.querySelector('script[src^="https://www.clarity.ms/tag/"]');
const gaTag = () => document.head.querySelector('script[src^="https://www.googletagmanager.com/gtag/js"]');
const gaCalls = () => (window.dataLayer ?? []).map((args) => Array.from(args as ArrayLike<unknown>));

afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  clarityTag()?.remove();
  gaTag()?.remove();
  delete window.clarity;
  delete window.gtag;
  delete window.dataLayer;
  window.history.replaceState(null, '', '/');
});

describe('ConsentBar', () => {
  it('asks first and loads nothing before an answer', () => {
    render(<ConsentBar clarityProjectId="abc123" ga={GA} />);

    expect(screen.getByRole('button', { name: LABELS.accept })).toBeInTheDocument();
    expect(clarityTag()).toBeNull();
    expect(gaTag()).toBeNull();
  });

  it('loads Clarity and GA after a yes, with consent before the tag and a page view, and does not ask again', async () => {
    const { unmount } = render(<ConsentBar clarityProjectId="abc123" ga={GA} />);
    await userEvent.click(screen.getByRole('button', { name: LABELS.accept }));

    expect(clarityTag()).toHaveAttribute('src', 'https://www.clarity.ms/tag/abc123');
    expect(gaTag()).toHaveAttribute('src', 'https://www.googletagmanager.com/gtag/js?id=G-TEST');
    const calls = gaCalls();
    expect(calls[0]).toEqual(['consent', 'default', expect.objectContaining({ analytics_storage: 'denied' })]);
    expect(calls).toContainEqual(['config', 'G-TEST', expect.objectContaining({ send_page_view: false, data_source: 'mocks' })]);
    expect(calls).toContainEqual(['set', 'user_properties', { catalog_version: '2026-12-06' }]);
    expect(calls.filter(([command, name]) => command === 'event' && name === 'page_view')).toHaveLength(1);

    unmount();
    render(<ConsentBar clarityProjectId="abc123" ga={GA} />);
    expect(screen.queryByRole('button', { name: LABELS.accept })).not.toBeInTheDocument();
  });

  it('sends no second page view when the layout hands over the same settings anew', async () => {
    const { rerender } = render(<ConsentBar clarityProjectId={null} ga={GA} />);
    await userEvent.click(screen.getByRole('button', { name: LABELS.accept }));
    rerender(<ConsentBar clarityProjectId={null} ga={{ ...GA }} />);

    expect(gaCalls().filter(([command, name]) => command === 'event' && name === 'page_view')).toHaveLength(1);
  });

  it('sends nothing after a no', async () => {
    render(<ConsentBar clarityProjectId="abc123" ga={GA} />);
    await userEvent.click(screen.getByRole('button', { name: LABELS.decline }));

    expect(clarityTag()).toBeNull();
    expect(gaTag()).toBeNull();
    expect(screen.queryByRole('button', { name: LABELS.decline })).not.toBeInTheDocument();
  });

  it('asks about statistics only when there is no recording', () => {
    render(<ConsentBar clarityProjectId={null} ga={GA} />);

    expect(screen.getByText(LABELS.statistics)).toBeInTheDocument();
  });

  it('remembers the participant from the first address when the yes comes on a later page', async () => {
    window.history.replaceState(null, '', '/2026-12?uczestnik=P07');
    const { unmount } = render(<ConsentBar clarityProjectId={null} ga={GA} />);
    unmount();
    window.history.replaceState(null, '', '/szukaj?q=teatr');
    render(<ConsentBar clarityProjectId={null} ga={GA} />);
    await userEvent.click(screen.getByRole('button', { name: LABELS.accept }));

    expect(gaCalls()).toContainEqual(['set', 'user_properties', { catalog_version: '2026-12-06', test_participant: 'P07' }]);
  });

  it('marks the test participant and our own visits from the address', async () => {
    window.history.replaceState(null, '', '/2026-12?uczestnik=P03&wewnetrzny=1&ga_debug=1');
    render(<ConsentBar clarityProjectId={null} ga={GA} />);
    await userEvent.click(screen.getByRole('button', { name: LABELS.accept }));

    const calls = gaCalls();
    expect(calls).toContainEqual(['set', 'user_properties', { catalog_version: '2026-12-06', test_participant: 'P03' }]);
    expect(calls).toContainEqual(['config', 'G-TEST', expect.objectContaining({ traffic_type: 'internal', debug_mode: true })]);
    // Each event carries them too: gtag did not pass them on from config alone
    expect(calls).toContainEqual(['event', 'page_view', expect.objectContaining({ data_source: 'mocks', traffic_type: 'internal', debug_mode: true })]);
  });
});
