/* Gió nhẹ trên đuôi áo và khăn trái. Chỉ hai dải này dịch chuyển vài px theo thời gian, không theo con trỏ;
   càng xa điểm neo càng lay nhiều, tay, mặt, mũ, laptop có trọng số bằng 0. */
const FRAG = `precision highp float;varying vec2 u;uniform sampler2D i;uniform float t,night,gc,gs;
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
void main(){
 float dc=min(min(seg(u,vec2(-.02,.955),vec2(.06,.93)),seg(u,vec2(.06,.93),vec2(.2,.877))),min(seg(u,vec2(.2,.877),vec2(.3,.838)),seg(u,vec2(.3,.838),vec2(.39,.782))));
 float ds=min(min(seg(u,vec2(-.02,.765),vec2(.1,.765)),seg(u,vec2(.1,.765),vec2(.18,.775))),seg(u,vec2(.18,.775),vec2(.26,.765)));
 float rigid=smoothstep(.98,1.22,length((u-vec2(.236,.672))/vec2(.082,.086)));
 float sc=clamp((.4-u.x)/.2,0.,1.),ss=clamp((.245-u.x)/.14,0.,1.);
 float wc=(1.-smoothstep(.01,.06,dc))*pow(sc,1.5)*step(.79,u.y+.02),ws=(1.-smoothstep(.034,.074,ds))*pow(ss,1.4)*rigid;
 ws*=1.-smoothstep(.83,.86,u.y);wc*=smoothstep(.8,.835,u.y);
 float f=t*.9,g=t*1.21+1.7;
 vec2 d=vec2(.35,.94)*.0078*wc*gc*(.75*sin(f-2.4*sc)+.25*sin(1.7*f-4.1*sc+1.3));
 d+=vec2(.18,.98)*.0092*ws*gs*(.72*sin(g-2.7*ss)+.28*sin(1.8*g-4.6*ss+.6));
 vec4 c=texture2D(i,u-d);
 if(night>.5)c=vec4(c.rgb,1.)*smoothstep(0.,.05,max(wc,ws));
 gl_FragColor=c;}`;
export function makeCloth(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return null;
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 u;void main(){u=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0,1);}'], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog); gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 2, 0, 0, 2]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(['t', 'night', 'gc', 'gs'].map(n => [n, gl.getUniformLocation(prog, n)])), tex = {};
  const upload = img => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return x; };
  let lost = false; canvas.addEventListener('webglcontextlost', () => { lost = true; canvas.remove(); });
  // trả về true khi đã vẽ được bằng ảnh của nền hiện tại
  return (t, day, img, gust) => {
    if (lost || !img.complete || !img.naturalWidth) return false;
    const key = img.currentSrc || img.src; tex[key] ||= upload(img); gl.bindTexture(gl.TEXTURE_2D, tex[key]);
    const s = Math.min(1500, Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2))); if (canvas.width !== s) { canvas.width = canvas.height = s; gl.viewport(0, 0, s, s); }
    gl.uniform1f(u.t, t); gl.uniform1f(u.night, day ? 0 : 1); gl.uniform1f(u.gc, gust(t)); gl.uniform1f(u.gs, gust(t - 1.2)); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); return true;
  };
}
