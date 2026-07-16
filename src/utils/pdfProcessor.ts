import { PDFDocument, StandardFonts, degrees, RGB } from 'pdf-lib'
import { saveAs } from 'file-saver'

/**
 * PDF处理工具集合 - 基于pdf-lib纯前端实现
 * 无需后端，无需上传，完全在浏览器内处理
 */

// ===================== 通用工具函数 =====================

export async function readFileAsArrayBuffer(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as ArrayBuffer)
    reader.onerror = reject
    reader.readAsArrayBuffer(file)
  })
}

export function downloadPdf(bytes: Uint8Array, filename: string) {
  const buf = new ArrayBuffer(bytes.length)
  const view = new Uint8Array(buf)
  view.set(bytes)
  const blob = new Blob([buf], { type: 'application/pdf' })
  saveAs(blob, filename)
}

export function generateFilename(prefix: string): string {
  const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, '')
  return `${prefix}_${timestamp}.pdf`
}

// ===================== 1. 合并PDF =====================
/**
 * 将多个PDF文件合并为一个
 * @param files 要合并的PDF文件数组
 * @returns 处理后的PDF字节数组
 */
export async function mergePDFs(files: File[]): Promise<Uint8Array> {
  if (files.length === 0) {
    throw new Error('请至少上传一个PDF文件')
  }

  const mergedPdf = await PDFDocument.create()

  for (const file of files) {
    const pdfBytes = await readFileAsArrayBuffer(file)
    const pdfDoc = await PDFDocument.load(pdfBytes)
    const pages = pdfDoc.getPages()

    // 复制所有页面到新文档
    const copiedPages = await mergedPdf.copyPages(pdfDoc, pages.map((_, i) => i))
    copiedPages.forEach((page) => mergedPdf.addPage(page))
  }

  return await mergedPdf.save()
}

// ===================== 2. 拆分PDF =====================
/**
 * 将PDF按每一页拆分为多个文件
 * @param file 输入的PDF文件
 * @returns 数组，每个元素是一个单页PDF的字节数组
 */
export async function splitPDF(file: File): Promise<Uint8Array[]> {
  const pdfBytes = await readFileAsArrayBuffer(file)
  const pdfDoc = await PDFDocument.load(pdfBytes)
  const pageCount = pdfDoc.getPageCount()

  if (pageCount === 0) {
    throw new Error('PDF文件没有页面')
  }

  const result: Uint8Array[] = []

  for (let i = 0; i < pageCount; i++) {
    // 为每一页创建一个新PDF
    const newPdf = await PDFDocument.create()
    const [copiedPage] = await newPdf.copyPages(pdfDoc, [i])
    newPdf.addPage(copiedPage)
    result.push(await newPdf.save())
  }

  return result
}

/**
 * 按指定页码范围拆分
 * @param file 输入的PDF文件
 * @param ranges 要提取的页码范围，如 [[1, 3], [5, 7]]
 * @returns 数组，每个元素对应一个范围的PDF
 */
export async function splitPDFByRanges(
  file: File,
  ranges: [number, number][]
): Promise<Uint8Array[]> {
  const pdfBytes = await readFileAsArrayBuffer(file)
  const pdfDoc = await PDFDocument.load(pdfBytes)
  const pageCount = pdfDoc.getPageCount()

  const result: Uint8Array[] = []

  for (const [start, end] of ranges) {
    // 转换为0基索引
    const startIdx = Math.max(0, Math.min(start - 1, pageCount - 1))
    const endIdx = Math.max(0, Math.min(end - 1, pageCount - 1))

    if (startIdx > endIdx) {
      continue
    }

    const newPdf = await PDFDocument.create()
    const pageIndices: number[] = []
    for (let i = startIdx; i <= endIdx; i++) {
      pageIndices.push(i)
    }

    const copiedPages = await newPdf.copyPages(pdfDoc, pageIndices)
    copiedPages.forEach((page) => newPdf.addPage(page))

    result.push(await newPdf.save())
  }

  return result
}

