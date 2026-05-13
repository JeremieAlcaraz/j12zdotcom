import React from 'react'

export const MoodDivider: React.FC = () => {
  return (
    <div className="my-12 flex items-center justify-center gap-4 opacity-60">
      <div
        className="h-px w-24"
        style={{ background: 'linear-gradient(to right, transparent, var(--blog-salmon))' }}
      />
      <div style={{ color: 'var(--blog-salmon)' }}>✦</div>
      <div
        className="h-px w-24"
        style={{ background: 'linear-gradient(to left, transparent, var(--blog-salmon))' }}
      />
    </div>
  )
}

export const WaveDivider: React.FC = () => {
  return (
    <div className="my-8 w-full overflow-hidden leading-[0] opacity-50">
      <svg
        className="relative block h-[50px] w-[calc(100%+1.3px)]"
        data-name="Layer 1"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 1200 120"
        preserveAspectRatio="none"
      >
        <path
          d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z"
          className="fill-skysoft-100"
        />
      </svg>
    </div>
  )
}

export const SlowSocialPost: React.FC = () => {
  return (
    <div className="border-salmon-300 bg-cream-50 my-10 rounded-xl border-l-4 p-8 font-serif text-lg italic leading-relaxed text-slate-700 shadow-sm">
      "Et si la vraie stratégie marketing, c'était simplement d'être tellement authentique que les
      bonnes personnes ne peuvent pas s'empêcher de résonner avec vous ?"
      <div className="mt-4 flex items-center gap-3 not-italic">
        <div className="h-8 w-8 overflow-hidden rounded-full bg-slate-200">
          <img
            src="https://picsum.photos/100/100?grayscale"
            className="h-full w-full object-cover"
          />
        </div>
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Note du jour
        </span>
      </div>
    </div>
  )
}
