"use client"

import { useState, useCallback } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Upload, FileText, CheckCircle, AlertCircle, X } from "lucide-react"
import { useDropzone } from "react-dropzone"

interface UploadedFile {
  name: string
  size: number
  status: "uploading" | "success" | "error"
  progress: number
  error?: string
}

export default function UploadPage() {
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [isUploading, setIsUploading] = useState(false)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newFiles = acceptedFiles.map((file) => ({
      name: file.name,
      size: file.size,
      status: "uploading" as const,
      progress: 0,
    }))

    setFiles((prev) => [...prev, ...newFiles])
    setIsUploading(true)

    // Simulate upload process
    newFiles.forEach((file, index) => {
      const interval = setInterval(() => {
        setFiles((prev) =>
          prev.map((f) => {
            if (f.name === file.name) {
              const newProgress = Math.min(f.progress + 10, 100)
              if (newProgress === 100) {
                clearInterval(interval)
                return {
                  ...f,
                  progress: 100,
                  status: Math.random() > 0.2 ? "success" : "error",
                  error: Math.random() > 0.2 ? undefined : "Invalid CSV format",
                }
              }
              return { ...f, progress: newProgress }
            }
            return f
          }),
        )
      }, 200)
    })

    setTimeout(() => setIsUploading(false), 3000)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "text/csv": [".csv"],
      "application/vnd.ms-excel": [".xls"],
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
    },
    multiple: true,
  })

  const removeFile = (fileName: string) => {
    setFiles((prev) => prev.filter((f) => f.name !== fileName))
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  return (
    <DashboardLayout
      title="Data Upload"
      description="Import traffic data from CSV files to train your forecasting models"
      requiredRoles={["analyst", "admin"]}
    >
      <div className="space-y-6">
        {/* Upload Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>Upload Requirements</CardTitle>
            <CardDescription>Please ensure your CSV files meet the following requirements</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <h4 className="font-medium mb-2">Required Columns:</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• page_url (string)</li>
                  <li>• date (YYYY-MM-DD format)</li>
                  <li>• views (integer)</li>
                  <li>• unique_visitors (integer)</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium mb-2">Optional Columns:</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• bounce_rate (decimal)</li>
                  <li>• avg_session_duration (seconds)</li>
                  <li>• conversion_rate (decimal)</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* File Upload Area */}
        <Card>
          <CardHeader>
            <CardTitle>Upload Files</CardTitle>
            <CardDescription>Drag and drop your CSV files or click to browse</CardDescription>
          </CardHeader>
          <CardContent>
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                isDragActive ? "border-primary bg-primary/5" : "border-muted-foreground/25 hover:border-primary/50"
              }`}
            >
              <input {...getInputProps()} />
              <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              {isDragActive ? (
                <p className="text-lg">Drop the files here...</p>
              ) : (
                <div>
                  <p className="text-lg mb-2">Drag & drop CSV files here, or click to select</p>
                  <p className="text-sm text-muted-foreground">Supports CSV, XLS, and XLSX files</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Upload Progress */}
        {files.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Upload Progress</CardTitle>
              <CardDescription>Track the status of your file uploads</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {files.map((file) => (
                  <div key={file.name} className="flex items-center gap-4 p-4 border rounded-lg">
                    <div className="flex-shrink-0">
                      <FileText className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-sm font-medium truncate">{file.name}</p>
                        <div className="flex items-center gap-2">
                          {file.status === "success" && <CheckCircle className="h-4 w-4 text-green-500" />}
                          {file.status === "error" && <AlertCircle className="h-4 w-4 text-red-500" />}
                          <Button variant="ghost" size="sm" onClick={() => removeFile(file.name)}>
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 mb-2">
                        <Progress value={file.progress} className="flex-1" />
                        <span className="text-xs text-muted-foreground">{file.progress}%</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">{formatFileSize(file.size)}</span>
                        <Badge
                          variant={
                            file.status === "success"
                              ? "default"
                              : file.status === "error"
                                ? "destructive"
                                : "secondary"
                          }
                        >
                          {file.status}
                        </Badge>
                      </div>
                      {file.error && (
                        <Alert variant="destructive" className="mt-2">
                          <AlertDescription>{file.error}</AlertDescription>
                        </Alert>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recent Uploads */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Uploads</CardTitle>
            <CardDescription>History of your recent data imports</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { name: "traffic_data_2024_01.csv", date: "2024-01-10", records: 1250, status: "success" },
                { name: "analytics_export.csv", date: "2024-01-09", records: 890, status: "success" },
                { name: "page_views_december.csv", date: "2024-01-08", records: 2100, status: "success" },
              ].map((upload, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">{upload.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {upload.records.toLocaleString()} records • {upload.date}
                      </p>
                    </div>
                  </div>
                  <Badge variant="default">Success</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
