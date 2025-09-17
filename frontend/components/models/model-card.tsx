"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Brain, MoreVertical, Play, Pause, Trash2, Settings, TrendingUp } from "lucide-react"
import type { MLModel } from "@/lib/api"

interface ModelCardProps {
  model: MLModel & {
    accuracy?: number
    last_trained?: string
    training_status?: "idle" | "training" | "completed" | "failed"
    training_progress?: number
  }
  onTrain?: (modelId: number) => void
  onDelete?: (modelId: number) => void
  onToggleActive?: (modelId: number) => void
}

export function ModelCard({ model, onTrain, onDelete, onToggleActive }: ModelCardProps) {
  const getModelTypeColor = (type: string) => {
    switch (type) {
      case "ARIMA":
        return "bg-blue-500"
      case "LSTM":
        return "bg-green-500"
      case "Hybrid":
        return "bg-purple-500"
      default:
        return "bg-gray-500"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "training":
        return "secondary"
      case "completed":
        return "default"
      case "failed":
        return "destructive"
      default:
        return "outline"
    }
  }

  return (
    <Card className={`transition-all hover:shadow-md ${model.is_active ? "ring-2 ring-primary/20" : ""}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${getModelTypeColor(model.model_type)}`}>
              <Brain className="h-4 w-4 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg">{model.name}</CardTitle>
              <CardDescription className="flex items-center gap-2">
                <Badge variant="outline">{model.model_type}</Badge>
                {model.is_active && <Badge variant="default">Active</Badge>}
              </CardDescription>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onTrain?.(model.id)}>
                <Play className="mr-2 h-4 w-4" />
                Retrain Model
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onToggleActive?.(model.id)}>
                {model.is_active ? (
                  <>
                    <Pause className="mr-2 h-4 w-4" />
                    Deactivate
                  </>
                ) : (
                  <>
                    <Play className="mr-2 h-4 w-4" />
                    Activate
                  </>
                )}
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Settings className="mr-2 h-4 w-4" />
                Configure
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDelete?.(model.id)} className="text-destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Training Status */}
        {model.training_status === "training" && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>Training Progress</span>
              <span>{model.training_progress || 0}%</span>
            </div>
            <Progress value={model.training_progress || 0} />
          </div>
        )}

        {/* Performance Metrics */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <div className="text-2xl font-bold text-primary">{model.accuracy || 0}%</div>
            <div className="text-xs text-muted-foreground">Accuracy</div>
          </div>
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <div className="text-2xl font-bold text-primary">{model.performance_metrics?.mae?.toFixed(2) || "N/A"}</div>
            <div className="text-xs text-muted-foreground">MAE</div>
          </div>
        </div>

        {/* Model Info */}
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Created:</span>
            <span>{new Date(model.created_at).toLocaleDateString()}</span>
          </div>
          {model.last_trained && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Last Trained:</span>
              <span>{new Date(model.last_trained).toLocaleDateString()}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-muted-foreground">Status:</span>
            <Badge variant={getStatusColor(model.training_status || "idle")}>{model.training_status || "idle"}</Badge>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 bg-transparent"
            onClick={() => onTrain?.(model.id)}
            disabled={model.training_status === "training"}
          >
            <TrendingUp className="mr-2 h-4 w-4" />
            {model.training_status === "training" ? "Training..." : "Train"}
          </Button>
          <Button variant="outline" size="sm" className="flex-1 bg-transparent">
            <Settings className="mr-2 h-4 w-4" />
            Configure
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
