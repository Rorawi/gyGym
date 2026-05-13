// Root layout — provides the HTML document shell for every page in the app

import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'GymPro — Gym Management',
  description: 'Manage members, payments, and attendance for your gym',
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
