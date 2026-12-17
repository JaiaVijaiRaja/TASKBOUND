import { useEffect, useRef } from 'react'
import * as THREE from 'three'

/**
 * Interactive 3D chibi baby dragon rendered with Three.js WebGL,
 * featuring white-rimmed expressive eyes, red/cream wings, and a pink-frosted sprinkled donut.
 */
export function Dragon3DModel({
  facingRight = false,
  isCurious = false,
  isBlinking = false,
  isHopping = false,
  eyeOffset = { x: 0, y: 0 },
  reducedMotion = false,
  size = 86,
}) {
  const mountRef = useRef(null)
  const stateRef = useRef({
    facingRight,
    isCurious,
    isBlinking,
    isHopping,
    eyeOffset,
    reducedMotion,
  })

  useEffect(() => {
    stateRef.current = {
      facingRight,
      isCurious,
      isBlinking,
      isHopping,
      eyeOffset,
      reducedMotion,
    }
  }, [facingRight, isCurious, isBlinking, isHopping, eyeOffset, reducedMotion])

  useEffect(() => {
    const container = mountRef.current
    if (!container) return undefined

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'low-power',
      })
    } catch {
      return undefined
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    renderer.setPixelRatio(dpr)
    renderer.setSize(size, size)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 20)
    camera.position.set(0, 0.14, 4.45)

    // Warm studio lighting
    const ambient = new THREE.AmbientLight(0xffe4e6, 1.4)
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.55)
    keyLight.position.set(-2.0, 3.2, 3.8)
    const rimLight = new THREE.DirectionalLight(0xfb7185, 1.15)
    rimLight.position.set(2.8, 1.5, -2.0)
    const fillLight = new THREE.PointLight(0xfde68a, 0.45, 10)
    fillLight.position.set(0, -1.4, 2.5)
    scene.add(ambient, keyLight, rimLight, fillLight)

    // Materials matching the cute red/pink/cream chibi reference
    const redMat = new THREE.MeshStandardMaterial({
      color: 0xf41e3c,
      roughness: 0.35,
      metalness: 0.05,
    })
    const deepRedMat = new THREE.MeshStandardMaterial({
      color: 0xc9102e,
      roughness: 0.4,
      metalness: 0.06,
    })
    const creamMat = new THREE.MeshStandardMaterial({
      color: 0xfde2c4,
      roughness: 0.48,
      metalness: 0.03,
    })
    const donutDoughMat = new THREE.MeshStandardMaterial({
      color: 0xf4be82,
      roughness: 0.55,
      metalness: 0.02,
    })
    const icingMat = new THREE.MeshStandardMaterial({
      color: 0xf44cb4,
      roughness: 0.28,
      metalness: 0.06,
    })
    const scleraMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.2,
    })
    const pupilMat = new THREE.MeshStandardMaterial({
      color: 0x160c28,
      roughness: 0.08,
      metalness: 0.15,
    })
    const highlightMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xffffff,
      emissiveIntensity: 0.85,
      roughness: 0.1,
    })
    const cheekMat = new THREE.MeshStandardMaterial({
      color: 0xfb7185,
      roughness: 0.5,
    })
    const sprinkleYellow = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.3 })
    const sprinkleCyan = new THREE.MeshStandardMaterial({ color: 0x67e8f9, roughness: 0.3 })
    const sprinkleWhite = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })

    const disposables = [
      redMat,
      deepRedMat,
      creamMat,
      donutDoughMat,
      icingMat,
      scleraMat,
      pupilMat,
      highlightMat,
      cheekMat,
      sprinkleYellow,
      sprinkleCyan,
      sprinkleWhite,
    ]
    const trackGeo = (g) => {
      disposables.push(g)
      return g
    }

    const root = new THREE.Group()
    root.position.y = -0.14
    scene.add(root)

    // --- BODY ---
    const torso = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.52, 24, 20)), redMat)
    torso.scale.set(0.96, 1.0, 0.88)
    torso.position.set(0, -0.36, 0)
    root.add(torso)

    const belly = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.4, 20, 16)), creamMat)
    belly.scale.set(0.88, 0.94, 0.42)
    belly.position.set(0, -0.38, 0.31)
    root.add(belly)

    // Chubby arms hugging the donut + tiny cream claws
    const clawGeo = trackGeo(new THREE.ConeGeometry(0.032, 0.08, 8))
    for (const side of [-1, 1]) {
      const arm = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.145, 14, 12)), redMat)
      arm.scale.set(0.85, 1.2, 0.95)
      arm.position.set(side * 0.34, -0.28, 0.44)
      arm.rotation.z = side * 0.48
      arm.rotation.x = -0.35
      root.add(arm)

      for (let c = 0; c < 3; c += 1) {
        const claw = new THREE.Mesh(clawGeo, creamMat)
        claw.position.set(side * 0.25, -0.24 - c * 0.055, 0.57)
        claw.rotation.z = side * 1.45
        root.add(claw)
      }

      // Feet + 3 cream toes
      const foot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.165, 16, 12)), redMat)
      foot.scale.set(1.05, 0.66, 1.32)
      foot.position.set(side * 0.26, -0.8, 0.18)
      root.add(foot)

      for (let t = -1; t <= 1; t += 1) {
        const toe = new THREE.Mesh(clawGeo, creamMat)
        toe.position.set(side * 0.26 + t * 0.055, -0.82, 0.38)
        toe.rotation.x = Math.PI / 2
        root.add(toe)
      }
    }

    // --- PINK-FROSTED SPRINKLED DONUT IN HANDS ---
    const donutGroup = new THREE.Group()
    donutGroup.position.set(0, -0.31, 0.54)
    donutGroup.rotation.x = -0.1
    root.add(donutGroup)

    const dough = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.21, 0.088, 16, 28)),
      donutDoughMat,
    )
    donutGroup.add(dough)

    const icing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.21, 0.072, 14, 26)),
      icingMat,
    )
    icing.position.z = 0.032
    donutGroup.add(icing)

    const sprinkleGeo = trackGeo(new THREE.CapsuleGeometry(0.015, 0.042, 4, 6))
    const sprinkleList = [
      [0.16, 0.12, 0.105, 0.5, sprinkleYellow],
      [-0.17, 0.09, 0.105, -0.4, sprinkleCyan],
      [0.02, 0.21, 0.105, 1.2, sprinkleWhite],
      [-0.11, -0.18, 0.105, 0.8, sprinkleYellow],
      [0.15, -0.14, 0.105, -0.7, sprinkleCyan],
      [-0.21, -0.03, 0.105, 0.2, sprinkleWhite],
    ]
    for (const [sx, sy, sz, rot, mat] of sprinkleList) {
      const sp = new THREE.Mesh(sprinkleGeo, mat)
      sp.position.set(sx, sy, sz)
      sp.rotation.z = rot
      donutGroup.add(sp)
    }

    // --- WINGS (Red frame + Cream membrane) ---
    const wingShape = new THREE.Shape()
    wingShape.moveTo(0, 0.06)
    wingShape.quadraticCurveTo(0.45, 0.34, 0.74, 0.12)
    wingShape.quadraticCurveTo(0.58, -0.14, 0.44, -0.24)
    wingShape.quadraticCurveTo(0.28, -0.1, 0.18, -0.22)
    wingShape.quadraticCurveTo(0.08, -0.08, 0, -0.12)
    wingShape.closePath()
    const wingGeo = trackGeo(new THREE.ShapeGeometry(wingShape))

    const wingBoneGeo = trackGeo(new THREE.CapsuleGeometry(0.04, 0.56, 6, 8))

    const leftWingPivot = new THREE.Group()
    leftWingPivot.position.set(-0.36, -0.14, -0.18)
    const leftWingMem = new THREE.Mesh(wingGeo, creamMat)
    leftWingMem.scale.x = -1
    const leftWingBone = new THREE.Mesh(wingBoneGeo, redMat)
    leftWingBone.position.set(-0.34, 0.13, 0)
    leftWingBone.rotation.z = 1.28
    leftWingPivot.add(leftWingMem, leftWingBone)
    root.add(leftWingPivot)

    const rightWingPivot = new THREE.Group()
    rightWingPivot.position.set(0.36, -0.14, -0.18)
    const rightWingMem = new THREE.Mesh(wingGeo, creamMat)
    const rightWingBone = new THREE.Mesh(wingBoneGeo, redMat)
    rightWingBone.position.set(0.34, 0.13, 0)
    rightWingBone.rotation.z = -1.28
    rightWingPivot.add(rightWingMem, rightWingBone)
    root.add(rightWingPivot)

    // --- TAIL WITH 3 DORSAL SPIKES ---
    const tailPivot = new THREE.Group()
    tailPivot.position.set(0, -0.64, -0.24)
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.38, -0.08, -0.16),
      new THREE.Vector3(0.76, 0.08, -0.1),
      new THREE.Vector3(0.96, 0.28, 0.06),
    ])
    const tailGeo = trackGeo(new THREE.TubeGeometry(tailCurve, 16, 0.11, 10, false))
    const tailMesh = new THREE.Mesh(tailGeo, redMat)
    tailPivot.add(tailMesh)

    const spikeGeo = trackGeo(new THREE.ConeGeometry(0.065, 0.16, 10))
    for (const [sx, sy, sz, rot] of [
      [0.34, 0.05, -0.15, -0.25],
      [0.6, 0.1, -0.14, -0.4],
      [0.84, 0.24, -0.02, -0.6],
    ]) {
      const spike = new THREE.Mesh(spikeGeo, creamMat)
      spike.position.set(sx, sy, sz)
      spike.rotation.z = rot
      tailPivot.add(spike)
    }
    root.add(tailPivot)

    // --- CUTE CHIBI HEAD ---
    const headGroup = new THREE.Group()
    headGroup.position.set(0, 0.36, 0.05)
    root.add(headGroup)

    const skull = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.62, 28, 24)), redMat)
    skull.scale.set(1.1, 0.94, 0.95)
    headGroup.add(skull)

    const snout = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.22, 18, 14)), redMat)
    snout.scale.set(1.18, 0.68, 0.85)
    snout.position.set(0, -0.14, 0.5)
    headGroup.add(snout)

    // Stacked double cheek tufts
    const tuftGeo = trackGeo(new THREE.ConeGeometry(0.1, 0.24, 10))
    for (const side of [-1, 1]) {
      const topTuft = new THREE.Mesh(tuftGeo, redMat)
      topTuft.position.set(side * 0.64, -0.02, 0.04)
      topTuft.rotation.z = -side * 1.1
      headGroup.add(topTuft)

      const lowTuft = new THREE.Mesh(tuftGeo, deepRedMat)
      lowTuft.scale.set(0.85, 0.85, 0.85)
      lowTuft.position.set(side * 0.58, -0.16, 0.08)
      lowTuft.rotation.z = -side * 1.3
      headGroup.add(lowTuft)
    }

    // Large outer red horns + small inner cream nub horns
    const bigHornGeo = trackGeo(new THREE.ConeGeometry(0.16, 0.56, 14))
    const smallHornGeo = trackGeo(new THREE.ConeGeometry(0.075, 0.22, 10))
    for (const side of [-1, 1]) {
      const bigHorn = new THREE.Mesh(bigHornGeo, deepRedMat)
      bigHorn.position.set(side * 0.4, 0.62, -0.04)
      bigHorn.rotation.z = -side * 0.26
      bigHorn.rotation.x = -0.1
      headGroup.add(bigHorn)

      const smallHorn = new THREE.Mesh(smallHornGeo, creamMat)
      smallHorn.position.set(side * 0.19, 0.57, 0.14)
      smallHorn.rotation.z = -side * 0.15
      headGroup.add(smallHorn)
    }

    // 3 cream forehead crest ovals
    const crestGeo = trackGeo(new THREE.SphereGeometry(0.06, 12, 10))
    for (const [cy, cz, sc] of [
      [0.44, 0.44, 1.0],
      [0.3, 0.53, 0.88],
      [0.16, 0.58, 0.72],
    ]) {
      const crest = new THREE.Mesh(crestGeo, creamMat)
      crest.scale.set(0.75 * sc, 1.25 * sc, 0.55)
      crest.position.set(0, cy, cz)
      headGroup.add(crest)
    }

    // Rosy cheeks
    const cheekGeo = trackGeo(new THREE.SphereGeometry(0.08, 12, 10))
    for (const side of [-1, 1]) {
      const cheek = new THREE.Mesh(cheekGeo, cheekMat)
      cheek.scale.set(1.2, 0.7, 0.4)
      cheek.position.set(side * 0.39, -0.17, 0.44)
      headGroup.add(cheek)
    }

    // Oversized expressive eyes with white outer sclera & glossy dark pupil
    const scleraGeo = trackGeo(new THREE.SphereGeometry(0.185, 20, 16))
    const pupilGeo = trackGeo(new THREE.SphereGeometry(0.145, 20, 16))
    const glintBigGeo = trackGeo(new THREE.SphereGeometry(0.052, 10, 10))
    const glintSmallGeo = trackGeo(new THREE.SphereGeometry(0.024, 8, 8))

    const eyeGroups = []
    for (const side of [-1, 1]) {
      const eyeGroup = new THREE.Group()
      eyeGroup.position.set(side * 0.28, 0.02, 0.48)

      const sclera = new THREE.Mesh(scleraGeo, scleraMat)
      sclera.scale.set(0.98, 1.14, 0.62)
      eyeGroup.add(sclera)

      const pupil = new THREE.Mesh(pupilGeo, pupilMat)
      pupil.scale.set(0.9, 1.08, 0.55)
      pupil.position.set(-side * 0.028, -0.015, 0.052)
      eyeGroup.add(pupil)

      const glintBig = new THREE.Mesh(glintBigGeo, highlightMat)
      glintBig.position.set(-side * 0.045, 0.055, 0.125)
      eyeGroup.add(glintBig)

      const glintSmall = new THREE.Mesh(glintSmallGeo, highlightMat)
      glintSmall.position.set(side * 0.03, -0.045, 0.125)
      eyeGroup.add(glintSmall)

      headGroup.add(eyeGroup)
      eyeGroups.push(eyeGroup)
    }

    let animId = 0
    const startTime = performance.now()

    const animate = (now) => {
      animId = requestAnimationFrame(animate)
      const s = stateRef.current
      const t = (now - startTime) * 0.001

      if (!s.reducedMotion) {
        const hopOffset = s.isHopping ? Math.abs(Math.sin(t * 14)) * 0.22 : 0
        root.position.y = -0.14 + Math.sin(t * 2.4) * 0.045 + hopOffset

        const flapSpeed = s.isCurious ? 9.5 : 4.2
        const flap = Math.sin(t * flapSpeed) * 0.24
        leftWingPivot.rotation.z = -flap
        leftWingPivot.rotation.y = 0.24 + flap * 0.4
        rightWingPivot.rotation.z = flap
        rightWingPivot.rotation.y = -0.24 - flap * 0.4

        tailPivot.rotation.y = Math.sin(t * 3.1) * 0.24
      }

      const targetBodyY = s.facingRight ? 0.32 : -0.32
      root.rotation.y += (targetBodyY - root.rotation.y) * 0.08

      const targetHeadY = (s.eyeOffset.x || 0) * 0.14
      const targetHeadX = (s.eyeOffset.y || 0) * 0.1
      const targetHeadZ = s.isCurious ? (s.facingRight ? -0.14 : 0.14) : 0

      headGroup.rotation.y += (targetHeadY - headGroup.rotation.y) * 0.12
      headGroup.rotation.x += (targetHeadX - headGroup.rotation.x) * 0.12
      headGroup.rotation.z += (targetHeadZ - headGroup.rotation.z) * 0.1

      const targetEyeScaleY = s.isBlinking ? 0.1 : 1
      for (const eg of eyeGroups) {
        eg.scale.y += (targetEyeScaleY - eg.scale.y) * 0.38
      }

      renderer.render(scene, camera)
    }

    animId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(animId)
      for (const item of disposables) {
        item.dispose()
      }
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [size])

  return (
    <div
      ref={mountRef}
      style={{ width: size, height: size }}
      className="pointer-events-none select-none"
      aria-hidden="true"
    />
  )
}
