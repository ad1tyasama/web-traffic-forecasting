"use client"

import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, CartesianGrid } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

interface TrafficChartProps {
  data: Array<{
    date: string
    actual: number
    predicted?: number
    confidence_upper?: number
    confidence_lower?: number
  }>
  title?: string
  description?: string
  showPrediction?: boolean
  showConfidence?: boolean
}

const chartConfig = {
  actual: {
    label: "Actual Views",
    color: "hsl(var(--chart-1))",
  },
  predicted: {
    label: "Predicted Views",
    color: "hsl(var(--chart-2))",
  },
  confidence_upper: {
    label: "Upper Confidence",
    color: "hsl(var(--chart-3))",
  },
  confidence_lower: {
    label: "Lower Confidence",
    color: "hsl(var(--chart-3))",
  },
}

export function TrafficChart({
  data,
  title = "Traffic Trends",
  description = "Daily page views over time",
  showPrediction = false,
  showConfidence = false,
}: TrafficChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="date"
                tickFormatter={(value) => new Date(value).toLocaleDateString()}
                className="text-xs"
              />
              <YAxis className="text-xs" />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    labelFormatter={(value) => new Date(value).toLocaleDateString()}
                    formatter={(value, name) => [
                      typeof value === "number" ? value.toLocaleString() : value,
                      chartConfig[name as keyof typeof chartConfig]?.label || name,
                    ]}
                  />
                }
              />

              {/* Confidence interval area (if enabled) */}
              {showConfidence && (
                <>
                  <Line
                    type="monotone"
                    dataKey="confidence_upper"
                    stroke={chartConfig.confidence_upper.color}
                    strokeDasharray="5 5"
                    strokeWidth={1}
                    dot={false}
                    opacity={0.5}
                  />
                  <Line
                    type="monotone"
                    dataKey="confidence_lower"
                    stroke={chartConfig.confidence_lower.color}
                    strokeDasharray="5 5"
                    strokeWidth={1}
                    dot={false}
                    opacity={0.5}
                  />
                </>
              )}

              {/* Actual traffic line */}
              <Line
                type="monotone"
                dataKey="actual"
                stroke={chartConfig.actual.color}
                strokeWidth={2}
                dot={{ fill: chartConfig.actual.color, strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6 }}
              />

              {/* Predicted traffic line (if enabled) */}
              {showPrediction && (
                <Line
                  type="monotone"
                  dataKey="predicted"
                  stroke={chartConfig.predicted.color}
                  strokeWidth={2}
                  strokeDasharray="8 4"
                  dot={{ fill: chartConfig.predicted.color, strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6 }}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
