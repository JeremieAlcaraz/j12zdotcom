// App-native about page components, originally ported from _plans/about-me.
// Tracked by epic #555. Animation/design-system cleanup continues in #564/#567.
import { MotionConfig } from 'motion/react'
import './about-page.css'
import { AboutHero } from './AboutHero'
import { AboutTrustedBy } from './AboutTrustedBy'
import { AboutPhilosophy } from './AboutPhilosophy'
import { AboutIcebreakers } from './AboutIcebreakers'
import { AboutLearners } from './AboutLearners'
import { AboutTimeline } from './AboutTimeline'

export default function AboutPage() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="about-page min-h-screen selection:bg-peach selection:text-ink relative overflow-x-hidden">
        <div className="grain-overlay" />

        {/* Decorative background blobs */}
        <div className="fixed top-[-10%] right-[-10%] w-[40vw] h-[40vw] bg-peach/30 blur-[120px] rounded-full pointer-events-none -z-10 animate-pulse" />
        <div className="fixed bottom-[10%] left-[-10%] w-[35vw] h-[35vw] bg-lavender/30 blur-[100px] rounded-full pointer-events-none -z-10" />
        <div className="fixed top-[40%] left-[20%] w-[20vw] h-[20vw] bg-sage/20 blur-[80px] rounded-full pointer-events-none -z-10" />

        <AboutHero />
        <AboutTrustedBy />
        <AboutPhilosophy />
        <AboutIcebreakers />
        <AboutLearners />
        <AboutTimeline />
      </div>
    </MotionConfig>
  )
}
