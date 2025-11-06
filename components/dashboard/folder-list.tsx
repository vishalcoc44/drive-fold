"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/hooks/use-toast"
import { Folder, ChevronRight, FolderOpen } from "lucide-react"

interface FolderItem {
  id: string
  name: string
  createdTime: string
}

interface FolderListProps {
  selectedFolder: string | null
  onSelectFolder: (folderId: string | null) => void
  refreshTrigger: number
}

export default function FolderList({ selectedFolder, onSelectFolder, refreshTrigger }: FolderListProps) {
  const [folders, setFolders] = useState<FolderItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    loadFolders()
  }, [refreshTrigger])

  const loadFolders = async () => {
    try {
      setIsLoading(true)
      const response = await fetch("/api/folders")
      
      if (response.ok) {
        const data = await response.json()
        setFolders(data.folders)
      } else {
        toast({
          title: "Error",
          description: "Failed to load folders",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load folders",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div>
        <div className="flex items-center justify-between mb-4">
          <Skeleton className="h-6 w-24" />
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="p-4 min-w-[160px]">
              <div className="flex flex-col items-center text-center gap-2">
                <Skeleton className="w-12 h-12 rounded-lg" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-16" />
              </div>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-semibold">Folders</h2>
          {folders.length > 0 && (
            <Badge variant="secondary">{folders.length}</Badge>
          )}
        </div>
        {selectedFolder && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onSelectFolder(null)}
            className="gap-1"
          >
            <ChevronRight className="h-4 w-4 rotate-180" />
            Back to All Files
          </Button>
        )}
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2">
        {folders.length === 0 ? (
          <Card className="p-6 text-center text-muted-foreground w-full">
            No folders yet. Create one to get started!
          </Card>
        ) : (
          folders.map((folder) => (
            <Card
              key={folder.id}
              className={`p-4 min-w-[160px] cursor-pointer transition-all hover:shadow-md ${
                selectedFolder === folder.id
                  ? "border-sky-500 bg-sky-50"
                  : ""
              }`}
              onClick={() => onSelectFolder(folder.id)}
            >
              <div className="flex flex-col items-center text-center gap-2">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center transition-all ${
                  selectedFolder === folder.id
                    ? "bg-gradient-to-br from-sky-500 to-blue-500 scale-110"
                    : "bg-gradient-to-br from-sky-100 to-blue-100 hover:scale-105"
                }`}>
                  {selectedFolder === folder.id ? (
                    <FolderOpen className="w-6 h-6 text-white" />
                  ) : (
                    <Folder className="w-6 h-6 text-sky-500" />
                  )}
                </div>
                <div className="w-full space-y-1">
                  <p className="font-medium text-sm truncate" title={folder.name}>{folder.name}</p>
                  <Badge variant="outline" className="text-xs">
                    {new Date(folder.createdTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </Badge>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
      
      <Separator className="my-6" />
    </div>
  )
}

