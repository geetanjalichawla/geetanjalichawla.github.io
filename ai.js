{
const $=i=>document.getElementById(i),$$=s=>[...document.querySelectorAll(s)],TAU=Math.PI*2;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
let still=matchMedia('(prefers-reduced-motion:reduce)').matches,energy=0,charge=0;

/* ---------- one loop; scenes draw only while visible ---------- */
const scenes=[],eye=new IntersectionObserver(es=>es.forEach(e=>{const s=scenes.find(s=>s.el===e.target);s.on=e.isIntersecting;if(still)paint(0)}));
const scene=(el,draw)=>{scenes.push({el,draw,on:false});eye.observe(el)};
let last=performance.now(),clock=20;
const paint=dt=>{clock+=dt;scenes.forEach(s=>s.on&&s.draw(clock,dt))};
const loop=t=>{const dt=Math.min(.05,(t-last)/1000);last=t;if(!still)paint(dt);requestAnimationFrame(loop)};
const c2=c=>{const g=c.getContext('2d'),d=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);return[g,w,h]};

/* ---------- the orb: layered plasma inside an analytic sphere, plus orbiting light trails ---------- */
const FS=`precision highp float;
uniform vec2 R,C,M;uniform float T,S,E,Q,B;
float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return noise(p)*.55+noise(p*2.1+3.)*.3+noise(p*4.3+7.)*.15;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 orbit(vec2 p,float rad,float tilt,float ang,float sp,float r){
 vec2 q=rot(ang)*p;q.y/=tilt;float l=length(q),d=abs(l-rad)*mix(tilt,1.,abs(q.x)/max(l,.001));
 float a=atan(q.y,q.x)/6.28318,f=fract(a-T*sp),tr=pow(f,5.)*smoothstep(1.,.975,f),front=(q.y>0.&&r<1.)?.04:1.;
 return (vec3(.05,.2,.32)*.0035/(d+.004)+mix(vec3(.1,.42,1.),vec3(.8,.98,1.),tr)*tr*.012/(d+.0045)*exp(-d*7.))*front;}
void main(){
 vec2 uv=gl_FragCoord.xy;uv.y=R.y-uv.y;vec2 p=(uv-C)/S;
 vec3 col=vec3(.002,.007,.012);
 vec2 g=uv/R.y*70.;float st=hash(vec3(floor(g),3.));col+=step(.993,st)*smoothstep(.25,0.,length(fract(g)-.5))*vec3(.35,.6,.75)*(.5+.5*sin(T+st*900.));
 float an=atan(p.y,p.x),r=length(p);r/=1.+(noise(vec3(cos(an)*2.2,sin(an)*2.2,T*(.5+E*2.)))-.5)*(.05+E*.2);
 if(r<3.4){
  vec3 blue=vec3(.05,.25,1.),ice=vec3(.32,.9,1.);
  col+=mix(blue,ice,.35)*exp(-max(r-1.,0.)*(4.2-E*1.6))*(.2+E*.25)*smoothstep(3.4,2.,r);
  float px=1.6/S,edge=smoothstep(1.+px,1.-px,r);
  if(edge>0.){vec3 bg=col;
   float z=sqrt(max(0.,1.-r*r)),fr=pow(1.-z,2.6);vec3 acc=vec3(0.);
   for(int i=0;i<4;i++){float k=float(i)/3.;vec3 v=vec3(p,mix(z,-z,k));v.xz=rot(T*.16+M.x*.5)*v.xz;v.yz=rot(.35+M.y*.4)*v.yz;
    float w=fbm(v*1.7+vec3(0.,T*.13,0.)),f=fbm(v*2.3+w*2.6+vec3(T*.1,0.,T*(.12)));
    float fil=pow(1.-abs(f*2.-1.),13.);acc+=mix(blue,ice,smoothstep(.35,.75,w))*fil*(1.-k*.68)*1.25;}
   col=vec3(.003,.012,.03)+acc*(.85+E*1.1);
   col+=ice*exp(-r*r*(9.-E*4.))*(.3+E*.9);
   col+=mix(blue,vec3(.8,.98,1.),fr)*fr*1.5;
   vec2 hl=p-vec2(-.42,-.5);col+=vec3(.7,.95,1.)*exp(-dot(hl,hl)*16.)*.22;col=mix(bg,col,edge);
  }
  float s1=.05+E*.22;col+=orbit(p,1.45,.3,.45+M.x*.1,s1,r)+orbit(p,1.72,.42,-.62+M.y*.1,-s1*.8,r)+orbit(p,2.05,.2,1.5,s1*.6,r);
  float wv=abs(r-1.-B*2.2);col+=ice*(.02/(wv+.02))*exp(-B*3.)*step(.001,B)*.8;
 }
 col*=Q;col=1.-exp(-col*1.55);col+=(hash(vec3(uv,T))-.5)/200.;gl_FragColor=vec4(col,1.);}`;
