import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { ROUTES } from '@/constants/routes';

export const metadata: Metadata = {
  alternates: { canonical: ROUTES.predictions },
};

type HomeProps = Readonly<{
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}>;

function buildPredictionsRedirect(searchParams: Record<string, string | string[] | undefined>): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (typeof value === 'string') {
      query.set(key, value);
    } else if (Array.isArray(value)) {
      for (const entry of value) {
        query.append(key, entry);
      }
    }
  }
  const serialized = query.toString();
  return serialized ? `${ROUTES.predictions}?${serialized}` : ROUTES.predictions;
}

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  redirect(buildPredictionsRedirect(params));
}
