import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import Header from '../components/layout/Header'
import Container from '../components/layout/Container'
import { convertTools } from '../constants/tools'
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

export default function ConvertPage() {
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
              PDF <span className="gradient-text">转换工具</span>
            </h1>
            <p className="text-text-secondary text-lg max-w-xl mx-auto">
              将PDF转换为多种格式，或将其他格式转换为PDF
            </p>
          </motion.div>

          <motion.div 
            variants={stagger}
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {convertTools.map((tool) => {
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
                    <div className="w-12 h-12 rounded-xl gradient-btn flex items-center justify-center shrink-0">
                      {IconComponent && <IconComponent className="w-6 h-6 text-white" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white font-semibold mb-1 group-hover:text-[#4facfe] transition-colors">
                        {tool.name}
                      </h3>
                      <p className="text-sm text-text-secondary mb-3">
                        {tool.description}
                      </p>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="px-2 py-1 rounded bg-white/5 text-text-secondary">
                          {tool.inputFormat}
                        </span>
                        <span className="text-text-secondary">→</span>
                        <span className="px-2 py-1 rounded bg-white/5 text-text-secondary">
                          {tool.outputFormat}
                        </span>
                      </div>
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