const cv=$('orb'),gl=cv.getContext('webgl',{alpha:false,antialias:false});
const mouse={x:0,y:0},orb={x:.7,y:.45,s:.27,q:1};
addEventListener('pointermove',e=>{mouse.x=e.clientX/innerWidth*2-1;mouse.y=e.clientY/innerHeight*2-1},{passive:true});
// where the orb sits for each section: [x, y, radius, brightness], wide and then phone
const spots=[['.hero',[.7,.46,.27,1],[.5,.27,.27,1]],['#results',[.86,.22,.3,.42],[.8,.2,.3,.28]],['#ai',[.5,.5,.42,.3],[.5,.5,.4,.22]],['#projects',[.06,.5,.36,.38],[.1,.5,.36,.24]],['#skills',[.9,.9,.3,.3],[.9,.9,.3,.24]],['#path',[.86,.55,.34,.38],[.9,.5,.34,.22]],['#contact',[.5,.5,.3,.46],[.5,.46,.38,.36]]].map(([s,a,b])=>({el:document.querySelector(s),a,b}));
if(gl){
  const pr=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'],[gl.FRAGMENT_SHADER,FS]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));gl.attachShader(pr,o)}
  gl.linkProgram(pr);gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'a');gl.linkProgram(pr);gl.useProgram(pr);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const u=Object.fromEntries([...'RCMTSEQB'].map(k=>[k,gl.getUniformLocation(pr,k)]));
  let scale=.8,n=0,mark=performance.now(),mx=0,my=0,burst=0,phase=20;
  window.pulse=()=>burst=.001;
  scene(cv,(t,dt)=>{
    const d=Math.min(1.5,devicePixelRatio||1)*scale,W=innerWidth,H=innerHeight,w=Math.round(W*d),h=Math.round(H*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
    let best=spots[0];for(const s of spots)if(s.el.getBoundingClientRect().top<H*.6)best=s;
    let to=W<700?best.b:best.a;if(best.el.id==='skills'){const b=$('ball').getBoundingClientRect();to=[(b.left+b.width/2)/W,(b.top+b.height/2)/H,.1,.5]}const e=still?1:1-Math.exp(-dt*2.6);orb.x=mix(orb.x,to[0],e);orb.y=mix(orb.y,to[1],e);orb.s=mix(orb.s,to[2],e);orb.q=mix(orb.q,to[3],e);
    energy=mix(energy,charge,still?1:1-Math.exp(-dt*4));mx=mix(mx,mouse.x,e);my=mix(my,mouse.y,e);if(burst)burst=burst>1.6?0:burst+dt;phase+=dt*(1+energy*1.5);
    const S=Math.min(H,W*(W<700?1.15:.75))*orb.s*(still?1:smooth((t-20)/1.8)*.6+.4)*d;
    gl.viewport(0,0,w,h);gl.uniform2f(u.R,w,h);gl.uniform2f(u.C,orb.x*w,orb.y*h);gl.uniform2f(u.M,mx,my);gl.uniform1f(u.T,phase);gl.uniform1f(u.S,S);gl.uniform1f(u.E,energy);gl.uniform1f(u.Q,orb.q);gl.uniform1f(u.B,burst);gl.drawArrays(gl.TRIANGLES,0,3);
    if(!still){n++;const now=performance.now();if(now-mark>1200){const f=n*1000/(now-mark);if(f<42&&f>4&&scale>.65)scale=Math.max(.65,scale*.85);n=0;mark=now}}
  });
}

