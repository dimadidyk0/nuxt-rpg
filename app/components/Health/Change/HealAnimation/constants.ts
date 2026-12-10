export type ParticleColor = 'grass' | 'lime' | 'mint'

export interface ParticleConfig {
  left: number
  bottom: number
  size: number
  rise: number
  drift: number
  delay: number
  color: ParticleColor
}

export const PARTICLES: ParticleConfig[] = [
  { left: 8, bottom: 20, size: 6, rise: 50, drift: -6, delay: 0, color: 'grass' },
  { left: 22, bottom: 60, size: 4, rise: 70, drift: 4, delay: 120, color: 'lime' },
  { left: 35, bottom: 10, size: 6, rise: 60, drift: -3, delay: 60, color: 'mint' },
  { left: 48, bottom: 40, size: 4, rise: 80, drift: 6, delay: 200, color: 'grass' },
  { left: 60, bottom: 70, size: 6, rise: 55, drift: -5, delay: 20, color: 'lime' },
  { left: 72, bottom: 30, size: 4, rise: 75, drift: 3, delay: 160, color: 'mint' },
  { left: 84, bottom: 50, size: 6, rise: 65, drift: -4, delay: 90, color: 'grass' },
  { left: 94, bottom: 15, size: 4, rise: 50, drift: 5, delay: 240, color: 'lime' },
  { left: 15, bottom: 80, size: 4, rise: 85, drift: 2, delay: 300, color: 'mint' },
  { left: 66, bottom: 5, size: 4, rise: 90, drift: -2, delay: 340, color: 'grass' }
]
