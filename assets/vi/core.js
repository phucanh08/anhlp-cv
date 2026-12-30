/* Lõi phép: đá quý lồi 24 mặt (khúc xạ, phản xạ trong, ánh lửa ở tâm) treo trong hai vành đồng.
   Giao điểm tính trực tiếp, không dò bước, nên nhẹ. draw() trả về canvas để site.js vẽ xen giữa các lớp. */
const FRAG = `precision highp float;
uniform vec2 R;uniform float t,burst,day,aa;uniform vec2 lean;
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1,0,0,0,c,s,0,-s,c);}
mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0,-s,0,1,0,s,0,c);}
mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0,-s,c,0,0,0,1);}
float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
mat3 G,A,B;
// ánh sáng quanh cảnh: cửa sổ sáng trên trái, viền lạnh bên phải, đèn vàng lâu đài
vec3 env(vec3 d){
 vec3 c=mix(vec3(.012,.026,.06),vec3(.07,.12,.2),smoothstep(-.6,.9,d.y));
 c=mix(c,c*1.6+vec3(.16,.17,.17)*smoothstep(-.3,.8,d.y),day);
 vec2 w=vec2(dot(d,normalize(vec3(.8,0,.6))),dot(d,normalize(vec3(-.3,.85,-.4))));
 float k=dot(d,normalize(vec3(-.55,.62,.56)));
 c+=vec3(1.,.97,.9)*2.6*smoothstep(.84,.93,k)*(.75+.25*step(.02,abs(w.x+.12)));
 c+=vec3(.3,.62,1.)*1.1*smoothstep(.8,.97,dot(d,normalize(vec3(.9,.12,.25))));
 c+=vec3(1.,.55,.22)*.9*smoothstep(.93,.99,dot(d,normalize(vec3(.62,-.1,-.75))));
 c+=vec3(.12,.3,.6)*smoothstep(.55,1.,dot(d,vec3(0,-1,0)));
 return c;}
vec4 pl(int i){
 float f=float(i),k=floor(f/6.),a=(f-k*6.)*1.0472;
 if(k<1.)return vec4(normalize(vec3(cos(a)*1.32,.88,sin(a)*1.32)),.722);
 if(k<2.){a+=.2;return vec4(normalize(vec3(cos(a)*1.32,-.93,sin(a)*1.32)),.772);}
 a+=.5236;if(k<3.)return vec4(cos(a),0,sin(a),.8);
 return vec4(normalize(vec3(cos(a),1.02,sin(a))),.93);}
// tia ngoài vào đá: trả về t vào, pháp tuyến
bool enter(vec3 o,vec3 d,out float tn,out vec3 n){tn=-1e3;float tf=1e3;n=vec3(0);
 for(int i=0;i<24;i++){vec4 p=pl(i);float dn=dot(d,p.xyz),q=p.w-dot(o,p.xyz);
  if(dn<0.){float s=q/dn;if(s>tn){tn=s;n=p.xyz;}}else{tf=min(tf,q/max(dn,1e-5));}}
 return tn<tf&&tn>0.;}
void leave(vec3 o,vec3 d,out float tf,out vec3 n){tf=1e3;n=vec3(0);
 for(int i=0;i<24;i++){vec4 p=pl(i);float dn=dot(d,p.xyz);if(dn>1e-4){float s=(p.w-dot(o,p.xyz))/dn;if(s>1e-3&&s<tf){tf=s;n=p.xyz;}}}}
float edge(vec3 p){float a=1e3,b=1e3;for(int i=0;i<24;i++){vec4 q=pl(i);float s=q.w-dot(q.xyz,p);if(s<a){b=a;a=s;}else if(s<b)b=s;}return b;}
// vành: ống ngắn có lòng rỗng
float ring(vec3 o,vec3 d,float r1,float r2,float w,out vec3 n){float T=1e3;n=vec3(0);
 for(int k=0;k<2;k++){float s=k==0?w:-w,q=(s-o.y)/d.y;vec3 p=o+d*q;float r=length(p.xz);if(q>0.&&q<T&&r>r1&&r<r2){T=q;n=vec3(0,sign(s),0);}}
 float a=dot(d.xz,d.xz),b=dot(o.xz,d.xz);
 for(int k=0;k<2;k++){float rr=k==0?r2:r1,c=dot(o.xz,o.xz)-rr*rr,D=b*b-a*c;if(D>0.){D=sqrt(D);for(int j=0;j<2;j++){float q=(j==0?-b-D:-b+D)/a;vec3 p=o+d*q;if(q>0.&&q<T&&abs(p.y)<w){T=q;n=vec3(p.x,0,p.z)/rr*(k==0?1.:-1.);}}}}
 return T;}
vec3 metal(vec3 p,vec3 n,vec3 d,mat3 M,float r1,float r2,float w,float seed){
 float r=length(p.xz),a=atan(p.z,p.x),u=(r-r1)/(r2-r1),v=p.y/w;vec3 N=n;float cut=0.,gem=0.;
 if(abs(n.y)>.5){ // mặt vành: gờ ngoài, vạch chia, ô khắc
  float b=smoothstep(.0,.16,u)*smoothstep(1.,.84,u);vec3 rad=vec3(p.x,0,p.z)/r;
  N=normalize(n+rad*((1.-smoothstep(0.,.16,u))*-.9+(smoothstep(.84,1.,u))*.9));
  float tk=abs(fract(a*72./6.2832)-.5)*2.,T5=step(.8,fract(floor(a*72./6.2832+.0)/6.+.01));
  cut=smoothstep(.7,.86,tk)*smoothstep(.52-.12*T5,.56-.12*T5,u)*smoothstep(.8,.76,u);       // vạch chia độ, cứ sáu vạch một vạch dài
  cut=max(cut,smoothstep(.035,.015,abs(u-.8)));cut=max(cut,smoothstep(.03,.012,abs(u-.2)));  // hai rãnh tròn
  float ca=(fract(a*24./6.2832)-.5)/24.*6.2832*r,cu=(u-.35)*(r2-r1),dm=abs(ca)*.8+abs(cu)*1.5; // hoa văn hình thoi
  cut=max(cut,smoothstep(.05,.042,dm)*smoothstep(.022,.03,dm));
  float ga=abs(fract(a*4./6.2832+.125)-.5)/4.*6.2832*r;float gd=length(vec2(ga,(u-.5)*(r2-r1)));gem=1.-smoothstep(.058,.068,gd);
  if(gem<.5){float bz=1.-smoothstep(.088,.1,gd);cut*=1.-bz;N=normalize(N+rad*(u-.5)*bz*1.5);}
 }else{N=normalize(n+vec3(0,sign(v)*smoothstep(.55,1.,abs(v))*.9,0));cut=smoothstep(.12,.05,abs(abs(v)-.42))*.7;}
 float wear=ns(p*3.2+seed)*.55+ns(p*11.)*.3+ns(p*38.)*.15;vec3 W=M*N,D=M*d;W=normalize(W+(wear-.5)*.16);
 vec3 rf=reflect(D,W);float F=pow(1.-max(0.,dot(-D,W)),4.);
 vec3 base=mix(vec3(.2,.115,.05),vec3(.62,.41,.18),smoothstep(.28,.72,wear)),pat=vec3(.05,.075,.075);
 base=mix(base,pat,smoothstep(.6,.85,ns(p*2.6+7.+seed))*.6);
 vec3 L=normalize(vec3(-.55,.62,.56));float df=max(0.,dot(W,L));
 vec3 c=base*(.05+.1*day+.42*df*df)+base*env(rf)*(1.5+F*2.5)+vec3(1.,.8,.5)*pow(max(0.,dot(rf,L)),26.)*.55;
 c+=base*vec3(.25,.65,1.)*(1.1+burst*4.)*max(0.,dot(W,-normalize(M*p)))/(r*r)*1.3; // ánh đá hắt lên vành
 c=mix(c,c*.12,cut)+cut*vec3(.04,.32,.85)*(.05+burst*1.8+.3*pow(max(0.,sin(a-t*1.6)),12.));
 if(gem>.0){vec3 gg=vec3(.03,.16,.5)+env(reflect(D,normalize(W+M*vec3(cos(a),0,sin(a))*(u-.5)*3.)))*.8+vec3(.06,.3,.8)*pow(max(0.,dot(W,L)),2.);c=mix(c,gg,gem);}
 return c;}
vec4 rings(vec3 o,vec3 d,out float T){vec3 n1,n2;vec3 oa=o*A,da=d*A,ob=o*B,db=d*B;
 float a=ring(oa,da,1.72,2.02,.075,n1),b=ring(ob,db,1.36,1.6,.065,n2);T=min(a,b);if(T>900.)return vec4(0);
 return a<b?vec4(metal(oa+da*a,n1,da,A,1.72,2.02,.075,1.),1):vec4(metal(ob+db*b,n2,db,B,1.36,1.6,.065,5.),1);}
vec3 outside(vec3 o,vec3 d){float T;vec4 r=rings(o,d,T);return r.a>.5?r.rgb*.9:env(d);}
vec3 gemc(vec3 o,vec3 d,float tn,vec3 n){ // toạ độ của đá
 vec3 p=o+d*tn,W=G*n,D=G*d;float c0=max(0.,dot(-d,n)),F=.045+.955*pow(1.-c0,5.);
 vec3 col=env(reflect(D,W))*F*1.5,tr=vec3(1.-F),q=p,v=refract(d,n,1./1.62);float core=0.;
 for(int i=0;i<5;i++){float tf;vec3 m;leave(q,v,tf,m);
  float s=clamp(-dot(q,v),0.,tf),ds=length(q+v*s);core=exp(-ds*ds*46.)*.8+.075*exp(-ds*4.2);
  vec3 mid=q+v*tf*.5;float vein=pow(1.-abs(ns(mid*3.1+vec3(0,t*.12,0))*2.-1.),7.),cl=ns(mid*2.2-t*.05);
  col+=tr*(vec3(.36,.82,1.)*core*(.85+.12*sin(t*2.3)+burst*1.5)+vec3(.05,.26,.9)*(vein*.3+cl*cl*.07)*tf*(1.+burst*1.5));
  tr*=exp(-tf*vec3(2.3,.95,.24));q+=v*tf;float ed=edge(q);col+=tr*vec3(.4,.8,1.)*.3*exp(-ed*110.);
  vec3 ex=refract(v,-m,1.62);if(dot(ex,ex)>.01){float fr=.04+.96*pow(1.-max(0.,dot(ex,m)),5.);col+=tr*(1.-fr)*outside(G*(q+m*.002),G*ex);tr*=fr;}
  v=reflect(v,-m);q-=m*.002;}
 float e=edge(p);col+=vec3(.62,.9,1.)*(.62*exp(-e*150.)+.07*exp(-e*22.))*(.55+.45*max(0.,dot(W,normalize(vec3(-.55,.62,.56)))));
 return col;}
vec4 shade(vec2 uv){vec3 ro=vec3(0,0,9.),rd=normalize(vec3(uv*2.35,-9.));float T,tn;vec3 n;vec4 r=rings(ro,rd,T);
 vec3 o=ro*G,d=rd*G;if(enter(o,d,tn,n)&&tn<T)return vec4(gemc(o,d,tn,n),1);return r;}
void main(){
 G=rz(.3+lean.x*.12)*rx(.2+lean.y*.25)*ry(t*.55+lean.x*.8);
 A=rz(-.42)*rx(1.12+sin(t*.31)*.22+lean.y*.3)*ry(t*.34+burst*.5);B=rz(.75)*rx(.95+t*.42)*ry(-t*.6-burst*.8);
 vec4 s=vec4(0);vec2 px=2./R;
 for(int i=0;i<4;i++){if(float(i)>=aa)break;vec2 j=aa<1.5?vec2(0):vec2(i==0||i==3?-.25:.25,i<2?-.25:.25)*1.;s+=shade((gl_FragCoord.xy+j)/R*2.-1.);}
 s/=aa;vec3 c=s.a>0.?s.rgb/s.a:vec3(0);c=c*(.92+burst*.25);c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(.4545));
 gl_FragColor=vec4(c*s.a,s.a);}`;
export function makeCore() {
  const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  if (!gl) return null;
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog); gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(['R', 't', 'burst', 'day', 'aa', 'lean'].map(n => [n, gl.getUniformLocation(prog, n)]));
  let lost = false; canvas.addEventListener('webglcontextlost', () => lost = true);
  return (size, t, burst, lean, day, aa) => {
    if (lost) return null;
    size = Math.round(size); if (canvas.width !== size) { canvas.width = canvas.height = size; gl.viewport(0, 0, size, size); }
    gl.uniform2f(u.R, size, size); gl.uniform1f(u.t, t); gl.uniform1f(u.burst, burst); gl.uniform1f(u.day, day ? 1 : 0); gl.uniform1f(u.aa, aa); gl.uniform2f(u.lean, lean.x, lean.y);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); return canvas;
  };
}
