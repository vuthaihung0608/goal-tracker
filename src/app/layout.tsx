import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'System-Driven Goal Tracker',
  description: 'Focus on the system, not just the goal.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
