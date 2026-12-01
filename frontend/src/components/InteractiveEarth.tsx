import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'

const INITIAL_YAW = -0.28
const INITIAL_PITCH = -0.08
export type EarthPoint = { lat: number; lon: number }
export type EarthArea = { north: number; south: number; east: number; west: number; center: EarthPoint }
interface Props {
  scrollStageRef: RefObject<HTMLElement>
  enableScrollZoom?: boolean
  showSatellites?: boolean
  enableSelection?: boolean
  highlightPoint?: EarthPoint | null
  onLocationSelect?: (point: EarthPoint) => void
  onAreaSelect?: (area: EarthArea) => void
  controlCommand?: { action: 'zoom-in' | 'zoom-out' | 'reset'; sequence: number }
}

type GlobeInteraction = { yaw: number; pitch: number; dragging: boolean; lastX: number; lastY: number }
type DragBox = { left: number; top: number; width: number; height: number }

function makeFallbackSatellite(accent: string) {
  const group = new THREE.Group()
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(.14, .17, .14),
    new THREE.MeshStandardMaterial({ color: '#d9d9d9', metalness: .68, roughness: .36 }),
  )
  group.add(body)
  const panelMaterial = new THREE.MeshStandardMaterial({ color: accent, metalness: .42, roughness: .42, emissive: accent, emissiveIntensity: .08 })
  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(.22, .018, .14), panelMaterial)
    wing.position.x = side * .19
    group.add(wing)
  }
  const antenna = new THREE.Mesh(
    new THREE.ConeGeometry(.052, .1, 8),
    new THREE.MeshStandardMaterial({ color: '#eeeeee', metalness: .7, roughness: .3 }),
  )
  antenna.rotation.z = Math.PI
  antenna.position.y = -.12
  group.add(antenna)
  return group
}

