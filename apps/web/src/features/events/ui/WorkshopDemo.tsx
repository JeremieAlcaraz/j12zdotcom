import { useState } from 'react'
import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import type { WorkshopPage } from '../model/workshop-pages'

interface WorkshopDemoProps {
  page: WorkshopPage
  title: string
}

/** Avant et après : ce qu'on donne à l'IA, ce qu'elle répond, et la phrase à remarquer. */
export default function WorkshopDemo({ page, title }: WorkshopDemoProps) {
  const [current, setCurrent] = useState(0)
  const example = page.examples[current]

  return (
    <MotionConfig reducedMotion="user">
      <section className="soft-wrap soft-section">
        <h2>{title}</h2>
        <div className="workshop-demo" data-tone="lilac">
          <div className="workshop-demo__tabs" role="group" aria-label="Choisir un exemple">
            {page.examples.map(({ tab }, index) => (
              <button key={tab} type="button" aria-pressed={index === current} onClick={() => setCurrent(index)}>{tab}</button>
            ))}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={example.tab}
              className="workshop-demo__papers"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              <div>
                <h3>{example.before.title}</h3>
                {example.before.lines.map(line => <p key={line}>{line}</p>)}
              </div>
              <div>
                <img src="/covers/pages/atelier-robot.svg" alt="" width="150" height="130" />
                <h3>{example.after.title}</h3>
                {example.after.lines.map(line => <p key={line}>{line}</p>)}
                <p><mark>{example.after.highlight}</mark></p>
              </div>
            </motion.div>
          </AnimatePresence>
          <div className="workshop-demo__host">
            <img src="/covers/pages/perso-buste.svg" alt="Jérémie" />
            <p key={example.tab}>{page.demoRemark}</p>
          </div>
        </div>
      </section>
    </MotionConfig>
  )
}
