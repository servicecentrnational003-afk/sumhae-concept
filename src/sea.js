// One full-screen shader: the mark, the photographs and the water between them.
const vert = `attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0,1);}`;
const frag = `precision highp float;varying vec2 v;
uniform sampler2D A,B,M;uniform vec4 cA,cB,mk;uniform vec2 R;
uniform float T,kind,open,wet,deep,shade,lvl,bend,dive,kick,fill,flash,ink;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec3 ph(sampler2D t,vec4 c,vec2 p){return texture2D(t,clamp(c.xy+(p-.5)*2.*c.zw,.001,.999)).rgb;}
// slow refraction, strongest near the light at the top
vec2 wob(vec2 p){float s=.0032*wet;return p+s*vec2(sin(p.y*17.+T*.7)+sin(p.y*41.-T*1.1+p.x*9.)*.5,cos(p.x*15.-T*.6)+sin(p.x*37.+T*.9)*.4);}
vec3 undr(vec3 c,vec2 p,float deep){
  float x=(p.x-.42)/(p.y+.55);
  float r=ns(vec2(x*9.+T*.05,T*.12))*ns(vec2(x*23.-T*.07,T*.17+4.));
  c+=vec3(.16,.42,.46)*r*(1.-smoothstep(0.,.95,p.y))*wet*.7*(1.-deep*.8);
  for(int i=0;i<3;i++){float k=float(i),s=7.+k*6.;vec2 q=p*vec2(R.x/R.y,1.)*s+vec2(sin(T*.13+k)*.5,-T*(.05+.03*k)-open*(3.+k*2.));vec2 g=floor(q);float e=h1(g+k*17.);vec2 o=fract(q)-.5-(vec2(e,h1(g+3.7))-.5)*.7;
    c+=vec3(.55,.8,.85)*step(.72,e)*smoothstep(.05+.05*e,.0,length(o))*(.22-.05*k)*wet;}
  // water takes red first, then green
  return c*exp(-deep*vec3(2.1,.95,.62));}
vec3 under(vec3 c,vec2 p){return undr(c,p,deep);}
vec3 sd(vec2 q){return (texture2D(M,clamp(q,.0,1.)).rgb*2.-1.)*.01383*mk.w*R.y;}
float box(vec2 q){vec2 s=step(0.,q)*step(q,vec2(1.));return s.x*s.y;}
float body(vec2 P){ // the diver swims along his own line, one dolphin kick at a time
  vec2 q=(P-mk.xy)/mk.zw,ax=vec2(.8936,1.);vec2 d=normalize(vec2(.62,.735));
  vec2 z=q*ax-d*dive;vec2 o=vec2(.09,.07);float u=clamp(dot(z-o,d)/.97,-.1,1.),tp=pow(1.-clamp(u,0.,1.),1.4);
  z-=vec2(-d.y,d.x)*kick*tp*sin(u*5.-T*3.);q=z/ax;
  return box(q)*clamp(sd(q).b+.5,0.,1.);}
void main(){
  vec2 p=v,P=vec2(v.x*R.x/R.y,v.y);vec3 c;
  if(kind<.5||kind>4.5){ // the mark: paper outside, sea inside. kind 5 is the dark one that fills up
    vec2 q=(P-mk.xy)/mk.zw;vec3 s=sd(q);float in_=box(q);
    float w=in_*clamp(s.r+.5,0.,1.),cy=in_*clamp(s.g+.5,0.,1.);
    if(kind<.5){
      vec2 rim=vec2(sd(q+vec2(.004,0)).r-s.r,sd(q+vec2(0,.004)).r-s.r);float lens=in_*smoothstep(.011*R.y,0.,s.r)*(1.-open);
      vec3 sea=under(ph(A,cA,wob(p)-rim*lens*.004),p);
      sea=mix(sea,vec3(.02,.13,.19),ink*.5);
      sea=mix(sea,vec3(0.,.78,.82),cy*(1.-smoothstep(.15,.6,open)));
      vec3 paper=vec3(.910,.961,.961);
      c=mix(paper,sea,w);
      c=mix(c,mix(vec3(.02,.13,.19),vec3(.01,.06,.10),open),body(P));
    }else{
      vec3 bg=mix(vec3(.036,.094,.161),vec3(.012,.035,.065),length(p-vec2(.35,.5)));
      float y=1.-fill*1.02+sin(q.x*14.+T*1.7)*.008*step(.001,fill)+sin(q.x*31.-T*2.3)*.004;
      float in2=smoothstep(-.002,.002,q.y-y);
      vec3 sea=under(ph(A,cA,wob(p)),p)*1.25+vec3(0.,.07,.08);
      vec3 em=vec3(.07,.17,.25);
      vec3 full=mix(sea,vec3(0.,.78,.82),cy);full+=vec3(.5,.9,.9)*smoothstep(.012,0.,abs(q.y-y))*.7;
      c=mix(bg,mix(mix(em,em*1.7,cy),full,in2),w);
      c=mix(c,mix(vec3(.34,.5,.58),vec3(.93,.98,.98),in2),body(P));
    }
  }else if(kind<1.5){ // the dome opens overhead
    vec3 a=under(ph(A,cA,wob(p)),p);vec2 o=(p-vec2(cB.w>.0?.5+(.5-cB.x)/(2.*cB.z):.5,-.06))*vec2(R.x/R.y,1.);
    float r=length(o),e=lvl*2.3-r+(ns(vec2(atan(o.y,o.x)*7.,T*.4))-.5)*.09;float m=smoothstep(0.,.06,e);
    vec3 b=undr(ph(B,cB,wob(p)+normalize(o+.0001)*smoothstep(.25,0.,e)*.05),p,0.);
    c=mix(a*(1.-lvl*.7),b,m)+vec3(.75,1.,1.)*smoothstep(.0,.05,e)*smoothstep(.2,.04,e)*(1.-lvl)*.9;
  }else if(kind<2.5){ // crossing the surface
    float x=P.x,y=lvl+sin(x*3.1+T*.9)*.022+sin(x*7.3-T*1.3)*.010+(ns(vec2(x*9.,T*.8))-.5)*.012;float d=p.y-y;
    vec3 a=under(ph(A,cA,wob(p)+vec2(0.,.05*exp(-abs(d)*14.))),p);
    vec3 b=ph(B,cB,p-vec2(0.,.03*exp(-abs(d)*26.)));
    float px=1.5/R.y;c=mix(b,a*(1.+.5*exp(-max(d,0.)*30.)),smoothstep(-px,px,d));
    c=mix(c,vec3(.82,.96,.97),smoothstep(.0045,.0,abs(d-.002))*.85);
    c*=1.-.45*smoothstep(.03,.0,d-.004)*step(.004,d);
  }else if(kind<3.5){c=under(ph(A,cA,wob(p)),p);
  }else{ // the blade flexes with the scroll
    float u=p.x+p.y*.6,b=bend*sin(u*3.2+T*.5);vec2 q=p+vec2(-.35,1.)*b*(.3+p.x);
    c=ph(A,cA,q)*(1.+cos(u*3.2+T*.5)*bend*2.4);}
  c=mix(c,vec3(.008,.085,.125),shade*(1.-smoothstep(.05,.62,p.x)));
  c=mix(c,vec3(.93,.99,1.),flash);
  c+=(h1(gl_FragCoord.xy+fract(T)*61.)-.5)*.022*(kind<.5?open:1.);
  gl_FragColor=vec4(c,1.);}`;
