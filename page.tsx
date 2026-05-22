'use client'

import { useEffect, useState, useRef } from 'react'
import { useSearchParams } from 'next/navigation'

// ─────────────────────────────────────────────
// CONFIG — update these two values per webinar
// OR pass them via URL params (recommended)
// ─────────────────────────────────────────────
const DEFAULT_ZOOM_URL = 'https://zoom.us/j/YOUR_MEETING_ID'
const DEFAULT_WEBINAR_TITLE = 'The Virtual Front Desk Fix'

// How many minutes before start to show the Join button early
const EARLY_ACCESS_MINUTES = 15

type CountdownState = {
  hours: string
  mins: string
  secs: string
  isLive: boolean
  isEarly: boolean // within EARLY_ACCESS_MINUTES of start
}

function pad(n: number) {
  return n < 10 ? '0' + n : String(n)
}

function formatWebinarDate(d: Date) {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ]
  let h = d.getHours()
  const m = d.getMinutes()
  const ampm = h >= 12 ? 'PM' : 'AM'
  h = h % 12 || 12
  const mStr = m < 10 ? '0' + m : String(m)
  return `${days[d.getDay()]}, ${months[d.getMonth()]} ${d.getDate()} at ${h}:${mStr} ${ampm} ET`
}

export default function WebinarBroadcastPage() {
  const searchParams = useSearchParams()

  // ── Resolve webinar config from URL params ──
  // Usage: /webinar-broadcast?t=1716400800&zoom=https://zoom.us/j/123&title=My+Webinar
  const timestampParam = searchParams.get('t')
  const zoomParam = searchParams.get('zoom')
  const titleParam = searchParams.get('title')

  const webinarDate: Date | null = timestampParam
    ? new Date(parseInt(timestampParam) * 1000)
    : null

  const zoomUrl = zoomParam ? decodeURIComponent(zoomParam) : DEFAULT_ZOOM_URL
  const webinarTitle = titleParam ? decodeURIComponent(titleParam) : DEFAULT_WEBINAR_TITLE

  const [countdown, setCountdown] = useState<CountdownState>({
    hours: '00',
    mins: '00',
    secs: '00',
    isLive: false,
    isEarly: false,
  })

  const [showPreview, setShowPreview] = useState(false) // dev toggle
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (!webinarDate) return

    const tick = () => {
      const now = new Date()
      const diff = webinarDate.getTime() - now.getTime()
      const earlyMs = EARLY_ACCESS_MINUTES * 60 * 1000

      if (diff <= 0) {
        setCountdown({ hours: '00', mins: '00', secs: '00', isLive: true, isEarly: true })
        if (intervalRef.current) clearInterval(intervalRef.current)
        return
      }

      const h = Math.floor(diff / 3600000)
      const m = Math.floor((diff % 3600000) / 60000)
      const s = Math.floor((diff % 60000) / 1000)

      setCountdown({
        hours: pad(h),
        mins: pad(m),
        secs: pad(s),
        isLive: false,
        isEarly: diff <= earlyMs,
      })
    }

    tick()
    intervalRef.current = setInterval(tick, 1000)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [webinarDate])

  const isLiveState = countdown.isLive || showPreview

  return (
    <main style={styles.root}>
      <div style={styles.bgGrid} />
      <div style={styles.bgGlow} />

      {/* Dev preview toggle — remove before go-live */}
      {process.env.NODE_ENV === 'development' && (
        <button style={styles.devToggle} onClick={() => setShowPreview(p => !p)}>
          {showPreview ? '👁 Showing: Live' : '👁 Showing: Pre-live'}
        </button>
      )}

      <div style={styles.content}>
        {!isLiveState ? (
          <PreLiveView
            countdown={countdown}
            webinarDate={webinarDate}
            webinarTitle={webinarTitle}
            zoomUrl={zoomUrl}
          />
        ) : (
          <LiveView zoomUrl={zoomUrl} webinarTitle={webinarTitle} />
        )}
      </div>
    </main>
  )
}