/* ---------- assistant: prepared answers, matched by keyword ---------- */
const mail='geetanjalichawla1919@gmail.com',tags=a=>`<ul class="tags">${a.map(x=>`<li>${x}</li>`).join('')}</ul>`,meter=a=>a.map(([l,v,t,o])=>`<div class="meter"><span>${l}</span><i class="${o?'off':''}" style="--v:${v}%"></i><b>${t}</b></div>`).join('');
const know=[
 {c:'What did you fix?',k:'fix gamemano fail reliab platform result achiev impact performance',s:'Reading experience at Gamemano',t:'I re-architected a failing production platform in Node.js and TypeScript. Asynchronous workflows and idempotency brought failures down from 15⁠–⁠20% to 2⁠–⁠3%.',w:meter([['Before',88,'15⁠–⁠20%',1],['After',13,'2⁠–⁠3%']])},
 {c:'Show me your AI work',k:'ai llm rag langchain gpt chat assistant machine intelligence prompt claude',s:'Finding AI projects',t:'I built an AI workflow generator at Devo that turns plain language into security automations, and a RAG support assistant for players at Gamemano.',w:tags(['LangChain','Pinecone','RAG','LLM APIs','Claude Code','Cursor'])},
 {c:'Can you build frontends?',k:'front react next ui interface css tailwind redux design html website web',s:'Checking frontend skills',t:'Yes. I work with React.js and Next.js in TypeScript, with Redux and Tailwind CSS. At Webient I built MERN stack features for a platform with 40K+ users.',w:tags(['React.js','Next.js','TypeScript','Redux','Tailwind CSS'])},
 {c:'How do you handle payments?',k:'pay transaction btcpay money duplicate idempot casino midas jackpot',s:'Tracing payment workflows',t:'I build payment flows that survive retries. On BTCPay workflows, transaction failures fell by 90%, and on Midas Jackpot duplicate transactions fell by 70⁠–⁠80%.',w:tags(['Idempotency keys','Retries','Webhooks','RabbitMQ'])},
 {c:'How can I contact you?',k:'contact email phone number mobile hire reach call linkedin github talk available job',s:'Opening contact details',t:'You can email or call me. I’m also on LinkedIn and GitHub.',w:`<p><a href="mailto:${mail}">${mail}</a></p><p><a href="tel:+919990354632">+91 99903 54632</a></p><p class="links" style="margin-top:6px"><a href="https://linkedin.com/in/geetanjalichawla">LinkedIn</a><a href="https://github.com/geetanjalichawla">GitHub</a></p>`},
 {k:'experience work company career devo webient daylogics years job history',s:'Reading career history',t:'I have 4+ years of experience across Devo, Gamemano, Webient Technologies and Daylogics Infotech.',w:tags(['Devo, 2026','Gamemano, 2024⁠–⁠2026','Webient, 2023⁠–⁠2024','Daylogics, 2022⁠–⁠2023'])},
 {k:'resume cv download pdf',s:'Opening my resume',t:'Here is my resume as a PDF.',w:`<p><a class="btn" style="display:inline-flex" href="Geetanjali_Chawla_Resume.pdf" download data-resume>Download resume (PDF)</a></p>`},
 {k:'education study degree college university mca bca school',s:'Reading education',t:'I completed an MCA at Lovely Professional University in 2026, after a BCA at Indira Gandhi National Open University.',w:''},
 {k:'skill stack tool tech language backend database node python java cloud aws docker',s:'Mapping the stack',t:'My core stack is TypeScript, Node.js, NestJS and Python, with React and Next.js on the front and PostgreSQL, MongoDB and Redis behind it.',w:tags(['Kafka','RabbitMQ','BullMQ','AWS','Docker','Kubernetes'])}];
