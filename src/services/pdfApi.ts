/**
 * PDF处理API服务
 * 调用Python后端进行PDF转换处理
 */

// 后端API地址配置 - 支持环境变量
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

// API端点配置
const API_ENDPOINTS = {
  pdfToWord: '/api/pdf-to-word',
  pdfToExcel: '/api/pdf-to-excel',
  pdfToImages: '/api/pdf-to-images',
  pdfToMarkdown: '/api/pdf-to-markdown',
  wordToMarkdown: '/api/word-to-markdown',
  excelToMarkdown: '/api/excel-to-markdown',
  merge: '/api/merge',
  split: '/api/split',
  compress: '/api/compress',
  rotate: '/api/rotate',
  health: '/health'
}

/**
 * 通用文件上传处理函数
 */
async function uploadFile(
  endpoint: string,
  file: File,
  options?: Record<string, string | number>
): Promise<Response> {
  const formData = new FormData()
  formData.append('file', file)

  // 添加额外选项
  if (options) {
    for (const [key, value] of Object.entries(options)) {
      formData.append(key, String(value))
    }
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: 'POST',
    body: formData
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || '处理失败')
  }

  return response
}

/**
 * 上传多个文件
 */
async function uploadFiles(
  endpoint: string,
  files: File[]
): Promise<Response> {
  const formData = new FormData()
  files.forEach((file) => {
    formData.append('files', file)
  })

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: 'POST',
    body: formData
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || '处理失败')
  }

  return response
}

/**
 * 下载处理后的文件
 */
async function downloadResult(response: Response, defaultFilename: string): Promise<void> {
  const blob = await response.blob()
  const url = URL.createObjectURL(blob)

  // 尝试从响应头获取文件名
  const contentDisposition = response.headers.get('content-disposition')
  let filename = defaultFilename
  if (contentDisposition) {
    const match = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/)
    if (match && match[1]) {
      filename = match[1].replace(/['"]/g, '')
    }
  }

  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

// ==================== 具体API函数 ====================

/**
 * PDF转Word
 */
export async function convertPdfToWord(
  file: File,
  pages?: string // 可选页码范围如 "1-5,7,10-15"
): Promise<{ url: string; name: string; size: number }> {
  const options: Record<string, string> = {}
  if (pages) {
    options.pages = pages
  }

  const response = await uploadFile(API_ENDPOINTS.pdfToWord, file, options)
  const blob = await response.blob()
  const url = URL.createObjectURL(blob)
  const filename = `converted_${file.name.replace('.pdf', '.docx')}`
  
  return { url, name: filename, size: blob.size }
}

/**
 * PDF转图片
 */
export async function convertPdfToImages(
  file: File,
  dpi: number = 150,
  format: string = 'png'
): Promise<{ pageCount: number; images: string[] }> {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('dpi', String(dpi))
  formData.append('format', format)

  const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.pdfToImages}`, {
    method: 'POST',
    body: formData
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || '转换失败')
  }

  return await response.json()
}

/**
 * 合并多个PDF
 */
export async function mergePdfs(files: File[]): Promise<void> {
  if (files.length < 2) {
    throw new Error('至少需要2个PDF文件')
  }

  const response = await uploadFiles(API_ENDPOINTS.merge, files)
  await downloadResult(response, 'merged.pdf')
}

/**
 * 拆分PDF
 */
export async function splitPdf(file: File): Promise<{ pageCount: number; files: string[] }> {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('mode', 'all')

  const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.split}`, {
    method: 'POST',
    body: formData
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || '拆分失败')
  }

  return await response.json()
}

/**
 * 压缩PDF
 */
export async function compressPdf(
  file: File,
  quality: 'low' | 'medium' | 'high' = 'medium'
): Promise<{ originalSize: number; compressedSize: number; ratio: number }> {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('quality', quality)

  const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.compress}`, {
    method: 'POST',
    body: formData
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || '压缩失败')
  }

  // 获取压缩信息
  const originalSize = parseInt(response.headers.get('x-original-size') || '0')
  const compressedSize = parseInt(response.headers.get('x-compressed-size') || '0')
  const ratio = parseFloat(response.headers.get('x-compression-ratio') || '0')

  await downloadResult(response, `compressed_${file.name}`)

  return { originalSize, compressedSize, ratio }
}

/**
 * 旋转PDF
 */
export async function rotatePdf(file: File, angle: 90 | 180 | 270): Promise<void> {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('angle', String(angle))

  const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.rotate}`, {
    method: 'POST',
    body: formData
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || '旋转失败')
  }

  await downloadResult(response, `rotated_${angle}_${file.name}`)
}

/**
 * PDF转Markdown
 */
export async function convertPdfToMarkdown(
  file: File
): Promise<{ url: string; name: string; size: number }> {
  const response = await uploadFile(API_ENDPOINTS.pdfToMarkdown, file)
  const blob = await response.blob()
  const url = URL.createObjectURL(blob)
  const filename = `converted_${file.name.replace('.pdf', '.md')}`
  
  return { url, name: filename, size: blob.size }
}

/**
 * Word转Markdown
 */
export async function convertWordToMarkdown(
  file: File
): Promise<{ url: string; name: string; size: number }> {
  const response = await uploadFile(API_ENDPOINTS.wordToMarkdown, file)
  const blob = await response.blob()
  const url = URL.createObjectURL(blob)
  const filename = `converted_${file.name.replace(/\.(docx?|doc)$/i, '.md')}`
  
  return { url, name: filename, size: blob.size }
}

/**
 * Excel转Markdown
 */
export async function convertExcelToMarkdown(
  file: File
): Promise<{ url: string; name: string; size: number }> {
  const response = await uploadFile(API_ENDPOINTS.excelToMarkdown, file)
  const blob = await response.blob()
  const url = URL.createObjectURL(blob)
  const filename = `converted_${file.name.replace(/\.(xlsx?|xls)$/i, '.md')}`
  
  return { url, name: filename, size: blob.size }
}

/**
 * 检查后端服务状态
 */
export async function checkBackendHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.health}`, {
      method: 'GET'
    })
    return response.ok
  } catch {
    return false
  }
}

/**
 * 下载拆分后的PDF文件
 */
export async function downloadSplitFile(filename: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/download/${filename}`)
  if (!response.ok) {
    throw new Error('文件不存在')
  }
  await downloadResult(response, filename)
}

/**
 * 下载转换后的图片
 */
export async function downloadImage(filename: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/outputs/${filename}`)
  if (!response.ok) {
    throw new Error('图片不存在')
  }
  await downloadResult(response, filename)
}

// 导出API配置供其他模块使用
export { API_BASE_URL, API_ENDPOINTS }