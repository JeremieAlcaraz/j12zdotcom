import { motion } from 'motion/react'
import { Search, Home, Cloud } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <div
      className="notfound-root"
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        overflow: 'hidden',
        position: 'relative',
        fontFamily: 'var(--font-family-sans)',
        background: 'var(--ds-surface)',
        color: 'var(--ds-text)',
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -60%)',
          fontSize: 'clamp(8rem, 24vw, 14rem)',
          fontWeight: 900,
          letterSpacing: '-0.08em',
          color: 'color-mix(in oklab, var(--ds-text) 10%, transparent)',
          userSelect: 'none',
          zIndex: 0,
        }}
      >
        404
      </div>

      <motion.div
        style={{
          position: 'absolute',
          top: '5rem',
          left: 'max(1rem, 8vw)',
          color: 'color-mix(in oklab, var(--ds-primary) 20%, var(--ds-surface))',
          zIndex: 0,
        }}
        animate={{ y: [0, -20, 0], x: [0, 10, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Cloud size={120} />
      </motion.div>

      <motion.div
        style={{
          position: 'absolute',
          bottom: '8rem',
          right: 'max(1rem, 8vw)',
          color: 'color-mix(in oklab, var(--ds-primary) 20%, var(--ds-surface))',
          zIndex: 0,
        }}
        animate={{ y: [0, 20, 0], x: [0, -15, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Cloud size={180} />
      </motion.div>

      <div
        style={{
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          maxWidth: '40rem',
          textAlign: 'center',
          gap: '2rem',
        }}
      >
        <div style={{ position: 'relative' }}>
          <motion.div
            animate={{ y: [0, -15, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ position: 'relative' }}
          >
            <svg
              width="200"
              height="200"
              viewBox="0 0 200 200"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              style={{ filter: 'drop-shadow(0 20px 40px color-mix(in oklab, var(--ds-text) 8%, transparent))' }}
            >
              <motion.path
                d="M100 20C150 20 180 50 180 100C180 150 160 180 100 180C40 180 20 150 20 100C20 50 50 20 100 20Z"
                fill="var(--card-bg)"
                stroke="color-mix(in oklab, var(--card-border) 90%, white)"
                strokeWidth="4"
                animate={{
                  d: [
                    'M100 20C150 20 180 50 180 100C180 150 160 180 100 180C40 180 20 150 20 100C20 50 50 20 100 20Z',
                    'M100 30C160 20 170 60 180 100C190 140 150 180 100 170C50 160 15 150 20 100C25 50 40 40 100 30Z',
                    'M100 20C150 20 180 50 180 100C180 150 160 180 100 180C40 180 20 150 20 100C20 50 50 20 100 20Z',
                  ],
                }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              />

              <motion.circle
                cx="70"
                cy="85"
                r="8"
                fill="var(--ds-text)"
                animate={{ cx: [70, 75, 70, 65, 70] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              />
              <motion.circle
                cx="130"
                cy="85"
                r="8"
                fill="var(--ds-text)"
                animate={{ cx: [130, 135, 130, 125, 130] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              />

              <motion.g
                animate={{ opacity: [0, 0, 1, 0, 0] }}
                transition={{ duration: 4, repeat: Infinity, times: [0, 0.45, 0.5, 0.55, 1] }}
                fill="var(--card-bg)"
              >
                <rect x="60" y="75" width="20" height="20" />
                <rect x="120" y="75" width="20" height="20" />
                <path d="M62 85 Q70 88 78 85" stroke="var(--ds-text)" strokeWidth="3" strokeLinecap="round" fill="none" />
                <path d="M122 85 Q130 88 138 85" stroke="var(--ds-text)" strokeWidth="3" strokeLinecap="round" fill="none" />
              </motion.g>

              <circle cx="55" cy="100" r="12" fill="color-mix(in oklab, var(--ds-primary) 24%, pink)" opacity="0.6" />
              <circle cx="145" cy="100" r="12" fill="color-mix(in oklab, var(--ds-primary) 24%, pink)" opacity="0.6" />

              <motion.path
                d="M 90 105 Q 100 115 110 105"
                stroke="var(--ds-text)"
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
              />
            </svg>

            <motion.div
              style={{
                position: 'absolute',
                bottom: '-0.5rem',
                right: '-1rem',
                color: 'var(--ds-primary-ink)',
                filter: 'drop-shadow(0 6px 10px color-mix(in oklab, var(--ds-primary) 25%, transparent))',
              }}
              animate={{ rotate: [-10, 10, -10], x: [-5, 5, -5], y: [0, 5, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Search size={64} strokeWidth={2.5} />
            </motion.div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          style={{ display: 'grid', gap: '1rem' }}
        >
          <div
            style={{
              display: 'inline-block',
              padding: '0.35rem 0.9rem',
              borderRadius: '999px',
              background: 'color-mix(in oklab, var(--ds-primary) 10%, transparent)',
              color: 'var(--ds-primary-ink)',
              fontSize: '0.875rem',
              fontWeight: 700,
              border: '1px solid color-mix(in oklab, var(--ds-primary) 25%, transparent)',
              justifySelf: 'center',
            }}
          >
            Erreur 404
          </div>

          <h1
            style={{
              margin: 0,
              fontFamily: 'var(--font-family-heading, var(--font-family-sans))',
              fontSize: 'clamp(2rem, 6vw, 3.25rem)',
              fontWeight: 800,
              color: 'var(--ds-text)',
              letterSpacing: '-0.03em',
            }}
          >
            Vous êtes <span style={{ color: 'var(--ds-primary-ink)' }}>perdu·e</span> ?
          </h1>

          <p
            style={{
              margin: 0,
              color: 'var(--card-text-muted)',
              fontSize: '1.1rem',
              lineHeight: 1.6,
              maxWidth: '36rem',
            }}
          >
            Notre petit détective cherche partout, mais il semblerait que la page que vous demandez se soit envolée.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          <a
            href="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              padding: '0.9rem 1.4rem',
              borderRadius: '999px',
              border: '1px solid var(--ds-primary)',
              background: 'var(--ds-primary)',
              color: 'var(--ds-primary-content)',
              textDecoration: 'none',
              fontWeight: 700,
              boxShadow: '0 8px 20px color-mix(in oklab, var(--ds-primary) 30%, transparent)',
            }}
          >
            <Home size={20} />
            Retour à la maison
          </a>
        </motion.div>
      </div>
    </div>
  )
}
