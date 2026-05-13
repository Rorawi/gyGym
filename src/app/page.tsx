// Root page — immediately redirects to the dashboard.
// The middleware will redirect to /login if the user is not authenticated.

import { redirect } from 'next/navigation'

export default function RootPage() {
  redirect('/dashboard')
}
