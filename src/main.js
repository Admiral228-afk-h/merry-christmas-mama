import './style.css'

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

/* ---------- Soft snowfall inside the hero ---------- */

const snowCanvas = document.querySelector('#snow')
const hero = document.querySelector('.hero')

if (snowCanvas && hero) {
  const ctx = snowCanvas.getContext('2d')

  if (ctx) {
    let flakes = []
    let width = 0
    let height = 0
    let frameId = 0

    const makeFlakes = () => {
      const count = Math.max(26, Math.min(70, Math.round(width / 22)))
      flakes = Array.from({ length: count }, () => {
        const depth = Math.random()
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          radius: 0.7 + depth * 1.8,
          speed: 0.16 + depth * 0.42,
          drift: 0.25 + depth * 0.7,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.2 + Math.random() * 0.45,
          gold: Math.random() > 0.78,
        }
      })
    }

    const resizeSnow = () => {
      const rect = hero.getBoundingClientRect()
      width = rect.width
      height = rect.height
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      snowCanvas.width = Math.round(width * dpr)
      snowCanvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      makeFlakes()
    }

    const drawSnow = (time = 0) => {
      ctx.clearRect(0, 0, width, height)
      for (const flake of flakes) {
        const x = flake.x + Math.sin(time * 0.00035 + flake.phase) * flake.drift * 14
        ctx.beginPath()
        ctx.arc(x, flake.y, flake.radius, 0, Math.PI * 2)
        ctx.fillStyle = flake.gold
          ? `rgba(244, 215, 159, ${flake.alpha})`
          : `rgba(255, 248, 236, ${flake.alpha})`
        ctx.fill()
      }
    }

    const tick = (time) => {
      for (const flake of flakes) {
        flake.y += flake.speed
        flake.x += 0.08 * flake.drift
        if (flake.y - flake.radius > height) {
          flake.y = -flake.radius * 2
          flake.x = Math.random() * width
        }
        if (flake.x - flake.radius > width) flake.x = -flake.radius
      }
      drawSnow(time)
      frameId = window.requestAnimationFrame(tick)
    }

    const startSnow = () => {
      window.cancelAnimationFrame(frameId)
      if (reduceMotion.matches) {
        drawSnow(0)
      } else {
        frameId = window.requestAnimationFrame(tick)
      }
    }

    resizeSnow()
    startSnow()

    if ('ResizeObserver' in window) {
      new ResizeObserver(() => {
        resizeSnow()
        if (reduceMotion.matches) drawSnow(0)
      }).observe(hero)
    } else {
      window.addEventListener('resize', () => {
        resizeSnow()
        if (reduceMotion.matches) drawSnow(0)
      })
    }

    if (typeof reduceMotion.addEventListener === 'function') {
      reduceMotion.addEventListener('change', startSnow)
    }
  }
}

/* ---------- A gentle music-box carol ---------- */

const carolButton = document.querySelector('#carolToggle')
const carolLabel = carolButton?.querySelector('.carol-button__label')
const carolStatus = document.querySelector('#carolStatus')