export function sea(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vert)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, frag)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const loc = {}, U = n => loc[n] ??= gl.getUniformLocation(pr, n), tex = {};
  ['A', 'B', 'M'].forEach((n, i) => gl.uniform1i(U(n), i));
  const load = (name, src) => new Promise((ok, no) => { const im = new Image(); im.onload = async () => { try { await im.decode() } catch {} const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); tex[name] = { t, r: im.width / im.height }; ok() }; im.onerror = no; im.src = (window.PIX || {})[src] || src });
  const bind = (u, n) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, (tex[n] || {}).t || null) };
  // camera: image point at the screen centre plus zoom, always covering the screen
  const cam = (n, [x, y, z, below = 0]) => { const s = canvas.width / canvas.height, i = (tex[n] || { r: 1.79 }).r, hx = .5 * Math.min(1, s / i) / z, hy = .5 * Math.min(1, i / s) / z, c = (v, h) => Math.min(1 - h, Math.max(h, v)); return [c(x, hx), Math.min(1 - hy + below, Math.max(hy, y)), hx, hy] };
  const zero = { kind: 0, open: 0, wet: 1, deep: 0, shade: 0, lvl: 0, bend: 0, dive: 0, kick: .012, fill: 0, flash: 0, ink: 0 };
  return { load, tex, cam, size(w, h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); gl.uniform2f(U('R'), w, h) },
    draw(s, T) { bind(0, s.a); bind(1, s.b || s.a); bind(2, 'mark'); gl.uniform4fv(U('cA'), cam(s.a, s.ca)); gl.uniform4fv(U('cB'), cam(s.b || s.a, s.cb || s.ca)); gl.uniform4fv(U('mk'), s.mk || [0, 0, 1, 1]); gl.uniform1f(U('T'), T); for (const k in zero) gl.uniform1f(U(k), s[k] ?? zero[k]); gl.drawArrays(gl.TRIANGLES, 0, 3) } };
}
