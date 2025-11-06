"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useToast } from "@/hooks/use-toast"
import { formatFileSize, formatDate } from "@/lib/utils"
import { Download, Eye, Trash2, Image as ImageIcon, FileImage, Calendar, HardDrive } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface FileItem {
  id: string
  name: string
  mimeType: string
  size?: string
  createdTime: string
  thumbnailLink?: string
  webViewLink?: string
  webContentLink?: string
}

interface FileGridProps {
  folderId: string | null
  refreshTrigger: number
}

export default function FileGrid({ folderId, refreshTrigger }: FileGridProps) {
  const [files, setFiles] = useState<FileItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedFile, setSelectedFile] = useState<FileItem | null>(null)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    loadFiles()
  }, [folderId, refreshTrigger])

  const loadFiles = async () => {
    try {
      setIsLoading(true)
      const url = folderId
        ? `/api/files?folderId=${folderId}`
        : "/api/files"
      
      const response = await fetch(url)
      
      if (response.ok) {
        const data = await response.json()
        // Filter only image files
        const imageFiles = data.files.filter((file: FileItem) =>
          file.mimeType.startsWith('image/')
        )
        setFiles(imageFiles)
      } else {
        toast({
          title: "Error",
          description: "Failed to load files",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load files",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleDownload = async (file: FileItem) => {
    try {
      const response = await fetch(`/api/files/download/${file.id}`)
      
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = file.name
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
        
        toast({
          title: "Success",
          description: "File downloaded successfully",
        })
      } else {
        toast({
          title: "Error",
          description: "Failed to download file",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to download file",
        variant: "destructive",
      })
    }
  }

  const handleDelete = async (file: FileItem) => {
    if (!confirm(`Are you sure you want to delete "${file.name}"?`)) {
      return
    }

    try {
      const response = await fetch(`/api/files/delete/${file.id}`, {
        method: "DELETE",
      })
      
      if (response.ok) {
        toast({
          title: "Success",
          description: "File deleted successfully",
        })
        loadFiles()
      } else {
        toast({
          title: "Error",
          description: "Failed to delete file",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete file",
        variant: "destructive",
      })
    }
  }

  const handleView = (file: FileItem) => {
    setSelectedFile(file)
    setViewDialogOpen(true)
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="overflow-hidden">
            <Skeleton className="aspect-square w-full" />
            <div className="p-3 space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <TooltipProvider>
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-semibold">Images</h2>
            {files.length > 0 && (
              <Badge variant="secondary">{files.length} {files.length === 1 ? 'file' : 'files'}</Badge>
            )}
          </div>
        </div>
        
        {files.length === 0 ? (
          <Card className="p-12 text-center">
            <ImageIcon className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              No images yet. Upload some to get started!
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {files.map((file) => (
              <Card key={file.id} className="overflow-hidden group hover:shadow-lg transition-shadow">
                <div className="aspect-square bg-gray-100 relative overflow-hidden flex items-center justify-center">
                  <img
                    src={`/api/files/preview/${file.id}`}
                    alt={file.name}
                    className="w-full h-full object-cover absolute inset-0"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleView(file)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>View</TooltipContent>
                    </Tooltip>
                    
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleDownload(file)}
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Download</TooltipContent>
                    </Tooltip>
                    
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDelete(file)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Delete</TooltipContent>
                    </Tooltip>
                  </div>
                </div>
                <div className="p-3 space-y-2">
                  <p className="font-medium text-sm truncate" title={file.name}>{file.name}</p>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="outline" className="text-xs">
                      <HardDrive className="h-3 w-3 mr-1" />
                      {file.size ? formatFileSize(parseInt(file.size)) : 'N/A'}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      <Calendar className="h-3 w-3 mr-1" />
                      {new Date(file.createdTime).toLocaleDateString()}
                    </Badge>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* View Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>{selectedFile?.name}</DialogTitle>
            <DialogDescription>
              {selectedFile?.size ? formatFileSize(parseInt(selectedFile.size)) : 'N/A'} • 
              {selectedFile && formatDate(selectedFile.createdTime)}
            </DialogDescription>
          </DialogHeader>
          {selectedFile && (
            <div className="max-h-[70vh] overflow-auto flex items-center justify-center bg-gray-50 rounded-lg">
              <img
                src={`/api/files/preview/${selectedFile.id}`}
                alt={selectedFile.name}
                className="max-w-full max-h-[70vh] object-contain"
              />
            </div>
          )}
          <div className="flex gap-2 justify-end">
            <Button
              variant="outline"
              onClick={() => setViewDialogOpen(false)}
            >
              Close
            </Button>
            <Button
              onClick={() => selectedFile && handleDownload(selectedFile)}
              className="bg-gradient-to-r from-sky-500 to-blue-500"
            >
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}

