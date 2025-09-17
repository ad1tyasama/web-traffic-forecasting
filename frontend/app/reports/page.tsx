"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { ReportCard } from "@/components/reports/report-card"
import { GenerateReportDialog } from "@/components/reports/generate-report-dialog"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Search, FileText, Download, TrendingUp, AlertCircle } from "lucide-react"

export default function ReportsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [filterType, setFilterType] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")

  // Mock data - will be replaced with real API calls
  const mockReports = [
    {
      id: 1,
      title: "Monthly Traffic Analysis - January 2024",
      description: "Comprehensive analysis of website traffic patterns and user engagement metrics",
      type: "traffic" as const,
      status: "completed" as const,
      created_at: "2024-01-31T00:00:00Z",
      date_range: {
        start: "2024-01-01T00:00:00Z",
        end: "2024-01-31T23:59:59Z",
      },
      metrics: {
        total_views: 245000,
        pages_analyzed: 15,
      },
    },
    {
      id: 2,
      title: "Q4 2023 Forecast Performance Review",
      description: "Evaluation of prediction accuracy and model performance for the fourth quarter",
      type: "forecast" as const,
      status: "completed" as const,
      created_at: "2024-01-15T00:00:00Z",
      date_range: {
        start: "2023-10-01T00:00:00Z",
        end: "2023-12-31T23:59:59Z",
      },
      metrics: {
        total_views: 180000,
        pages_analyzed: 12,
        accuracy_score: 94.2,
      },
    },
    {
      id: 3,
      title: "Model Performance Comparison Report",
      description: "Detailed analysis comparing ARIMA, LSTM, and Hybrid model effectiveness",
      type: "performance" as const,
      status: "generating" as const,
      created_at: "2024-01-11T00:00:00Z",
      date_range: {
        start: "2024-01-01T00:00:00Z",
        end: "2024-01-10T23:59:59Z",
      },
      metrics: {
        total_views: 0,
        pages_analyzed: 0,
      },
    },
    {
      id: 4,
      title: "Executive Summary - Website Analytics",
      description: "High-level overview with key insights and strategic recommendations",
      type: "summary" as const,
      status: "failed" as const,
      created_at: "2024-01-10T00:00:00Z",
      date_range: {
        start: "2023-12-01T00:00:00Z",
        end: "2023-12-31T23:59:59Z",
      },
      metrics: {
        total_views: 0,
        pages_analyzed: 0,
      },
    },
  ]

  const filteredReports = mockReports.filter((report) => {
    const matchesSearch = report.title.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = filterType === "all" || report.type === filterType
    const matchesStatus = filterStatus === "all" || report.status === filterStatus

    return matchesSearch && matchesType && matchesStatus
  })

  const handleGenerateReport = (reportData: any) => {
    console.log("Generating report:", reportData)
    // Here you would call the API to generate the report
  }

  const handleDownloadReport = (reportId: number) => {
    console.log("Downloading report:", reportId)
    // Here you would call the API to download the report
  }

  const handleShareReport = (reportId: number) => {
    console.log("Sharing report:", reportId)
    // Here you would implement sharing functionality
  }

  const handleDeleteReport = (reportId: number) => {
    console.log("Deleting report:", reportId)
    // Here you would call the API to delete the report
  }

  const completedReports = mockReports.filter((report) => report.status === "completed").length
  const generatingReports = mockReports.filter((report) => report.status === "generating").length
  const failedReports = mockReports.filter((report) => report.status === "failed").length

  return (
    <DashboardLayout
      title="Reports & Analytics"
      description="Generate and manage comprehensive traffic analysis and forecasting reports"
      requiredRoles={["manager", "admin"]}
    >
      <div className="space-y-6">
        {/* Stats Overview */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-muted-foreground" />
                <div>
                  <div className="text-2xl font-bold">{mockReports.length}</div>
                  <div className="text-xs text-muted-foreground">Total Reports</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Download className="h-4 w-4 text-green-500" />
                <div>
                  <div className="text-2xl font-bold">{completedReports}</div>
                  <div className="text-xs text-muted-foreground">Completed</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-orange-500" />
                <div>
                  <div className="text-2xl font-bold">{generatingReports}</div>
                  <div className="text-xs text-muted-foreground">Generating</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-red-500" />
                <div>
                  <div className="text-2xl font-bold">{failedReports}</div>
                  <div className="text-xs text-muted-foreground">Failed</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Controls */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Report Management</CardTitle>
                <CardDescription>Generate new reports and manage existing analytics documents</CardDescription>
              </div>
              <GenerateReportDialog onGenerateReport={handleGenerateReport} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search reports..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8"
                  />
                </div>
              </div>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Report Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="traffic">Traffic</SelectItem>
                  <SelectItem value="forecast">Forecast</SelectItem>
                  <SelectItem value="performance">Performance</SelectItem>
                  <SelectItem value="summary">Summary</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="generating">Generating</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Generation Alert */}
        {generatingReports > 0 && (
          <Alert>
            <TrendingUp className="h-4 w-4" />
            <AlertDescription>
              {generatingReports} report{generatingReports > 1 ? "s are" : " is"} currently being generated. This may
              take several minutes to complete.
            </AlertDescription>
          </Alert>
        )}

        {/* Failed Reports Alert */}
        {failedReports > 0 && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {failedReports} report{failedReports > 1 ? "s" : ""} failed to generate. Please check your data sources
              and try again.
            </AlertDescription>
          </Alert>
        )}

        {/* Reports Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredReports.map((report) => (
            <ReportCard
              key={report.id}
              report={report}
              onDownload={handleDownloadReport}
              onShare={handleShareReport}
              onDelete={handleDeleteReport}
            />
          ))}
        </div>

        {filteredReports.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No reports found</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery || filterType !== "all" || filterStatus !== "all"
                  ? "Try adjusting your filters to see more reports."
                  : "Get started by generating your first analytics report."}
              </p>
              {!searchQuery && filterType === "all" && filterStatus === "all" && (
                <GenerateReportDialog onGenerateReport={handleGenerateReport} />
              )}
            </CardContent>
          </Card>
        )}

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Report Templates</CardTitle>
            <CardDescription>Generate common reports with pre-configured settings</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {[
                { name: "Weekly Traffic Summary", type: "traffic", icon: FileText },
                { name: "Monthly Forecast Review", type: "forecast", icon: TrendingUp },
                { name: "Model Performance Analysis", type: "performance", icon: TrendingUp },
                { name: "Executive Dashboard", type: "summary", icon: FileText },
              ].map((template, index) => {
                const Icon = template.icon
                return (
                  <Card key={index} className="cursor-pointer transition-colors hover:bg-muted/50">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-primary/10">
                          <Icon className="h-4 w-4 text-primary" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-medium text-sm">{template.name}</h3>
                          <Badge variant="outline" className="text-xs mt-1">
                            {template.type}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
