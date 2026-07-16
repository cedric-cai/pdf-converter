import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import Header from '../components/layout/Header'
import Container from '../components/layout/Container'
import { processTools } from '../constants/tools'
import * as Icons from 'lucide-react'

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 }
}

const stagger = {
  animate: {
    transition: {
      staggerChildren: 0.08
    }
  }
}

export default function ProcessPage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen">
      <Header />
      <Container>
        <motion.div
          variants={stagger}
          initial="initial"
          animate="animate"
          className="max-w-5xl mx-auto px-6"
        >
          <motion.div variants={fadeInUp} className="text-center mb-12">
            <h1 className="font-display text-4xl font-bold text-white mb-4">
              PDF <span className="gradient-text">处理工具</span>
            </h1>
            <p className="text-text-secondary text-lg max-w-xl mx-auto">
              合并、拆分、压缩、加密您的PDF文件
            </p>
          </motion.div>

          <motion.div 
            variants={stagger}
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {processTools.map((tool) => {
              const IconComponent = (Icons as any)[tool.icon]
              return (
                <motion.div
                  key={tool.id}
                  variants={fadeInUp}
                  whileHover={{ y: -8 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate(`/workspace/${tool.id}`)}
                  className="glass-card p-6 cursor-pointer group"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#a855f7] to-[#ec4899] flex items-center justify-center shrink-0">
                      {IconComponent && <IconComponent className="w-6 h-6 text-white" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white font-semibold mb-1 group-hover:text-[#a855f7] transition-colors">
                        {tool.name}
                      </h3>
                      <p className="text-sm text-text-secondary">
                        {tool.description}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </motion.div>
        </motion.div>
      </Container>
    </div>
  )
}
