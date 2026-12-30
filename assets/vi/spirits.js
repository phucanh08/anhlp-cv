/* Hai linh thể nhỏ, vẽ bằng WebGL từ tranh. Sư tử lửa: lưới gắn xương (đầu, bốn chân, đuôi), bờm và đuôi chảy như lửa.
   Rắn băng: thân đi đúng vệt đầu đã qua nên lúc nào cũng uốn tự nhiên. Toạ độ theo khung tranh 1344 x 768, canvas phủ vùng BOX. */
export const BOX = [330, 0, 560, 340];
const NOISE = `float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){return n(p)*.58+n(p*2.1+3.)*.29+n(p*4.3+7.)*.13;}`;
const VERT = `precision highp float;attribute vec4 p;varying vec2 q;void main(){q=p.zw;vec2 c=(p.xy-vec2(${BOX[0]}.,${BOX[1]}.))/vec2(${BOX[2]}.,${BOX[3]}.);gl_Position=vec4(c.x*2.-1.,1.-c.y*2.,0,1);}`;
const LION = `precision highp float;varying vec2 q;uniform sampler2D A;uniform float t,blink,heat;` + NOISE + `
void main(){vec2 u=q/vec2(768.,640.);
 float mane=smoothstep(75.,215.,distance(q,vec2(592.,178.)))*smoothstep(340.,250.,q.y)*step(330.,q.x),tail=smoothstep(262.,130.,q.x),w=max(mane,tail);
 // hướng lửa cố định theo từng vùng: nếu đổi dần theo vị trí thì nhiễu sẽ bị xé thành vệt khi thời gian tăng
 vec2 d=q.x<300.?vec2(-.12,-.99):vec2(-.95,-.3);
 vec2 sw=(vec2(fb(u*7.-d*t*1.5),fb(u*7.+9.-d*t*1.5))-.5)*70.*w;float ph=t*.9+n(u*6.)*.6;vec4 c=vec4(0);
 for(int k=0;k<2;k++){float f=fract(ph+float(k)*.5);c+=texture2D(A,(q+sw-d*w*46.*(f-.5))/vec2(768.,640.))*(1.-abs(1.-2.*f));}
 float e=fb(u*vec2(13.,11.)-d*t*2.2);c*=smoothstep(0.,.2,e-pow(w,1.5)*.42+.16);
 float lum=dot(c.rgb,vec3(.35,.5,.15));c.rgb=mix(vec3(lum)*vec3(1.1,.95,.8),c.rgb,.8)*mix(vec3(.74,.7,.8),vec3(.95),smoothstep(.3,.75,lum));
 // lửa trong người: vân sáng trôi chậm, lồng ngực đập nhẹ
 float vein=smoothstep(.52,.72,fb(q*.028+vec2(-t*.35,t*.5)));c.rgb+=c.a*vec3(.95,.5,.1)*vein*(.1+heat*.26)*(1.-w*.4);
 c.rgb+=c.a*vec3(1.,.72,.3)*exp(-pow(distance(q,vec2(552.,300.))/62.,2.))*(.08+.12*sin(t*2.2)+heat*.35);
 vec2 m=(q-vec2(573.,150.))/vec2(17.,14.);c=mix(c,vec4(.86,.42,.08,1.),smoothstep(1.15,.8,length(m))*step(m.y,-1.1+blink*2.3)*step(.02,blink)*c.a);
 gl_FragColor=c;}`;
const SKIN = `precision highp float;varying vec2 q;uniform sampler2D A;uniform float t,tiles,pulse;` + NOISE + `
void main(){float r=sqrt(max(0.,1.-q.y*q.y));vec3 c=texture2D(A,vec2(1.-(1.-q.x)*tiles,q.y*.49+.5)).rgb;
 c=mix(vec3(dot(c,vec3(.3,.45,.25))),c,.68)*vec3(.8,.94,1.)*(.3+.72*r)+vec3(.2,.42,.55)*pow(1.-r,2.)*.9;float k=exp(-pow((q.x-pulse)*8.,2.));c+=vec3(.3,.65,.85)*k*.7+vec3(.0,.05,.09);
 c+=vec3(.5,.75,.9)*smoothstep(.7,.85,fb(vec2(q.x*26.-t*.6,q.y*2.)))*.22;
 float a=smoothstep(.0,.16,q.x)*smoothstep(1.,.8,abs(q.y));gl_FragColor=vec4(c*a,a);}`;
