
/* Script 1 start */
    const vertexShaderSource = `
    attribute vec4 a_position;
    void main() {
      gl_Position = a_position;
    }
    `;
    
    const fragmentShaderSource = `
    precision highp float;
    uniform vec2 resolution;
    uniform float time;
    #define FC gl_FragCoord.xy
    #define R resolution
    #define T (.5*time)
    #define S smoothstep
    #define N normalize
    #define rot(a) mat2(cos((a)-vec4(0,11,33,0)))
    vec3 palette(float k) {
      vec3 a = vec3(.5);
      vec3 b = vec3(.5);
      vec3 c = vec3(1);
      vec3 d = vec3(0,.1,.2);
      return a + b * cos(6.28318 * (c * k + d));
    }
    void cam(inout vec3 p) {
      p.xy *= rot(T * .25);
    }
    float box(vec3 p, float s) {
      p = abs(p) - 1.;
      return length(max(p, .0)) + min(.0, max(max(p.x, p.y), p.z));
    }
    float tor(vec3 p, vec2 s) {
      vec2 c = vec2(length(p.xy) - s.x, p.z);
      return length(c) - s.y;
    }
    float glow = .0;
    vec4 map(vec3 p) {
      float t = T * .25;
      const float k = 8.;
      p.xy *= rot(-p.z * .01);
      vec3 id = floor(p / k);
      p = mod(p, k) - k * .5;
      p.xy *= rot(t);
      float d = box(p, 1.), b = tor(p + vec3(0, 0, .8), vec2(.7, .05));
      d = max(d, -b);
      glow += .05 / (.05 + b * b * 80.);
      return vec4(d, id);
    }
    vec3 norm(vec3 p) {
      float h = 1e-3;
      vec2 k = vec2(-1, 1);
      return N(
        k.xyy * map(p + k.xyy * h).x +
        k.yxy * map(p + k.yxy * h).x +
        k.yyx * map(p + k.yyx * h).x +
        k.xxx * map(p + k.xxx * h).x
      );
    }
    vec3 dir(vec2 uv, vec3 p, vec3 t, float z) {
      vec3 up = vec3(0, 1, 0);
      vec3 f = N(p - t);
      vec3 r = N(cross(up, f));
      vec3 u = cross(f, r);
      vec3 c = f * z;
      vec3 i = c + uv.x * r + uv.y * u;
      return N(i);
    }
    void main() {
      float t = T * .25, tt = mod(T, 50.) * 25.;
      vec2 uv = (FC - .5 * R) / min(R.x, R.y);
      vec3 col = vec3(0);
      vec3 p = vec3(3. * sin(T * .2), 0, tt);
      vec3 rd = dir(uv, p, vec3(3. * sin(T * .1), 0, -tt), exp(cos(floor(t) + pow(S(.0, 1., fract(t)), 10.))));
      cam(p);
      cam(rd);
      const float steps = 90., maxd = 6.;
      float bnz = .0, dd = .0;
      for (float i = .0; i < steps; i++) {
        vec4 d = map(p);
        if (abs(d.x) < 1e-3) {
          if (bnz++ > .0) break;
          vec3 n = norm(p);
          vec3 r = reflect(rd, n);
          vec3 lp = vec3(0, 0, -1);
          vec3 l = N(lp);
          col = mix(col, vec3(clamp(dot(l, n), .0, 1.)), d.x);
          col = mix(col, palette(.5 + .5 * sin(d.y + d.z + d.w)), .3);
          rd = r;
          d.x = 6e-3;
        }
        if (d.x > maxd) break;
        p += rd * d.x;
        dd += d.x;
      }
      col = mix(vec3(1), sqrt(col), max(.0, dd / 100.));
      col += vec3(.95, .4, .8) * glow;
      gl_FragColor = vec4(col, 1);
    }
    `;
    
    function createShader(gl, type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      const success = gl.getShaderParameter(shader, gl.COMPILE_STATUS);
      if (success) {
        return shader;
      }
      console.log(gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
    }
    
    function createProgram(gl, vertexShader, fragmentShader) {
      const program = gl.createProgram();
      gl.attachShader(program, vertexShader);
      gl.attachShader(program, fragmentShader);
      gl.linkProgram(program);
      const success = gl.getProgramParameter(program, gl.LINK_STATUS);
      if (success) {
        return program;
      }
      console.log(gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
    }
    
    const canvas = document.querySelector("#canvas");
    const gl = canvas.getContext("webgl");
    if (!gl) {
      alert("WebGL not supported");
    }
    
    const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
    const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource);
    const program = createProgram(gl, vertexShader, fragmentShader);
    
    const positionAttributeLocation = gl.getAttribLocation(program, "a_position");
    const resolutionUniformLocation = gl.getUniformLocation(program, "resolution");
    const timeUniformLocation = gl.getUniformLocation(program, "time");
    
    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    
    const positions = [
      -1, -1,
       1, -1,
      -1,  1,
      -1,  1,
       1, -1,
       1,  1,
    ];
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);
    
    function resizeCanvasToDisplaySize(canvas) {
      const displayWidth  = canvas.clientWidth;
      const displayHeight = canvas.clientHeight;
    
      if (canvas.width  !== displayWidth ||
          canvas.height !== displayHeight) {
        canvas.width  = displayWidth;
        canvas.height = displayHeight;
      }
    }
    
    function render(time) {
      time *= 0.001;  // convert to seconds
    
      resizeCanvasToDisplaySize(gl.canvas);
      gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    
      gl.clear(gl.COLOR_BUFFER_BIT);
    
      gl.useProgram(program);
    
      gl.enableVertexAttribArray(positionAttributeLocation);
    
      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    
      const size = 2;
      const type = gl.FLOAT;
      const normalize = false;
      const stride = 0;
      const offset = 0;
      gl.vertexAttribPointer(positionAttributeLocation, size, type, normalize, stride, offset);
    
      gl.uniform2f(resolutionUniformLocation, gl.canvas.width, gl.canvas.height);
      gl.uniform1f(timeUniformLocation, time);
    
      const primitiveType = gl.TRIANGLES;
      const count = 6;
      gl.drawArrays(primitiveType, 0, count);
    
      requestAnimationFrame(render);
    }
    
    requestAnimationFrame(render);

