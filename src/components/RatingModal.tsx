import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star } from 'lucide-react';
import { useStore } from '../hooks/useStore';

interface RatingModalProps {
  onComplete?: () => void;
}

export default function RatingModal({ onComplete }: RatingModalProps) {
  const { showRatingModal, setShowRatingModal, addRating } = useStore();
  const [selectedStar, setSelectedStar] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleStarClick = (star: number) => {
    setSelectedStar(star);
  };

  const handleSubmit = () => {
    if (selectedStar) {
      addRating(selectedStar);
      setSubmitted(true);
      setTimeout(() => {
        setShowRatingModal(false);
        setSelectedStar(null);
        setSubmitted(false);
        onComplete?.();
      }, 2000);
    }
  };

  const handleClose = () => {
    setShowRatingModal(false);
    setSelectedStar(null);
    setSubmitted(false);
  };

  return (
    <AnimatePresence>
      {showRatingModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center"
        >
          <motion.div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={handleClose}
          />
          
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative glass-card p-8 max-w-sm w-full mx-4"
          >
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4 text-text-secondary" />
            </button>

            <div className="text-center">
              {submitted ? (
                <>
                  <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="text-white font-semibold text-lg mb-2">感谢您的评价！</h3>
                  <p className="text-text-secondary text-sm">您的反馈对我们很重要</p>
                </>
              ) : (
                <>
                  <div className="w-16 h-16 rounded-full gradient-btn flex items-center justify-center mx-auto mb-4">
                    <Star className="w-8 h-8 text-white fill-white" />
                  </div>
                  
                  <h3 className="text-white font-semibold text-lg mb-2">请为本次服务评分</h3>
                  
                  <p className="text-text-secondary text-sm mb-6">您的评价将帮助我们改进服务</p>
                  
                  <div className="flex justify-center gap-2 mb-6">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => handleStarClick(star)}
                        className="transition-transform hover:scale-110"
                      >
                        <Star
                          className={`w-10 h-10 transition-all ${
                            star <= (selectedStar || 0)
                              ? 'text-yellow-400 fill-yellow-400'
                              : 'text-white/30 hover:text-yellow-400/50'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  
                  <div className="text-text-secondary text-sm mb-6">
                    {selectedStar === 1 && '非常不满意'}
                    {selectedStar === 2 && '不满意'}
                    {selectedStar === 3 && '一般'}
                    {selectedStar === 4 && '满意'}
                    {selectedStar === 5 && '非常满意'}
                    {!selectedStar && '请选择星级'}
                  </div>
                  
                  <button
                    onClick={handleSubmit}
                    disabled={!selectedStar}
                    className={`
                      w-full py-3 rounded-xl font-semibold transition-all
                      ${selectedStar
                        ? 'gradient-btn text-white cursor-pointer'
                        : 'bg-white/5 text-text-secondary cursor-not-allowed'
                      }
                    `}
                  >
                    提交评价
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}