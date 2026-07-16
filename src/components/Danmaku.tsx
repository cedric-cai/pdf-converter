import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star } from 'lucide-react';
import { useStore } from '../hooks/useStore';

export default function Danmaku() {
  const { showDanmaku, setShowDanmaku, getAverageRating } = useStore();
  const [show, setShow] = useState(false);
  const averageRating = getAverageRating();

  useEffect(() => {
    if (!showDanmaku) return;
    const timer = setTimeout(() => {
      setShow(true);
    }, 1500);
    return () => clearTimeout(timer);
  }, [showDanmaku]);

  useEffect(() => {
    if (!show) return;
    const timer = setTimeout(() => {
      setShow(false);
      setShowDanmaku(false);
    }, 6000);
    return () => clearTimeout(timer);
  }, [show, setShowDanmaku]);

  const handleClose = useCallback(() => {
    setShow(false);
    setShowDanmaku(false);
  }, [setShowDanmaku]);

  const renderStars = () => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      const filled = i <= Math.floor(averageRating);
      const half = !filled && i - 0.5 <= averageRating;
      stars.push(
        <Star
          key={i}
          className={`w-8 h-8 transition-all ${
            filled || half
              ? 'text-yellow-400 fill-yellow-400'
              : 'text-white/30'
          }`}
        />
      );
    }
    return stars;
  };

  return (
    <AnimatePresence>
      {show && averageRating > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
        >
          <motion.div
            className="absolute inset-0 bg-black/20 backdrop-blur-sm"
            onClick={handleClose}
          />
          
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative glass-card p-8 max-w-sm w-full mx-4 pointer-events-auto"
          >
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4 text-text-secondary" />
            </button>

            <div className="text-center">
              <div className="w-16 h-16 rounded-full gradient-btn flex items-center justify-center mx-auto mb-4">
                <Star className="w-8 h-8 text-white fill-white" />
              </div>
              
              <h3 className="text-white font-semibold text-lg mb-2">用户评分</h3>
              
              <div className="flex justify-center gap-1 mb-2">
                {renderStars()}
              </div>
              
              <p className="text-text-primary text-xl font-bold">{averageRating}</p>
              
              <p className="text-text-secondary text-sm mt-4">
                基于 {useStore.getState().ratings.filter(r => r.star >= 3).length} 位用户的真实评价
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}