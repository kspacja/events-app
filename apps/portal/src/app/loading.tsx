import { ResultsSkeleton } from '@/features/schoolSearch/components/ResultsSkeleton';
import { SchoolsTopBar } from '@/features/schoolSearch/components/SchoolsTopBar';

/**
 * Until a layout below shows its own skeleton; every page sits under the schools bar now (stage 3.13).
 * The month's own skeleton needs the month layout's providers, so a plain list stands in.
 */
export default function Loading() {
  return (
    <>
      <SchoolsTopBar />
      <ResultsSkeleton />
    </>
  );
}
