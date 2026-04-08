import { CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js'

export function createPhaseLabels(phases, curve) {
  return phases.map(phase => {
    const div = document.createElement('div')
    div.className = 'label label--phase'
    div.textContent = phase.name
    const label = new CSS2DObject(div)
    const pos = curve.getPointAt(Math.min(phase.t, 0.999))
    label.position.copy(pos)
    label.position.y += 1.0
    return label
  })
}

export function createBodyLabel(name, className) {
  const div = document.createElement('div')
  div.className = `label ${className}`
  div.textContent = name
  return new CSS2DObject(div)
}