if (carolButton) {
  const beat = 0.4
  const notes = {
    G3: 196.0,
    C3: 130.81,
    F3: 174.61,
    G4: 392.0,
    C5: 523.25,
    D5: 587.33,
    E5: 659.25,
    F5: 698.46,
    G5: 783.99,
  }

  const melody = [
    ['E5', 1], ['E5', 1], ['E5', 2],
    ['E5', 1], ['E5', 1], ['E5', 2],
    ['E5', 1], ['G5', 1], ['C5', 1], ['D5', 1],
    ['E5', 4],
    ['F5', 1], ['F5', 1], ['F5', 2],
    ['F5', 1], ['E5', 1], ['E5', 1], ['E5', 1],
    ['E5', 1], ['D5', 1], ['D5', 1], ['E5', 1],
    ['D5', 2], ['G4', 2],
    ['E5', 1], ['E5', 1], ['E5', 2],
    ['E5', 1], ['E5', 1], ['E5', 2],
    ['E5', 1], ['G5', 1], ['C5', 1], ['D5', 1],
    ['E5', 4],
    ['F5', 1], ['F5', 1], ['F5', 2],
    ['F5', 1], ['E5', 1], ['E5', 1], ['E5', 1],
    ['G5', 1], ['G5', 1], ['F5', 1], ['D5', 1],
    ['C5', 4],
  ]

  const chords = [
    'C3', 'C3', 'C3', 'C3',
    'F3', 'C3', 'G3', 'G3',
    'C3', 'C3', 'C3', 'C3',
    'F3', 'C3', 'G3', 'C3',
  ]

  let carol = null

  const strike = (ctx, destination, frequency, start, options = {}) => {
    const { peak = 0.14, decay = 2, warm = true } = options
    const partials = [
      [1, 'sine', 1],
      [2.004, 'sine', 0.2],
      [3.01, 'sine', 0.05],
    ]
    if (warm) partials.push([0.5, 'sine', 0.12])

    for (const [ratio, type, level] of partials) {
      const osc = ctx.createOscillator()
      const amp = ctx.createGain()
      const end = start + decay * (ratio === 1 ? 1 : 0.62)

      osc.type = type
      osc.frequency.setValueAtTime(frequency * ratio, start)
      amp.gain.setValueAtTime(0.0001, start)
      amp.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak * level), start + 0.012)
      amp.gain.exponentialRampToValueAtTime(0.0001, end)
      osc.connect(amp)
      amp.connect(destination)
      osc.start(start)
      osc.stop(end + 0.05)
    }
  }

  const scheduleLoop = (state, startAt) => {
    const { ctx, master } = state
    const at = Math.max(startAt, ctx.currentTime + 0.06)

    let position = 0
    for (const [name, length] of melody) {
      strike(ctx, master, notes[name], at + position * beat, {
        peak: 0.14,
        decay: Math.max(1.3, length * beat * 2.1),
      })
      position += length
    }

    chords.forEach((name, index) => {
      const barStart = at + index * 4 * beat
      strike(ctx, master, notes[name], barStart, { peak: 0.085, decay: 2.3, warm: false })
      strike(ctx, master, notes[name], barStart + 2 * beat, { peak: 0.045, decay: 1.7, warm: false })
    })

    const loopLength = position * beat
    state.timer = window.setTimeout(
      () => {
        if (carol !== state) return
        scheduleLoop(state, at + loopLength)
      },
      Math.max(200, (at + loopLength - ctx.currentTime - 0.15) * 1000),
    )
  }

  const startCarol = async () => {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) throw new Error('Web Audio is not supported')

    const ctx = new AudioContextClass()
    if (ctx.state === 'suspended') await ctx.resume()

    const now = ctx.currentTime
    const master = ctx.createGain()
    master.gain.setValueAtTime(0.0001, now)
    master.gain.exponentialRampToValueAtTime(0.6, now + 0.3)

    const delay = ctx.createDelay(0.8)
    delay.delayTime.value = 0.3

    const feedback = ctx.createGain()
    feedback.gain.value = 0.18

    const wet = ctx.createGain()
    wet.gain.value = 0.2

    master.connect(ctx.destination)
    master.connect(delay)
    delay.connect(feedback)
    feedback.connect(delay)
    delay.connect(wet)
    wet.connect(ctx.destination)

    const state = { ctx, master, timer: 0 }
    carol = state
    scheduleLoop(state, now + 0.12)
  }

  const stopCarol = () => {
    if (!carol) return
    const { ctx, master, timer } = carol
    carol = null
    window.clearTimeout(timer)

    try {
      const now = ctx.currentTime
      master.gain.cancelScheduledValues(now)
      master.gain.setTargetAtTime(0.0001, now, 0.05)
      window.setTimeout(() => {
        ctx.close().catch(() => {})
      }, 320)
    } catch {
      ctx.close().catch(() => {})
    }
  }

  const setCarolUi = (playing) => {
    carolButton.setAttribute('aria-pressed', String(playing))
    if (carolLabel) carolLabel.textContent = playing ? 'Stop carol' : 'Play a carol'
    if (carolStatus) {
      carolStatus.textContent = playing
        ? 'A soft music-box carol is playing.'
        : 'The carol has stopped.'
    }
  }

  carolButton.addEventListener('click', async () => {
    const isPlaying = carolButton.getAttribute('aria-pressed') === 'true'

    if (isPlaying) {
      stopCarol()
      setCarolUi(false)
      return
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) {
      carolButton.disabled = true
      if (carolLabel) carolLabel.textContent = 'Carol unavailable'
      if (carolStatus) carolStatus.textContent = 'This browser cannot play the carol.'
      return
    }

    try {
      await startCarol()
      setCarolUi(true)
    } catch (error) {
      console.error('Unable to play the carol:', error)
      stopCarol()
      setCarolUi(false)
      if (carolStatus) carolStatus.textContent = 'The carol could not play. Please try again.'
    }
  })
}
