import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { 
  ArrowRight, 
  FileText, 
  Wand2,
  Layers,
  FileSpreadsheet,
  FileCode
} from 'lucide-react'
import { useStore } from '../hooks/useStore'
import Danmaku from '../components/Danmaku'

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 }
}

const stagger = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
}

const quickTools = [
  { icon: FileCode, label: 'PDF转Markdown', path: '/workspace/pdf-to-markdown', color: '#f59e0b' },
  { icon: FileText, label: 'PDF转Word', path: '/workspace/pdf-to-word', color: '#4facfe' },
  { icon: Layers, label: '合并PDF', path: '/workspace/merge', color: '#00f2fe' },
  { icon: Wand2, label: '压缩PDF', path: '/workspace/compress', color: '#a855f7' },
]

export default function HomePage() {
  const { loadRatings } = useStore()
  
  useEffect(() => {
    loadRatings()
  }, [loadRatings])

  return (
    <div className="min-h-screen flex flex-col">
      <Danmaku />
      
      {/* Hero Section */}
      <section className="flex-1 flex items-center justify-center px-6 py-20">
        <motion.div 
          className="text-center max-w-3xl mx-auto"
          variants={stagger}
          initial="initial"
          animate="animate"
        >
          <motion.div variants={fadeInUp} className="mb-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-8">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
              <span className="text-sm text-text-secondary">在线即可使用，无需上传</span>
            </div>
          </motion.div>

          <motion.h1 
            variants={fadeInUp}
            className="font-display text-5xl md:text-6xl font-bold mb-6 leading-tight"
          >
            <span className="text-white">简洁高效的</span>
            <br />
            <span className="gradient-text">PDF处理工具</span>
          </motion.h1>

          <motion.p 
            variants={fadeInUp}
            className="text-lg text-text-secondary mb-12 max-w-xl mx-auto"
          >
            通过直观的拖拽交互和清晰的操作流程，让PDF转换、合并、压缩变得前所未有的简单。
          </motion.p>

          {/* Quick Tools */}
          <motion.div 
            variants={fadeInUp}
            className="flex flex-wrap justify-center gap-4 mb-12"
          >
            {quickTools.map((tool, index) => (
              <motion.div
                key={tool.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + index * 0.1 }}
              >
                <Link
                  to={tool.path}
                  className="group flex items-center gap-3 px-5 py-3 rounded-xl glass-card card-hover"
                >
                  <div 
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${tool.color}20` }}
                  >
                    <tool.icon className="w-5 h-5" style={{ color: tool.color }} />
                  </div>
                  <span className="text-white font-medium">{tool.label}</span>
                </Link>
              </motion.div>
            ))}
          </motion.div>

          <motion.div variants={fadeInUp}>
            <Link
              to="/convert"
              className="inline-flex items-center gap-2 gradient-btn text-white px-8 py-4 rounded-xl font-medium"
            >
              <span>开始使用</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* Markdown Converter Feature - Core Selling Point */}
      <section className="px-6 py-16">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <div className="text-center mb-10">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.7, type: 'spring' }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/30 mb-6"
              >
                <FileCode className="w-4 h-4 text-amber-400" />
                <span className="text-sm text-amber-400 font-medium">核心功能</span>
              </motion.div>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-4">
                一键转换为 Markdown
              </h2>
              <p className="text-text-secondary max-w-2xl mx-auto">
                将PDF、Word、Excel文档快速转换为Markdown格式，方便您在各种文档系统中使用，保持内容结构清晰。
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {[
                { 
                  icon: FileText, 
                  title: 'PDF转Markdown', 
                  desc: '提取PDF文本，智能识别标题和段落',
                  path: '/workspace/pdf-to-markdown',
                  color: 'from-blue-500 to-cyan-500'
                },
                { 
                  icon: FileCode, 
                  title: 'Word转Markdown', 
                  desc: '保留Word格式，转换为清晰的Markdown',
                  path: '/workspace/word-to-markdown',
                  color: 'from-amber-500 to-orange-500'
                },
                { 
                  icon: FileSpreadsheet, 
                  title: 'Excel转Markdown', 
                  desc: '将表格数据转换为Markdown表格',
                  path: '/workspace/excel-to-markdown',
                  color: 'from-green-500 to-emerald-500'
                }
              ].map((item, index) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 + index * 0.1 }}
                >
                  <Link
                    to={item.path}
                    className="group block glass-card p-6 card-hover h-full"
                  >
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                      <item.icon className="w-7 h-7 text-white" />
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-amber-400 transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-sm text-text-secondary">
                      {item.desc}
                    </p>
                    <div className="mt-4 flex items-center text-amber-400 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                      <span>立即转换</span>
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>

            {/* Demo Preview */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1 }}
              className="mt-12 glass-card p-6 md:p-8"
            >
              <div className="flex items-center gap-3 mb-4">
                <FileCode className="w-5 h-5 text-amber-400" />
                <h3 className="text-lg font-semibold text-white">转换效果预览</h3>
              </div>
              <div className="bg-gray-900/50 rounded-xl p-4 font-mono text-sm overflow-x-auto">
                <pre className="text-gray-300">
{`# 文档标题

## 章节标题

这是一段普通的文本内容，会被智能识别并转换为Markdown格式。

| 姓名 | 年龄 | 城市 |
|------|------|------|
| 张三 | 28 | 北京 |
| 李四 | 32 | 上海 |

- 列表项一
- 列表项二
- 列表项三`}
                </pre>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Tool Categories */}
      <section className="px-6 pb-20">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="grid md:grid-cols-2 gap-6"
          >
            <Link
              to="/convert"
              className="group glass-card p-8 card-hover"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 rounded-2xl gradient-btn flex items-center justify-center">
                  <FileText className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white group-hover:text-[#4facfe] transition-colors">
                    转换工具
                  </h3>
                  <p className="text-sm text-text-secondary">PDF与多种格式互转</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {['PDF转Word', 'PDF转Excel', 'PDF转PPT', 'PDF转图片'].map(tag => (
                  <span key={tag} className="px-3 py-1 rounded-full bg-white/5 text-xs text-text-secondary">
                    {tag}
                  </span>
                ))}
              </div>
            </Link>

            <Link
              to="/process"
              className="group glass-card p-8 card-hover"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#a855f7] to-[#ec4899] flex items-center justify-center">
                  <Layers className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white group-hover:text-[#a855f7] transition-colors">
                    处理工具
                  </h3>
                  <p className="text-sm text-text-secondary">合并、拆分、压缩、加密</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {['合并PDF', '拆分PDF', '压缩PDF', '加密PDF', '旋转PDF'].map(tag => (
                  <span key={tag} className="px-3 py-1 rounded-full bg-white/5 text-xs text-text-secondary">
                    {tag}
                  </span>
                ))}
              </div>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="px-6 pb-24">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="glass-card p-8 md:p-12"
          >
            <div className="grid md:grid-cols-3 gap-8 text-center">
              <div>
                <div className="w-12 h-12 rounded-xl mx-auto mb-4 gradient-btn flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <h4 className="text-white font-semibold mb-2">隐私保护</h4>
                <p className="text-sm text-text-secondary">文件在本地处理，不会上传到服务器</p>
              </div>
              <div>
                <div className="w-12 h-12 rounded-xl mx-auto mb-4 bg-gradient-to-br from-[#a855f7] to-[#ec4899] flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <h4 className="text-white font-semibold mb-2">极速处理</h4>
                <p className="text-sm text-text-secondary">浏览器端本地处理，无需等待上传下载</p>
              </div>
              <div>
                <div className="w-12 h-12 rounded-xl mx-auto mb-4 bg-gradient-to-br from-[#22c55e] to-[#10b981] flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <h4 className="text-white font-semibold mb-2">完全免费</h4>
                <p className="text-sm text-text-secondary">所有功能均可免费使用，无隐藏收费</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

    </div>
  )
}
