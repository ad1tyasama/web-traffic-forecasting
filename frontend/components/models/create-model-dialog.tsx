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
import { Badge } from "@/components/ui/badge"
import { Plus, Brain, TrendingUp, Zap } from "lucide-react"

interface CreateModelDialogProps {
  onCreateModel?: (modelData: {
    name: string
    model_type: string
    description: string
    page_url: string
    parameters: Record<string, any>
  }) => void
}

export function CreateModelDialog({ onCreateModel }: CreateModelDialogProps) {
  const [open, setOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    model_type: "",
    description: "",
    page_url: "",
    parameters: {},
  })

  const modelTypes = [
    {
      type: "ARIMA",
      name: "ARIMA Model",
      description: "Auto-Regressive Integrated Moving Average for time series forecasting",
      icon: TrendingUp,
      color: "bg-blue-500",
      pros: ["Good for linear trends", "Fast training", "Interpretable results"],
      cons: ["Limited with non-linear patterns", "Requires stationary data"],
    },
    {
      type: "LSTM",
      name: "LSTM Neural Network",
      description: "Long Short-Term Memory network for complex pattern recognition",
      icon: Brain,
      color: "bg-green-500",
      pros: ["Handles non-linear patterns", "Good for complex seasonality", "Learns from long sequences"],
      cons: ["Requires more data", "Longer training time", "Less interpretable"],
    },
    {
      type: "Hybrid",
      name: "Hybrid Model",
      description: "Combines ARIMA and LSTM for optimal performance",
      icon: Zap,
      color: "bg-purple-500",
      pros: ["Best of both worlds", "Highest accuracy", "Robust predictions"],
      cons: ["Most complex", "Longest training time", "Requires tuning"],
    },
  ]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onCreateModel?.(formData)
    setOpen(false)
    setFormData({
      name: "",
      model_type: "",
      description: "",
      page_url: "",
      parameters: {},
    })
  }

  const selectedModelType = modelTypes.find((m) => m.type === formData.model_type)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Create New Model
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New ML Model</DialogTitle>
          <DialogDescription>
            Configure a new machine learning model for traffic forecasting. Choose the model type that best fits your
            data patterns.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Model Type Selection */}
          <div className="space-y-4">
            <Label className="text-base font-medium">Select Model Type</Label>
            <div className="grid gap-4 md:grid-cols-3">
              {modelTypes.map((model) => {
                const Icon = model.icon
                return (
                  <Card
                    key={model.type}
                    className={`cursor-pointer transition-all hover:shadow-md ${
                      formData.model_type === model.type ? "ring-2 ring-primary" : ""
                    }`}
                    onClick={() => setFormData({ ...formData, model_type: model.type })}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${model.color}`}>
                          <Icon className="h-4 w-4 text-white" />
                        </div>
                        <div>
                          <CardTitle className="text-sm">{model.name}</CardTitle>
                          <Badge variant="outline" className="text-xs">
                            {model.type}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <CardDescription className="text-xs">{model.description}</CardDescription>
                      <div className="space-y-2">
                        <div>
                          <div className="text-xs font-medium text-green-600 mb-1">Pros:</div>
                          <ul className="text-xs text-muted-foreground space-y-1">
                            {model.pros.map((pro, index) => (
                              <li key={index}>• {pro}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <div className="text-xs font-medium text-orange-600 mb-1">Cons:</div>
                          <ul className="text-xs text-muted-foreground space-y-1">
                            {model.cons.map((con, index) => (
                              <li key={index}>• {con}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>

          {/* Model Configuration */}
          {formData.model_type && (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Model Name</Label>
                <Input
                  id="name"
                  placeholder="e.g., Homepage Traffic Predictor"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="page_url">Target Page URL</Label>
                <Select
                  value={formData.page_url}
                  onValueChange={(value) => setFormData({ ...formData, page_url: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select page to forecast" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="/products/laptop">Products - Laptop</SelectItem>
                    <SelectItem value="/blog/tech-trends">Blog - Tech Trends</SelectItem>
                    <SelectItem value="/services/consulting">Services - Consulting</SelectItem>
                    <SelectItem value="/about">About Page</SelectItem>
                    <SelectItem value="all">All Pages Combined</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  placeholder="Describe the purpose and expected use of this model..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                />
              </div>
            </div>
          )}

          {/* Model-specific Parameters */}
          {selectedModelType && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Advanced Configuration</CardTitle>
                <CardDescription>
                  Fine-tune parameters for your {selectedModelType.name}. Default values are recommended for most use
                  cases.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {formData.model_type === "ARIMA" && (
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                      <Label>AR Order (p)</Label>
                      <Input type="number" placeholder="5" min="1" max="10" />
                    </div>
                    <div className="space-y-2">
                      <Label>Differencing (d)</Label>
                      <Input type="number" placeholder="1" min="0" max="2" />
                    </div>
                    <div className="space-y-2">
                      <Label>MA Order (q)</Label>
                      <Input type="number" placeholder="0" min="0" max="5" />
                    </div>
                  </div>
                )}

                {formData.model_type === "LSTM" && (
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Hidden Units</Label>
                      <Input type="number" placeholder="50" min="10" max="200" />
                    </div>
                    <div className="space-y-2">
                      <Label>Sequence Length</Label>
                      <Input type="number" placeholder="30" min="7" max="90" />
                    </div>
                    <div className="space-y-2">
                      <Label>Learning Rate</Label>
                      <Input type="number" placeholder="0.001" step="0.001" min="0.0001" max="0.1" />
                    </div>
                    <div className="space-y-2">
                      <Label>Epochs</Label>
                      <Input type="number" placeholder="100" min="10" max="500" />
                    </div>
                  </div>
                )}

                {formData.model_type === "Hybrid" && (
                  <div className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label>ARIMA Weight</Label>
                        <Input type="number" placeholder="0.3" step="0.1" min="0" max="1" />
                      </div>
                      <div className="space-y-2">
                        <Label>LSTM Weight</Label>
                        <Input type="number" placeholder="0.7" step="0.1" min="0" max="1" />
                      </div>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Weights should sum to 1.0. Higher LSTM weight emphasizes non-linear patterns.
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!formData.name || !formData.model_type || !formData.page_url}>
              Create Model
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
