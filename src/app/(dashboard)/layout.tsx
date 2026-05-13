// Dashboard route-group layout.
// All pages inside (dashboard)/ share this layout, which injects the sidebar.
// The (dashboard) folder name is a Next.js route group — it does NOT appear in URLs.

import AppLayout from '@/components/layout/AppLayout'

export default function DashboardGroupLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <AppLayout>{children}</AppLayout>
}
