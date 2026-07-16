import { create } from 'zustand'
import { Tool } from '../constants/tools'

export interface UploadedFile {
  id: string
  name: string
  size: number
  type: string
  file: File
  preview?: string
}

export interface ProcessingResult {
  name: string
  url: string
  size: number
  splitResults?: Uint8Array[]
}

export type ErrorType =
  | 'invalid_format'
  | 'file_too_large'
  | 'file_corrupted'
  | 'empty_file'
  | 'password_required'
  | 'processing_error'
  | 'network_error'
  | 'unknown'

export interface ProcessingError {
  type: ErrorType
  title: string
  description: string
  suggestions: string[]
  canRetry: boolean
}

export const getErrorInfo = (type: ErrorType): ProcessingError => {
  switch (type) {
    case 'invalid_format':
      return {
        type,
        title: '文件格式不支持',
        description: '上传的文件不是有效的PDF格式，请检查文件后缀名',
        suggestions: ['确认文件后缀为 .pdf', '检查文件是否已损坏', '尝试用其他PDF阅读器打开验证'],
        canRetry: true
      }
    case 'file_too_large':
      return {
        type,
        title: '文件超出大小限制',
        description: '上传的文件超过了最大限制（100MB）',
        suggestions: ['压缩PDF文件后再上传', '将大文件拆分为多个小文件'],
        canRetry: false
      }
    case 'file_corrupted':
      return {
        type,
        title: '文件已损坏',
        description: 'PDF文件结构损坏，无法正常解析',
        suggestions: ['重新下载或获取原始文件', '检查文件传输过程是否完整'],
        canRetry: false
      }
    case 'empty_file':
      return {
        type,
        title: '文件为空',
        description: '上传的文件没有任何内容',
        suggestions: ['确认文件是否正确生成', '检查文件中是否有内容', '重新生成PDF文件'],
        canRetry: false
      }
    case 'password_required':
      return {
        type,
        title: '需要密码',
        description: '请输入密码以进行加密操作',
        suggestions: ['在选项中输入PDF密码', '确认密码输入是否正确'],
        canRetry: true
      }
    case 'processing_error':
      return {
        type,
        title: '处理过程出错',
        description: '文件处理过程中发生未知错误',
        suggestions: ['重新上传文件再试一次', '刷新页面后重试', '尝试使用其他工具处理'],
        canRetry: true
      }
    case 'network_error':
      return {
        type,
        title: '网络连接失败',
        description: '处理过程中网络连接中断',
        suggestions: ['检查网络连接状态', '刷新页面后重试', '稍后再试'],
        canRetry: true
      }
    default:
      return {
        type: 'unknown',
        title: '处理失败',
        description: '发生未知错误，请重试',
        suggestions: ['刷新页面后重试', '检查浏览器是否最新版本'],
        canRetry: true
      }
  }
}

export const detectFileError = (file: File): ErrorType | null => {
  if (file.size === 0) return 'empty_file'
  if (file.size > 100 * 1024 * 1024) return 'file_too_large'
  return null
}

export interface Rating {
  id: string
  star: number
  createdAt: number
}

type ProcessingStatus = 'idle' | 'processing' | 'done' | 'error' | 'show_ad'

interface AppState {
  currentTool: Tool | null
  files: UploadedFile[]
  status: ProcessingStatus
  progress: number
  result: ProcessingResult | null
  error: ProcessingError | null
  
  ratings: Rating[]
  showDanmaku: boolean
  showRatingModal: boolean
  
  setCurrentTool: (tool: Tool | null) => void
  addFiles: (files: UploadedFile[]) => void
  removeFile: (id: string) => void
  clearFiles: () => void
  setStatus: (status: ProcessingStatus) => void
  setProgress: (progress: number) => void
  setResult: (result: ProcessingResult | null) => void
  setError: (error: ProcessingError | null) => void
  reset: () => void
  
  addRating: (star: number) => void
  setShowDanmaku: (show: boolean) => void
  setShowRatingModal: (show: boolean) => void
  loadRatings: () => void
  getAverageRating: () => number
}

const mockRatings: Rating[] = [
  { id: '1', star: 5, createdAt: Date.now() - 86400000 * 2 },
  { id: '2', star: 5, createdAt: Date.now() - 86400000 },
  { id: '3', star: 4, createdAt: Date.now() - 86400000 * 3 },
  { id: '4', star: 5, createdAt: Date.now() - 86400000 * 4 },
  { id: '5', star: 4, createdAt: Date.now() - 86400000 * 5 },
  { id: '6', star: 5, createdAt: Date.now() - 86400000 * 6 },
  { id: '7', star: 4, createdAt: Date.now() - 86400000 * 7 },
  { id: '8', star: 5, createdAt: Date.now() - 86400000 * 8 },
]

export const useStore = create<AppState>((set, get) => ({
  currentTool: null,
  files: [],
  status: 'idle',
  progress: 0,
  result: null,
  error: null,
  
  ratings: [],
  showDanmaku: true,
  showRatingModal: false,
  
  setCurrentTool: (tool) => set({ currentTool: tool }),
  
  addFiles: (newFiles) => set((state) => ({
    files: [...state.files, ...newFiles]
  })),
  
  removeFile: (id) => set((state) => ({
    files: state.files.filter(f => f.id !== id)
  })),
  
  clearFiles: () => set({ files: [] }),
  
  setStatus: (status) => set({ status }),
  
  setProgress: (progress) => set({ progress }),
  
  setResult: (result) => set({ result }),
  
  setError: (error) => set({ error }),
  
  reset: () => set({
    files: [],
    status: 'idle',
    progress: 0,
    result: null,
    error: null
  }),
  
  addRating: (star) => set((state) => {
    const newRating: Rating = {
      id: Math.random().toString(36).substring(2, 9),
      star,
      createdAt: Date.now()
    }
    const updatedRatings = [newRating, ...state.ratings]
    localStorage.setItem('pdf-toolkit-ratings', JSON.stringify(updatedRatings))
    return { ratings: updatedRatings }
  }),
  
  setShowDanmaku: (show) => set({ showDanmaku: show }),
  
  setShowRatingModal: (show) => set({ showRatingModal: show }),
  
  loadRatings: () => {
    const saved = localStorage.getItem('pdf-toolkit-ratings')
    if (saved) {
      try {
        set({ ratings: JSON.parse(saved) })
        return
      } catch {
        // ignore
      }
    }
    set({ ratings: mockRatings })
    localStorage.setItem('pdf-toolkit-ratings', JSON.stringify(mockRatings))
  },
  
  getAverageRating: () => {
    const { ratings } = get()
    const validRatings = ratings.filter(r => r.star >= 3)
    if (validRatings.length === 0) return 0
    const sum = validRatings.reduce((acc, r) => acc + r.star, 0)
    return Math.round(sum / validRatings.length * 10) / 10
  }
}))