const none={s:'Searching my resume',t:'I don’t have a prepared answer for that. Try asking about my AI work, payments, frontend skills or experience, or email me directly.',w:`<p><a href="mailto:${mail}">${mail}</a></p>`};
const wait=ms=>new Promise(r=>setTimeout(r,still?0:ms));let run=0;
const ask=async(q,a)=>{const me=++run;
  if(!a){const words=q.toLowerCase().match(/[a-z]+/g)||[];const sc=know.map(o=>words.reduce((n,w)=>n+(o.k.split(' ').some(k=>k===w||(k.length>2&&w.startsWith(k)))?1:0),0)),m=Math.max(...sc);a=m?know[sc.indexOf(m)]:none}
  $('intro').hidden=true;$('reply').hidden=false;document.body.classList.add('has-reply');$('asked').textContent=q;$('text').textContent='';$('widget').innerHTML='';$('think').textContent=a.s+'…';charge=1;window.pulse?.();
  if(!still)$('reply').animate([{opacity:0,transform:'perspective(900px) rotateX(-14deg) translateY(30px)'},{opacity:1,transform:'none'}],{duration:600,easing:'cubic-bezier(.2,.8,.2,1)'});
  await wait(1200);if(me!==run)return;charge=.4;$('think').textContent='Answer ready';
  if(still)$('text').textContent=a.t;else{const w=a.t.split(' ');for(let i=1;i<=w.length;i++){$('text').textContent=w.slice(0,i).join(' ');await wait(42);if(me!==run)return}}
  $('widget').innerHTML=a.w;charge=0;window.pulse?.()};
$('chips').innerHTML=know.filter(o=>o.c).map((o,i)=>`<button class="chip" data-i="${i}">${o.c}</button>`).join('');
$('chips').onclick=e=>{const o=know[e.target.dataset.i];if(o)ask(o.c,o)};
$('form').onsubmit=e=>{e.preventDefault();const q=$('q').value.trim();if(q){$('q').value='';ask(q)}else $('q').focus()};
$('q').onfocus=()=>{if(!charge)charge=.25};$('q').onblur=()=>{if(charge===.25)charge=0};

/* ---------- failing and healthy operations ---------- */
const lanes=(id,rate,col)=>{const L=Array.from({length:70},(_,i)=>({x:Math.random(),y:(i*37%70+.5)/70,v:.1+Math.random()*.12,r:Math.random()}));
  scene($(id),(t,dt)=>{const[g,w,h]=c2($(id));g.lineWidth=2;g.lineCap='round';for(const o of L){o.x+=o.v*dt;if(o.x>1.08){o.x=-.08;o.r=Math.random()}const bad=o.r<rate,brk=.45+o.y*.35,x=o.x*w,y=o.y*h;
    if(bad&&o.x>brk){const k=(o.x-brk)*5;if(k<1)for(let j=0;j<4;j++){g.fillStyle=`rgba(255,255,255,${1-k})`;g.beginPath();g.arc(brk*w+Math.cos(j*1.7+o.y*9)*k*26,y+Math.sin(j*1.7+o.y*9)*k*22,2.2*(1-k)+.4,0,7);g.fill()}continue}
    const gr=g.createLinearGradient(x-w*.09,0,x,0);gr.addColorStop(0,'rgba(27,107,255,0)');gr.addColorStop(1,col);g.strokeStyle=gr;g.beginPath();g.moveTo(x-w*.09,y);g.lineTo(x,y);g.stroke()}})};
lanes('w1',.175,'#8fa5b1');lanes('w2',.025,'#63e6ff');