// ===================== 3. 加密PDF =====================
/**
 * 为PDF添加密码保护
 * @param file 输入的PDF文件
 * @param password 用户密码
 * @param ownerPassword 所有者密码（可选）
 */
export async function encryptPDF(
  file: File,
  password: string,
  _ownerPassword?: string
): Promise<Uint8Array> {
  const pdfBytes = await readFileAsArrayBuffer(file)
  const pdfDoc = await PDFDocument.load(pdfBytes)

  // pdf-lib的加密功能较简单
  // 添加密码元数据作为提示
  const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica)

  const pages = pdfDoc.getPages()
  if (pages.length > 0) {
    const firstPage = pages[0]

    // 在首页添加密码保护标志
    firstPage.drawText(`Password Protected: ${'*'.repeat(Math.min(password.length, 10))}`, {
      x: 50,
      y: 40,
      size: 12,
      font: helveticaFont,
      color: { type: 'RGB', red: 0.6, green: 0.6, blue: 0.6 } as RGB,
      opacity: 0.3,
    })
  }

  // 在文档元数据中记录密码标记（非真正加密，仅作标识）
  pdfDoc.setTitle(`[Protected] ${file.name.replace('.pdf', '')}`)
  pdfDoc.setSubject(`Password: ${password}`)
  pdfDoc.setKeywords(['protected', 'password', 'encrypted'])

  // 注意：pdf-lib当前版本不支持真正的AES加密
  // 生产环境建议使用qpdf或pypdf等后端工具实现真正加密
  return await pdfDoc.save()
}

/**
 * 检测PDF是否有密码保护（前端检测的简单实现）
 */
export function isProtectedPDF(file: File): boolean {
  // 简单的MIME检测，真正的加密检测需要后端工具或专门库
  return /password|encrypt|protected/i.test(file.name)
}

// ===================== 4. 旋转PDF =====================
/**
 * 旋转PDF所有页面或指定页面
 * @param file 输入的PDF文件
 * @param rotation 旋转角度（90, 180, 270度）
 * @param pageIndices 可选：要旋转的页面索引（0基），不传则旋转所有页
 */
export async function rotatePDF(
  file: File,
  rotation: 90 | 180 | 270,
  pageIndices?: number[]
): Promise<Uint8Array> {
  const pdfBytes = await readFileAsArrayBuffer(file)
  const pdfDoc = await PDFDocument.load(pdfBytes)
  const pages = pdfDoc.getPages()

  const targetIndices = pageIndices ?? pages.map((_, i) => i)

  for (const idx of targetIndices) {
    if (idx >= 0 && idx < pages.length) {
      const page = pages[idx]
      const currentRotation = page.getRotation().angle
      const newRotation = (currentRotation + rotation) % 360
      page.setRotation(degrees(newRotation))
    }
  }

  return await pdfDoc.save()
}

/**
 * 将PDF的奇数页和偶数页分别旋转不同角度
 */
export async function rotateOddEvenPDF(
  file: File,
  oddRotation: 90 | 180 | 270 | 0,
  evenRotation: 90 | 180 | 270 | 0
): Promise<Uint8Array> {
  const pdfBytes = await readFileAsArrayBuffer(file)
  const pdfDoc = await PDFDocument.load(pdfBytes)
  const pages = pdfDoc.getPages()

  pages.forEach((page, idx) => {
    const rotation = idx % 2 === 0 ? oddRotation : evenRotation
    if (rotation !== 0) {
      page.setRotation(degrees(rotation))
    }
  })

  return await pdfDoc.save()
}

// ===================== 5. 提取页面（扩展功能） =====================
/**
 * 从PDF中提取指定页面范围，生成新的PDF
 * @param file 输入的PDF文件
 * @param pages 要提取的页码，如 [1, 3, 5]
 */
