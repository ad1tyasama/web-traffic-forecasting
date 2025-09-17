import { ProtectedRoute } from "@/components/auth/protected-route"
import { SettingsPage } from "@/components/admin/settings-page"

export default function AdminPage() {
  return (
    <ProtectedRoute requiredRole="admin">
      <SettingsPage />
    </ProtectedRoute>
  )
}
