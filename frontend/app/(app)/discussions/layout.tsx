import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Discussions',
  description: 'Community discussions and posts on PageShare',
  robots: { index: false, follow: false },
};

export default function DiscussionsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