/* ---------- AI visuals ---------- */
const label=(g,s,x,y,on,fs)=>{g.font=`400 ${fs}px Sora,sans-serif`;const w=g.measureText(s).width+24;g.fillStyle=on?'#63e6ff':'#07202e';g.strokeStyle='#63e6ff88';g.shadowColor='#63e6ff';g.shadowBlur=on?22:0;g.beginPath();g.roundRect(x-w/2,y-17,w,34,9);g.fill();g.shadowBlur=0;g.stroke();g.fillStyle=on?'#00131b':'#eefaff';g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y+1)};
const sentence='When a login looks suspicious, check it and alert the team';
scene($('flow'),t=>{const[g,w,h]=c2($('flow')),k=still?.95:(t%9)/9,fs=w<420?13:15,n=Math.floor(clamp(k/.38)*sentence.length);
  g.font=`400 ${w<420?12:14}px "JetBrains Mono",monospace`;g.fillStyle='#a8f1ff';g.textAlign='left';g.textBaseline='middle';const s=sentence.slice(0,n),cut=s.length>30?s.lastIndexOf(' ',30):s.length;g.fillText(s.slice(0,cut),20,30);g.fillText(s.slice(cut+1),20,52);
  const N=[['Login detected',.27,.36],['Check address',.72,.5],['Open a case',.27,.68],['Alert the team',.72,.86]];
  N.forEach(([s,x,y],i)=>{const o=smooth((k-.4-i*.1)/.08);if(!o)return;if(i){const a=N[i-1],e=smooth((k-.36-i*.1)/.08);g.strokeStyle='#63e6ff';g.lineWidth=2;g.globalAlpha=e;g.beginPath();g.moveTo(a[1]*w,a[2]*h);g.bezierCurveTo(a[1]*w,(a[2]+.1)*h,x*w,(y-.1)*h,x*w,y*h);g.stroke()}g.globalAlpha=1});
  N.forEach(([s,x,y],i)=>{const o=smooth((k-.4-i*.1)/.08);if(!o)return;g.globalAlpha=o;label(g,s,x*w,y*h,Math.floor((k-.8)/.045)===i,fs);g.globalAlpha=1})});
const docs=Array.from({length:130},(_,i)=>{const c=i%4,a=i*2.4,q=Math.sqrt((i%33)/33)*.15;return{x:[.2,.78,.3,.8][c]+Math.cos(a)*q*.8,y:[.28,.24,.76,.74][c]+Math.sin(a)*q,c}});
scene($('rag'),t=>{const[g,w,h]=c2($('rag')),c=Math.floor(t/3)%4,k=still?.7:t%3/3,mxp=[.2,.78,.3,.8][c],myp=[.28,.24,.76,.74][c];
  let hit=0;for(const d of docs){const x=(d.x+Math.sin(t*.5+d.y*20)*.006)*w,y=d.y*h,near=d.c===c&&Math.hypot(d.x-mxp,d.y-myp)<.11&&hit<7;if(near){hit++;const e=smooth((k-.12)/.3);g.strokeStyle=`rgba(99,230,255,${e*(k>.85?(1-k)/.15:1)*.8})`;g.lineWidth=1.4;g.beginPath();g.moveTo(w/2,h/2);g.lineTo(mix(w/2,x,e),mix(h/2,y,e));g.stroke()}
    const on=near&&k>.35;g.fillStyle=on?'#fff':'#2a7fa0';g.shadowColor='#63e6ff';g.shadowBlur=on?16:0;g.beginPath();g.arc(x,y,on?5:2.6,0,7);g.fill();g.shadowBlur=0}
  label(g,k<.35?'Question':k<.6?'Context found':'Answer',w/2,h/2,k>.6,w<420?14:16)});

/* ---------- project diagrams ---------- */
const box=(x,y,w,s)=>`<rect x="${x-w/2}" y="${y-24}" width="${w}" height="48" rx="10"/><text x="${x}" y="${y+6}">${s}</text>`;
const diagram=(id,paths,boxes)=>{$(id).innerHTML=paths.map((p,i)=>`<path id="${id}p${i}" d="${p}"/>`).join('')+paths.flatMap((p,i)=>[0,1,2,3].map(k=>`<circle r="${k?3.5:5}" fill="${k?'#63e6ff':'#fff'}"><animateMotion dur="3.2s" begin="${-(k*.8+i*.35)}s" repeatCount="indefinite"><mpath href="#${id}p${i}"/></animateMotion></circle>`)).join('')+boxes.map(b=>box(...b)).join('')};
diagram('s1',['M80 60C190 60 170 150 280 150H480','M80 150H480','M80 240C190 240 170 150 280 150H480'],[[84,60,120,'BTCPay'],[84,150,120,'Providers'],[84,240,120,'Webhooks'],[290,150,130,'RabbitMQ'],[474,150,120,'Balance']]);
diagram('s2',['M100 55C260 55 230 150 440 150','M100 150H440','M100 245C260 245 230 150 440 150'],[[104,55,160,'Wish Jackpot'],[104,150,160,'Kirin Sweeps'],[104,245,160,'Monkey Temple'],[445,150,170,'Shared backend']]);

