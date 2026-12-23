// Plasma inside an analytic sphere, with light trails orbiting around it.
// R canvas size, C orb centre, S orb radius (all in pixels), M mouse, T time,
// E energy (rises while answering), Q brightness, B age of the shockwave.
export const vertexShader = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

export const fragmentShader = `precision highp float;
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