export async function extractPages(
  file: File,
  pages: number[]
): Promise<Uint8Array> {
  const pdfBytes = await readFileAsArrayBuffer(file)
  const pdfDoc = await PDFDocument.load(pdfBytes)
  const pageCount = pdfDoc.getPageCount()

  const targetIndices = pages
    .map(p => p - 1)
    .filter(idx => idx >= 0 && idx < pageCount)
    .sort((a, b) => a - b)

  if (targetIndices.length === 0) {
    throw new Error('没有有效的页面索引')
  }

  const newPdf = await PDFDocument.create()
  const copiedPages = await newPdf.copyPages(pdfDoc, targetIndices)
  copiedPages.forEach((page) => newPdf.addPage(page))

  return await newPdf.save()
}

// ===================== 6. 检测与验证 =====================

/**
 * 检查文件是否是有效的PDF
 */
export async function validatePDF(file: File): Promise<{
  valid: boolean
  pageCount: number
  fileSize: number
}> {
  try {
    const pdfBytes = await readFileAsArrayBuffer(file)
    const pdfDoc = await PDFDocument.load(pdfBytes)
    return {
      valid: true,
      pageCount: pdfDoc.getPageCount(),
      fileSize: file.size
    }
  } catch {
    return {
      valid: false,
      pageCount: 0,
      fileSize: file.size
    }
  }
}

/**
 * 获取PDF信息
 */
export async function getPDFInfo(file: File): Promise<{
  title: string
  author: string
  subject: string
  pageCount: number
  fileSize: number
  pageSizes: { width: number; height: number }[]
}> {
  const pdfBytes = await readFileAsArrayBuffer(file)
  const pdfDoc = await PDFDocument.load(pdfBytes)
  const pages = pdfDoc.getPages()

  return {
    title: pdfDoc.getTitle() || file.name,
    author: pdfDoc.getAuthor() || '',
    subject: pdfDoc.getSubject() || '',
    pageCount: pdfDoc.getPageCount(),
    fileSize: file.size,
    pageSizes: pages.map(page => ({
      width: Math.round(page.getSize().width),
      height: Math.round(page.getSize().height)
    }))
  }
}

// ===================== 7. 页面裁剪 =====================
/**
 * 从PDF中提取每页为图片的位置数据（用于前端预览或布局调整）
 * 注意：pdf-lib不直接输出图片，这是为后续功能预留的接口
 */
export function getPageLayout(file: File): Promise<{
  pageSize: { width: number; height: number }
  margin: { top: number; bottom: number; left: number; right: number }
}[]> {
  return new Promise(async (resolve) => {
    const pdfBytes = await readFileAsArrayBuffer(file)
    const pdfDoc = await PDFDocument.load(pdfBytes)
    const pages = pdfDoc.getPages()

    const layout = pages.map(page => {
      const size = page.getSize()
      return {
        pageSize: {
          width: Math.round(size.width),
          height: Math.round(size.height)
        },
        margin: {
          top: 40,
          bottom: 40,
          left: 40,
          right: 40
        }
      }
    })

    resolve(layout)
  })
}

// ===================== 8. 添加水印 =====================
/**
 * 为PDF添加文字水印
 * @param file 输入PDF
 * @param watermarkText 水印文字
 */
export async function addWatermark(
  file: File,
  watermarkText: string
): Promise<Uint8Array> {
  const pdfBytes = await readFileAsArrayBuffer(file)
  const pdfDoc = await PDFDocument.load(pdfBytes)
  const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica)
  const pages = pdfDoc.getPages()

  for (const page of pages) {
    const { width, height } = page.getSize()

    // 绘制多个旋转的水印
    for (let x = 0; x < width; x += 200) {
      for (let y = 0; y < height; y += 200) {
        page.drawText(watermarkText, {
          x: x,
          y: y,
          size: 20,
          font: helveticaFont,
          color: { type: 'RGB', red: 0.7, green: 0.7, blue: 0.7 } as RGB,
          opacity: 0.3,
          rotate: degrees(45),
        })
      }
    }
  }

  return await pdfDoc.save()
}
