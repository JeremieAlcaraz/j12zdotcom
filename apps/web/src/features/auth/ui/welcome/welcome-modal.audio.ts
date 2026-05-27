let audioCtx: AudioContext | null = null

function getAudioContext() {
  const AudioContextConstructor = window.AudioContext
  audioCtx ??= new AudioContextConstructor()
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume()
  }
  return audioCtx
}

export function playChime(freq1 = 523.25, freq2 = 659.25, duration = 0.8) {
  try {
    const ctx = getAudioContext()
    const now = ctx.currentTime
    const osc1 = ctx.createOscillator()
    const gain1 = ctx.createGain()

    osc1.type = 'sine'
    osc1.frequency.setValueAtTime(freq1, now)
    osc1.frequency.exponentialRampToValueAtTime(freq1 * 1.01, now + duration)
    gain1.gain.setValueAtTime(0, now)
    gain1.gain.linearRampToValueAtTime(0.08, now + 0.05)
    gain1.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    osc1.connect(gain1)
    gain1.connect(ctx.destination)
    osc1.start(now)
    osc1.stop(now + duration)

    window.setTimeout(() => {
      try {
        const subCtx = getAudioContext()
        const subNow = subCtx.currentTime
        const osc2 = subCtx.createOscillator()
        const gain2 = subCtx.createGain()
        osc2.type = 'sine'
        osc2.frequency.setValueAtTime(freq2, subNow)
        gain2.gain.setValueAtTime(0, subNow)
        gain2.gain.linearRampToValueAtTime(0.06, subNow + 0.04)
        gain2.gain.exponentialRampToValueAtTime(0.0001, subNow + duration - 0.1)
        osc2.connect(gain2)
        gain2.connect(subCtx.destination)
        osc2.start(subNow)
        osc2.stop(subNow + duration - 0.1)
      } catch {
        // Audio is optional for this first integration.
      }
    }, 100)
  } catch {
    // Audio is optional for this first integration.
  }
}

export function playPop() {
  try {
    const ctx = getAudioContext()
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(150, now)
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.15)
    gain.gain.setValueAtTime(0.06, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.16)
  } catch {
    // Audio is optional for this first integration.
  }
}
