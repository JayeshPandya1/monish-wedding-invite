import { useEffect, useRef } from 'react'

interface WebGLSilkCurtainsProps {
  /** Path to the high-depth closed silk curtain artwork */
  textureSrc: string
  /** Mutable progress ref driven at 60fps by GSAP (0.0 = fully closed, 1.0 = fully swept open) */
  progressRef: React.MutableRefObject<number>
  /** Whether the canvas loop should actively redraw (stops once fully revealed to save battery) */
  active: boolean
}

const VERTEX_SHADER_SRC = `
  attribute vec2 aGrid;
  uniform float uProgress;
  uniform float uSide;        // -1.0 = left curtain, +1.0 = right curtain
  uniform float uShadowPass;  // 0.0 = silk mesh, 1.0 = cast shadow behind curtain

  varying vec2 vGrid;
  varying float vSweep;
  varying float vBillow;

  void main() {
    float u = aGrid.x; // 0 = outer edge, 1 = inner pearl-bead center seam
    float v = aGrid.y; // 0 = top cornice rod, 1 = bottom hem

    // Bottom-first curved catenary tie-back physics:
    // Lower half sweeps wide open first; upper half follows gracefully into sculpted swags!
    float bottomLead = pow(v, 0.72);
    float rawOpen = clamp((uProgress * 1.48) - (1.0 - bottomLead) * 0.48, 0.0, 1.0);
    float openAmt = rawOpen * rawOpen * (3.0 - 2.0 * rawOpen);

    // Classic royal tie-back waist curve (gentle inward cinch around mid-height as it arcs)
    float tieCurve = sin(v * 3.1415926) * 0.14 * sin(openAmt * 3.1415926);
    float sweep = clamp(openAmt + tieCurve, 0.0, 1.08);

    // Cloth compression: pleats gather tighter toward the outer edge as curtain opens
    float compressedU = pow(u, 1.0 + sweep * 0.30);
    float edgeExtent = mix(1.0, mix(0.06, -0.16, bottomLead), sweep);
    float xFromOuter = compressedU * edgeExtent;

    // Flowing fabric inertia wave traveling down the silk while moving
    float motionVel = sin(clamp(uProgress, 0.0, 1.0) * 3.1415926);
    float billow = sin(v * 8.5 - uProgress * 9.5 + u * 3.4) * 0.022 * u * motionVel;
    xFromOuter += billow;

    // Subtle upward lift of the bottom inner hem as the tie-back sweeps it outward
    float hemLift = sweep * 0.08 * u * v;
    float displacedV = v - hemLift;

    // Shadow pass sits slightly inward & lower to cast a real curved shadow on the courtyard wall
    float shadowOffsetX = uShadowPass * (0.048 * u * (0.35 + 0.65 * motionVel + 0.35 * (1.0 - uProgress)));
    float shadowOffsetY = uShadowPass * 0.015;

    float clipX = uSide < 0.0
      ? (-1.0 + xFromOuter + shadowOffsetX)
      : (1.0 - xFromOuter - shadowOffsetX);
    float clipY = 1.0 - (displacedV + shadowOffsetY) * 2.0;

    vGrid = aGrid;
    vSweep = sweep;
    vBillow = billow;

    gl_Position = vec4(clipX, clipY, 0.0, 1.0);
  }
`

