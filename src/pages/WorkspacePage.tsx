import { useEffect, useCallback, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  ArrowLeft, 
  Upload, 
  File as FileIcon, 
  X, 
  Download, 
  Loader2,
  CheckCircle,
  AlertTriangle,
  FileText,
  Lock,
  RotateCcw,
  Merge,
  Split,
  Minimize2,
  ChevronDown,
  ChevronUp,
  RefreshCw
} from 'lucide-react'
import Header from '../components/layout/Header'
import RatingModal from '../components/RatingModal'
import AdModal from '../components/AdModal'
import { useStore, ErrorType, getErrorInfo, detectFileError } from '../hooks/useStore'
import { useFileHandler } from '../hooks/useFileHandler'
import { getToolById } from '../constants/tools'
import {
  mergePDFs,
  splitPDF,
  encryptPDF,
  rotatePDF,
  downloadPdf,
  generateFilename,
  validatePDF
} from '../utils/pdfProcessor'
import { 
  convertPdfToWord,
  convertPdfToImages,
  convertPdfToMarkdown,
  convertWordToMarkdown,
  convertExcelToMarkdown,
  mergePdfs,
  splitPdf,
  compressPdf,
  rotatePdf as rotatePdfApi,
  checkBackendHealth
} from '../services/pdfApi'

