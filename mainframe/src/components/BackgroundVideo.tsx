import { useEffect, useRef } from 'react'

const VIDEO_SRC =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260826_041744_63efcd78-bf7d-4039-99e2-2461e8a61903.mp4'

const SENSITIVITY = 0.8

export default function BackgroundVideo() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const targetTime = useRef(0)
  const requestedTime = useRef(0)
  const isSeeking = useRef(false)

  // Seek to the latest target. Only one seek is in flight at a time; the
  // onSeeked handler queues the next one, so fast mouse moves don't flood.
  const seek = () => {
    const video = videoRef.current
    if (!video) return
    isSeeking.current = true
    requestedTime.current = targetTime.current
    video.currentTime = targetTime.current
  }

  const handleSeeked = () => {
    isSeeking.current = false
    if (targetTime.current !== requestedTime.current) seek()
  }

  useEffect(() => {
    let prevX: number | null = null

    const onMouseMove = (e: MouseEvent) => {
      const video = videoRef.current
      const currentX = e.clientX
      if (prevX === null) {
        prevX = currentX
        return
      }
      const delta = currentX - prevX
      prevX = currentX

      if (!video) return
      const duration = video.duration
      if (!duration || !Number.isFinite(duration)) return

      const offset = (delta / window.innerWidth) * SENSITIVITY * duration
      targetTime.current = Math.min(Math.max(targetTime.current + offset, 0), duration)

      if (!isSeeking.current) seek()
    }

    window.addEventListener('mousemove', onMouseMove)
    return () => window.removeEventListener('mousemove', onMouseMove)
  }, [])

  return (
    <video
      ref={videoRef}
      src={VIDEO_SRC}
      muted
      playsInline
      preload="auto"
      onSeeked={handleSeeked}
      className="fixed inset-0 z-0 h-full w-full object-cover"
      style={{ objectPosition: '70% center' }}
    />
  )
}