/* ---------- skill sphere ---------- */
const words='React,Next.js,TypeScript,Node.js,NestJS,Python,FastAPI,Java,PostgreSQL,MongoDB,Redis,Kafka,RabbitMQ,BullMQ,AWS,Docker,Kubernetes,LangChain,Pinecone,RAG,Redux,Tailwind CSS,Express.js,Git'.split(',').map((s,i,a)=>{const y=1-2*(i+.5)/a.length,q=Math.sqrt(1-y*y),t=i*2.39996;return{s,p:[Math.cos(t)*q,y,Math.sin(t)*q]}});
const near=words.flatMap((a,i)=>words.map((b,j)=>[Math.hypot(...a.p.map((v,k)=>v-b.p[k])),i,j]).filter(e=>e[2]>i&&e[0]<.72));
// each word is drawn once with its glow, then reused as an image every frame
let sprites={};document.fonts?.ready.then(()=>sprites={});
const sprite=(s,on)=>sprites[s+on]??=(()=>{const c=document.createElement('canvas'),g=c.getContext('2d'),f=`${on?600:300} 48px Sora,sans-serif`;g.font=f;c.width=g.measureText(s).width+80;c.height=130;g.font=f;g.textAlign='center';g.textBaseline='middle';g.shadowColor='#1b6bff';g.shadowBlur=on?34:0;g.fillStyle=on?'#eefaff':'#8fd6f0';g.fillText(s,c.width/2,65);return c})();
let ry=0,rx=.25,vy=.25,vx=0,held=null;const ball=$('ball');
ball.onpointerdown=e=>{held=[e.clientX,e.clientY];ball.setPointerCapture(e.pointerId)};ball.onpointermove=e=>{if(held){vy=(e.clientX-held[0])*.35;vx=(held[1]-e.clientY)*.2;ry+=(e.clientX-held[0])*.007;rx=clamp(rx-(e.clientY-held[1])*.005,-1.1,1.1);held=[e.clientX,e.clientY];if(still)paint(0)}};ball.onpointerup=ball.onpointercancel=()=>held=null;
scene(ball,(t,dt)=>{const[g,w,h]=c2(ball),R=Math.min(w*(w<500?.27:.37),h*.41);if(!held){ry+=vy*dt;rx=clamp(rx+vx*dt,-1.1,1.1);vy=mix(vy,.25,1-Math.exp(-dt*1.5));vx*=Math.exp(-dt*3)}
  const P=words.map(({p})=>{const x=p[0]*Math.cos(ry)+p[2]*Math.sin(ry),z=p[2]*Math.cos(ry)-p[0]*Math.sin(ry),y=p[1]*Math.cos(rx)-z*Math.sin(rx),zz=p[1]*Math.sin(rx)+z*Math.cos(rx),k=2.6/(2.6-zz);return{x:w/2+x*R*k,y:h/2+y*R*k,z:zz}});
  for(const[,i,j]of near){const a=P[i],b=P[j],o=(a.z+b.z+2)/4;g.strokeStyle=`rgba(99,230,255,${.07+o*.38})`;g.lineWidth=1;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();const k=(t*.3+i*.31+j*.17)%1;g.fillStyle=`rgba(220,250,255,${o})`;g.beginPath();g.arc(mix(a.x,b.x,k),mix(a.y,b.y,k),1.8,0,7);g.fill()}
  P.map((p,i)=>[p,i]).sort((a,b)=>a[0].z-b[0].z).forEach(([p,i])=>{const o=(p.z+1)/2,im=sprite(words[i].s,o>.6),k=mix(13,w<500?18:25,o)/48;g.globalAlpha=mix(.28,1,o);g.drawImage(im,p.x-im.width*k/2,p.y-im.height*k/2,im.width*k,im.height*k)});g.globalAlpha=1});

