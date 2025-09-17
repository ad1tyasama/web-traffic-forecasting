"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { FileText, Download, Share, MoreVertical, Calendar, TrendingUp } from "lucide-react"

interface ReportCardProps {
  report: {
    id: number
    title: string
    description: string
    type: "traffic" | "forecast" | "performance" | "summary"
    status: "generating" | "completed" | "failed"
    created_at: string
    date_range: {
      start: string
      end: string
    }
    metrics?: {
      total_views: number
      pages_analyzed: number
      accuracy_score?: number
    }
  }
  onDownload?: (reportId: number) => void
  onShare?: (reportId: number) => void
  onDelete?: (reportId: number) => void
}

export function ReportCard({ report, onDownload, onShare, onDelete }: ReportCardProps) {
  const getTypeColor = (type: string) => {
    switch (type) {
      case "traffic":
        return "bg-blue-500"
      case "forecast":
        return "bg-green-500"
      case "performance":
        return "bg-purple-500"
      case "summary":
        return "bg-orange-500"
      default:
        return "bg-gray-500"
    }
  }

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "completed":
        return "default"
      case "generating":
        return "secondary"
      case "failed":
        return "destructive"
      default:
        return "outline"
    }
  }

  const formatDateRange = (start: string, end: string) => {
    const startDate = new Date(start).toLocaleDateString()
    const endDate = new Date(end).toLocaleDateString()
    return `${startDate} - ${endDate}`
  }

  return (
    <Card className="transition-all hover:shadow-md">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${getTypeColor(report.type)}`}>
              <FileText className="h-4 w-4 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg">{report.title}</CardTitle>
              <CardDescription className="flex items-center gap-2">
                <Badge variant="outline" className="capitalize">
                  {report.type}
                </Badge>
                <Badge variant={getStatusVariant(report.status)}>{report.status}</Badge>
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
              {report.status === "completed" && (
                <>
                  <DropdownMenuItem onClick={() => onDownload?.(report.id)}>
                    <Download className="mr-2 h-4 w-4" />
                    Download PDF
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onShare?.(report.id)}>
                    <Share className="mr-2 h-4 w-4" />
                    Share Report
                  </DropdownMenuItem>
                </>
              )}
              <DropdownMenuItem onClick={() => onDelete?.(report.id)} className="text-destructive">
                <FileText className="mr-2 h-4 w-4" />
                Delete Report
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">{report.description}</p>

        {/* Report Metrics */}
        {report.metrics && report.status === "completed" && (
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 bg-muted/50 rounded-lg">
              <div className="text-lg font-bold text-primary">
                {report.metrics.total_views?.toLocaleString() || "N/A"}
              </div>
              <div className="text-xs text-muted-foreground">Total Views</div>
            </div>
            <div className="text-center p-3 bg-muted/50 rounded-lg">
              <div className="text-lg font-bold text-primary">{report.metrics.pages_analyzed || "N/A"}</div>
              <div className="text-xs text-muted-foreground">Pages Analyzed</div>
            </div>
          </div>
        )}

        {/* Report Details */}
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>{formatDateRange(report.date_range.start, report.date_range.end)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Created:</span>
            <span>{new Date(report.created_at).toLocaleDateString()}</span>
          </div>
          {report.metrics?.accuracy_score && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Accuracy:</span>
              <span className="font-medium">{report.metrics.accuracy_score}%</span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          {report.status === "completed" ? (
            <>
              <Button
                variant="outline"
                size="sm"
                className="flex-1 bg-transparent"
                onClick={() => onDownload?.(report.id)}
              >
                <Download className="mr-2 h-4 w-4" />
                Download
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex-1 bg-transparent"
                onClick={() => onShare?.(report.id)}
              >
                <Share className="mr-2 h-4 w-4" />
                Share
              </Button>
            </>
          ) : report.status === "generating" ? (
            <Button variant="outline" size="sm" className="w-full bg-transparent" disabled>
              <TrendingUp className="mr-2 h-4 w-4 animate-pulse" />
              Generating...
            </Button>
          ) : (
            <Button variant="outline" size="sm" className="w-full bg-transparent" disabled>
              <FileText className="mr-2 h-4 w-4" />
              Failed to Generate
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
