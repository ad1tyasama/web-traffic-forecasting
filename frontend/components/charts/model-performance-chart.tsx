"use client"

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, CartesianGrid } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

interface ModelPerformanceChartProps {
  data: Array<{
    model_name: string
    accuracy: number
    mae: number
    rmse: number
  }>
  title?: string
  description?: string
  metric?: "accuracy" | "mae" | "rmse"
}

const chartConfig = {
  accuracy: {
    label: "Accuracy (%)",
    color: "hsl(var(--chart-1))",
  },
  mae: {
    label: "Mean Absolute Error",
    color: "hsl(var(--chart-2))",
  },
  rmse: {
    label: "Root Mean Square Error",
    color: "hsl(var(--chart-3))",
  },
}

export function ModelPerformanceChart({
  data,
  title = "Model Performance",
  description = "Comparison of model accuracy metrics",
  metric = "accuracy",
}: ModelPerformanceChartProps) {
  const formatValue = (value: number) => {
    if (metric === "accuracy") {
      return `${value.toFixed(1)}%`
    }
    return value.toFixed(2)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="model_name" className="text-xs" />
              <YAxis className="text-xs" tickFormatter={formatValue} />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value, name) => [formatValue(value as number), chartConfig[metric]?.label || name]}
                  />
                }
              />
              <Bar dataKey={metric} fill={chartConfig[metric].color} radius={[4, 4, 0, 0]} className="fill-primary" />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