const FRAGMENT_SHADER_SRC = `
  precision highp float;

  uniform sampler2D uTexture;
  uniform float uSide;        // -1.0 = left, +1.0 = right
  uniform float uProgress;
  uniform float uShadowPass;
  uniform vec2 uCoverScale;   // (xSpan, ySpan) for exact object-cover aspect lock around center seam

  varying vec2 vGrid;
  varying float vSweep;
  varying float vBillow;

  void main() {
    float u = vGrid.x;
    float v = vGrid.y;

    // Smooth global dissolve near the very end so curtain blends seamlessly into permanent swags
    float globalAlpha = 1.0 - smoothstep(0.80, 1.0, uProgress);
    if (globalAlpha <= 0.004) discard;

    // Soft cast shadow pass directly behind the moving curved curtain edge
    if (uShadowPass > 0.5) {
      float edgeBand = smoothstep(0.76, 0.995, u);
      float feather = 1.0 - smoothstep(0.965, 1.0, u);
      float shadowAlpha = edgeBand * feather * 0.42 * globalAlpha;
      gl_FragColor = vec4(0.18, 0.05, 0.08, shadowAlpha);
      return;
    }

    // Map (u, v) to exact left/right half of the texture centered on the x=0.5 twin-pearl seam
    float halfU = 0.5 * uCoverScale.x;
    float texU = uSide < 0.0
      ? mix(0.5 - halfU, 0.5, u)
      : mix(0.5 + halfU, 0.5, u);
    float texV = 0.5 + (v - 0.5) * uCoverScale.y;

    vec4 tex = texture2D(uTexture, vec2(clamp(texU, 0.001, 0.999), clamp(texV, 0.001, 0.999)));
    vec3 col = tex.rgb;

    // Dynamic 3D silk fold depth: deepens pleat valleys & boosts warm champagne specular ridges as fabric gathers
    float pleatFreq = 18.0 + vSweep * 24.0;
    float foldWave = sin(u * pleatFreq + v * 1.6 + vBillow * 18.0);
    float ridge = max(0.0, foldWave);
    float valley = max(0.0, -foldWave);

    // Rich champagne-gold specular sheen on raised folds
    col += vec3(0.15, 0.11, 0.085) * pow(ridge, 1.6) * (0.20 + vSweep * 0.72);
    // Deep warm plum-taupe shadows inside compressed valleys for tactile sculptural depth
    col -= vec3(0.17, 0.13, 0.135) * valley * (0.22 + vSweep * 0.78);

    // Subtle rosy-champagne harmony tint matching the blush-rose courtyard swags
    col = mix(col, col * vec3(1.03, 0.96, 0.96), 0.35);

    // Luminous antique-gold glint sweeping down the inner pearl-beaded bullion trim
    float pearlBand = smoothstep(0.92, 0.985, u);
    float glintPos = fract(uProgress * 1.45 + 0.15);
    float glint = exp(-pow((v - glintPos) * 5.2, 2.0)) * pearlBand;
    col += vec3(0.45, 0.34, 0.16) * glint * (0.45 + 0.55 * sin(uProgress * 3.14159));

    // Gentle vignette shadow along outer frame edges
    float outerDepth = smoothstep(0.28, 0.0, u) * 0.14;
    col *= (1.0 - outerDepth);

    // Soft outer fade on the inner edge right as it finishes parting
    float edgeSoft = 1.0 - smoothstep(0.992, 1.0, u) * 0.25;
    gl_FragColor = vec4(clamp(col, 0.0, 1.0), globalAlpha * edgeSoft);
  }
`

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

function buildClothMesh(cols: number, rows: number): {
  vertices: Float32Array
  indices: Uint16Array
} {
  const vertices = new Float32Array((cols + 1) * (rows + 1) * 2)
  let ptr = 0
  for (let r = 0; r <= rows; r++) {
    const v = r / rows
    for (let c = 0; c <= cols; c++) {
      const u = c / cols
      vertices[ptr++] = u
      vertices[ptr++] = v
    }
  }

  const indices = new Uint16Array(cols * rows * 6)
  let idx = 0
  const stride = cols + 1
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = r * stride + c
      const b = a + 1
      const d = (r + 1) * stride + c
      const e = d + 1
      indices[idx++] = a
      indices[idx++] = d
      indices[idx++] = b
      indices[idx++] = b
      indices[idx++] = d
      indices[idx++] = e
    }
  }
  return { vertices, indices }
}

/**
 * Hardware-accelerated WebGL2 / WebGL1 Curved Silk-Mesh Curtain Renderer
 * with automatic Canvas2D sliced-strip fallback for maximum compatibility.
 *
 * Implements the exact bottom-first curved catenary tie-back physics from the reference video:
 * - Bottom & lower-middle sweep outward FIRST into an expanding royal arch
 * - Upper drape gathers smoothly into tight sculptural folds
 * - Real-time pleat ridge sheen, valley ambient occlusion, pearl-trim glint & cast shadow!
 */
