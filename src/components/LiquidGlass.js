import { useEffect, useRef } from "react";

/*
 * Fondo de "vidrio líquido" animado en WebGL.
 * Una lámina con borde en S que ondula despacio; su distancia con signo da
 * un bisel cuyo gradiente sirve de normal para sombrear el volumen, el filo
 * brillante y un núcleo de luz cian que deriva adentro. Sin dependencias.
 */

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2  uRes;
uniform float uTime;
uniform vec2  uMouse;   // 0..1, suavizado
uniform float uMobile;  // 1.0 en pantallas angostas

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

// distancia con signo a la lámina: positiva adentro
float sheet(vec2 p) {
  float t = uTime * 0.6;                         // velocidad general del flujo
  float a = uRes.x / uRes.y;
  vec2 m = (uMouse - 0.5) * vec2(0.06, 0.05);

  // deformación del espacio con ondas que viajan en diagonal hacia abajo:
  // la lámina se ve fluyendo, como si fuera pasando
  p += 0.045 * vec2(sin(p.y * 2.6 + p.x * 0.8 + t * 0.85), cos(p.x * 2.2 - p.y * 0.6 + t * 0.70));
  p += 0.018 * vec2(sin(p.y * 6.2 + p.x * 2.0 + t * 1.35), cos(p.x * 5.6 + p.y * 1.5 + t * 1.10));

  // borde izquierdo: curva en S que baja en diagonal
  float baseX = mix(a * 0.54, a * 0.30, uMobile);
  float xb = baseX + 0.30 * (1.0 - p.y)
           + 0.12 * sin(p.y * 2.2 + t * 0.62)
           + 0.05 * sin(p.y * 4.9 + t * 1.05 + 1.3)
           + 0.018 * sin(p.y * 9.5 + t * 1.70) + m.x;
  // borde inferior: ola suave
  float baseY = mix(0.24, 0.56, uMobile);
  float yb = baseY + 0.08 * sin(p.x * 2.0 - t * 0.58)
           + 0.035 * sin(p.x * 4.4 - t * 0.98 + 0.7)
           + 0.012 * sin(p.x * 9.0 - t * 1.55) - m.y;

  return smin(p.x - xb, p.y - yb, 0.22);
}

float height(vec2 p) {
  float d = sheet(p);
  float k = clamp(d / 0.20, 0.0, 1.0);
  float bevel = 1.0 - (1.0 - k) * (1.0 - k);    // bisel redondeado
  // pliegues internos que avanzan con la corriente
  float inside = smoothstep(0.05, 0.35, d);
  float t = uTime * 0.6;
  float folds = 0.16 * sin(dot(p, vec2(0.9, 1.3)) * 4.2 + t * 0.95)
              + 0.07 * sin(dot(p, vec2(-1.1, 0.7)) * 7.0 + t * 1.40);
  return bevel + inside * folds;
}

void main() {
  vec2 p = gl_FragCoord.xy / uRes.y;           // y en 0..1, x en 0..aspect
  float a = uRes.x / uRes.y;
  float e = 1.5 / uRes.y;
  float t = uTime;

  float d = sheet(p);
  float h = height(p);
  vec2 g = vec2(height(p + vec2(e, 0.0)) - height(p - vec2(e, 0.0)),
                height(p + vec2(0.0, e)) - height(p - vec2(0.0, e))) / (2.0 * e);
  vec3 n = normalize(vec3(-g * 0.10, 1.0));

  vec3 L = normalize(vec3(-0.45, 0.55, 0.70));
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));

  vec3 deep = vec3(0.010, 0.020, 0.42);
  vec3 blue = vec3(0.040, 0.160, 1.00);
  vec3 cyan = vec3(0.000, 0.880, 1.00);

  float diff = clamp(dot(n, L), 0.0, 1.0);
  vec3 col = mix(deep, blue, smoothstep(0.35, 0.95, diff));

  // núcleo de luz cian que deriva dentro de la lámina
  vec2 q = vec2(mix(a * 0.80, a * 0.72, uMobile) + 0.10 * sin(t * 0.25),
                mix(0.62, 0.84, uMobile) + 0.11 * cos(t * 0.20))
         + (uMouse - 0.5) * vec2(0.10, 0.08);
  vec2 dq = (p - q) * vec2(1.0, 1.25);
  float hot = exp(-dot(dq, dq) / 0.045) * h;
  col = mix(col, cyan, hot * 0.95);
  col += vec3(0.0, 0.25, 0.55) * exp(-dot(dq, dq) / 0.20) * h * 0.5;

  // franja oscura del bisel y filo brillante del contorno
  float bevel = smoothstep(0.0, 0.05, d) * (1.0 - smoothstep(0.05, 0.20, d));
  col *= 1.0 - bevel * 0.45 * (1.0 - diff);
  float spec = pow(clamp(dot(n, H), 0.0, 1.0), 40.0);
  col += vec3(0.45, 0.75, 1.0) * spec * 0.6;
  float rim = exp(-d * d / 0.000045);
  col += vec3(0.30, 0.38, 1.0) * rim * 1.1;

  float alpha = smoothstep(-0.003, 0.003, d);
  alpha = max(alpha, rim * 0.7);
  gl_FragColor = vec4(col * alpha, alpha);
}
`;

function compile(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    // eslint-disable-next-line no-console
    console.warn(gl.getShaderInfoLog(sh));
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

export default function LiquidGlass({ className = "" }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas && canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false, alpha: true });
    if (!gl) return undefined;

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return undefined;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uMouse = gl.getUniformLocation(prog, "uMouse");
    const uMobile = gl.getUniformLocation(prog, "uMobile");

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = { x: 0.5, y: 0.5 };
    const mouse = { x: 0.5, y: 0.5 };
    const start = performance.now();
    let lastTime = reduce ? 8 : 0;

    const draw = () => {
      gl.uniform1f(uTime, lastTime);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uMobile, w < 768 ? 1 : 0);
      // cambiar el tamaño borra el canvas: se redibuja en el acto para que
      // no quede vacío mientras se anima la barra lateral
      draw();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      target.x = (e.clientX - r.left) / r.width;
      target.y = 1 - (e.clientY - r.top) / r.height;
    };
    window.addEventListener("pointermove", onMove);

    let raf = 0;
    const frame = (now) => {
      mouse.x += (target.x - mouse.x) * 0.03;
      mouse.y += (target.y - mouse.y) * 0.03;
      if (!reduce) lastTime = (now - start) / 1000;
      draw();
      if (!reduce) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduce) raf = requestAnimationFrame(frame);
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
