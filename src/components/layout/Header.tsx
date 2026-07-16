import { Link } from 'react-router-dom'
import { FileText, Home } from 'lucide-react'

export default function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <nav className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl gradient-btn flex items-center justify-center">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-semibold text-xl text-white group-hover:text-[#4facfe] transition-colors">
              PDF Toolkit
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <Link 
              to="/" 
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-text-secondary hover:text-white hover:bg-white/5 transition-all"
            >
              <Home className="w-4 h-4" />
              <span className="text-sm font-medium">首页</span>
            </Link>
            <Link 
              to="/convert" 
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-text-secondary hover:text-white hover:bg-white/5 transition-all"
            >
              <span className="text-sm font-medium">转换工具</span>
            </Link>
            <Link 
              to="/process" 
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-text-secondary hover:text-white hover:bg-white/5 transition-all"
            >
              <span className="text-sm font-medium">处理工具</span>
            </Link>
          </div>
        </nav>
      </div>
    </header>
  )
}
