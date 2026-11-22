import { NotFoundPage } from '@/features/schoolSearch/components/NotFoundPage';

/** Any unknown address at the root lands on the month route; its layout already gives the top bar and the page. */
export default function NotFound() {
  return <NotFoundPage inPage />;
}
