import React, { useState } from 'react'
import { Grid, Radio, Share2 } from 'lucide-react'

export const ConceptConstellation: React.FC = () => {
  const [nodes, setNodes] = useState([
    { id: 1, x: 20, y: 30, label: 'Idée A' },
    { id: 2, x: 50, y: 70, label: 'Projet B' },
    { id: 3, x: 80, y: 40, label: 'Note C' },
    { id: 4, x: 40, y: 20, label: 'Source D' },
  ])
  const [connections, setConnections] = useState<[number, number][]>([])
  const [selected, setSelected] = useState<number | null>(null)

  const handleNodeClick = (id: number) => {
    if (selected === null) {
      setSelected(id)
    } else if (selected === id) {
      setSelected(null)
    } else {
      // Check if connection exists
      const exists = connections.some(
        c => (c[0] === selected && c[1] === id) || (c[0] === id && c[1] === selected)
      )
      if (!exists) {
        setConnections([...connections, [selected, id]])
      }
      setSelected(null)
    }
  }

  return (
    <div className="relative my-10 min-h-[300px] select-none overflow-hidden rounded-3xl bg-slate-900 p-8">
      <h4 className="pointer-events-none relative z-10 mb-4 flex items-center gap-2 font-bold text-white">
        <Share2 size={18} className="text-salmon-400" /> Constellation de Pensée
      </h4>
      <p className="pointer-events-none mb-8 text-xs text-slate-400">
        Cliquez sur deux points pour créer une connexion.
      </p>

      <div className="absolute inset-0">
        <svg className="h-full w-full">
          {connections.map(([a, b], i) => {
            const nodeA = nodes.find(n => n.id === a)!
            const nodeB = nodes.find(n => n.id === b)!
            return (
              <line
                key={i}
                x1={`${nodeA.x}%`}
                y1={`${nodeA.y}%`}
                x2={`${nodeB.x}%`}
                y2={`${nodeB.y}%`}
                stroke="#FF9AA2"
                strokeWidth="2"
                strokeOpacity="0.6"
                className="animate-draw"
              />
            )
          })}
          {selected &&
            nodes.map(
              n =>
                n.id !== selected && (
                  <line
                    key={`guide-${n.id}`}
                    x1={`${nodes.find(no => no.id === selected)!.x}%`}
                    y1={`${nodes.find(no => no.id === selected)!.y}%`}
                    x2={`${n.x}%`}
                    y2={`${n.y}%`}
                    stroke="#ffffff"
                    strokeWidth="1"
                    strokeOpacity="0.1"
                    strokeDasharray="4 4"
                  />
                )
            )}
        </svg>

        {nodes.map(node => (
          <div
            key={node.id}
            onClick={() => handleNodeClick(node.id)}
            className={`absolute flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 transform cursor-pointer items-center justify-center rounded-full transition-all duration-300 hover:scale-110 ${selected === node.id ? 'bg-salmon-400 shadow-[0_0_15px_rgba(255,154,162,0.8)]' : 'bg-slate-700 hover:bg-slate-600'}`}
            style={{ left: `${node.x}%`, top: `${node.y}%` }}
          >
            <div className="h-3 w-3 rounded-full bg-white"></div>
            <span className="absolute top-14 whitespace-nowrap text-xs font-bold text-slate-300">
              {node.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export const SignalTuner: React.FC = () => {
  const [freq, setFreq] = useState(10) // 0 to 100
  const isTuned = freq > 85 && freq < 95

  return (
    <div className="bg-cream-100 my-10 flex flex-col items-center rounded-3xl border border-slate-200 p-8 shadow-sm">
      <h4 className="mb-6 flex items-center gap-2 font-serif font-bold text-slate-700">
        <Radio size={18} className="text-skysoft-500" /> Tuner de Fréquence
      </h4>

      {/* Visualizer Screen */}
      <div className="relative mb-8 flex h-32 w-full items-center justify-center overflow-hidden rounded-xl border-4 border-slate-300 bg-slate-800">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)',
            backgroundSize: '10px 10px',
          }}
        ></div>

        {isTuned ? (
          <svg className="animate-fade-in h-20 w-full" viewBox="0 0 200 50">
            <path d="M0,25 Q50,5 100,25 T200,25" fill="none" stroke="#B5EAD7" strokeWidth="4" />
          </svg>
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            {/* Static Noise Simulation */}
            <div className="relative h-full w-full overflow-hidden">
              {Array.from({ length: 20 }).map((_, i) => (
                <div
                  key={i}
                  className="absolute h-[2px] w-full bg-slate-600/50"
                  style={{
                    top: `${Math.random() * 100}%`,
                    transform: `rotate(${Math.random() * 10 - 5}deg)`,
                    opacity: Math.random(),
                  }}
                ></div>
              ))}
              <p className="absolute inset-0 flex items-center justify-center font-mono font-bold tracking-widest text-slate-500 opacity-50">
                NO SIGNAL
              </p>
            </div>
          </div>
        )}
      </div>

      {/* The Knob */}
      <div className="relative h-32 w-32">
        <div
          className="flex h-full w-full cursor-ew-resize items-center justify-center rounded-full border border-slate-200 bg-gradient-to-b from-white to-slate-100 shadow-lg active:cursor-grabbing"
          style={{ transform: `rotate(${freq * 3.6 - 180}deg)` }}
        >
          <div className="bg-salmon-400 absolute top-2 h-4 w-2 rounded-full shadow-inner"></div>
          <div className="h-20 w-20 rounded-full border border-slate-100 bg-slate-50 shadow-inner"></div>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={freq}
          onChange={e => setFreq(Number(e.target.value))}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </div>

      <p className="mt-6 text-xs font-bold uppercase tracking-widest text-slate-400">
        {isTuned ? 'Signal Clair (90.0 MHz)' : 'Recherche...'}
      </p>
    </div>
  )
}

export const EntropySlider: React.FC = () => {
  const [entropy, setEntropy] = useState(50) // 0 (Order) to 100 (Chaos)

  // Pre-calculate random positions for chaos
  const boxes = Array.from({ length: 16 }).map((_, i) => ({
    id: i,
    // Grid position (Order)
    gx: (i % 4) * 25,
    gy: Math.floor(i / 4) * 25,
    // Random position (Chaos) - simplified deterministic random
    rx: (i * 137) % 90,
    ry: (i * 43) % 90,
    r: (i * 7) % 360,
  }))

  return (
    <div className="my-12">
      <h4 className="mb-8 flex items-center justify-center gap-2 text-center font-serif font-bold text-slate-700">
        <Grid size={18} className="text-salmon-400" /> Jauge d'Entropie
      </h4>

      <div className="relative mx-auto mb-8 h-64 w-64 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
        {boxes.map(b => {
          // Interpolate between grid and random
          const pct = entropy / 100
          const x = b.gx + (b.rx - b.gx) * pct
          const y = b.gy + (b.ry - b.gy) * pct
          const rot = b.r * pct

          return (
            <div
              key={b.id}
              className="absolute h-4 w-4 rounded-sm bg-slate-800 transition-all duration-75 ease-linear"
              style={{
                left: `calc(${x}% + 10px)`, // + offset to center roughly
                top: `calc(${y}% + 10px)`,
                transform: `rotate(${rot}deg)`,
              }}
            ></div>
          )
        })}
      </div>

      <div className="mx-auto max-w-xs px-4">
        <div className="mb-2 flex justify-between text-xs font-bold uppercase tracking-widest text-slate-400">
          <span>Ordre</span>
          <span>Chaos</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={entropy}
          onChange={e => setEntropy(Number(e.target.value))}
          className="from-skysoft-300 to-salmon-300 h-2 w-full cursor-pointer appearance-none rounded-full bg-gradient-to-r"
        />
      </div>
    </div>
  )
}