export function InteractiveEarth({ scrollStageRef, enableScrollZoom = false, showSatellites = true, enableSelection = false, highlightPoint = null, onLocationSelect, onAreaSelect, controlCommand }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const zoomTargetRef = useRef(6.05)
  const pickPointRef = useRef<(x: number, y: number) => EarthPoint | null>(() => null)
  const markerRef = useRef<THREE.Group | null>(null)
  const selectionStartRef = useRef<{ x: number; y: number } | null>(null)
  const selectionMovedRef = useRef(false)
  const [dragBox, setDragBox] = useState<DragBox | null>(null)
  const interactionRef = useRef<GlobeInteraction>({ yaw: INITIAL_YAW, pitch: INITIAL_PITCH, dragging: false, lastX: 0, lastY: 0 })

  useEffect(() => {
    const canvas = canvasRef.current
    const wrapper = wrapperRef.current
    if (!canvas || !wrapper) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
    } catch {
      wrapper.classList.add('earth-webgl-unavailable')
      return
    }
    let disposed = false
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = .92

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(34, 1, .1, 80)
    camera.position.set(0, .02, 6.05)
    zoomTargetRef.current = 6.05
    const handleWheel = (event: WheelEvent) => {
      if (!enableScrollZoom) return
      event.preventDefault()
      zoomTargetRef.current = THREE.MathUtils.clamp(zoomTargetRef.current + event.deltaY * .0045, 3.6, 8.5)
    }
    if (enableScrollZoom) wrapper.addEventListener('wheel', handleWheel, { passive: false })
    const ambient = new THREE.HemisphereLight('#d7dce4', '#080a0d', .58)
    scene.add(ambient)
    const sun = new THREE.DirectionalLight('#fff9ed', 1.65)
    sun.position.set(-4.4, 2.7, 5.2)
    scene.add(sun)
    const rim = new THREE.DirectionalLight('#77808d', .2)
    rim.position.set(3.5, -1.5, -4.2)
    scene.add(rim)

    const earthRoot = new THREE.Group()
    scene.add(earthRoot)
    const earthRadius = 1.42
    const sphereGeometry = new THREE.SphereGeometry(earthRadius, 112, 80)
    const textureLoader = new THREE.TextureLoader()
    const textures: THREE.Texture[] = []
    const configureTexture = (texture: THREE.Texture, color = true) => {
      texture.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace
      texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
      textures.push(texture)
      return texture
    }

    const earth = new THREE.Mesh(
      sphereGeometry,
      new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .96, metalness: 0, emissive: '#07090d', emissiveIntensity: .035 }),
    )
    earth.rotation.y = Math.PI * .78
    earthRoot.add(earth)
    const locationMarker = new THREE.Group()
    locationMarker.visible = false
    const markerHalo = new THREE.Mesh(new THREE.SphereGeometry(.052, 18, 14), new THREE.MeshBasicMaterial({ color: '#75bcff', transparent: true, opacity: .42, depthWrite: false }))
    const markerDot = new THREE.Mesh(new THREE.SphereGeometry(.019, 18, 14), new THREE.MeshBasicMaterial({ color: '#e8f5ff' }))
    locationMarker.add(markerHalo, markerDot)
    earth.add(locationMarker)
    markerRef.current = locationMarker

    const raycaster = new THREE.Raycaster()
    pickPointRef.current = (clientX, clientY) => {
      const bounds = canvas.getBoundingClientRect()
      if (!bounds.width || !bounds.height) return null
      raycaster.setFromCamera(new THREE.Vector2(((clientX - bounds.left) / bounds.width) * 2 - 1, -((clientY - bounds.top) / bounds.height) * 2 + 1), camera)
      const hit = raycaster.intersectObject(earth, false)[0]
      if (!hit?.uv) return null
      return { lat: THREE.MathUtils.clamp((hit.uv.y - .5) * 180, -90, 90), lon: hit.uv.x * 360 - 180 }
    }

    textureLoader.load('/assets/earth-day.webp', (dayTexture) => {
      if (disposed) { dayTexture.dispose(); return }
      configureTexture(dayTexture)
      const material = earth.material as THREE.MeshStandardMaterial
      material.map = dayTexture
      material.color.set('#e3e3e3')
      material.needsUpdate = true
    })
    textureLoader.load('/assets/earth-night.webp', (nightTexture) => {
      if (disposed) { nightTexture.dispose(); return }
      configureTexture(nightTexture)
      const material = earth.material as THREE.MeshStandardMaterial
      material.emissiveMap = nightTexture
      material.emissive.set('#656d79')
      material.emissiveIntensity = .08
      material.needsUpdate = true
    })

    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(earthRadius * 1.038, 96, 64),
      new THREE.ShaderMaterial({
        transparent: true,
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: { glowColor: { value: new THREE.Color('#8d8d8d') } },
        vertexShader: `varying vec3 vNormal; varying vec3 vViewPosition; void main(){ vec4 mvPosition=modelViewMatrix*vec4(position,1.0); vNormal=normalize(normalMatrix*normal); vViewPosition=-mvPosition.xyz; gl_Position=projectionMatrix*mvPosition; }`,
        fragmentShader: `uniform vec3 glowColor; varying vec3 vNormal; varying vec3 vViewPosition; void main(){ float rim=pow(1.0-max(dot(normalize(vNormal),normalize(vViewPosition)),0.0),2.5); gl_FragColor=vec4(glowColor, rim*.1); }`,
      }),
    )
    earthRoot.add(atmosphere)

    const orbitMaterial = (color: string, opacity: number) => new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false })
    const satelliteAnchors: THREE.Group[] = []
    const gltfLoader = new GLTFLoader()
    gltfLoader.setMeshoptDecoder(MeshoptDecoder)
    const disposeObject = (root: THREE.Object3D) => root.traverse((item) => {
      if (item instanceof THREE.Mesh) {
        item.geometry.dispose()
        const materials = Array.isArray(item.material) ? item.material : [item.material]
        materials.forEach((material) => material.dispose())
      }
    })
    const addOrbit = (radius: number, tilt: THREE.Euler, tint: string, opacity: number, phase: number, modelPath: string, fallbackColor: string) => {
      const orbit = new THREE.Group()
      orbit.rotation.copy(tilt)
      const curve = new THREE.EllipseCurve(0, 0, radius, radius * .7, 0, Math.PI * 2, false, 0)
      const points = curve.getPoints(180).map((p) => new THREE.Vector3(p.x, 0, p.y))
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), orbitMaterial(tint, opacity))
      orbit.add(line)
      const anchor = new THREE.Group()
      anchor.position.set(radius, 0, 0)
      anchor.rotation.y = phase
      anchor.add(makeFallbackSatellite(fallbackColor))
      orbit.add(anchor)
      scene.add(orbit)
      satelliteAnchors.push(orbit)

      gltfLoader.load(modelPath, (gltf) => {
        const model = gltf.scene
        if (disposed) { disposeObject(model); return }
        const bounds = new THREE.Box3().setFromObject(model)
        const center = bounds.getCenter(new THREE.Vector3())
        const size = bounds.getSize(new THREE.Vector3())
        const scale = .42 / Math.max(size.x, size.y, size.z, .001)
        model.scale.setScalar(scale)
        model.position.set(-center.x * scale, -center.y * scale, -center.z * scale)
        model.traverse((item) => {
          if (item instanceof THREE.Mesh) {
            item.castShadow = false
            item.receiveShadow = false
            const mats = Array.isArray(item.material) ? item.material : [item.material]
            mats.forEach((mat) => { if ('roughness' in mat) (mat as THREE.MeshStandardMaterial).roughness = Math.max(.32, (mat as THREE.MeshStandardMaterial).roughness ?? .45) })
          }
        })
        for (const child of [...anchor.children]) { anchor.remove(child); disposeObject(child) }
        anchor.add(model)
      }, undefined, () => {
        // The hand-built fallback remains visible if the optional NASA GLB cannot load.
      })
    }
    if (showSatellites) {
      addOrbit(1.94, new THREE.Euler(.65, .06, -.28), '#adadad', .48, .4, '/assets/nasa-goes.glb', '#999999')
      addOrbit(2.12, new THREE.Euler(-.82, .24, .42), '#a7a7a7', .28, 2.5, '/assets/nasa-landsat8.glb', '#a9a9a9')
    }

    const resize = () => {
      const { width, height } = wrapper.getBoundingClientRect()
      if (!width || !height) return
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
    }
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(wrapper)
    resize()

    let scrollProgress = 0
    let targetScrollProgress = 0
    let frame = 0
    let previousTime = 0
    let visible = true
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const measureScroll = () => {
      const stage = scrollStageRef.current
      if (!stage || reduceMotion || enableScrollZoom) { targetScrollProgress = 0; return }
      const rect = stage.getBoundingClientRect()
      const headerHeight = document.querySelector('.landing-header')?.getBoundingClientRect().height ?? 0
      targetScrollProgress = THREE.MathUtils.clamp((headerHeight - rect.top) / Math.max(1, window.innerHeight * .68), 0, 1)
    }
    measureScroll()
    window.addEventListener('scroll', measureScroll, { passive: true })
    window.addEventListener('resize', measureScroll)
    const visibilityObserver = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting }, { rootMargin: '120px' })
    visibilityObserver.observe(wrapper)

    const render = (time: number) => {
      frame = requestAnimationFrame(render)
      if (!visible || time - previousTime < 1000 / 40) return
      const delta = previousTime ? Math.min(50, time - previousTime) : 25
      previousTime = time
      scrollProgress = THREE.MathUtils.damp(scrollProgress, targetScrollProgress, 4.5, delta / 1000)
      const interaction = interactionRef.current
      const turn = reduceMotion ? 0 : time * .000012
      earthRoot.rotation.y = turn + scrollProgress * 1.45 + interaction.yaw
      earthRoot.rotation.x = interaction.pitch + Math.sin(scrollProgress * Math.PI) * .045
      if (showSatellites) {
        satelliteAnchors[0].rotation.y = time * .000055 + scrollProgress * 2.4
        satelliteAnchors[1].rotation.y = -time * .00004 - scrollProgress * 1.8
      }
      const zoom = enableScrollZoom ? zoomTargetRef.current : 6.05 - Math.sin(scrollProgress * Math.PI) * .3 - scrollProgress * .14
      camera.position.z = THREE.MathUtils.damp(camera.position.z, zoom, 3.4, delta / 1000)
      camera.position.y = THREE.MathUtils.damp(camera.position.y, .02 + scrollProgress * .1, 3, delta / 1000)
      camera.lookAt(0, 0, 0)
      renderer.render(scene, camera)
    }
    frame = requestAnimationFrame(render)

    return () => {
      disposed = true
      markerRef.current = null
      pickPointRef.current = () => null
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', measureScroll)
      window.removeEventListener('resize', measureScroll)
      if (enableScrollZoom) wrapper.removeEventListener('wheel', handleWheel)
      resizeObserver.disconnect()
      visibilityObserver.disconnect()
      scene.traverse((item) => {
        if (item instanceof THREE.Mesh) {
          item.geometry.dispose()
          const materials = Array.isArray(item.material) ? item.material : [item.material]
          materials.forEach((material) => material.dispose())
        }
      })
      textures.forEach((texture) => texture.dispose())
      renderer.dispose()
    }
  }, [scrollStageRef, enableScrollZoom, showSatellites])

  useEffect(() => {
    const marker = markerRef.current
    if (!marker || !highlightPoint) {
      if (marker) marker.visible = false
      return
    }
    const latitude = THREE.MathUtils.degToRad(highlightPoint.lat)
    const longitude = THREE.MathUtils.degToRad(highlightPoint.lon + 180)
    const radius = 1.442
    marker.position.set(-Math.cos(longitude) * Math.cos(latitude) * radius, Math.sin(latitude) * radius, Math.sin(longitude) * Math.cos(latitude) * radius)
    marker.visible = true
  }, [highlightPoint?.lat, highlightPoint?.lon])

  useEffect(() => {
    if (!controlCommand || controlCommand.sequence === 0) return
    if (controlCommand.action === 'zoom-in') zoomTargetRef.current = THREE.MathUtils.clamp(zoomTargetRef.current - .55, 3.6, 8.5)
    else if (controlCommand.action === 'zoom-out') zoomTargetRef.current = THREE.MathUtils.clamp(zoomTargetRef.current + .55, 3.6, 8.5)
    else {
      interactionRef.current.yaw = INITIAL_YAW
      interactionRef.current.pitch = INITIAL_PITCH
      zoomTargetRef.current = 6.05
    }
  }, [controlCommand?.sequence])

  const reset = useCallback(() => {
    interactionRef.current.yaw = INITIAL_YAW
    interactionRef.current.pitch = INITIAL_PITCH
    zoomTargetRef.current = 6.05
  }, [])
  const changeZoom = useCallback((amount: number) => {
    zoomTargetRef.current = THREE.MathUtils.clamp(zoomTargetRef.current + amount, 3.6, 8.5)
  }, [])

  return (
    <div className={`interactive-earth ${enableSelection ? 'is-area-selecting' : ''}`} ref={wrapperRef}>
      <canvas
        ref={canvasRef}
        className="interactive-earth-canvas"
        aria-label={onLocationSelect ? `Interactive three-dimensional Earth globe. ${enableSelection ? 'Drag to draw a square area for imagery preview.' : 'Click a point to preview coordinates and imagery.'} Drag to rotate; use arrow keys to rotate and Home to reset.` : showSatellites ? `Three-dimensional Earth with NASA GOES and Landsat spacecraft models on illustrative, not-to-scale orbits. Drag to rotate; press arrow keys to rotate or Home to reset.${enableScrollZoom ? ' Scroll over the globe to zoom.' : ' Scrolling the page moves the camera.'}` : 'Interactive three-dimensional Earth globe. Drag or use the arrow keys to rotate; press Home to reset.'}
        role="img"
        tabIndex={0}
        onPointerDown={(event) => {
          const rect = wrapperRef.current?.getBoundingClientRect()
          selectionStartRef.current = { x: event.clientX, y: event.clientY }
          selectionMovedRef.current = false
          interactionRef.current.lastX = event.clientX
          interactionRef.current.lastY = event.clientY
          if (enableSelection && rect) {
            setDragBox({ left: event.clientX - rect.left, top: event.clientY - rect.top, width: 0, height: 0 })
          } else {
            interactionRef.current.dragging = true
          }
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={(event) => {
          const start = selectionStartRef.current
          if (enableSelection && start) {
            const rect = wrapperRef.current?.getBoundingClientRect()
            if (!rect) return
            selectionMovedRef.current ||= Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8
            const dx = event.clientX - start.x
            const dy = event.clientY - start.y
            const side = Math.max(Math.abs(dx), Math.abs(dy))
            setDragBox({ left: (dx < 0 ? start.x - side : start.x) - rect.left, top: (dy < 0 ? start.y - side : start.y) - rect.top, width: side, height: side })
            return
          }
          const state = interactionRef.current
          if (!state.dragging) return
          state.yaw += (event.clientX - state.lastX) * .006
          state.pitch = THREE.MathUtils.clamp(state.pitch + (event.clientY - state.lastY) * .006, -.8, .8)
          state.lastX = event.clientX
          state.lastY = event.clientY
          selectionMovedRef.current ||= Boolean(start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 5)
        }}
        onPointerUp={(event) => {
          interactionRef.current.dragging = false
          const start = selectionStartRef.current
          if (!start) return
          const moved = selectionMovedRef.current
          if (enableSelection && moved) {
            const first = pickPointRef.current(start.x, start.y)
            const second = pickPointRef.current(event.clientX, event.clientY)
            if (first && second) {
              const center = { lat: (first.lat + second.lat) / 2, lon: (first.lon + second.lon) / 2 }
              const side = Math.min(30, Math.max(Math.abs(first.lat - second.lat), Math.abs(first.lon - second.lon), .15))
              onAreaSelect?.({ north: Math.min(90, center.lat + side / 2), south: Math.max(-90, center.lat - side / 2), east: Math.min(180, center.lon + side / 2), west: Math.max(-180, center.lon - side / 2), center })
            }
          } else if (!moved) {
            const point = pickPointRef.current(event.clientX, event.clientY)
            if (point) onLocationSelect?.(point)
          }
          selectionStartRef.current = null
          selectionMovedRef.current = false
          setDragBox(null)
        }}
        onPointerCancel={() => {
          interactionRef.current.dragging = false
          selectionStartRef.current = null
          selectionMovedRef.current = false
          setDragBox(null)
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') { event.preventDefault(); interactionRef.current.yaw -= .16 }
          if (event.key === 'ArrowRight') { event.preventDefault(); interactionRef.current.yaw += .16 }
          if (event.key === 'ArrowUp') { event.preventDefault(); interactionRef.current.pitch = THREE.MathUtils.clamp(interactionRef.current.pitch - .12, -.8, .8) }
          if (event.key === 'ArrowDown') { event.preventDefault(); interactionRef.current.pitch = THREE.MathUtils.clamp(interactionRef.current.pitch + .12, -.8, .8) }
          if (event.key === 'Home') { event.preventDefault(); reset() }
        }}
      />
      {dragBox && dragBox.width > 8 && dragBox.height > 8 && <div className="earth-area-drag-box" style={{ left: dragBox.left, top: dragBox.top, width: dragBox.width, height: dragBox.height }} aria-hidden="true" />}
      {enableScrollZoom && <div className="globe-zoom-controls" aria-label="Earth zoom controls"><button onClick={() => changeZoom(-.55)} aria-label="Zoom in" title="Zoom in"><ZoomIn size={15} /></button><button onClick={() => changeZoom(.55)} aria-label="Zoom out" title="Zoom out"><ZoomOut size={15} /></button></div>}
      <button className="globe-reset" onClick={reset} aria-label="Reset Earth view" title="Reset Earth view"><RotateCcw size={14} /></button>
      <span className="globe-drag-hint">{onLocationSelect ? (enableSelection ? 'DRAG A SQUARE TO PREVIEW IMAGERY' : 'CLICK FOR COORDINATES · DRAG TO ROTATE') : 'DRAG TO ROTATE'} <i /> {enableScrollZoom ? 'SCROLL TO ZOOM' : 'SCROLL TO EXPLORE'}</span>
    </div>
  )
}