const HEAD = `precision highp float;varying vec2 q;uniform sampler2D A;uniform float t,blink,glow;
void main(){vec4 c=texture2D(A,q/vec2(640.,768.));float cut=q.x<348.?322.-max(0.,q.x-300.)*.9:258.+(q.x-366.)*1.07;c*=smoothstep(4.,-6.,q.y-cut);
 c.rgb=c.rgb*vec3(.68,.84,.98)+c.a*vec3(.0,.04,.08);float eye=smoothstep(46.,8.,distance(q,vec2(213.,222.)));c.rgb+=c.a*vec3(.45,.85,1.)*eye*(.7+glow*.5+.15*sin(t*2.));
 c.rgb+=c.a*vec3(.5,.8,1.)*exp(-pow((q.x+q.y*.5-mod(t*240.,2400.)+200.)/50.,2.))*.5;
 vec2 m=(q-vec2(213.,222.))/vec2(30.,26.);c=mix(c,vec4(.42,.58,.7,1.),smoothstep(1.,.8,length(m))*step(m.y,-1.+blink*2.1)*step(.02,blink)*c.a);gl_FragColor=c;}`;

const picture = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };

// Xương sư tử trong toạ độ tranh 768 x 640: [khớp gốc, khớp giữa, đầu mút]
const LEGS = [[[493, 300], [508, 412], [531, 540]], [[552, 335], [568, 430], [574, 520]], [[346, 325], [306, 446], [316, 546]], [[397, 340], [405, 460], [466, 532]]];
const TAIL = [[330, 335], [262, 428], [196, 440], [125, 385], [100, 240]], NECK = [505, 285], HEADJ = [545, 235], GX = 44, GY = 38;
const nearest = (line, x, y) => { let best = 1e9, at = 0, total = 0; const len = line.slice(1).map((b, i) => Math.hypot(b[0] - line[i][0], b[1] - line[i][1])), sum = len.reduce((a, b) => a + b); len.forEach((l, i) => { const [ax, ay] = line[i], [bx, by] = line[i + 1], k = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / l / l), d = Math.hypot(x - ax - (bx - ax) * k, y - ay - (by - ay) * k); if (d < best) { best = d; at = (total + l * k) / sum; } total += l; }); return [best, at]; };
const RIG = []; for (let j = 0; j <= GY; j++) for (let i = 0; i <= GX; i++) {
  const x = i / GX * 768, y = j / GY * 640, near = LEGS.map(l => nearest(l, x, y)), pull = near.map(([d]) => 1 / (d ** 4 + 3000)), all = pull.reduce((a, b) => a + b), below = smooth(300, 380, y);
  const [td, ts] = nearest(TAIL, x, y);
  RIG.push({ x, y, legs: near.map(([d, s], k) => ({ w: below * pull[k] / all * smooth(0, .3, s) * smooth(150, 60, d), low: smooth(.38, .62, s) })), tail: x < 335 && td < 130 ? ts * smooth(130, 60, td) * smooth(340, 300, x) : 0, neck: smooth(330, 215, y) * smooth(395, 470, x + (300 - y) * .35), head: smooth(265, 190, y) * smooth(420, 520, x) });
}
const spin = (p, c, a) => { const x = p[0] - c[0], y = p[1] - c[1], s = Math.sin(a), k = Math.cos(a); p[0] = c[0] + x * k - y * s; p[1] = c[1] + x * s + y * k; };

