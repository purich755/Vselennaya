// Полёт без ступенек: между двумя кадрами каждая точка сдвигается по карте движения, снятой с той же сцены
const VS = '#version 300 es\nin vec2 p;out vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D A,B,S;uniform vec4 crop,tile,rg,par;
// сдвиг по x и y и то, в каком из двух кадров точка видна
vec3 fl(vec2 u){u=clamp(u,.5/par.zw,1.-.5/par.zw);vec2 q=tile.xy+u*tile.zw,h=vec2(0.,tile.w);return vec3(mix(rg.x,rg.y,texture(S,q).r),mix(rg.z,rg.w,texture(S,q+h).r),texture(S,q+2.*h).r);}
float ins(vec2 u){vec2 a=step(vec2(0.),u)*step(u,vec2(1.));return a.x*a.y;}
void main(){vec2 u=crop.xy+v*crop.zw;if(par.y<.5){o=vec4(texture(A,u).rgb,1.);return;}
float t=par.x;vec3 m=fl(u);m=fl(u-(t-.5)*m.xy);m=fl(u-(t-.5)*m.xy);vec2 a=u-t*m.xy,b=u+(1.-t)*m.xy;
float x=(1.-t)*(min(1.,m.z*2.)+.05)*(ins(a)+.02),y=t*(min(1.,2.-2.*m.z)+.05)*(ins(b)+.02);
o=vec4(mix(texture(A,a).rgb,texture(B,b).rgb,y/(x+y)),1.);}`;
export function film(cv) {
  const gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl) return null;
  let pr, L, fr = new Map(), sh = new Map(), M = null, n = 0; const api = { lost: false, ok: false }, x = gl.getExtension('KHR_parallel_shader_compile');
  const init = () => {
    const mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }; pr = gl.createProgram(); gl.attachShader(pr, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr);
  };
  // шейдер собирается в фоне: ждём по кадрам, чтобы страница не замирала
  api.wait = async () => {
    if (x) for (let i = 0; i < 400 && !gl.getProgramParameter(pr, x.COMPLETION_STATUS_KHR); i++) await new Promise(k => setTimeout(k, 12)); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr) || 'шейдер полёта');
    gl.useProgram(pr); L = {}; for (const k of ['A', 'B', 'S', 'crop', 'tile', 'rg', 'par']) L[k] = gl.getUniformLocation(pr, k); gl.uniform1i(L.A, 0); gl.uniform1i(L.B, 1); gl.uniform1i(L.S, 2);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); api.ok = true;
  };
  const tex = (unit, w, h, f) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, f, w, h); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  // в видеопамяти живут пять последних кадров
  const put = (i, b, unit) => { let q = fr.get(i); gl.activeTexture(gl.TEXTURE0 + unit); if (!q) { if (fr.size >= 5) { let k, s = 1e18; for (const [j, x] of fr) if (x.n < s) { s = x.n; k = j; } q = fr.get(k); fr.delete(k); } else q = { t: tex(unit, b.width, b.height, gl.RGBA8) }; gl.bindTexture(gl.TEXTURE_2D, q.t); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, b); fr.set(i, q); } else gl.bindTexture(gl.TEXTURE_2D, q.t); q.n = ++n; };
  api.reset = m => { fr.forEach(q => gl.deleteTexture(q.t)); sh.forEach(t => gl.deleteTexture(t)); fr = new Map(); sh = new Map(); M = m; };
  api.sheet = (k, b) => { const t = tex(2, b.width, b.height, gl.R8); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RED, gl.UNSIGNED_BYTE, b); sh.set(k, t); };
  api.has = i => !!M && sh.has(Math.floor((i + M.hb) / (M.c * M.r)));
  // i — левый кадр, t — доля пути до следующего, x — сдвиг кадрирования
  api.draw = (i, t, a, b, x) => {
    const W = cv.width, H = cv.height, s = Math.max(W / a.width, H / a.height), cw = W / (a.width * s), ch = H / (a.height * s); gl.viewport(0, 0, W, H); put(i, a, 0); gl.uniform4f(L.crop, (1 - cw) * x, (1 - ch) / 2, cw, ch);
    if (b) { put(i + 1, b, 1); const j = i + M.hb, per = M.c * M.r, k = Math.floor(j / per), q = j % per, g = M.k[j], as = a.width / a.height; gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, sh.get(k)); gl.uniform4f(L.tile, (q % M.c) / M.c, Math.floor(q / M.c) / M.r, 1 / M.c, 1 / (3 * M.r)); gl.uniform4f(L.rg, g[0], g[1], g[2] * as, g[3] * as); }
    gl.uniform4f(L.par, t, b ? 1 : 0, M ? M.w : 1, M ? M.h : 1); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); api.lost = true; api.ok = false; cv.classList.remove('on'); }); cv.addEventListener('webglcontextrestored', () => { fr = new Map(); sh = new Map(); init(); api.wait().then(() => { api.lost = false; api.back && api.back(); }); });
  init(); return api;
}
