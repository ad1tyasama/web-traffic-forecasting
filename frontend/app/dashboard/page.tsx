"use client"

import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { BarChart3, TrendingUp, Users, AlertTriangle, Brain, FileText } from "lucide-react"
import Link from "next/link"

export default function DashboardPage() {
  // Mock data - will be replaced with real API calls
  const stats = {
    totalViews: "2.4M",
    totalPages: "1,247",
    activeModels: 3,
    pendingAlerts: 2,
  }

  const quickActions = [
    {
      title: "Upload Traffic Data",
      description: "Import new traffic data from CSV",
      href: "/upload",
      icon: BarChart3,
      color: "bg-blue-500",
    },
    {
      title: "Train New Model",
      description: "Create ARIMA or LSTM forecasting model",
      href: "/models",
      icon: Brain,
      color: "bg-green-500",
    },
    {
      title: "Generate Report",
      description: "Create traffic analysis report",
      href: "/reports",
      icon: FileText,
      color: "bg-purple-500",
    },
    {
      title: "View Forecasts",
      description: "Check latest traffic predictions",
      href: "/forecasts",
      icon: TrendingUp,
      color: "bg-orange-500",
    },
  ]

  return (
    <DashboardLayout title="Dashboard" description="Overview of your web traffic analytics and forecasting system">
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Views</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalViews}</div>
              <p className="text-xs text-muted-foreground">+12% from last month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tracked Pages</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalPages}</div>
              <p className="text-xs text-muted-foreground">+5 new pages this week</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Models</CardTitle>
              <Brain className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeModels}</div>
              <p className="text-xs text-muted-foreground">2 ARIMA, 1 Hybrid</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Alerts</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingAlerts}</div>
              <p className="text-xs text-muted-foreground">
                <Badge variant="destructive" className="text-xs">
                  High Priority
                </Badge>
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks to get you started</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {quickActions.map((action) => {
                const Icon = action.icon
                return (
                  <Link key={action.title} href={action.href}>
                    <Card className="cursor-pointer transition-colors hover:bg-muted/50">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${action.color}`}>
                            <Icon className="h-4 w-4 text-white" />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-medium text-sm">{action.title}</h3>
                            <p className="text-xs text-muted-foreground">{action.description}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Recent Forecasts</CardTitle>
              <CardDescription>Latest traffic predictions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { page: "/products/laptop", prediction: "2,450 views", accuracy: "94%" },
                  { page: "/blog/tech-trends", prediction: "1,230 views", accuracy: "87%" },
                  { page: "/services/consulting", prediction: "890 views", accuracy: "91%" },
                ].map((forecast, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{forecast.page}</p>
                      <p className="text-xs text-muted-foreground">{forecast.prediction}</p>
                    </div>
                    <Badge variant="secondary">{forecast.accuracy}</Badge>
                  </div>
                ))}
              </div>
              <Button variant="outline" className="w-full mt-4 bg-transparent" asChild>
                <Link href="/forecasts">View All Forecasts</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Model Performance</CardTitle>
              <CardDescription>Current model accuracy metrics</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { name: "ARIMA Model", type: "Time Series", accuracy: "89.2%" },
                  { name: "LSTM Model", type: "Neural Network", accuracy: "92.1%" },
                  { name: "Hybrid Model", type: "Combined", accuracy: "94.7%" },
                ].map((model, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{model.name}</p>
                      <p className="text-xs text-muted-foreground">{model.type}</p>
                    </div>
                    <Badge variant="secondary">{model.accuracy}</Badge>
                  </div>
                ))}
              </div>
              <Button variant="outline" className="w-full mt-4 bg-transparent" asChild>
                <Link href="/models">Manage Models</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
