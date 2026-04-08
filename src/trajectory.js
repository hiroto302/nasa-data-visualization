import * as THREE from 'three'

/**
 * Artemis II free-return trajectory (approximated)
 * Earth at origin, Moon at moonPos
 */
export function createTrajectory(moonPos) {
  const mx = moonPos.x
  const mz = moonPos.z

  const controlPoints = [
    new THREE.Vector3(0, 0, 1.1),
    new THREE.Vector3(1, 1.5, 3),
    new THREE.Vector3(4, 3, 8),
    new THREE.Vector3(10, 5, 15),
    new THREE.Vector3(mx * 0.5, 4, mz * 0.5),
    new THREE.Vector3(mx * 0.75, 2, mz * 0.6),
    new THREE.Vector3(mx - 2, 1, mz + 1),
    new THREE.Vector3(mx + 1, 0, mz - 2),      // behind Moon (flyby)
    new THREE.Vector3(mx - 2, -1, mz - 4),
    new THREE.Vector3(mx * 0.5, -4, mz * 0.3 - 5),
    new THREE.Vector3(8, -3, -4),
    new THREE.Vector3(2, -1, -1),
    new THREE.Vector3(0, -0.2, 1.1),
  ]

  const curve = new THREE.CatmullRomCurve3(controlPoints, false, 'catmullrom', 0.3)

  const phases = [
    { name: 'Launch', t: 0.0 },
    { name: 'Trans-Lunar Injection', t: 0.12 },
    { name: 'Outbound Coast', t: 0.35 },
    { name: 'Lunar Flyby', t: 0.54 },
    { name: 'Return Coast', t: 0.75 },
    { name: 'Splashdown', t: 1.0 },
  ]

  const points = curve.getPoints(300)

  return { curve, points, phases }
}