/* Script 1 end */


/* Script 2 start */
    

        /*********
 * made by Matthias Hurrle (@atzedent)
 */
let editMode = false // set to false to hide the code editor on load
let resolution = .5 // set 1 for full resolution or to .5 to start with half resolution on load
let renderDelay = 1000 // delay in ms before rendering the shader after a change
let dpr = Math.max(1, resolution * window.devicePixelRatio)
let frm, source, editor, store, renderer, pointers
const shaderId = 'It Is All Just a Reflection'
window.onload = init

function resize() {
  const { innerWidth: width, innerHeight: height } = window

  canvas.width = width * dpr
  canvas.height = height * dpr

  if (renderer) {
    renderer.updateScale(dpr)
  }
}
function toggleView() {
  editor.hidden = btnToggleView.checked
}
function reset() {
  let shader = source
  editor.text = shader ? shader.textContent : renderer.defaultSource
  store.putShaderSource(shaderId, editor.text)
  renderThis()
}
function toggleResolution() {
  resolution = btnToggleResolution.checked ? .5 : 1
  dpr = Math.max(1, resolution * window.devicePixelRatio)
  pointers.updateScale(dpr)
  resize()
}
function loop(now) {
  renderer.updateMouse(pointers.first)
  renderer.updatePointerCount(pointers.count)
  renderer.updatePointerCoords(pointers.coords)
  renderer.updateMove(pointers.move)
  renderer.render(now)
  frm = requestAnimationFrame(loop)
}
function renderThis() {
  editor.clearError()
  store.putShaderSource(shaderId, editor.text)

  const result = renderer.test(editor.text)

  if (result) {
    editor.setError(result)
  } else {
    renderer.updateShader(editor.text)
  }
  cancelAnimationFrame(frm) // Always cancel the previous frame!
  loop(0)
}
const debounce = (fn, delay) => {
  let timerId
  return (...args) => {
    clearTimeout(timerId)
    timerId = setTimeout(() => fn.apply(this, args), delay)
  }
}
const render = debounce(renderThis, renderDelay)
function init() {
  source = document.querySelector("script[type='x-shader/x-fragment']")

  document.title = "🎢"

  renderer = new Renderer(canvas, dpr)
  pointers = new PointerHandler(canvas, dpr)
  store    = new Store(window.location)
  editor   = new Editor(codeEditor, error, indicator)
  editor.text = source.textContent
  renderer.setup()
  renderer.init()

  if (!editMode) {
    btnToggleView.checked = true
    toggleView()
  }
  if (resolution === .5) {
    btnToggleResolution.checked = true
    toggleResolution()
  }
  canvas.addEventListener('shader-error', e => editor.setError(e.detail))

  resize()

  if (renderer.test(source.textContent) === null) {
    renderer.updateShader(source.textContent)
  }
  loop(0)
  window.onresize = resize
  window.addEventListener("keydown", e => {
    if (e.key === "L" && e.ctrlKey) {
      e.preventDefault()
      btnToggleView.checked = !btnToggleView.checked
      toggleView()
    }
  })
}
class Renderer {
  #vertexSrc = "#version 300 es\nprecision highp float;\nin vec4 position;\nvoid main(){gl_Position=position;}"
  #fragmtSrc = document.querySelector("script[type='x-shader/x-fragment']").textContent
  #vertices = [-1, 1, -1, -1, 1, 1, 1, -1]
  constructor(canvas, scale) {
    this.canvas = canvas
    this.scale = scale
    this.gl = canvas.getContext("webgl2")
    this.gl.viewport(0, 0, canvas.width * scale, canvas.height * scale)
    this.shaderSource = this.#fragmtSrc
    this.mouseMove = [0, 0]
    this.mouseCoords = [0, 0]
    this.pointerCoords = [0, 0]
    this.nbrOfPointers = 0
  }
  get defaultSource() { return this.#fragmtSrc }
  updateShader(source) {
    this.reset()
    this.shaderSource = source
    this.setup()
    this.init()
  }
  updateMove(deltas) {
    this.mouseMove = deltas
  }
  updateMouse(coords) {
    this.mouseCoords = coords
  }
  updatePointerCoords(coords) {
    this.pointerCoords = coords
  }
  updatePointerCount(nbr) {
    this.nbrOfPointers = nbr
  }
  updateScale(scale) {
    this.scale = scale
    this.gl.viewport(0, 0, this.canvas.width * scale, this.canvas.height * scale)
  }
  compile(shader, source) {
    const gl = this.gl
    gl.shaderSource(shader, source)
    gl.compileShader(shader)

    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(shader))
      this.canvas.dispatchEvent(new CustomEvent('shader-error', { detail: gl.getShaderInfoLog(shader) }))
    }
  }
  test(source) {
    let result = null
    const gl = this.gl
    const shader = gl.createShader(gl.FRAGMENT_SHADER)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)

    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      result = gl.getShaderInfoLog(shader)
    }
    if (gl.getShaderParameter(shader, gl.DELETE_STATUS)) {
      gl.deleteShader(shader)
    }
    return result
  }
  reset() {
    const { gl, program, vs, fs } = this
    if (!program || gl.getProgramParameter(program, gl.DELETE_STATUS)) return
    if (gl.getShaderParameter(vs, gl.DELETE_STATUS)) {
      gl.detachShader(program, vs)
      gl.deleteShader(vs)
    }
    if (gl.getShaderParameter(fs, gl.DELETE_STATUS)) {
      gl.detachShader(program, fs)
      gl.deleteShader(fs)
    }
    gl.deleteProgram(program)
  }
  setup() {
    const gl = this.gl
    this.vs = gl.createShader(gl.VERTEX_SHADER)
    this.fs = gl.createShader(gl.FRAGMENT_SHADER)
    this.compile(this.vs, this.#vertexSrc)
    this.compile(this.fs, this.shaderSource)
    this.program = gl.createProgram()
    gl.attachShader(this.program, this.vs)
    gl.attachShader(this.program, this.fs)
    gl.linkProgram(this.program)

    if (!gl.getProgramParameter(this.program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(this.program))
    }
  }
  init() {
    const { gl, program } = this
    this.buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.#vertices), gl.STATIC_DRAW)

    const position = gl.getAttribLocation(program, "position")

    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

    program.resolution = gl.getUniformLocation(program, "resolution")
    program.time = gl.getUniformLocation(program, "time")
  }
  render(now = 0) {
    const { gl, program, buffer, canvas, mouseMove, mouseCoords, pointerCoords, nbrOfPointers } = this
    
    if (!program || gl.getProgramParameter(program, gl.DELETE_STATUS)) return

    gl.clearColor(0, 0, 0, 1)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.uniform2f(program.resolution, canvas.width, canvas.height)
    gl.uniform1f(program.time, now * 1e-3)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }
}
class Store {
  constructor(key) {
    this.key = key
    this.store = window.localStorage
  }
  #ownShadersKey = 'ownShaders'
  #StorageType = Object.freeze({
    shader: 'fragmentSource',
    config: 'config'
  })
  #getKeyPrefix(type) {
    return `${type}${btoa(this.key)}`
  }
  #getKey(type, name) {
    return `${this.#getKeyPrefix(type)}${btoa(name)}`
  }
  putShaderSource(name, source) {
    const storageType = this.#StorageType.shader
    this.store.setItem(this.#getKey(storageType, name), source)
  }
  getShaderSource(name) {
    const storageType = this.#StorageType.shader
    return this.store.getItem(this.#getKey(storageType, name))
  }
  deleteShaderSource(name) {
    const storageType = this.#StorageType.shader
    this.store.removeItem(this.#getKey(storageType, name))
  }
  /** @returns {{title:string, uuid:string}[]} */
  getOwnShaders() {
    const storageType = this.#StorageType.config
    const result = this.store.getItem(this.#getKey(storageType, this.#ownShadersKey))
    
    return result ? JSON.parse(result) : []
  }
  /** @param {{title:string, uuid:string}[]} shader */
  putOwnShader(shader) {
    const ownShaders = this.getOwnShaders()
    const storageType = this.#StorageType.config

    ownShaders.push(shader)
    this.store.setItem(this.#getKey(storageType, this.#ownShadersKey), JSON.stringify(ownShaders))
  }
  /** @param {{title:string, uuid:string}} shader */
  removeOwnShader({ uuid }) {
    const ownShaders = this.getOwnShaders()
    const storageType = this.#StorageType.config
    const updated = ownShaders.filter(s => s.uuid !== uuid)

    this.store.setItem(this.#getKey(storageType, this.#ownShadersKey), JSON.stringify(updated))
  }
}
class Editor {
  constructor(editor, error, indicator) {
    this.editor = editor
    this.error = error
    this.indicator = indicator
    this.editor.hidden = true
    this.indicator.hidden = true
  }
  clearError() {
    this.error.hidden = true
  }
  setError(msg) {
    this.error.hidden = false
    this.error.textContent = msg
  }
  get text() {
    return this.editor.value
  }
  set text(value) {
    this.editor.value = value
  }
}
class PointerHandler {
  constructor(canvas, scale) {
    this.canvas = canvas
    this.scale = scale
    this.first = [0, 0]
    this.coords = [0, 0]
    this.move = [0, 0]
    this.count = 0

    canvas.onpointerdown = this.onPointerDown.bind(this)
    canvas.onpointermove = this.onPointerMove.bind(this)
    canvas.onpointerup   = this.onPointerUp.bind(this)
    canvas.onpointerout  = this.onPointerUp.bind(this)
  }
  updateScale(scale) {
    this.scale = scale
  }
  updateCoords({ clientX, clientY }) {
    this.coords[0] = clientX * this.scale
    this.coords[1] = this.canvas.height - clientY * this.scale
  }
  onPointerDown(event) {
    this.updateCoords(event)
    this.count++
  }
  onPointerMove(event) {
    const { coords, first } = this
    this.move[0] = event.movementX
    this.move[1] = -event.movementY

    first[0] = coords[0]
    first[1] = coords[1]
    this.updateCoords(event)
  }
  onPointerUp(event) {
    this.updateCoords(event)
    this.count = Math.max(0, this.count - 1)
  }
}

  /* Script 2 end */