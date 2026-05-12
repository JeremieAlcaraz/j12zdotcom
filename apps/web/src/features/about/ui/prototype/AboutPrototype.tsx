// Temporary phase-1 port from _plans/about-me.
// Tracked by epic #555. To be refactored in #562/#563.
import './about-prototype.css'
import { Hero } from './Hero'
import { TrustedBy } from './TrustedBy'
import { Philosophy } from './Philosophy'
import { Icebreakers } from './Icebreakers'
import { Learners } from './Learners'
import { Timeline } from './Timeline'

export default function AboutPrototype() {
  return (
    <div className="about-prototype min-h-screen selection:bg-peach selection:text-ink relative overflow-x-hidden">
      <div className="grain-overlay" />

      {/* Decorative background blobs */}
      <div className="fixed top-[-10%] right-[-10%] w-[40vw] h-[40vw] bg-peach/30 blur-[120px] rounded-full pointer-events-none -z-10 animate-pulse" />
      <div className="fixed bottom-[10%] left-[-10%] w-[35vw] h-[35vw] bg-lavender/30 blur-[100px] rounded-full pointer-events-none -z-10" />
      <div className="fixed top-[40%] left-[20%] w-[20vw] h-[20vw] bg-sage/20 blur-[80px] rounded-full pointer-events-none -z-10" />

      <Hero />
      <TrustedBy />
      <Philosophy />
      <Icebreakers />
      <Learners />
      <Timeline />
    </div>
  )
}
