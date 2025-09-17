"use client"

import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Legend } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

interface ForecastComparisonChartProps {
  data: Array<{
    date: string
    actual: number
    arima: number
    lstm: number
    hybrid: number
  }>
  title?: string
  description?: string
}

const chartConfig = {
  actual: {
    label: "Actual",
    color: "hsl(var(--chart-1))",
  },
  arima: {
    label: "ARIMA",
    color: "hsl(var(--chart-2))",
  },
  lstm: {
    label: "LSTM",
    color: "hsl(var(--chart-3))",
  },
  hybrid: {
    label: "Hybrid",
    color: "hsl(var(--chart-4))",
  },
}

export function ForecastComparisonChart({
  data,
  title = "Model Comparison",
  description = "Comparing predictions from different models",
}: ForecastComparisonChartProps) {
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
              <Legend />

              <Line
                type="monotone"
                dataKey="actual"
                stroke={chartConfig.actual.color}
                strokeWidth={3}
                dot={{ fill: chartConfig.actual.color, strokeWidth: 2, r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="arima"
                stroke={chartConfig.arima.color}
                strokeWidth={2}
                strokeDasharray="8 4"
                dot={{ fill: chartConfig.arima.color, strokeWidth: 2, r: 3 }}
              />
              <Line
                type="monotone"
                dataKey="lstm"
                stroke={chartConfig.lstm.color}
                strokeWidth={2}
                strokeDasharray="12 6"
                dot={{ fill: chartConfig.lstm.color, strokeWidth: 2, r: 3 }}
              />
              <Line
                type="monotone"
                dataKey="hybrid"
                stroke={chartConfig.hybrid.color}
                strokeWidth={2}
                strokeDasharray="4 2"
                dot={{ fill: chartConfig.hybrid.color, strokeWidth: 2, r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
