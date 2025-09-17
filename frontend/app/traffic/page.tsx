"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { TrafficChart } from "@/components/charts/traffic-chart"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Calendar, Search, TrendingUp, TrendingDown } from "lucide-react"

export default function TrafficPage() {
  const [selectedPage, setSelectedPage] = useState<string>("all")
  const [dateRange, setDateRange] = useState<string>("30")
  const [searchQuery, setSearchQuery] = useState<string>("")

  // Mock data - will be replaced with real API calls
  const mockTrafficData = [
    { date: "2024-01-01", actual: 1200 },
    { date: "2024-01-02", actual: 1350 },
    { date: "2024-01-03", actual: 1100 },
    { date: "2024-01-04", actual: 1450 },
    { date: "2024-01-05", actual: 1600 },
    { date: "2024-01-06", actual: 1750 },
    { date: "2024-01-07", actual: 1900 },
    { date: "2024-01-08", actual: 1650 },
    { date: "2024-01-09", actual: 1800 },
    { date: "2024-01-10", actual: 2000 },
  ]

  const mockPages = [
    { url: "/products/laptop", views: 45230, change: 12.5, trend: "up" },
    { url: "/blog/tech-trends", views: 32100, change: -3.2, trend: "down" },
    { url: "/services/consulting", views: 28900, change: 8.7, trend: "up" },
    { url: "/about", views: 15600, change: 2.1, trend: "up" },
    { url: "/contact", views: 12400, change: -1.5, trend: "down" },
  ]

  const filteredPages = mockPages.filter((page) => page.url.toLowerCase().includes(searchQuery.toLowerCase()))

  return (
    <DashboardLayout
      title="Traffic Data"
      description="Monitor and analyze web traffic patterns across your pages"
      requiredRoles={["analyst", "manager", "admin"]}
    >
      <div className="space-y-6">
        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle>Filters</CardTitle>
            <CardDescription>Customize your traffic data view</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-4">
              <div className="space-y-2">
                <Label htmlFor="page-select">Page</Label>
                <Select value={selectedPage} onValueChange={setSelectedPage}>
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

              <div className="space-y-2">
                <Label htmlFor="date-range">Date Range</Label>
                <Select value={dateRange} onValueChange={setDateRange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7">Last 7 days</SelectItem>
                    <SelectItem value="30">Last 30 days</SelectItem>
                    <SelectItem value="90">Last 90 days</SelectItem>
                    <SelectItem value="365">Last year</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="search">Search Pages</Label>
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="search"
                    placeholder="Search pages..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8"
                  />
                </div>
              </div>

              <div className="flex items-end">
                <Button className="w-full">
                  <Calendar className="mr-2 h-4 w-4" />
                  Apply Filters
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Traffic Chart */}
        <TrafficChart
          data={mockTrafficData}
          title={`Traffic Trends - ${selectedPage === "all" ? "All Pages" : selectedPage}`}
          description={`Daily page views for the last ${dateRange} days`}
        />

        {/* Page Performance Table */}
        <Card>
          <CardHeader>
            <CardTitle>Page Performance</CardTitle>
            <CardDescription>Top performing pages and their traffic metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredPages.map((page, index) => (
                <div key={page.url} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="text-sm font-medium text-muted-foreground">#{index + 1}</div>
                    <div>
                      <p className="font-medium">{page.url}</p>
                      <p className="text-sm text-muted-foreground">{page.views.toLocaleString()} views</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={page.trend === "up" ? "default" : "secondary"}>
                      {page.trend === "up" ? (
                        <TrendingUp className="mr-1 h-3 w-3" />
                      ) : (
                        <TrendingDown className="mr-1 h-3 w-3" />
                      )}
                      {Math.abs(page.change)}%
                    </Badge>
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
