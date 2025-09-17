"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { TrafficChart } from "@/components/charts/traffic-chart"
import { ForecastComparisonChart } from "@/components/charts/forecast-comparison-chart"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Brain, Target } from "lucide-react"

export default function ForecastsPage() {
  const [selectedPage, setSelectedPage] = useState<string>("/products/laptop")
  const [forecastDays, setForecastDays] = useState<string>("7")

  // Mock forecast data
  const mockForecastData = [
    {
      date: "2024-01-01",
      actual: 1200,
      predicted: 1180,
      confidence_upper: 1350,
      confidence_lower: 1050,
    },
    {
      date: "2024-01-02",
      actual: 1350,
      predicted: 1320,
      confidence_upper: 1480,
      confidence_lower: 1180,
    },
    {
      date: "2024-01-03",
      actual: 1100,
      predicted: 1150,
      confidence_upper: 1300,
      confidence_lower: 1000,
    },
    {
      date: "2024-01-04",
      actual: 1450,
      predicted: 1420,
      confidence_upper: 1580,
      confidence_lower: 1280,
    },
    {
      date: "2024-01-05",
      actual: 1600,
      predicted: 1580,
      confidence_upper: 1750,
      confidence_lower: 1430,
    },
  ]

  const mockComparisonData = [
    { date: "2024-01-01", actual: 1200, arima: 1180, lstm: 1220, hybrid: 1190 },
    { date: "2024-01-02", actual: 1350, arima: 1320, lstm: 1380, hybrid: 1340 },
    { date: "2024-01-03", actual: 1100, arima: 1150, lstm: 1080, hybrid: 1120 },
    { date: "2024-01-04", actual: 1450, arima: 1420, lstm: 1480, hybrid: 1440 },
    { date: "2024-01-05", actual: 1600, arima: 1580, lstm: 1620, hybrid: 1590 },
  ]

  const mockForecasts = [
    {
      page: "/products/laptop",
      model: "Hybrid",
      prediction: 2450,
      confidence: "94.2%",
      date: "2024-01-11",
      accuracy: "high",
    },
    {
      page: "/blog/tech-trends",
      model: "LSTM",
      prediction: 1230,
      confidence: "87.5%",
      date: "2024-01-11",
      accuracy: "medium",
    },
    {
      page: "/services/consulting",
      model: "ARIMA",
      prediction: 890,
      confidence: "91.3%",
      date: "2024-01-11",
      accuracy: "high",
    },
  ]

  return (
    <DashboardLayout
      title="Forecasts"
      description="View and analyze traffic predictions from your ML models"
      requiredRoles={["analyst", "manager", "admin"]}
    >
      <div className="space-y-6">
        {/* Controls */}
        <Card>
          <CardHeader>
            <CardTitle>Forecast Settings</CardTitle>
            <CardDescription>Configure your forecast view and generate new predictions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <label className="text-sm font-medium">Page</label>
                <Select value={selectedPage} onValueChange={setSelectedPage}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="/products/laptop">Products - Laptop</SelectItem>
                    <SelectItem value="/blog/tech-trends">Blog - Tech Trends</SelectItem>
                    <SelectItem value="/services/consulting">Services - Consulting</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Forecast Period</label>
                <Select value={forecastDays} onValueChange={setForecastDays}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7">Next 7 days</SelectItem>
                    <SelectItem value="14">Next 14 days</SelectItem>
                    <SelectItem value="30">Next 30 days</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end">
                <Button className="w-full">
                  <Brain className="mr-2 h-4 w-4" />
                  Generate Forecast
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Forecast Chart with Confidence Intervals */}
        <TrafficChart
          data={mockForecastData}
          title={`Traffic Forecast - ${selectedPage}`}
          description="Predicted traffic with confidence intervals"
          showPrediction={true}
          showConfidence={true}
        />

        {/* Model Comparison Chart */}
        <ForecastComparisonChart
          data={mockComparisonData}
          title="Model Performance Comparison"
          description="Compare predictions from different ML models"
        />

        {/* Recent Forecasts */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Forecasts</CardTitle>
            <CardDescription>Latest predictions from your active models</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockForecasts.map((forecast, index) => (
                <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Target className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{forecast.page}</p>
                      <p className="text-sm text-muted-foreground">
                        {forecast.prediction.toLocaleString()} views predicted for {forecast.date}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{forecast.model}</Badge>
                    <Badge variant={forecast.accuracy === "high" ? "default" : "secondary"}>
                      {forecast.confidence}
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
