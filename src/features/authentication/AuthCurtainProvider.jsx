import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { cn } from '../../utils/cn.js'
import { AuthCurtainContext } from './authCurtainContext.js'

const PLEATED_GRAY_CURTAIN = {
  backgroundImage: [
    'radial-gradient(ellipse at 50% 45%, rgba(226, 232, 240, 0.16) 0%, rgba(15, 23, 42, 0.45) 70%, rgba(7, 10, 18, 0.78) 100%)',
    'repeating-linear-gradient(90deg, #1b1f28 0px, #353c4b 14px, #586174 26px, #2b313e 40px, #171b23 54px)',
  ].join(', '),
}

function CurtainTopSwags() {
  return (
    <svg
      viewBox="0 0 1200 110"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 top-0 h-20 w-full sm:h-24"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="curtain-swag-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e232d" />
          <stop offset="55%" stopColor="#4b5466" />
          <stop offset="100%" stopColor="#262c37" />
        </linearGradient>
      </defs>
      <path
        d="M0,0 H1200 V24 Q1050,108 900,24 Q750,108 600,24 Q450,108 300,24 Q150,108 0,24 Z"
        fill="url(#curtain-swag-grad)"
      />
      <path
        d="M0,12 Q150,86 300,12 Q450,86 600,12 Q750,86 900,12 Q1050,86 1200,12"
        fill="none"
        stroke="#647087"
        strokeOpacity="0.45"
        strokeWidth="2"
      />
      <path
        d="M0,20 Q150,98 300,20 Q450,98 600,20 Q750,98 900,20 Q1050,98 1200,20"
        fill="none"
        stroke="#11151d"
        strokeOpacity="0.65"
        strokeWidth="2.5"
      />
    </svg>
  )
}

/**
 * Provides a gray pleated theater-curtain close-and-open transition
 * when navigating between Sign In and Sign Up pages.
 */
export function AuthCurtainProvider({ children }) {
  const navigate = useNavigate()
  const [phase, setPhase] = useState('idle') // 'idle' | 'mounting' | 'closing' | 'opening'
  const timersRef = useRef([])

  useEffect(() => {
    return () => {
      timersRef.current.forEach(clearTimeout)
    }
  }, [])

  const navigateWithCurtain = useCallback(
    (to) => {
      if (phase !== 'idle') return
      timersRef.current.forEach(clearTimeout)
      timersRef.current = []

      setPhase('mounting')

      const rafId = requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setPhase('closing')
        })
      })

      const t1 = setTimeout(() => {
        navigate(to)
        setPhase('opening')
      }, 360)

      const t2 = setTimeout(() => {
        setPhase('idle')
      }, 720)

      timersRef.current = [t1, t2, rafId]
    },
    [navigate, phase],
  )

  const value = useMemo(() => ({ navigateWithCurtain }), [navigateWithCurtain])

  const isClosed = phase === 'closing'

  return (
    <AuthCurtainContext.Provider value={value}>
      {children}

      {phase !== 'idle' && (
        <div
          aria-hidden="true"
          className="pointer-events-auto fixed inset-0 z-50 flex overflow-hidden"
        >
          {/* Left Pleated Gray Curtain */}
          <div
            style={PLEATED_GRAY_CURTAIN}
            className={cn(
              'relative h-full w-1/2 border-r border-slate-400/25 shadow-2xl shadow-black/80 transition-transform duration-300 ease-in-out',
              isClosed ? 'translate-x-0' : '-translate-x-full',
            )}
          >
            <CurtainTopSwags />
          </div>

          {/* Right Pleated Gray Curtain */}
          <div
            style={PLEATED_GRAY_CURTAIN}
            className={cn(
              'relative h-full w-1/2 border-l border-slate-400/25 shadow-2xl shadow-black/80 transition-transform duration-300 ease-in-out',
              isClosed ? 'translate-x-0' : 'translate-x-full',
            )}
          >
            <CurtainTopSwags />
          </div>
        </div>
      )}
    </AuthCurtainContext.Provider>
  )
}
