"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Settings, Database, Bell, Mail, Slack, Shield, Activity } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { api } from "@/lib/api"

interface SystemSettings {
  app_name: string
  max_file_size: number
  allowed_file_types: string[]
  enable_notifications: boolean
  enable_dark_mode: boolean
  enable_export: boolean
  retention_days: number
}

interface NotificationSettings {
  email_enabled: boolean
  slack_enabled: boolean
  smtp_host: string
  smtp_port: number
  smtp_user: string
  slack_webhook_url: string
}

export function SettingsPage() {
  const [systemSettings, setSystemSettings] = useState<SystemSettings>({
    app_name: "TrafficForecaster Pro",
    max_file_size: 10485760,
    allowed_file_types: ["csv", "json", "xlsx"],
    enable_notifications: true,
    enable_dark_mode: true,
    enable_export: true,
    retention_days: 365,
  })

  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    email_enabled: false,
    slack_enabled: false,
    smtp_host: "",
    smtp_port: 587,
    smtp_user: "",
    slack_webhook_url: "",
  })

  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const handleSaveSystemSettings = async () => {
    setLoading(true)
    try {
      await api.put("/admin/settings/system", systemSettings)
      toast({
        title: "Settings Updated",
        description: "System settings have been saved successfully.",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update system settings.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSaveNotificationSettings = async () => {
    setLoading(true)
    try {
      await api.put("/admin/settings/notifications", notificationSettings)
      toast({
        title: "Settings Updated",
        description: "Notification settings have been saved successfully.",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update notification settings.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const testConnection = async (type: "email" | "slack") => {
    setLoading(true)
    try {
      await api.post(`/admin/test-${type}`)
      toast({
        title: "Connection Test",
        description: `${type === "email" ? "Email" : "Slack"} connection test successful.`,
      })
    } catch (error) {
      toast({
        title: "Connection Failed",
        description: `${type === "email" ? "Email" : "Slack"} connection test failed.`,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Settings className="h-6 w-6" />
        <h1 className="text-3xl font-bold">Admin Settings</h1>
      </div>

      <Tabs defaultValue="system" className="space-y-4">
        <TabsList>
          <TabsTrigger value="system">System</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
        </TabsList>

        <TabsContent value="system" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                System Configuration
              </CardTitle>
              <CardDescription>Configure general system settings and preferences.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="app_name">Application Name</Label>
                  <Input
                    id="app_name"
                    value={systemSettings.app_name}
                    onChange={(e) => setSystemSettings((prev) => ({ ...prev, app_name: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="retention_days">Data Retention (Days)</Label>
                  <Input
                    id="retention_days"
                    type="number"
                    value={systemSettings.retention_days}
                    onChange={(e) =>
                      setSystemSettings((prev) => ({ ...prev, retention_days: Number.parseInt(e.target.value) }))
                    }
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Enable Notifications</Label>
                    <p className="text-sm text-muted-foreground">Allow system notifications and alerts</p>
                  </div>
                  <Switch
                    checked={systemSettings.enable_notifications}
                    onCheckedChange={(checked) =>
                      setSystemSettings((prev) => ({ ...prev, enable_notifications: checked }))
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Enable Dark Mode</Label>
                    <p className="text-sm text-muted-foreground">Allow users to switch to dark theme</p>
                  </div>
                  <Switch
                    checked={systemSettings.enable_dark_mode}
                    onCheckedChange={(checked) => setSystemSettings((prev) => ({ ...prev, enable_dark_mode: checked }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Enable Export</Label>
                    <p className="text-sm text-muted-foreground">Allow data export functionality</p>
                  </div>
                  <Switch
                    checked={systemSettings.enable_export}
                    onCheckedChange={(checked) => setSystemSettings((prev) => ({ ...prev, enable_export: checked }))}
                  />
                </div>
              </div>

              <Button onClick={handleSaveSystemSettings} disabled={loading}>
                Save System Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notification Settings
              </CardTitle>
              <CardDescription>Configure email and Slack notifications for alerts and reports.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    <Label>Email Notifications</Label>
                  </div>
                  <Switch
                    checked={notificationSettings.email_enabled}
                    onCheckedChange={(checked) =>
                      setNotificationSettings((prev) => ({ ...prev, email_enabled: checked }))
                    }
                  />
                </div>

                {notificationSettings.email_enabled && (
                  <div className="grid grid-cols-2 gap-4 pl-6">
                    <div className="space-y-2">
                      <Label htmlFor="smtp_host">SMTP Host</Label>
                      <Input
                        id="smtp_host"
                        value={notificationSettings.smtp_host}
                        onChange={(e) => setNotificationSettings((prev) => ({ ...prev, smtp_host: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="smtp_port">SMTP Port</Label>
                      <Input
                        id="smtp_port"
                        type="number"
                        value={notificationSettings.smtp_port}
                        onChange={(e) =>
                          setNotificationSettings((prev) => ({ ...prev, smtp_port: Number.parseInt(e.target.value) }))
                        }
                      />
                    </div>
                    <div className="space-y-2 col-span-2">
                      <Label htmlFor="smtp_user">SMTP Username</Label>
                      <Input
                        id="smtp_user"
                        value={notificationSettings.smtp_user}
                        onChange={(e) => setNotificationSettings((prev) => ({ ...prev, smtp_user: e.target.value }))}
                      />
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => testConnection("email")}
                      disabled={loading}
                      className="col-span-2"
                    >
                      Test Email Connection
                    </Button>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Slack className="h-4 w-4" />
                    <Label>Slack Notifications</Label>
                  </div>
                  <Switch
                    checked={notificationSettings.slack_enabled}
                    onCheckedChange={(checked) =>
                      setNotificationSettings((prev) => ({ ...prev, slack_enabled: checked }))
                    }
                  />
                </div>

                {notificationSettings.slack_enabled && (
                  <div className="space-y-4 pl-6">
                    <div className="space-y-2">
                      <Label htmlFor="slack_webhook">Slack Webhook URL</Label>
                      <Input
                        id="slack_webhook"
                        type="url"
                        value={notificationSettings.slack_webhook_url}
                        onChange={(e) =>
                          setNotificationSettings((prev) => ({ ...prev, slack_webhook_url: e.target.value }))
                        }
                      />
                    </div>
                    <Button variant="outline" onClick={() => testConnection("slack")} disabled={loading}>
                      Test Slack Connection
                    </Button>
                  </div>
                )}
              </div>

              <Button onClick={handleSaveNotificationSettings} disabled={loading}>
                Save Notification Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Security Settings
              </CardTitle>
              <CardDescription>Configure security policies and access controls.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Session Timeout</Label>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">1 hour</Badge>
                    <span className="text-sm text-muted-foreground">Current setting</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Password Policy</Label>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">Strong</Badge>
                    <span className="text-sm text-muted-foreground">8+ chars, mixed case</span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                Security settings are managed through your FastAPI backend configuration.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monitoring" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                System Monitoring
              </CardTitle>
              <CardDescription>Monitor system health and performance metrics.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">99.9%</div>
                  <div className="text-sm text-muted-foreground">Uptime</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">45ms</div>
                  <div className="text-sm text-muted-foreground">Avg Response</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">1.2GB</div>
                  <div className="text-sm text-muted-foreground">Memory Usage</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
