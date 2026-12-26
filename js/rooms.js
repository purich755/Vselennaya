// Комнаты: камера входит в настоящую фотографию по карте глубины
const FS = `uniform sampler2D a,ad,b,bd;uniform vec4 ra,rb;uniform vec2 m;uniform float za,zb,k;
vec3 look(sampler2D im,sampler2D dp,vec4 r,float z){vec2 c=vec2(.5,.47),q=v;float d=0.;for(int i=0;i<9;i++){d=texture2D(dp,r.xy+q*r.zw).r;float s=1.-z*mix(.42,1.,d);q=mix(q,c+(v-c)*s-m*(d-.30),.8);}return texture2D(im,r.xy+clamp(q,.002,.998)*r.zw).rgb;}
void main(){vec3 c=k>.999?vec3(0.):look(a,ad,ra,za);if(k>.001){float w=1.-v.y,e=k*1.36-.18+.045*sin(w*7.5+k*4.)+.02*sin(w*17.-k*6.),m1=smoothstep(e+.012,e-.012,v.x),sh=smoothstep(e+.10,e,v.x)*(1.-m1);c*=1.-.45*sh;c=mix(c,look(b,bd,rb,zb),m1);}gl_FragColor=vec4(c,1.);}`;
export async function rooms(cv, A, names, small) {
  const s = new GLK.S(cv), pr = s.prog(FS), T = {}, get = n => T[n] ||= Promise.all([s.load(`${A}${n}${small ? '-m' : ''}.webp`), s.load(`${A}${n}-d.webp`)]).then(r => T[n].r = r).then(() => T[n].r);
  let cur = await get(names[0]), nxt = null, k = 0, last = performance.now(), first = true; await s.ready(); const st = { x: 0, y: 0, tx: 0, ty: 0, z: 0 }, t0 = last;
  const ez = x => x * x * (3 - 2 * x);
  return { st, get lost() { return s.lost; }, async show(i) { const n = await get(names[i]); if (n === cur && !nxt) return; if (nxt && k > .5) cur = nxt; nxt = n; k = 0; }, warm() { names.forEach(get); }, frame() {
    s.fit(small ? 1.75 : 1.5); if (!s.W) return; const now = performance.now(), dt = Math.min(.05, (now - last) / 1000), t = (now - t0) / 1000; last = now; st.x += (st.tx - st.x) * .06; st.y += (st.ty - st.y) * .06; if (nxt) { k += dt / 1.15; if (k >= 1) { cur = nxt; nxt = null; k = 0; } }
    const br = .02 + .014 * Math.sin(t * .4), z = .03 + st.z * .13 + br, e = ez(k), r = x => GLK.cover(s.W, s.H, x[0].w, x[0].h), B = nxt || cur;
    s.use(pr).u('ra', ...r(cur)).u('rb', ...r(B)).u('m', st.x * .045 + Math.sin(t * .27) * .006, st.y * .03).u('za', z + e * .30).u('zb', z - (1 - e) * .22).u('k', nxt ? k : 0).t('a', cur[0]).t('ad', cur[1]).t('b', B[0]).t('bd', B[1]); s.draw(); if (first) { first = false; cv.classList.add('on'); } } };
}