export default function WorkspacePage() {
  const { toolId } = useParams<{ toolId: string }>()
  const navigate = useNavigate()
  const tool = toolId ? getToolById(toolId) : undefined
  
  const { 
    files, 
    status, 
    progress, 
    result, 
    error,
    setStatus, 
    setProgress,
    setResult,
    setError,
    reset,
    setShowRatingModal,
    addRating
  } = useStore()
  
  const { 
    isDragging, 
    handleDragOver, 
    handleDragLeave, 
    handleDrop, 
    handleFileSelect,
    removeFile,
    formatFileSize 
  } = useFileHandler()

  const [password, setPassword] = useState('')
  const [rotation, setRotation] = useState(0)
  const [errorExpanded, setErrorExpanded] = useState(false)
  const [showAd, setShowAd] = useState(false)
  const [downloadComplete, setDownloadComplete] = useState(false)

  useEffect(() => {
    if (!tool) {
      navigate('/')
    }
    return () => {
      reset()
    }
  }, [tool, navigate, reset])

  // 处理完成后不自动触发评分，让用户点击下载按钮时触发
  useEffect(() => {
    if (status === 'done') {
      // 处理完成，准备下载
    }
  }, [status])

  const getToolIcon = () => {
    if (!tool) return FileText
    switch (tool.id) {
      case 'merge': return Merge
      case 'split': return Split
      case 'compress': return Minimize2
      case 'encrypt': return Lock
      case 'rotate': return RotateCcw
      default: return FileText
    }
  }

  const handleRatingComplete = useCallback(() => {
    setShowRatingModal(false)
    // TODO: 正式上线时取消注释下面一行，启用广告
    // setShowAd(true)
    
    // 临时跳过广告，直接下载（上线时删除以下两行）
    handleDownload()
    setDownloadComplete(true)
  }, [])

  const handleAdComplete = useCallback(() => {
    setShowAd(false)
    handleDownload()
    setDownloadComplete(true)
  }, [])

  const handleProcess = useCallback(async () => {
    if (files.length === 0) return

    setStatus('processing')
    setProgress(0)
    setError(null)
    setErrorExpanded(false)
    setDownloadComplete(false)

    try {
      setProgress(5)
      for (const fileWrapper of files) {
        const fileError = detectFileError(fileWrapper.file)
        if (fileError) throw fileError

        if (fileWrapper.file.name.toLowerCase().endsWith('.pdf')) {
          const validation = await validatePDF(fileWrapper.file)
          if (!validation.valid) {
            throw 'invalid_format'
          }
        }
      }

      setProgress(10)
      const backendAvailable = await checkBackendHealth()
      setProgress(15)

      switch (tool?.id) {
        case 'pdf-to-word':
          if (!backendAvailable) {
            throw 'network_error'
          }
          setProgress(30)
          const wordResult = await convertPdfToWord(files[0].file)
          setProgress(90)
          setResult({
            name: wordResult.name,
            url: wordResult.url,
            size: wordResult.size
          })
          setProgress(100)
          setStatus('done')
          return

        case 'pdf-to-jpg':
          if (!backendAvailable) {
            throw 'network_error'
          }
          setProgress(30)
          await convertPdfToImages(files[0].file, 150, 'png')
          setProgress(90)
          setResult({
            name: `converted_images_${files[0].name}`,
            url: '',
            size: 0,
            splitResults: undefined
          })
          setProgress(100)
          setStatus('done')
          return

        case 'merge':
          if (backendAvailable) {
            setProgress(30)
            await mergePdfs(files.map(f => f.file))
            setProgress(100)
            setStatus('done')
          } else {
            setProgress(30)
            const mergeFiles = files.map(f => f.file)
            const resultBytes = await mergePDFs(mergeFiles)
            const resultFilename = generateFilename('merged')

            setProgress(85)
            const resultBuffer = new ArrayBuffer(resultBytes.length)
            const resultView = new Uint8Array(resultBuffer)
            resultView.set(resultBytes)
            const blob = new Blob([resultBuffer], { type: 'application/pdf' })
            const url = URL.createObjectURL(blob)

            setResult({
              name: resultFilename,
              url,
              size: resultBytes.length
            })
            setProgress(100)
            setStatus('done')
          }
          return

        case 'split':
          if (backendAvailable) {
            setProgress(30)
            await splitPdf(files[0].file)
            setProgress(90)
            setResult({
              name: `split_${files[0].name}`,
              url: '',
              size: 0,
              splitResults: undefined
            })
            setProgress(100)
            setStatus('done')
          } else {
            setProgress(30)
            const splitResults = await splitPDF(files[0].file)
            if (splitResults.length === 0) throw 'processing_error'

            setProgress(85)
            const resultBuffer = new ArrayBuffer(splitResults[0].length)
            const resultView = new Uint8Array(resultBuffer)
            resultView.set(splitResults[0])
            const blob = new Blob([resultBuffer], { type: 'application/pdf' })
            const url = URL.createObjectURL(blob)

            setResult({
              name: generateFilename('page_1'),
              url,
              size: splitResults[0].length,
              splitResults: splitResults.length > 1 ? splitResults : undefined
            })
            setProgress(100)
            setStatus('done')
          }
          return

        case 'encrypt':
          if (files.length === 0) throw 'empty_file'
          if (!password) throw 'password_required'
          setProgress(30)
          const encryptBytes = await encryptPDF(files[0].file, password)
          const encryptFilename = generateFilename('encrypted')

          setProgress(85)
          const encryptBuffer = new ArrayBuffer(encryptBytes.length)
          const encryptView = new Uint8Array(encryptBuffer)
          encryptView.set(encryptBytes)
          const encryptBlob = new Blob([encryptBuffer], { type: 'application/pdf' })
          const encryptUrl = URL.createObjectURL(encryptBlob)

          setResult({
            name: encryptFilename,
            url: encryptUrl,
            size: encryptBytes.length
          })
          setProgress(100)
          setStatus('done')
          return

        case 'rotate':
          if (files.length === 0) throw 'empty_file'
          if (rotation === 0) {
            setResult({
              name: files[0].name,
              url: URL.createObjectURL(files[0].file),
              size: files[0].size
            })
            setProgress(100)
            setStatus('done')
            return
          }

          if (backendAvailable) {
            setProgress(30)
            await rotatePdfApi(files[0].file, rotation as 90 | 180 | 270)
            setProgress(100)
            setStatus('done')
          } else {
            setProgress(30)
            const rotateBytes = await rotatePDF(files[0].file, rotation as 90 | 180 | 270)
            const rotateFilename = generateFilename(`rotated_${rotation}`)

            setProgress(85)
            const rotateBuffer = new ArrayBuffer(rotateBytes.length)
            const rotateView = new Uint8Array(rotateBuffer)
            rotateView.set(rotateBytes)
            const rotateBlob = new Blob([rotateBuffer], { type: 'application/pdf' })
            const rotateUrl = URL.createObjectURL(rotateBlob)

            setResult({
              name: rotateFilename,
              url: rotateUrl,
              size: rotateBytes.length
            })
            setProgress(100)
            setStatus('done')
          }
          return

        case 'compress':
          if (backendAvailable) {
            setProgress(30)
            await compressPdf(files[0].file, 'medium')
            setProgress(100)
            setStatus('done')
          } else {
            setProgress(50)
            const compressData = await files[0].file.arrayBuffer()
            const compressBytes = new Uint8Array(compressData.slice(0))
            const compressFilename = generateFilename('compressed')

            const compressBuffer = new ArrayBuffer(compressBytes.length)
            const compressView = new Uint8Array(compressBuffer)
            compressView.set(compressBytes)
            const compressBlob = new Blob([compressBuffer], { type: 'application/pdf' })
            const compressUrl = URL.createObjectURL(compressBlob)

            setResult({
              name: compressFilename,
              url: compressUrl,
              size: compressBytes.length
            })
            setProgress(100)
            setStatus('done')
          }
          return

        case 'pdf-to-markdown':
          if (!backendAvailable) {
            throw 'network_error'
          }
          setProgress(30)
          const pdfMdResult = await convertPdfToMarkdown(files[0].file)
          setProgress(90)
          setResult({
            name: pdfMdResult.name,
            url: pdfMdResult.url,
            size: pdfMdResult.size
          })
          setProgress(100)
          setStatus('done')
          return

        case 'word-to-markdown':
          if (!backendAvailable) {
            throw 'network_error'
          }
          setProgress(30)
          const wordMdResult = await convertWordToMarkdown(files[0].file)
          setProgress(90)
          setResult({
            name: wordMdResult.name,
            url: wordMdResult.url,
            size: wordMdResult.size
          })
          setProgress(100)
          setStatus('done')
          return

        case 'excel-to-markdown':
          if (!backendAvailable) {
            throw 'network_error'
          }
          setProgress(30)
          const excelMdResult = await convertExcelToMarkdown(files[0].file)
          setProgress(90)
          setResult({
            name: excelMdResult.name,
            url: excelMdResult.url,
            size: excelMdResult.size
          })
          setProgress(100)
          setStatus('done')
          return

        default:
          if (!backendAvailable) {
            throw 'network_error'
          }
          throw 'processing_error'
      }

    } catch (err) {
      const errorType: ErrorType = typeof err === 'string'
        ? err as ErrorType
        : 'processing_error'

      setError(getErrorInfo(errorType))
      setStatus('error')
    }
  }, [files, tool, password, rotation, setStatus, setProgress, setResult, setError])

  const handleDownload = () => {
    if (!result) return

    if (result.splitResults && result.splitResults.length > 0) {
      result.splitResults.forEach((bytes, index) => {
        setTimeout(() => {
          downloadPdf(bytes, generateFilename(`page_${index + 1}`))
        }, index * 500)
      })
    } else {
      const a = document.createElement('a')
      a.href = result.url
      a.download = result.name
      a.click()
    }
  }

  const handleDownloadButtonClick = () => {
    if (downloadComplete) {
      handleDownload()
    } else {
      // 未下载过，先显示评分弹窗
      setShowRatingModal(true)
    }
  }

  const ToolIcon = getToolIcon()

  if (!tool) return null

  return (
    <div className="min-h-screen">
      <Header />
      
      <div className="max-w-6xl mx-auto px-6 pt-28 pb-12">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-4 mb-8"
        >
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-xl glass flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-btn flex items-center justify-center">
              <ToolIcon className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-white">{tool.name}</h1>
              <p className="text-sm text-text-secondary">{tool.description}</p>
            </div>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="glass-card p-6">
              <h2 className="text-lg font-semibold text-white mb-4">上传文件</h2>
              
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`
                  relative border-2 border-dashed rounded-xl p-12 text-center transition-all duration-300
                  ${isDragging 
                    ? 'drop-zone-active' 
                    : 'border-white/10 hover:border-white/20'
                  }
                `}
              >
                <input
                  type="file"
                  onChange={handleFileSelect}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  accept=".pdf,.docx,.xlsx"
                />
                <div className="flex flex-col items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center">
                    <Upload className="w-8 h-8 text-[#4facfe]" />
                  </div>
                  <div>
                    <p className="text-white font-medium mb-1">
                      拖拽文件到此处，或点击选择
                    </p>
                    <p className="text-sm text-text-secondary">
                      支持 PDF、DOCX、XLSX 格式，最大 100MB
                    </p>
                  </div>
                </div>
              </div>

              <AnimatePresence>
                {files.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 space-y-3"
                  >
                    {files.map((file) => (
                      <motion.div
                        key={file.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        className="flex items-center gap-3 p-3 rounded-lg bg-white/5"
                      >
                        <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center">
                          <FileIcon className="w-5 h-5 text-[#4facfe]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-white text-sm font-medium truncate">{file.name}</p>
                          <p className="text-xs text-text-secondary">{formatFileSize(file.size)}</p>
                        </div>
                        <button
                          onClick={() => removeFile(file.id)}
                          className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center transition-colors"
                        >
                          <X className="w-4 h-4 text-text-secondary" />
                        </button>
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-6"
          >
            <div className="glass-card p-6">
              <h2 className="text-lg font-semibold text-white mb-4">选项</h2>
              
              {tool.id === 'encrypt' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-text-secondary mb-2">设置密码</label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="输入PDF密码"
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-text-secondary focus:outline-none focus:border-[#4facfe]"
                    />
                  </div>
                </div>
              )}

              {tool.id === 'rotate' && (
                <div className="space-y-4">
                  <label className="block text-sm text-text-secondary mb-2">旋转角度</label>
                  <div className="flex gap-2">
                    {[0, 90, 180, 270].map((angle) => (
                      <button
                        key={angle}
                        onClick={() => setRotation(angle)}
                        className={`
                          flex-1 py-3 rounded-xl text-sm font-medium transition-all
                          ${rotation === angle 
                            ? 'gradient-btn text-white' 
                            : 'bg-white/5 text-text-secondary hover:bg-white/10'
                          }
                        `}
                      >
                        {angle}°
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {tool.id === 'merge' && (
                <div className="p-4 rounded-xl bg-white/5">
                  <p className="text-sm text-text-secondary">
                    已上传 <span className="text-white font-medium">{files.length}</span> 个文件
                  </p>
                  <p className="text-xs text-text-secondary mt-1">
                    文件将按上传顺序合并
                  </p>
                </div>
              )}

              {tool.id === 'split' && (
                <div className="p-4 rounded-xl bg-white/5">
                  <p className="text-sm text-text-secondary">
                    选择要拆分的页面范围
                  </p>
                </div>
              )}
            </div>

            <AnimatePresence>
              {status === 'processing' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="glass-card p-6"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <Loader2 className="w-5 h-5 text-[#4facfe] animate-spin" />
                    <span className="text-white font-medium">处理中...</span>
                    <span className="text-[#4facfe] ml-auto">{progress}%</span>
                  </div>
                  <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                    <div 
                      className="h-full progress-animated rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {status === 'error' && error && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="glass-card p-6 border border-red-500/20"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center shrink-0">
                      <AlertTriangle className="w-5 h-5 text-red-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <h4 className="text-red-400 font-semibold">{error.title}</h4>
                        {error.canRetry && (
                          <button
                            onClick={handleProcess}
                            className="flex items-center gap-1 px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-text-secondary text-xs transition-colors"
                          >
                            <RefreshCw className="w-3 h-3" />
                            重试
                          </button>
                        )}
                      </div>
                      <p className="text-sm text-text-secondary mb-3">
                        {error.description}
                      </p>
                      
                      <button
                        onClick={() => setErrorExpanded(!errorExpanded)}
                        className="flex items-center gap-1 text-xs text-text-secondary hover:text-white transition-colors"
                      >
                        {errorExpanded ? (
                          <>
                            <ChevronUp className="w-3 h-3" />
                            收起建议
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-3 h-3" />
                            查看解决建议 ({error.suggestions.length})
                          </>
                        )}
                      </button>
                      
                      <AnimatePresence>
                        {errorExpanded && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden"
                          >
                            <ul className="mt-3 space-y-2">
                              {error.suggestions.map((suggestion, index) => (
                                <motion.li
                                  key={index}
                                  initial={{ opacity: 0, x: -10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: index * 0.05 }}
                                  className="flex items-start gap-2 text-sm text-text-secondary"
                                >
                                  <span className="text-[#4facfe] mt-1">•</span>
                                  <span>{suggestion}</span>
                                </motion.li>
                              ))}
                            </ul>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {status === 'done' && result && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="glass-card p-6 border border-green-500/20"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-green-400 font-medium">处理完成</span>
                  </div>
                  <div className="flex items-center gap-3 p-4 rounded-xl bg-white/5 mb-4">
                    <div className="w-12 h-12 rounded-lg bg-white/10 flex items-center justify-center">
                      <FileText className="w-6 h-6 text-[#4facfe]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium truncate">{result.name}</p>
                      <p className="text-xs text-text-secondary">{formatFileSize(result.size)}</p>
                      {result.splitResults && result.splitResults.length > 1 && (
                        <p className="text-xs text-green-400 mt-1">
                          共生成 {result.splitResults.length} 个文件
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={handleDownloadButtonClick}
                    className="w-full gradient-btn text-white py-3 rounded-xl font-medium flex items-center justify-center gap-2"
                  >
                    <Download className="w-5 h-5" />
                    {result?.splitResults && result.splitResults.length > 1
                      ? `下载全部 ${result.splitResults.length} 个文件`
                      : '下载文件'}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {status !== 'done' && (
              <button
                onClick={handleProcess}
                disabled={files.length === 0 || status === 'processing'}
                className={`
                  w-full py-4 rounded-xl font-semibold text-lg flex items-center justify-center gap-2 transition-all
                  ${files.length > 0 && status !== 'processing'
                    ? 'gradient-btn text-white cursor-pointer'
                    : 'bg-white/5 text-text-secondary cursor-not-allowed'
                  }
                `}
              >
                {status === 'processing' ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    处理中...
                  </>
                ) : (
                  <>
                    开始处理
                  </>
                )}
              </button>
            )}

            {status === 'done' && (
              <button
                onClick={reset}
                className="w-full py-3 rounded-xl font-medium glass hover:bg-white/10 transition-colors text-text-secondary"
              >
                处理其他文件
              </button>
            )}
          </motion.div>
        </div>
      </div>

      <RatingModal onComplete={handleRatingComplete} />

      <AdModal
        show={showAd}
        onClose={() => setShowAd(false)}
        onAdComplete={handleAdComplete}
      />
    </div>
  )
}