/* ---------- experience ---------- */
$('jobs').innerHTML=[['Devo','Software Developer','Jul 2026 – Nov 2026','Backend services and Python integrations for a cloud-native SIEM/SOAR security platform, Java modules, and an AI-powered workflow generator.'],['Gamemano','Software Developer','Feb 2024 – Jul 2026','Platform re-architecture, payment workflows, event-driven services with Kafka and RabbitMQ, monitoring with Sentry, and an AI support assistant.'],['Webient Technologies','Software Developer','May 2023 – Feb 2024','MERN stack features for a platform supporting 40K+ users and 1K+ providers.'],['Daylogics Infotech','Software Developer Intern','Oct 2022 – Apr 2023','Reusable JWT authentication and user management modules, reducing development time by 40%.']].map(([c,r,d,t])=>`<li class="glass"><div><h3>${c}</h3><small>${r}</small><small>${d}</small></div><p>${t}</p></li>`).join('');
const beam=()=>{const r=$('jobs').getBoundingClientRect();$('beam').style.setProperty('--p',still?1:clamp((innerHeight*.65-r.top)/r.height));if(still)paint(0)};addEventListener('scroll',beam,{passive:true});addEventListener('resize',beam);

/* ---------- entrances, tilt, controls ---------- */
const enter=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;enter.unobserve(e.target);if(!still)e.target.animate([{opacity:0,transform:'perspective(1100px) rotateX(-20deg) translateY(70px)',filter:'blur(10px)'},{opacity:1,transform:'none',filter:'none'}],{duration:950,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'})}),{rootMargin:'0px 0px -5% 0px'});
$$('h2,.scan,.card,.proj,#jobs li,#intro,.ask').forEach(e=>enter.observe(e));
$$('.card').forEach(c=>{c.onpointermove=e=>{if(still||e.pointerType==='touch')return;const r=c.getBoundingClientRect();c.style.transform=`perspective(1000px) rotateY(${((e.clientX-r.left)/r.width-.5)*10}deg) rotateX(${(.5-(e.clientY-r.top)/r.height)*8}deg)`};c.onpointerleave=()=>c.style.transform=''});
const setMotion=v=>{still=v;$('motion').textContent=v?'Play motion':'Pause motion';$$('svg').forEach(s=>v?s.pauseAnimations():s.unpauseAnimations());$$('.bar,.hud').forEach(s=>s.style.animationPlayState=v?'paused':'');beam()};$('motion').onclick=()=>setMotion(!still);
$$('[data-copy]').forEach(b=>{const label=b.textContent;b.onclick=async()=>{try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent='Copied'}catch{b.textContent='Select the text to copy'}setTimeout(()=>b.textContent=label,2000)}});
// On a normal website the link downloads by itself. Inside a claude.ai page the viewer has to save the file.
const inClaude=!!window.claude?.use,saver=inClaude?window.claude.use('downloads').catch(()=>null):null;
const pdf=inClaude?fetch('Geetanjali_Chawla_Resume.pdf').then(r=>r.ok?r.blob():null).catch(()=>null):null;
const say=(b,t)=>{const l=b.dataset.label??=b.textContent;b.textContent=t;$('said').textContent=t;clearTimeout(b.timer);b.timer=setTimeout(()=>{b.textContent=l;$('said').textContent=''},4000)};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-resume]');if(!b||!inClaude)return;e.preventDefault();
  const d=await Promise.race([saver,new Promise(r=>setTimeout(r,3000,null))]),data=await pdf;
  if(!d||!data)return say(b,'Email me for my resume');
  try{await d.save({filename:'Geetanjali_Chawla_Resume.pdf',data});say(b,'Resume saved')}catch{say(b,'Not saved')}});
addEventListener('pointerdown',e=>{if(!e.target.closest('a,button,input,canvas'))window.pulse?.()});
setMotion(still);requestAnimationFrame(loop);
}
