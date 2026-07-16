import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import HomePage from './pages/HomePage'
import ConvertPage from './pages/ConvertPage'
import ProcessPage from './pages/ProcessPage'
import WorkspacePage from './pages/WorkspacePage'

function App() {
  return (
    <BrowserRouter>
      <AnimatePresence mode="wait">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/convert" element={<ConvertPage />} />
          <Route path="/process" element={<ProcessPage />} />
          <Route path="/workspace/:toolId" element={<WorkspacePage />} />
        </Routes>
      </AnimatePresence>
    </BrowserRouter>
  )
}

export default App
