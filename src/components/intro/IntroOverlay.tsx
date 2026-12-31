import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export default function IntroOverlay({ onComplete }: { onComplete: () => void }) {
  const [isVisible, setIsVisible] = useState(true)
  const [isMuted, setIsMuted] = useState(false)
  const [isReadyToExit, setIsReadyToExit] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  const handleExit = () => {
    setIsReadyToExit(true)
    if (videoRef.current && !videoRef.current.muted) {
      videoRef.current.volume = 0
    }
    setTimeout(() => {
      setIsVisible(false)
      document.body.style.overflow = 'unset'
      onComplete()
    }, 1000)
  }

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted
      setIsMuted(videoRef.current.muted)
    }
  }

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const handleLoadedMetadata = async () => {
      const targetDuration = 10
      const playbackRate = Math.max(0.5, Math.min(1.0, video.duration / targetDuration))
      video.playbackRate = playbackRate
      video.volume = 1
      video.muted = false

      try {
        await video.play()
        setIsMuted(false)
      } catch {
        video.muted = true
        video.play()
        setIsMuted(true)

        const handleInteraction = () => {
          if (videoRef.current) {
            videoRef.current.muted = false
            videoRef.current.volume = 1
            setIsMuted(false)
          }
          window.removeEventListener('pointerdown', handleInteraction)
          window.removeEventListener('click', handleInteraction)
          window.removeEventListener('touchstart', handleInteraction)
          window.removeEventListener('keydown', handleInteraction)
        }
        window.addEventListener('pointerdown', handleInteraction)
        window.addEventListener('click', handleInteraction)
        window.addEventListener('touchstart', handleInteraction)
        window.addEventListener('keydown', handleInteraction)
      }
    }

    const handleTimeUpdate = () => {
      if (video.duration - video.currentTime < 0.8 && !isReadyToExit) {
        handleExit()
      }
    }

    video.addEventListener('loadedmetadata', handleLoadedMetadata)
    video.addEventListener('timeupdate', handleTimeUpdate)
    document.body.style.overflow = 'hidden'

    return () => {
      video.removeEventListener('loadedmetadata', handleLoadedMetadata)
      video.removeEventListener('timeupdate', handleTimeUpdate)
      document.body.style.overflow = 'unset'
    }
  }, [isReadyToExit])

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 1, ease: 'easeInOut' }}
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#21152B]"
        >
          <video
            ref={videoRef}
            playsInline
            preload="auto"
            className="h-full w-full object-cover"
          >
            <source src="/intro-video.mp4" type="video/mp4" />
            Your browser does not support the video tag.
          </video>

          <div className="fixed bottom-6 right-6 z-[60] flex items-center gap-3">
            <button
              onClick={toggleMute}
              className="bg-black/60 backdrop-blur-md border border-white/20 text-white hover:bg-black/80 rounded-full px-4 py-2 text-sm font-medium transition flex items-center gap-2"
            >
              {isMuted ? (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15zM17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" /></svg>
                  Unmute
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072M12 19.5v-15l-7 7H3a1 1 0 00-1 1v4a1 1 0 001 1h2l7 7z" /></svg>
                  Mute
                </>
              )}
            </button>
            <button
              onClick={handleExit}
              className="bg-black/60 backdrop-blur-md border border-white/20 text-white hover:bg-black/80 rounded-full px-4 py-2 text-sm font-medium transition"
            >
              Skip Intro
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
