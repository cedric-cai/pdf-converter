import { useCallback, useState } from 'react'
import { useStore, UploadedFile } from './useStore'

export function useFileHandler() {
  const { addFiles, removeFile, clearFiles } = useStore()
  const [isDragging, setIsDragging] = useState(false)

  const generateId = () => Math.random().toString(36).substring(2, 9)

  const processFiles = useCallback((fileList: FileList | File[]) => {
    const files = Array.from(fileList)
    const validFiles: UploadedFile[] = []

    files.forEach((file) => {
      if (file.type === 'application/pdf' || 
          file.name.endsWith('.pdf') ||
          file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
          file.name.endsWith('.docx') ||
          file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
          file.name.endsWith('.xlsx')) {
        
        const uploadedFile: UploadedFile = {
          id: generateId(),
          name: file.name,
          size: file.size,
          type: file.type,
          file: file,
          preview: undefined
        }
        validFiles.push(uploadedFile)
      }
    })

    if (validFiles.length > 0) {
      addFiles(validFiles)
    }

    return validFiles.length
  }, [addFiles])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const files = e.dataTransfer.files
    if (files.length > 0) {
      processFiles(files)
    }
  }, [processFiles])

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      processFiles(files)
    }
  }, [processFiles])

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return {
    isDragging,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleFileSelect,
    removeFile,
    clearFiles,
    formatFileSize
  }
}