// ─────────────────────────────────────────────
// PRE-LIVE STATE
// ─────────────────────────────────────────────
function PreLiveView({
  countdown,
  webinarDate,
  webinarTitle,
  zoomUrl,
}: {
  countdown: CountdownState
  webinarDate: Date | null
  webinarTitle: string
  zoomUrl: string
}) {
  return (
    <>
      <div style={styles.badge}>
        <span style={styles.pulseDot} />
        Virtual Front Desk Academy
      </div>

      <h1 style={styles.headline}>
        Your seat is saved.<br />
        <em style={styles.headlineAccent}>We start very soon.</em>
      </h1>

      <p style={styles.subhead}>
        Stay on this page — the Join button appears automatically when we go live.<br />
        <strong style={{ color: 'rgba(232,228,217,0.7)', fontWeight: 400 }}>{webinarTitle}</strong>
      </p>

      <div style={styles.countdownWrap}>
        <p style={styles.countdownLabel}>Starting in</p>
        <div style={styles.countdownGrid}>
          <CountUnit value={countdown.hours} label="Hours" />
          <span style={styles.sep}>:</span>
          <CountUnit value={countdown.mins} label="Minutes" />
          <span style={styles.sep}>:</span>
          <CountUnit value={countdown.secs} label="Seconds" />
        </div>
        {webinarDate && (
          <p style={styles.webinarTime}>
            Scheduled for{' '}
            <strong style={{ color: 'rgba(232,228,217,0.75)', fontWeight: 500 }}>
              {formatWebinarDate(webinarDate)}
            </strong>
          </p>
        )}
        {!webinarDate && (
          <p style={{ ...styles.webinarTime, color: '#f87171' }}>
            ⚠ No webinar time found — check your link includes a ?t= parameter.
          </p>
        )}
      </div>

      {/* Show join button early if within 15 min */}
      {countdown.isEarly && (
        <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
          <p style={{ ...styles.webinarTime, marginBottom: '0.75rem', color: '#34d399' }}>
            🎉 We're almost live — you can join now!
          </p>
          <a href={zoomUrl} target="_blank" rel="noopener noreferrer" style={styles.joinBtn}>
            Join Early →
          </a>
        </div>
      )}

      <div style={styles.divider} />
      <div style={styles.expectRow}>
        {[
          ['🕐', 'Be here 5 min early'],
          ['🎧', 'Test your audio'],
          ['📓', 'Have a notepad ready'],
        ].map(([icon, text]) => (
          <div key={text} style={styles.expectItem}>
            <span>{icon}</span>
            <span>{text}</span>
          </div>
        ))}
      </div>
    </>
  )
}

// ─────────────────────────────────────────────
// LIVE STATE
// ─────────────────────────────────────────────
function LiveView({ zoomUrl, webinarTitle }: { zoomUrl: string; webinarTitle: string }) {
  return (
    <>
      <div style={styles.badge}>
        <span style={styles.liveDot} />
        Virtual Front Desk Academy
        <span style={styles.liveTag}>
          <span style={styles.liveDot} /> LIVE
        </span>
      </div>

      <h1 style={styles.headline}>
        We&apos;re live.<br />
        <em style={styles.headlineAccent}>Join us now.</em>
      </h1>

      <p style={{ ...styles.subhead, marginBottom: '1.5rem' }}>
        {webinarTitle} is live. Click below to enter the webinar room.
      </p>

      <a href={zoomUrl} target="_blank" rel="noopener noreferrer" style={styles.joinBtn}>
        Join the Live Webinar →
      </a>

      <p style={styles.disclaimer}>
        Having trouble? Refresh this page or make sure your Zoom app is up to date.
      </p>
    </>
  )
}

// ─────────────────────────────────────────────
// COUNTDOWN UNIT
// ─────────────────────────────────────────────
function CountUnit({ value, label }: { value: string; label: string }) {
  return (
    <div style={styles.cdUnit}>
      <div style={styles.cdNum}>{value}</div>
      <div style={styles.cdLabel}>{label}</div>
    </div>
  )
}

