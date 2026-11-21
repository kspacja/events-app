import { NotFoundPage } from '@/features/schoolSearch/components/NotFoundPage';
import { SchoolsTopBar } from '@/features/schoolSearch/components/SchoolsTopBar';

/** Any other unknown address: the same page, with the top bar the group layout would give. */
export default function NotFound() {
  return (
    <>
      <SchoolsTopBar />
      <NotFoundPage />
    </>
  );
}