export async function makeSpirits() {
  const pics = await Promise.all(['lion', 'cobra', 'cobra-skin'].map(n => picture(new URL(`img/${n}.webp`, import.meta.url).href)));
  const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true }); if (!gl) return null;
  const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const program = f => { const p = gl.createProgram(), u = {}; gl.attachShader(p, shader(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
  const lionP = program(LION), skinP = program(SKIN), headP = program(HEAD);
  const tex = pics.map((im, i) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    // ảnh lớn hơn cỡ hiện nhiều lần: thu về luỹ thừa của 2 để có mipmap, nét không bị răng cưa
    let src = im; if (i < 2) { src = document.createElement('canvas'); src.width = src.height = 512; src.getContext('2d').drawImage(im, 0, 0, 512, 512); }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, i === 2 ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return x; });
  const index = []; for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) { const a = j * (GX + 1) + i; index.push(a, a + 1, a + GX + 1, a + 1, a + GX + 2, a + GX + 1); }
  const idx = gl.createBuffer(), buf = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const use = (g, x, vals) => { gl.useProgram(g.p); for (const k in vals) gl.uniform1f(g.u[k], vals[k]); gl.bindTexture(gl.TEXTURE_2D, x); };
  const verts = new Float32Array(RIG.length * 4);

  const drawLion = (t, L) => {
    const size = L.size, c = Math.cos(L.tilt), s = Math.sin(L.tilt);
    RIG.forEach((r, i) => {
      const p = [r.x, r.y];
      if (r.tail) { spin(p, TAIL[0], L.tail * r.tail + Math.sin(t * 2.1 - r.tail * 3.4) * .2 * r.tail); }
      let dx = 0, dy = 0; r.legs.forEach((g, k) => { if (g.w < .002) return; const [hip, knee] = LEGS[k], v = [r.x, r.y]; spin(v, knee, L.legs[k][1] * g.low); spin(v, hip, L.legs[k][0]); dx += (v[0] - r.x) * g.w; dy += (v[1] - r.y) * g.w; }); p[0] += dx; p[1] += dy;
      if (r.head) spin(p, HEADJ, L.head * r.head); if (r.neck) spin(p, NECK, L.neck * r.neck);
      // thở: lồng ngực phồng nhẹ, sống lưng nhấp nhô theo nhịp chân
      const chest = Math.exp(-(((r.x - 480) / 110) ** 2) - ((r.y - 300) / 80) ** 2); p[1] += chest * Math.sin(t * 2.2) * 4 + Math.sin(r.x * .009 + t * 2.6) * 5 * L.gait; p[0] += chest * Math.sin(t * 2.2) * 2;
      const x = (p[0] - 440) * size, y = (p[1] - 320) * size; verts[i * 4] = L.x + x * c - y * s; verts[i * 4 + 1] = L.y + x * s + y * c; verts[i * 4 + 2] = r.x; verts[i * 4 + 3] = r.y;
    });
    use(lionP, tex[0], { t, blink: L.blink, heat: L.heat }); gl.bufferData(gl.ARRAY_BUFFER, verts, gl.DYNAMIC_DRAW); gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
  };
  // P: các điểm từ đuôi tới đầu { x, y, dx, dy, roll }, vẽ đoạn a..b
  const drawBody = (t, S, a, b) => { if (b <= a) return; const P = S.P, N = P.length - 1, v = new Float32Array((b - a + 1) * 8); for (let i = a; i <= b; i++) { const p = P[i], s = i / N, r = S.radius * Math.sin(Math.min(1, .12 + s * 1.25) * 1.5708) * (1 - .22 * smooth(.86, 1, s)); v.set([p.x + p.dy * r, p.y - p.dx * r, s, -p.roll, p.x - p.dy * r, p.y + p.dx * r, s, p.roll], (i - a) * 8); } use(skinP, tex[2], { t, tiles: S.tiles, pulse: S.pulse }); gl.bufferData(gl.ARRAY_BUFFER, v, gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (b - a + 1) * 2); };
  const place = (S, x, y) => { const e = S.P[S.P.length - 1], k = S.headSize, a = Math.atan2(e.dy, e.dx) - Math.PI + S.nod * e.roll, c = Math.cos(a), s = Math.sin(a), X = (x - 322) * k, Y = (y - 262) * k * e.roll; return [e.x + X * c - Y * s, e.y + X * s + Y * c]; };
  const drawHead = (t, S) => { const v = []; for (const [x, y] of [[0, 0], [640, 0], [0, 420], [640, 420]]) v.push(...place(S, x, y), x, y); use(headP, tex[1], { t, blink: S.blink, glow: S.glow }); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };

  return (scale, t, L, S) => {
    const w = Math.round(BOX[2] * scale), h = Math.round(BOX[3] * scale); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    // đoạn thân nào đang vòng sau lưng sư tử thì vẽ trước, còn lại vẽ đè lên
    const N = S.P.length - 1, hid = S.P.map(p => p.behind); let a = 0; const runs = []; for (let i = 1; i <= N; i++) if (hid[i] !== hid[i - 1] || i === N) { runs.push([a, i, hid[i - 1]]); a = i; }
    runs.filter(r => r[2]).forEach(r => drawBody(t, S, r[0], r[1])); if (hid[N]) drawHead(t, S);
    drawLion(t, L);
    runs.filter(r => !r[2]).forEach(r => drawBody(t, S, r[0], r[1])); if (!hid[N]) drawHead(t, S);
    return { canvas, nose: place(S, 82, 262), eye: place(S, 213, 222) };
  };
}