// ─────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────
const styles: Record<string, React.CSSProperties> = {
  root: {
    fontFamily: "'DM Sans', sans-serif",
    background: '#0a0f1e',
    color: '#e8e4d9',
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem 1rem',
    position: 'relative',
    overflow: 'hidden',
  },
  bgGrid: {
    position: 'absolute',
    inset: 0,
    backgroundImage: `
      linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)
    `,
    backgroundSize: '40px 40px',
    zIndex: 0,
  },
  bgGlow: {
    position: 'absolute',
    width: '600px',
    height: '600px',
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(16,185,129,0.07) 0%, transparent 70%)',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    zIndex: 0,
  },
  content: {
    position: 'relative',
    zIndex: 1,
    textAlign: 'center',
    maxWidth: '620px',
    width: '100%',
  },
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    background: 'rgba(16,185,129,0.1)',
    border: '1px solid rgba(16,185,129,0.25)',
    borderRadius: '100px',
    padding: '6px 16px',
    fontSize: '12px',
    fontWeight: 500,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    color: '#34d399',
    marginBottom: '2rem',
  },
  pulseDot: {
    display: 'inline-block',
    width: '7px',
    height: '7px',
    borderRadius: '50%',
    background: '#34d399',
  },
  liveDot: {
    display: 'inline-block',
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    background: '#f87171',
  },
  liveTag: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    background: 'rgba(239,68,68,0.15)',
    border: '1px solid rgba(239,68,68,0.3)',
    borderRadius: '100px',
    padding: '3px 10px',
    fontSize: '10px',
    fontWeight: 600,
    letterSpacing: '0.1em',
    color: '#f87171',
    marginLeft: '4px',
  },
  headline: {
    fontFamily: "'DM Serif Display', serif",
    fontSize: 'clamp(26px, 5vw, 40px)',
    lineHeight: 1.2,
    color: '#f5f0e8',
    marginBottom: '0.75rem',
    fontStyle: 'normal',
  },
  headlineAccent: {
    fontStyle: 'italic',
    color: '#34d399',
  },
  subhead: {
    fontSize: '15px',
    fontWeight: 300,
    color: 'rgba(232,228,217,0.55)',
    marginBottom: '2.5rem',
    lineHeight: 1.65,
  },
  countdownWrap: {
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '16px',
    padding: '2rem',
    marginBottom: '2rem',
  },
  countdownLabel: {
    fontSize: '11px',
    fontWeight: 500,
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    color: 'rgba(232,228,217,0.35)',
    marginBottom: '1.25rem',
  },
  countdownGrid: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'flex-start',
    gap: '1rem',
    marginBottom: '1rem',
  },
  cdUnit: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '6px',
  },
  cdNum: {
    fontFamily: "'DM Serif Display', serif",
    fontSize: '42px',
    lineHeight: 1,
    color: '#f5f0e8',
    minWidth: '72px',
    background: 'rgba(255,255,255,0.06)',
    borderRadius: '10px',
    padding: '10px 0',
    textAlign: 'center',
  },
  cdLabel: {
    fontSize: '10px',
    fontWeight: 500,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    color: 'rgba(232,228,217,0.3)',
  },
  sep: {
    fontFamily: "'DM Serif Display', serif",
    fontSize: '36px',
    color: 'rgba(232,228,217,0.2)',
    marginTop: '10px',
  },
  webinarTime: {
    fontSize: '13px',
    color: 'rgba(232,228,217,0.4)',
  },
  joinBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '10px',
    background: '#10b981',
    color: '#fff',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '15px',
    fontWeight: 500,
    padding: '14px 36px',
    borderRadius: '100px',
    border: 'none',
    cursor: 'pointer',
    textDecoration: 'none',
    marginBottom: '1.25rem',
  },
  disclaimer: {
    fontSize: '12px',
    color: 'rgba(232,228,217,0.3)',
    lineHeight: 1.6,
  },
  divider: {
    width: '40px',
    height: '1px',
    background: 'rgba(255,255,255,0.08)',
    margin: '1.5rem auto',
  },
  expectRow: {
    display: 'flex',
    justifyContent: 'center',
    gap: '2rem',
    flexWrap: 'wrap',
  },
  expectItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    fontSize: '13px',
    color: 'rgba(232,228,217,0.45)',
  },
  devToggle: {
    position: 'absolute',
    top: '1rem',
    right: '1rem',
    background: 'rgba(255,255,255,0.07)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: '8px',
    padding: '6px 12px',
    fontSize: '12px',
    color: 'rgba(232,228,217,0.5)',
    cursor: 'pointer',
    zIndex: 10,
  },
}
