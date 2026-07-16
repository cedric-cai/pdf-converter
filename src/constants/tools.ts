export interface Tool {
  id: string
  name: string
  description: string
  icon: string
  category: 'convert' | 'process'
  inputFormat?: string
  outputFormat?: string
}

export const convertTools: Tool[] = [
  {
    id: 'pdf-to-word',
    name: 'PDF转Word',
    description: '将PDF文档转换为可编辑的Word文档',
    icon: 'FileText',
    category: 'convert',
    inputFormat: '.pdf',
    outputFormat: '.docx'
  },
  {
    id: 'pdf-to-excel',
    name: 'PDF转Excel',
    description: '提取PDF中的表格数据转换为Excel',
    icon: 'Table',
    category: 'convert',
    inputFormat: '.pdf',
    outputFormat: '.xlsx'
  },
  {
    id: 'pdf-to-ppt',
    name: 'PDF转PPT',
    description: '将PDF幻灯片转换为PowerPoint演示文稿',
    icon: 'Presentation',
    category: 'convert',
    inputFormat: '.pdf',
    outputFormat: '.pptx'
  },
  {
    id: 'pdf-to-jpg',
    name: 'PDF转图片',
    description: '将PDF页面转换为高清图片',
    icon: 'Image',
    category: 'convert',
    inputFormat: '.pdf',
    outputFormat: '.jpg'
  },
  {
    id: 'word-to-pdf',
    name: 'Word转PDF',
    description: '将Word文档转换为PDF格式',
    icon: 'FileDown',
    category: 'convert',
    inputFormat: '.docx',
    outputFormat: '.pdf'
  },
  {
    id: 'excel-to-pdf',
    name: 'Excel转PDF',
    description: '将Excel表格转换为PDF文档',
    icon: 'FileSpreadsheet',
    category: 'convert',
    inputFormat: '.xlsx',
    outputFormat: '.pdf'
  },
  {
    id: 'pdf-to-markdown',
    name: 'PDF转Markdown',
    description: '将PDF文档转换为Markdown格式',
    icon: 'FileCode',
    category: 'convert',
    inputFormat: '.pdf',
    outputFormat: '.md'
  },
  {
    id: 'word-to-markdown',
    name: 'Word转Markdown',
    description: '将Word文档转换为Markdown格式',
    icon: 'FileCode',
    category: 'convert',
    inputFormat: '.docx',
    outputFormat: '.md'
  },
  {
    id: 'excel-to-markdown',
    name: 'Excel转Markdown',
    description: '将Excel表格转换为Markdown表格格式',
    icon: 'FileCode',
    category: 'convert',
    inputFormat: '.xlsx',
    outputFormat: '.md'
  }
]

export const processTools: Tool[] = [
  {
    id: 'merge',
    name: '合并PDF',
    description: '将多个PDF文件合并为一个',
    icon: 'Merge',
    category: 'process'
  },
  {
    id: 'split',
    name: '拆分PDF',
    description: '按页面范围拆分为多个文件',
    icon: 'Split',
    category: 'process'
  },
  {
    id: 'compress',
    name: '压缩PDF',
    description: '减小PDF文件大小',
    icon: 'Minimize2',
    category: 'process'
  },
  {
    id: 'encrypt',
    name: '加密PDF',
    description: '为PDF添加密码保护',
    icon: 'Lock',
    category: 'process'
  },
  {
    id: 'rotate',
    name: '旋转PDF',
    description: '旋转PDF页面角度',
    icon: 'RotateCcw',
    category: 'process'
  }
]

export const allTools = [...convertTools, ...processTools]

export const getToolById = (id: string): Tool | undefined => {
  return allTools.find(tool => tool.id === id)
}
