import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EventPageSkeleton } from '@/features/eventPage/components/EventPageSkeleton';
import { ResultsSkeleton } from '@/features/schoolSearch/components/ResultsSkeleton';
import { ConversationSkeleton, DashboardSkeleton, ProfileSkeleton } from '@/features/teacher/components/AccountSkeletons';
import { AuthSkeleton } from '@/features/teacher/components/AuthSkeleton';

describe('page skeletons', () => {
  it.each([
    ['event page', <EventPageSkeleton key="event" />],
    ['search results', <ResultsSkeleton key="results" />],
    ['organizer page', <ResultsSkeleton key="organizer" organizer />],
  ])('%s says it is loading and is marked busy', (_, skeleton) => {
    const { container } = render(skeleton);

    expect(screen.getByRole('status')).toHaveTextContent('Wczytujemy wydarzenia…');
    expect(container.querySelector('main')).toHaveAttribute('aria-busy', 'true');
  });
});

describe('teacher account skeletons', () => {
  it.each([
    ['sign-in', <AuthSkeleton key="auth" />],
    ['account', <DashboardSkeleton key="dashboard" />],
    ['conversation', <ConversationSkeleton key="conversation" />],
    ['profile', <ProfileSkeleton key="profile" />],
  ])('%s page says it is loading and is marked busy', (_, skeleton) => {
    const { container } = render(skeleton);

    expect(screen.getByRole('status')).toHaveTextContent('Wczytujemy…');
    expect(container.querySelector('main')).toHaveAttribute('aria-busy', 'true');
  });
});