export function WebGLSilkCurtains({
  textureSrc,
  progressRef,
  active,
}: WebGLSilkCurtainsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const activeRef = useRef(active)

  useEffect(() => {
    activeRef.current = active
  }, [active])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let rafId = 0
    let disposed = false
    let imgLoaded = false
    let imgW = 720
    let imgH = 1280

    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.src = textureSrc

    // Try WebGL2 first, then WebGL1; gracefully fall back to Canvas2D curved strip renderer
    const gl =
      (canvas.getContext('webgl2', {
        alpha: true,
        premultipliedAlpha: false,
        antialias: true,
      }) as WebGLRenderingContext | null) ||
      (canvas.getContext('webgl', {
        alpha: true,
        premultipliedAlpha: false,
        antialias: true,
      }) as WebGLRenderingContext | null)

    if (gl) {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC)
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC)
      const program = vs && fs ? gl.createProgram() : null

      if (program && vs && fs) {
        gl.attachShader(program, vs)
        gl.attachShader(program, fs)
        gl.linkProgram(program)

        if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
          gl.useProgram(program)

          const { vertices, indices } = buildClothMesh(44, 72)

          const vbo = gl.createBuffer()
          gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
          gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW)

          const ibo = gl.createBuffer()
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo)
          gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW)

          const aGridLoc = gl.getAttribLocation(program, 'aGrid')
          gl.enableVertexAttribArray(aGridLoc)
          gl.vertexAttribPointer(aGridLoc, 2, gl.FLOAT, false, 0, 0)

          const uProgressLoc = gl.getUniformLocation(program, 'uProgress')
          const uSideLoc = gl.getUniformLocation(program, 'uSide')
          const uShadowPassLoc = gl.getUniformLocation(program, 'uShadowPass')
          const uCoverScaleLoc = gl.getUniformLocation(program, 'uCoverScale')
          const uTextureLoc = gl.getUniformLocation(program, 'uTexture')

          const texture = gl.createTexture()
          gl.activeTexture(gl.TEXTURE0)
          gl.bindTexture(gl.TEXTURE_2D, texture)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
          // 1x1 warm champagne placeholder until image finishes decoding
          gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA,
            1,
            1,
            0,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            new Uint8Array([228, 198, 186, 255]),
          )
          gl.uniform1i(uTextureLoc, 0)

          gl.enable(gl.BLEND)
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)

          const resize = () => {
            const rect = canvas.getBoundingClientRect()
            const dpr = Math.min(window.devicePixelRatio || 1, 2)
            const w = Math.max(1, Math.round(rect.width * dpr))
            const h = Math.max(1, Math.round(rect.height * dpr))
            if (canvas.width !== w || canvas.height !== h) {
              canvas.width = w
              canvas.height = h
            }
            gl.viewport(0, 0, w, h)
          }

          img.onload = () => {
            if (disposed) return
            imgW = img.naturalWidth || 720
            imgH = img.naturalHeight || 1280
            gl.bindTexture(gl.TEXTURE_2D, texture)
            gl.texImage2D(
              gl.TEXTURE_2D,
              0,
              gl.RGBA,
              gl.RGBA,
              gl.UNSIGNED_BYTE,
              img,
            )
            imgLoaded = true
          }

          resize()
          window.addEventListener('resize', resize)

          const render = () => {
            if (disposed) return
            const p = Math.max(0, Math.min(1, progressRef.current))
            gl.clearColor(0, 0, 0, 0)
            gl.clear(gl.COLOR_BUFFER_BIT)

            if (p < 0.999) {
              const viewAspect =
                canvas.width / Math.max(1, canvas.height)
              const imgAspect = imgW / Math.max(1, imgH)
              const coverX =
                viewAspect < imgAspect ? viewAspect / imgAspect : 1.0
              const coverY =
                viewAspect > imgAspect ? imgAspect / viewAspect : 1.0

              gl.uniform1f(uProgressLoc, p)
              gl.uniform2f(uCoverScaleLoc, coverX, coverY)

              // Pass 1: Soft curved cast shadows directly beneath the sweeping curtains
              gl.uniform1f(uShadowPassLoc, 1.0)
              gl.uniform1f(uSideLoc, -1.0)
              gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0)
              gl.uniform1f(uSideLoc, 1.0)
              gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0)

              // Pass 2: Sculpted 3D silk cloth mesh (left & right)
              if (imgLoaded || p === 0) {
                gl.uniform1f(uShadowPassLoc, 0.0)
                gl.uniform1f(uSideLoc, -1.0)
                gl.drawElements(
                  gl.TRIANGLES,
                  indices.length,
                  gl.UNSIGNED_SHORT,
                  0,
                )
                gl.uniform1f(uSideLoc, 1.0)
                gl.drawElements(
                  gl.TRIANGLES,
                  indices.length,
                  gl.UNSIGNED_SHORT,
                  0,
                )
              }
            }

            if (activeRef.current || p < 0.999) {
              rafId = window.requestAnimationFrame(render)
            }
          }

          rafId = window.requestAnimationFrame(render)

          return () => {
            disposed = true
            window.cancelAnimationFrame(rafId)
            window.removeEventListener('resize', resize)
            gl.deleteBuffer(vbo)
            gl.deleteBuffer(ibo)
            gl.deleteTexture(texture)
            gl.deleteProgram(program)
            gl.deleteShader(vs)
            gl.deleteShader(fs)
          }
        }
      }
    }

    // Bulletproof Canvas 2D Fallback (sliced horizontal bands curving bottom-first!)
    const ctx2d = canvas.getContext('2d')
    if (!ctx2d) return

    const resize2d = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.round(rect.width * dpr))
      canvas.height = Math.max(1, Math.round(rect.height * dpr))
    }

    img.onload = () => {
      imgW = img.naturalWidth || 720
      imgH = img.naturalHeight || 1280
      imgLoaded = true
    }

    resize2d()
    window.addEventListener('resize', resize2d)

    const render2d = () => {
      if (disposed) return
      const w = canvas.width
      const h = canvas.height
      const p = Math.max(0, Math.min(1, progressRef.current))
      ctx2d.clearRect(0, 0, w, h)

      if (imgLoaded && p < 0.999) {
        const alpha = 1 - Math.max(0, Math.min(1, (p - 0.8) / 0.2))
        ctx2d.globalAlpha = alpha
        const slices = 56
        const halfW = w / 2
        const sliceH = h / slices
        const srcSliceH = imgH / slices

        for (let i = 0; i < slices; i++) {
          const v = i / slices
          const bottomLead = Math.pow(v, 0.72)
          const rawOpen = Math.max(
            0,
            Math.min(1, p * 1.48 - (1 - bottomLead) * 0.48),
          )
          const openAmt = rawOpen * rawOpen * (3 - 2 * rawOpen)
          const extent =
            1 - openAmt * (1 - (0.06 * (1 - bottomLead) - 0.14 * bottomLead))
          const drawW = Math.max(0, halfW * extent)
          const y = i * sliceH

          if (drawW > 0.5) {
            // Left half
            ctx2d.drawImage(
              img,
              0,
              i * srcSliceH,
              imgW / 2,
              srcSliceH + 1,
              0,
              y,
              drawW,
              sliceH + 1,
            )
            // Right half
            ctx2d.drawImage(
              img,
              imgW / 2,
              i * srcSliceH,
              imgW / 2,
              srcSliceH + 1,
              w - drawW,
              y,
              drawW,
              sliceH + 1,
            )
          }
        }
        ctx2d.globalAlpha = 1
      }

      if (activeRef.current || p < 0.999) {
        rafId = window.requestAnimationFrame(render2d)
      }
    }

    rafId = window.requestAnimationFrame(render2d)
    return () => {
      disposed = true
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize2d)
    }
  }, [progressRef, textureSrc])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 h-full w-full"
    />
  )
}
