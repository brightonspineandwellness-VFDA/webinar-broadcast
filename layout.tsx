import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Webinar Broadcast Room | Virtual Front Desk Academy',
  description: 'Your webinar is about to begin. Stay on this page.',
  robots: 'noindex', // keep this page off search engines
}

export default function BroadcastLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500&display=swap"
        rel="stylesheet"
      />
      <style>{`
        body { margin: 0; padding: 0; background: #0a0f1e; }
        * { box-sizing: border-box; }
      `}</style>
      {children}
    </>
  )
}
