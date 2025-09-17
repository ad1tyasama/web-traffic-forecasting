"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { ModelCard } from "@/components/models/model-card"
import { CreateModelDialog } from "@/components/models/create-model-dialog"
import { ModelPerformanceChart } from "@/components/charts/model-performance-chart"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Search, Brain, TrendingUp, AlertCircle } from "lucide-react"
import type { MLModel } from "@/lib/api"

export default function ModelsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [filterType, setFilterType] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")

  // Mock data - will be replaced with real API calls
  const mockModels: (MLModel & {
    accuracy: number
    last_trained: string
    training_status: "idle" | "training" | "completed" | "failed"
    training_progress?: number
  })[] = [
    {
      id: 1,
      name: "Homepage Traffic Predictor",
      model_type: "Hybrid",
      performance_metrics: { mae: 45.2, rmse: 67.8, mape: 8.5 },
      is_active: true,
      created_at: "2024-01-01T00:00:00Z",
      accuracy: 94.7,
      last_trained: "2024-01-10T00:00:00Z",
      training_status: "completed",
    },
    {
      id: 2,
      name: "Product Page Forecaster",
      model_type: "LSTM",
      performance_metrics: { mae: 52.1, rmse: 78.3, mape: 9.2 },
      is_active: true,
      created_at: "2024-01-02T00:00:00Z",
      accuracy: 92.1,
      last_trained: "2024-01-09T00:00:00Z",
      training_status: "completed",
    },
    {
      id: 3,
      name: "Blog Traffic Analyzer",
      model_type: "ARIMA",
      performance_metrics: { mae: 38.7, rmse: 58.9, mape: 7.1 },
      is_active: false,
      created_at: "2024-01-03T00:00:00Z",
      accuracy: 89.2,
      last_trained: "2024-01-08T00:00:00Z",
      training_status: "idle",
    },
    {
      id: 4,
      name: "Services Page Model",
      model_type: "LSTM",
      performance_metrics: { mae: 0, rmse: 0, mape: 0 },
      is_active: false,
      created_at: "2024-01-11T00:00:00Z",
      accuracy: 0,
      last_trained: "2024-01-11T00:00:00Z",
      training_status: "training",
      training_progress: 65,
    },
  ]

  const performanceData = mockModels
    .filter((model) => model.training_status === "completed")
    .map((model) => ({
      model_name: model.name,
      accuracy: model.accuracy,
      mae: model.performance_metrics.mae || 0,
      rmse: model.performance_metrics.rmse || 0,
    }))

  const filteredModels = mockModels.filter((model) => {
    const matchesSearch = model.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = filterType === "all" || model.model_type === filterType
    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "active" && model.is_active) ||
      (filterStatus === "inactive" && !model.is_active) ||
      (filterStatus === "training" && model.training_status === "training")

    return matchesSearch && matchesType && matchesStatus
  })

  const handleCreateModel = (modelData: any) => {
    console.log("Creating model:", modelData)
    // Here you would call the API to create the model
  }

  const handleTrainModel = (modelId: number) => {
    console.log("Training model:", modelId)
    // Here you would call the API to train the model
  }

  const handleDeleteModel = (modelId: number) => {
    console.log("Deleting model:", modelId)
    // Here you would call the API to delete the model
  }

  const handleToggleActive = (modelId: number) => {
    console.log("Toggling model active status:", modelId)
    // Here you would call the API to toggle model status
  }

  const activeModels = mockModels.filter((model) => model.is_active).length
  const trainingModels = mockModels.filter((model) => model.training_status === "training").length

  return (
    <DashboardLayout
      title="ML Models"
      description="Manage your machine learning models for traffic forecasting"
      requiredRoles={["analyst", "manager", "admin"]}
    >
      <div className="space-y-6">
        {/* Stats Overview */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Brain className="h-4 w-4 text-muted-foreground" />
                <div>
                  <div className="text-2xl font-bold">{mockModels.length}</div>
                  <div className="text-xs text-muted-foreground">Total Models</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-green-500" />
                <div>
                  <div className="text-2xl font-bold">{activeModels}</div>
                  <div className="text-xs text-muted-foreground">Active Models</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-orange-500" />
                <div>
                  <div className="text-2xl font-bold">{trainingModels}</div>
                  <div className="text-xs text-muted-foreground">Training</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                <div>
                  <div className="text-2xl font-bold">94.7%</div>
                  <div className="text-xs text-muted-foreground">Best Accuracy</div>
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
                <CardTitle>Model Management</CardTitle>
                <CardDescription>Create, train, and manage your forecasting models</CardDescription>
              </div>
              <CreateModelDialog onCreateModel={handleCreateModel} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search models..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8"
                  />
                </div>
              </div>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Model Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="ARIMA">ARIMA</SelectItem>
                  <SelectItem value="LSTM">LSTM</SelectItem>
                  <SelectItem value="Hybrid">Hybrid</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="training">Training</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Training Alert */}
        {trainingModels > 0 && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {trainingModels} model{trainingModels > 1 ? "s are" : " is"} currently training. Training may take several
              minutes to complete.
            </AlertDescription>
          </Alert>
        )}

        {/* Model Performance Chart */}
        {performanceData.length > 0 && (
          <ModelPerformanceChart
            data={performanceData}
            title="Model Performance Comparison"
            description="Accuracy comparison across your trained models"
          />
        )}

        {/* Models Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredModels.map((model) => (
            <ModelCard
              key={model.id}
              model={model}
              onTrain={handleTrainModel}
              onDelete={handleDeleteModel}
              onToggleActive={handleToggleActive}
            />
          ))}
        </div>

        {filteredModels.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center">
              <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No models found</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery || filterType !== "all" || filterStatus !== "all"
                  ? "Try adjusting your filters to see more models."
                  : "Get started by creating your first forecasting model."}
              </p>
              {!searchQuery && filterType === "all" && filterStatus === "all" && (
                <CreateModelDialog onCreateModel={handleCreateModel} />
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  )
}
