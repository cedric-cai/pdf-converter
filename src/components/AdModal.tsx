import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, SkipForward, CheckCircle } from 'lucide-react';

interface AdModalProps {
  show: boolean;
  onClose: () => void;
  onAdComplete: () => void;
}

export default function AdModal({ show, onClose, onAdComplete }: AdModalProps) {
  const [adProgress, setAdProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [canSkip, setCanSkip] = useState(false);
  const [adCompleted, setAdCompleted] = useState(false);

  useEffect(() => {
    if (show) {
      setAdProgress(0);
      setIsPlaying(false);
      setCanSkip(false);
      setAdCompleted(false);
    }
  }, [show]);

  useEffect(() => {
    if (!isPlaying || adCompleted) return;

    const interval = setInterval(() => {
      setAdProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setAdCompleted(true);
          setTimeout(() => {
            onAdComplete();
          }, 1000);
          return 100;
        }
        return prev + 2;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isPlaying, adCompleted, onAdComplete]);

  useEffect(() => {
    if (isPlaying && !canSkip) {
      const timer = setTimeout(() => {
        setCanSkip(true);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isPlaying, canSkip]);

  const handleSkip = () => {
    if (canSkip) {
      setAdProgress(100);
      setAdCompleted(true);
      setTimeout(() => {
        onAdComplete();
      }, 500);
    }
  };

  const handleClose = () => {
    if (!isPlaying || canSkip) {
      onClose();
    }
  };

  const handlePlay = () => {
    setIsPlaying(true);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="relative w-full max-w-lg mx-4 bg-[#1a1a2e] rounded-2xl overflow-hidden"
          >
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/50 hover:bg-black/70 flex items-center justify-center transition-colors z-10"
            >
              <X className="w-4 h-4 text-white" />
            </button>

            <div className="relative aspect-video bg-gradient-to-br from-purple-900/50 to-blue-900/50">
              {adCompleted ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mb-4">
                    <CheckCircle className="w-10 h-10 text-green-500" />
                  </div>
                  <p className="text-white font-semibold text-lg">广告已完成</p>
                  <p className="text-text-secondary text-sm mt-1">正在跳转...</p>
                </div>
              ) : isPlaying ? (
                <>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="w-32 h-32 mx-auto mb-4 rounded-full gradient-btn flex items-center justify-center">
                        <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center">
                          <Play className="w-8 h-8 text-white ml-1" />
                        </div>
                      </div>
                      <p className="text-white font-medium">广告播放中...</p>
                      <p className="text-text-secondary text-sm mt-1">精彩内容即将呈现</p>
                    </div>
                  </div>

                  <div className="absolute bottom-0 left-0 right-0 bg-black/60 p-4">
                    <div className="flex items-center justify-between gap-4 mb-2">
                      <span className="text-white text-sm font-medium">广告</span>
                      <button
                        onClick={handleSkip}
                        disabled={!canSkip}
                        className={`
                          flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-all
                          ${canSkip
                            ? 'bg-white text-[#1a1a2e] hover:bg-white/90 cursor-pointer'
                            : 'bg-white/10 text-white/50 cursor-not-allowed'
                          }
                        `}
                      >
                        <SkipForward className="w-4 h-4" />
                        {canSkip ? '跳过广告' : `${Math.ceil((100 - adProgress) / 2) / 10}秒后跳过`}
                      </button>
                    </div>
                    <div className="h-1 bg-white/20 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#4facfe] rounded-full transition-all duration-100"
                        style={{ width: `${adProgress}%` }}
                      />
                    </div>
                  </div>
                </>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div
                    onClick={handlePlay}
                    className="w-20 h-20 rounded-full gradient-btn flex items-center justify-center cursor-pointer hover:scale-110 transition-transform"
                  >
                    <Play className="w-10 h-10 text-white ml-1" />
                  </div>
                  <p className="text-white font-medium mt-4">观看广告后下载</p>
                  <p className="text-text-secondary text-sm mt-1">广告时长约10秒</p>
                </div>
              )}
            </div>

            <div className="p-6">
              <h3 className="text-white font-semibold text-lg mb-2">获取您的文件</h3>
              <p className="text-text-secondary text-sm">
                观看完广告后即可下载转换完成的文件
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}