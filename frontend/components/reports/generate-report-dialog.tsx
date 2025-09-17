"use client"

import type React from "react"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Badge } from "@/components/ui/badge"
import { Plus, FileText, BarChart3, TrendingUp, Target, CalendarIcon } from "lucide-react"
import { format } from "date-fns"

interface GenerateReportDialogProps {
  onGenerateReport?: (reportData: {
    title: string
    type: string
    description: string
    date_range: { start: string; end: string }
    pages: string[]
    metrics: string[]
    format: string
  }) => void
}

export function GenerateReportDialog({ onGenerateReport }: GenerateReportDialogProps) {
  const [open, setOpen] = useState(false)
  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: undefined,
    to: undefined,
  })
  const [formData, setFormData] = useState({
    title: "",
    type: "",
    description: "",
    pages: [] as string[],
    metrics: [] as string[],
    format: "pdf",
  })

  const reportTypes = [
    {
      type: "traffic",
      name: "Traffic Analysis Report",
      description: "Comprehensive analysis of page views, visitors, and engagement metrics",
      icon: BarChart3,
      color: "bg-blue-500",
      defaultMetrics: ["total_views", "unique_visitors", "bounce_rate", "avg_session_duration"],
    },
    {
      type: "forecast",
      name: "Forecast Performance Report",
      description: "Evaluation of prediction accuracy and model performance",
      icon: TrendingUp,
      color: "bg-green-500",
      defaultMetrics: ["prediction_accuracy", "mae", "rmse", "confidence_intervals"],
    },
    {
      type: "performance",
      name: "Model Performance Report",
      description: "Detailed analysis of ML model accuracy and effectiveness",
      icon: Target,
      color: "bg-purple-500",
      defaultMetrics: ["model_accuracy", "training_time", "prediction_speed", "feature_importance"],
    },
    {
      type: "summary",
      name: "Executive Summary",
      description: "High-level overview for management with key insights and recommendations",
      icon: FileText,
      color: "bg-orange-500",
      defaultMetrics: ["key_insights", "trends", "recommendations", "roi_analysis"],
    },
  ]

  const availablePages = [
    "/products/laptop",
    "/blog/tech-trends",
    "/services/consulting",
    "/about",
    "/contact",
    "all_pages",
  ]

  const allMetrics = [
    "total_views",
    "unique_visitors",
    "bounce_rate",
    "avg_session_duration",
    "prediction_accuracy",
    "mae",
    "rmse",
    "confidence_intervals",
    "model_accuracy",
    "training_time",
    "prediction_speed",
    "feature_importance",
    "key_insights",
    "trends",
    "recommendations",
    "roi_analysis",
  ]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!dateRange.from || !dateRange.to) return

    onGenerateReport?.({
      ...formData,
      date_range: {
        start: dateRange.from.toISOString(),
        end: dateRange.to.toISOString(),
      },
    })
    setOpen(false)
    resetForm()
  }

  const resetForm = () => {
    setFormData({
      title: "",
      type: "",
      description: "",
      pages: [],
      metrics: [],
      format: "pdf",
    })
    setDateRange({ from: undefined, to: undefined })
  }

  const handleTypeChange = (type: string) => {
    const reportType = reportTypes.find((rt) => rt.type === type)
    setFormData({
      ...formData,
      type,
      title: reportType?.name || "",
      description: reportType?.description || "",
      metrics: reportType?.defaultMetrics || [],
    })
  }

  const handlePageToggle = (page: string) => {
    setFormData({
      ...formData,
      pages: formData.pages.includes(page) ? formData.pages.filter((p) => p !== page) : [...formData.pages, page],
    })
  }

  const handleMetricToggle = (metric: string) => {
    setFormData({
      ...formData,
      metrics: formData.metrics.includes(metric)
        ? formData.metrics.filter((m) => m !== metric)
        : [...formData.metrics, metric],
    })
  }

  const selectedReportType = reportTypes.find((rt) => rt.type === formData.type)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Generate Report
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Generate Analytics Report</DialogTitle>
          <DialogDescription>
            Create a comprehensive report with traffic analytics, forecasting insights, and performance metrics.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Report Type Selection */}
          <div className="space-y-4">
            <Label className="text-base font-medium">Select Report Type</Label>
            <div className="grid gap-4 md:grid-cols-2">
              {reportTypes.map((report) => {
                const Icon = report.icon
                return (
                  <Card
                    key={report.type}
                    className={`cursor-pointer transition-all hover:shadow-md ${
                      formData.type === report.type ? "ring-2 ring-primary" : ""
                    }`}
                    onClick={() => handleTypeChange(report.type)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${report.color}`}>
                          <Icon className="h-4 w-4 text-white" />
                        </div>
                        <div>
                          <CardTitle className="text-sm">{report.name}</CardTitle>
                          <Badge variant="outline" className="text-xs">
                            {report.type}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-xs">{report.description}</CardDescription>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>

          {/* Report Configuration */}
          {formData.type && (
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="title">Report Title</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="format">Export Format</Label>
                  <Select
                    value={formData.format}
                    onValueChange={(value) => setFormData({ ...formData, format: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pdf">PDF Document</SelectItem>
                      <SelectItem value="excel">Excel Spreadsheet</SelectItem>
                      <SelectItem value="json">JSON Data</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                />
              </div>

              {/* Date Range Selection */}
              <div className="space-y-2">
                <Label>Date Range</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start text-left font-normal bg-transparent">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dateRange.from ? (
                        dateRange.to ? (
                          <>
                            {format(dateRange.from, "LLL dd, y")} - {format(dateRange.to, "LLL dd, y")}
                          </>
                        ) : (
                          format(dateRange.from, "LLL dd, y")
                        )
                      ) : (
                        <span>Pick a date range</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      initialFocus
                      mode="range"
                      defaultMonth={dateRange.from}
                      selected={dateRange}
                      onSelect={setDateRange}
                      numberOfMonths={2}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* Page Selection */}
              <div className="space-y-2">
                <Label>Pages to Include</Label>
                <div className="grid gap-2 md:grid-cols-2">
                  {availablePages.map((page) => (
                    <div key={page} className="flex items-center space-x-2">
                      <Checkbox
                        id={page}
                        checked={formData.pages.includes(page)}
                        onCheckedChange={() => handlePageToggle(page)}
                      />
                      <Label htmlFor={page} className="text-sm">
                        {page === "all_pages" ? "All Pages" : page}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Metrics Selection */}
              <div className="space-y-2">
                <Label>Metrics to Include</Label>
                <div className="grid gap-2 md:grid-cols-3">
                  {allMetrics.map((metric) => (
                    <div key={metric} className="flex items-center space-x-2">
                      <Checkbox
                        id={metric}
                        checked={formData.metrics.includes(metric)}
                        onCheckedChange={() => handleMetricToggle(metric)}
                      />
                      <Label htmlFor={metric} className="text-sm capitalize">
                        {metric.replace(/_/g, " ")}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                !formData.title ||
                !formData.type ||
                !dateRange.from ||
                !dateRange.to ||
                formData.pages.length === 0 ||
                formData.metrics.length === 0
              }
            >
              Generate Report
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
