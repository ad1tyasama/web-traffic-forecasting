"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Bell, Plus, TrendingUp, TrendingDown, AlertTriangle, Settings, Trash2 } from "lucide-react"

export default function AlertsPage() {
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [newAlert, setNewAlert] = useState({
    name: "",
    type: "",
    threshold: "",
    page_url: "",
    notification_method: "email",
  })

  // Mock data - will be replaced with real API calls
  const mockAlerts = [
    {
      id: 1,
      name: "High Traffic Spike Alert",
      type: "traffic_spike",
      threshold: 5000,
      page_url: "/products/laptop",
      is_active: true,
      notification_method: "email",
      last_triggered: "2024-01-10T14:30:00Z",
      trigger_count: 3,
    },
    {
      id: 2,
      name: "Low Traffic Warning",
      type: "traffic_drop",
      threshold: 100,
      page_url: "/blog/tech-trends",
      is_active: true,
      notification_method: "slack",
      last_triggered: "2024-01-09T09:15:00Z",
      trigger_count: 1,
    },
    {
      id: 3,
      name: "Prediction Accuracy Alert",
      type: "accuracy_drop",
      threshold: 85,
      page_url: "all",
      is_active: false,
      notification_method: "email",
      last_triggered: null,
      trigger_count: 0,
    },
  ]

  const mockRecentAlerts = [
    {
      id: 1,
      alert_name: "High Traffic Spike Alert",
      message: "Traffic exceeded 5000 views on /products/laptop",
      severity: "high",
      triggered_at: "2024-01-10T14:30:00Z",
      status: "acknowledged",
    },
    {
      id: 2,
      alert_name: "Low Traffic Warning",
      message: "Traffic dropped below 100 views on /blog/tech-trends",
      severity: "medium",
      triggered_at: "2024-01-09T09:15:00Z",
      status: "resolved",
    },
    {
      id: 3,
      alert_name: "Model Performance Alert",
      message: "LSTM model accuracy dropped to 82%",
      severity: "low",
      triggered_at: "2024-01-08T16:45:00Z",
      status: "new",
    },
  ]

  const handleCreateAlert = () => {
    console.log("Creating alert:", newAlert)
    setShowCreateDialog(false)
    setNewAlert({
      name: "",
      type: "",
      threshold: "",
      page_url: "",
      notification_method: "email",
    })
  }

  const handleToggleAlert = (alertId: number) => {
    console.log("Toggling alert:", alertId)
  }

  const handleDeleteAlert = (alertId: number) => {
    console.log("Deleting alert:", alertId)
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high":
        return "destructive"
      case "medium":
        return "secondary"
      case "low":
        return "outline"
      default:
        return "outline"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "new":
        return "destructive"
      case "acknowledged":
        return "secondary"
      case "resolved":
        return "default"
      default:
        return "outline"
    }
  }

  const activeAlerts = mockAlerts.filter((alert) => alert.is_active).length
  const recentTriggers = mockRecentAlerts.filter((alert) => alert.status === "new").length

  return (
    <DashboardLayout
      title="Alerts & Notifications"
      description="Configure and manage alerts for traffic anomalies and model performance"
      requiredRoles={["analyst", "manager", "admin"]}
    >
      <div className="space-y-6">
        {/* Stats Overview */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-muted-foreground" />
                <div>
                  <div className="text-2xl font-bold">{mockAlerts.length}</div>
                  <div className="text-xs text-muted-foreground">Total Alerts</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-green-500" />
                <div>
                  <div className="text-2xl font-bold">{activeAlerts}</div>
                  <div className="text-xs text-muted-foreground">Active Alerts</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-orange-500" />
                <div>
                  <div className="text-2xl font-bold">{recentTriggers}</div>
                  <div className="text-xs text-muted-foreground">New Triggers</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Settings className="h-4 w-4 text-primary" />
                <div>
                  <div className="text-2xl font-bold">24/7</div>
                  <div className="text-xs text-muted-foreground">Monitoring</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Alerts */}
        {recentTriggers > 0 && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              You have {recentTriggers} new alert{recentTriggers > 1 ? "s" : ""} that require attention.
            </AlertDescription>
          </Alert>
        )}

        {/* Alert Configuration */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Alert Configuration</CardTitle>
                <CardDescription>Set up automated alerts for traffic anomalies and performance issues</CardDescription>
              </div>
              <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Alert
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Alert</DialogTitle>
                    <DialogDescription>
                      Configure a new alert to monitor traffic patterns and model performance.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="alert-name">Alert Name</Label>
                      <Input
                        id="alert-name"
                        placeholder="e.g., Homepage Traffic Spike"
                        value={newAlert.name}
                        onChange={(e) => setNewAlert({ ...newAlert, name: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="alert-type">Alert Type</Label>
                      <Select
                        value={newAlert.type}
                        onValueChange={(value) => setNewAlert({ ...newAlert, type: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select alert type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="traffic_spike">Traffic Spike</SelectItem>
                          <SelectItem value="traffic_drop">Traffic Drop</SelectItem>
                          <SelectItem value="accuracy_drop">Accuracy Drop</SelectItem>
                          <SelectItem value="prediction_error">Prediction Error</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="threshold">Threshold</Label>
                        <Input
                          id="threshold"
                          type="number"
                          placeholder="e.g., 5000"
                          value={newAlert.threshold}
                          onChange={(e) => setNewAlert({ ...newAlert, threshold: e.target.value })}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="page-url">Page URL</Label>
                        <Select
                          value={newAlert.page_url}
                          onValueChange={(value) => setNewAlert({ ...newAlert, page_url: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select page" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Pages</SelectItem>
                            <SelectItem value="/products/laptop">Products - Laptop</SelectItem>
                            <SelectItem value="/blog/tech-trends">Blog - Tech Trends</SelectItem>
                            <SelectItem value="/services/consulting">Services - Consulting</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="notification">Notification Method</Label>
                      <Select
                        value={newAlert.notification_method}
                        onValueChange={(value) => setNewAlert({ ...newAlert, notification_method: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="email">Email</SelectItem>
                          <SelectItem value="slack">Slack</SelectItem>
                          <SelectItem value="webhook">Webhook</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleCreateAlert}>Create Alert</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockAlerts.map((alert) => (
                <div key={alert.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Bell className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{alert.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {alert.type.replace("_", " ")} • Threshold: {alert.threshold} • {alert.page_url}
                      </p>
                      {alert.last_triggered && (
                        <p className="text-xs text-muted-foreground">
                          Last triggered: {new Date(alert.last_triggered).toLocaleString()} ({alert.trigger_count}{" "}
                          times)
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{alert.notification_method}</Badge>
                    <Switch checked={alert.is_active} onCheckedChange={() => handleToggleAlert(alert.id)} />
                    <Button variant="ghost" size="sm" onClick={() => handleDeleteAlert(alert.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Alert History */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Alert History</CardTitle>
            <CardDescription>Latest triggered alerts and their current status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {mockRecentAlerts.map((alert) => (
                <div key={alert.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-muted rounded-lg">
                      {alert.severity === "high" ? (
                        <AlertTriangle className="h-4 w-4 text-red-500" />
                      ) : alert.severity === "medium" ? (
                        <TrendingDown className="h-4 w-4 text-orange-500" />
                      ) : (
                        <TrendingUp className="h-4 w-4 text-blue-500" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{alert.alert_name}</p>
                      <p className="text-xs text-muted-foreground">{alert.message}</p>
                      <p className="text-xs text-muted-foreground">{new Date(alert.triggered_at).toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={getSeverityColor(alert.severity)}>{alert.severity}</Badge>
                    <Badge variant={getStatusColor(alert.status)}>{alert.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
