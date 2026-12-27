// Gem Sneaker tren trinh duyet: WebGL2 thuan, anh sang nuong san tu Blender. x sang phai, y vao trong shop, z len (met).
'use strict';
const $=i=>document.getElementById(i),cv=$('c'),TH=new URLSearchParams(location.search),gl=cv.getContext('webgl2',{antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:TH.has('thu')});
const cham=matchMedia('(pointer:coarse)').matches,loi=t=>{$('tin').textContent=t;$('vao').hidden=true;$('cho').className=''};
// ---- toan (ma tran cot)
const M={mul(a,b){const r=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];r[i*4+j]=s}return r},
 id:()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),doi:(x,y,z)=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]),
 co:(x,y,z)=>new Float32Array([x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1]),
 qz(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1])},
 qy(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1])},
 phoi(f,a,n,x){const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(x+n)/(n-x),-1,0,0,2*x*n/(n-x),0])},
 nhin(e,y,p){const cy=Math.cos(y),sy=Math.sin(y),cp=Math.cos(p),sp=Math.sin(p),f=[cy*cp,sy*cp,sp],r=[sy,-cy,0],u=[-cy*sp,-sy*sp,cp],d=a=>-(a[0]*e[0]+a[1]*e[1]+a[2]*e[2]);return new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,d(r),d(u),-d(f),1])},
 diem:(m,p)=>[0,1,2].map(j=>m[j]*p[0]+m[4+j]*p[1]+m[8+j]*p[2]+m[12+j])};
const nhan=(...a)=>a.reduce(M.mul),kep=(x,a,b)=>Math.min(b,Math.max(a,x)),em=x=>x*x*(3-2*x),toi=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),goc=a=>Math.atan2(Math.sin(a),Math.cos(a)),buoc=(a,b,x)=>em(kep((x-a)/(b-a),0,1));
// ---- shader
const DAU=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;precision highp sampler2D;
`,CHUNG=`uniform sampler2DArray uE;uniform vec3 uCam;uniform float uSang,uCat;out vec4 O;
vec3 mt(vec3 d,float k,float r){d=normalize(d);vec2 q=vec2(.5+atan(d.x,d.y)/6.2831853,.5-asin(clamp(d.z,-1.,1.))/3.1415927);return pow(textureLod(uE,vec3(q,k),r).rgb,vec3(2.6))*32.;}
// moi truong 3 diem do, chinh theo hop phong
vec3 env(vec3 p,vec3 d,float r){float l=clamp(2.*log2(max(r,.02))+6.35,0.,6.4),a=1.-smoothstep(-.5,.5,p.y),b=smoothstep(1.4,4.2,p.y);vec3 t=vec3(0.);if(a>.01){vec3 s=(mix(vec3(-9.,-6.2,-.2),vec3(9.,0.,7.),step(0.,d))-p)/(d+vec3(1e-5));t+=mt(p+d*max(min(s.x,min(s.y,s.z)),.2)-vec3(0.,-3.2,1.4),0.,l)*a;}
 if(a<.99){vec3 q=clamp(p,vec3(-2.05,.05,.02),vec3(2.05,10.9,3.35)),s=(mix(vec3(-2.1,0.,0.),vec3(2.1,11.,3.4),step(0.,d))-q)/(d+vec3(1e-5)),h=q+d*max(min(s.x,min(s.y,s.z)),0.);if(b<.99)t+=mt(h-vec3(.75,2.2,1.3),1.,l)*(1.-a)*(1.-b);if(b>.01)t+=mt(h-vec3(0.,5.,1.3),2.,l)*(1.-a)*b;}return t;}
vec3 agx(vec3 c){float x=min(c.r,min(c.g,c.b));c-=x<.036?x-13.9*x*x:.018;float p=max(c.r,max(c.g,c.b));if(p>.76){float n=1.-.0576/(p-.52);c*=n/p;c=mix(c,vec3(n),1.-1./(.15*(p-n)+1.));}c=max(c,0.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));} // Khronos PBR Neutral: giu dung mau san pham
vec2 brdf(float n,float r){vec4 q=r*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a=min(q.x*q.x,exp2(-9.28*n))*q.x+q.y;return vec2(-1.04,1.04)*a+q.zw;}
float hat(){return(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/200.;}
vec3 mauTo(vec3 b,vec3 l,vec3 N,vec3 V,vec3 P,float rg,float kim,float ao){float nv=clamp(dot(N,V),0.,1.);vec2 ab=brdf(nv,rg);vec3 F=mix(vec3(.04),b,kim)*ab.x+ab.y;float che=clamp(dot(l,vec3(.33))*1.5+.1,0.,1.)*ao;return b*(1.-kim)*l+env(P,reflect(-V,N),rg)*F*mix(che,max(che,.55),kim);}
`;
// canh tinh
const VS1=DAU+`layout(location=0)in vec3 aP;layout(location=1)in vec4 aN;layout(location=2)in vec2 aT;layout(location=3)in vec4 aX;uniform mat4 uVP,uM;uniform vec3 uB0,uB1;uniform vec4 uU;out vec3 P,N0,A;out vec2 T,L;
void main(){vec4 w=uM*vec4(uB0+aP*uB1,1.);P=w.xyz;N0=mat3(uM)*aN.xyz;T=uU.xy+aT*uU.zw;L=aX.xy;A=aX.xyz;gl_Position=uVP*w;}`;
const FS1=DAU+`in vec3 P,N0,A;in vec2 T,L;uniform sampler2D uA,uS;uniform vec3 uMau,uPhat;uniform float uNham,uKim,uMx;uniform int uKieu;uniform bool uLM,uLa;uniform vec2 uCo;uniform float uGuong;
`+CHUNG+`void main(){if(P.x>uCat)discard;
 if(uKieu==3){vec3 g=uGuong>.5?texture(uA,gl_FragCoord.xy/uCo).rgb*vec3(.965,.975,.97):agx(env(P,reflect(normalize(P-uCam),vec3(-1.,0.,0.)),.02)*uSang);O=vec4(g,1.);return;}
 vec4 tx=texture(uA,T);if(uLa&&tx.a<.45)discard;vec3 V=normalize(uCam-P),N=normalize(N0);if(!gl_FrontFacing)N=-N;if(dot(N,V)<0.)N=normalize(N+V*(1e-3-dot(N,V)));
 if(uKieu==2){O=vec4(agx(uPhat*uSang),1.);return;}
 if(uKieu==1){float nv=clamp(dot(N,V),0.,1.),f=.04+.96*pow(1.-nv,5.),a=clamp(.045+f,0.,1.);O=vec4(agx(env(P,reflect(-V,N),.02)*f/a*uSang),a);return;}
 vec3 l=pow(uLM?texture(uS,L).rgb:A,vec3(2.2))*uMx;vec3 c=mauTo(uMau*tx.rgb,l,N,V,P,uNham,uKim,1.);O=vec4(agx(c*uSang)+hat(),1.);}`;
// giay: hang loat (uRieng=0, moi doi doc tu uD) hoac mot chiec (ma tran uM)
const KHOI6=`vec3 k6(vec3 n){vec3 q=n*n;ivec3 i=ivec3(greaterThan(n,vec3(0.)));return q.x*lay(i.x)+q.y*lay(2+i.y)+q.z*lay(4+i.z);}
`;
const VS2=DAU+`layout(location=0)in vec3 aP;layout(location=1)in vec4 aN;layout(location=2)in vec2 aT;layout(location=3)in float aX;layout(location=5)in float aI;uniform mat4 uVP,uM;uniform vec3 uB0,uB1;uniform sampler2D uD;uniform bool uRieng;uniform float uLat,uGap;flat out int I;flat out float lop;out vec2 lz;out vec3 P,N0;out vec2 T;out float ao;
void main(){vec3 p=uB0+aP*uB1,n=aN.xyz;p.y*=uLat;n.y*=uLat;I=int(aI+.5);lop=0.;lz=p.xz;if(uRieng){if(uGap>0.){float g=uGap*smoothstep(.172,.232,p.x),c=cos(g),s=sin(g);vec2 d=p.xz-vec2(.200,.010);p.xz=vec2(.200,.010)+vec2(c*d.x-s*d.y,s*d.x+c*d.y);n.xz=vec2(c*n.x-s*n.z,s*n.x+c*n.z);}vec4 w=uM*vec4(p,1.);P=w.xyz;N0=mat3(uM)*n;}else{vec4 d=texelFetch(uD,ivec2(0,I),0);lop=texelFetch(uD,ivec2(1,I),0).x;p.x-=.145;float c=cos(d.w),s=sin(d.w);P=d.xyz+vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);N0=vec3(c*n.x-s*n.y,s*n.x+c*n.y,n.z);}T=aT;ao=aX;gl_Position=uVP*vec4(P,1.);}`;
const FS2=DAU+`flat in int I;flat in float lop;in vec3 P,N0;in vec2 T,lz;in float ao;uniform sampler2D uD,uA,uB;uniform float uMang;uniform sampler2DArray uK;uniform bool uRieng,uNet;uniform vec3 uC[6];uniform float uChon,uSoi;
`+CHUNG+`vec3 lay(int i){return uRieng?uC[i]:texelFetch(uD,ivec2(2+i,I),0).rgb;}
`+KHOI6+`void main(){if(P.x>uCat)discard;vec3 V=normalize(uCam-P),N=normalize(N0),b;float r;if(!gl_FrontFacing)N=-N;
 if(uNet){b=texture(uA,T).rgb;vec3 m=texture(uB,T).rgb;r=m.b;vec2 q=(m.rg*2.-1.)*vec2(1.,-1.),u1=dFdx(T),u2=dFdy(T);q*=1.15;vec3 p1=dFdx(P),p2=dFdy(P),a=cross(p2,N),c=cross(N,p1),t=a*u1.x+c*u2.x,s=a*u1.y+c*u2.y;float k=max(dot(t,t),dot(s,s));if(k>0.)N=normalize(N*sqrt(max(0.,1.-dot(q,q)))+(t*q.x+s*q.y)*inversesqrt(k));}
 else{vec4 x=texture(uK,vec3(T,lop));b=x.rgb;r=x.a;}
 if(dot(N,V)<0.)N=normalize(N+V*(1e-3-dot(N,V)));vec3 l=k6(N);l=mix(vec3(dot(l,vec3(.3333))),l,.75);float kim=1.-smoothstep(.07,.17,r);vec3 v1=dFdx(N),v2=dFdy(N);float g=min(.5*(dot(v1,v1)+dot(v2,v2)),.35)*.6;r=mix(clamp((sqrt(sqrt(r*r*r*r+g))-.25)/.75,.05,1.),sqrt(sqrt(.0066+g)),kim);float o=ao*ao*.35+ao*.65,nv=clamp(dot(N,V),0.,1.);o*=1.-uMang*.72*smoothstep(.045,.105,lz.y)*smoothstep(.185,.10,lz.x);l*=o;
 vec3 c=mauTo(b,l,N,V,P,clamp(r,.05,1.),kim*.5,o);c+=smoothstep(.86,.95,r)*(b*.6+.02)*l*pow(1.-nv,2.5)*.55; // long da lon bat sang o mep
 if(uChon>=0.&&!uRieng&&abs(float(I)-uChon)<.5)c+=vec3(1.,.93,.8)*(.03+.55*pow(1.-nv,2.2));O=vec4(agx(c*uSang)+hat(),1.);}`;
// nguoi (xuong) va bong duoi chan
const VS3=DAU+`layout(location=0)in vec3 aP;layout(location=1)in vec4 aN;layout(location=2)in vec2 aT;layout(location=3)in float aX;layout(location=4)in vec4 aB;uniform mat4 uVP,uX[11];uniform vec3 uB0,uB1;uniform vec4 uU;uniform float uQuan;out vec3 P,N0;out vec2 T;out float ao,cz;
void main(){vec3 p=uB0+aP*uB1;cz=p.z;if(uQuan<0.)p.y*=mix(.80,1.,smoothstep(.07,.13,p.z));else if(uQuan>0.){float k=uQuan*(1.-smoothstep(.10,.34,p.z)),y=p.y<0.?-.088:.088;p.xy=vec2(.006,y)+(p.xy-vec2(.006,y))*(1.+.16*k);p.z+=.045*k;}int a=int(aB.x+.5),b=int(aB.y+.5);mat4 m=uX[a]*(1.-aB.z/255.)+uX[b]*(aB.z/255.);vec4 w=m*vec4(p,1.);P=w.xyz;N0=mat3(m)*aN.xyz;T=uU.xy+aT*uU.zw;ao=aX;gl_Position=uVP*w;}`;
const FS3=DAU+`in vec3 P,N0;in vec2 T;in float ao,cz;uniform sampler2D uA,uB,uK2;uniform vec3 uC[12];uniform vec4 uSoi;uniform float uNham,uBoDau,uTatF,uDa;
`+CHUNG+`int kk;vec3 lay(int i){return uC[kk*6+i];}
`+KHOI6+`void main(){if(P.x>uCat||cz>uBoDau||uTatF>.5&&cz<.05)discard;vec3 V=normalize(uCam-P),N=normalize(N0);if(!gl_FrontFacing)N=-N;vec2 q=texture(uB,T).rg*2.-1.;{vec2 u1=dFdx(T),u2=dFdy(T);q*=vec2(1.,-1.);vec3 p1=dFdx(P),p2=dFdy(P),a=cross(p2,N),c=cross(N,p1),t=a*u1.x+c*u2.x,s=a*u1.y+c*u2.y;float k=max(dot(t,t),dot(s,s));if(k>0.)N=normalize(N*sqrt(max(0.,1.-dot(q,q)))+(t*q.x+s*q.y)*inversesqrt(k));}if(dot(N,V)<0.)N=normalize(N+V*(1e-3-dot(N,V)));kk=0;vec3 l=k6(N);kk=1;l=mix(l,k6(N),smoothstep(.2,1.4,P.z));float nv=clamp(dot(N,V),0.,1.);vec3 b=texture(uA,T).rgb;if(uSoi.z>0.)b*=mix(1.,texture(uK2,T*uSoi.xy).g*uSoi.w,uSoi.z);l*=ao*ao*.4+ao*.6;if(uDa>0.){float m=dot(l,vec3(.333));l=mix(l,vec3(m)*vec3(1.16,.95,.88),.55*(1.-ao*.5));}vec3 c=mauTo(b,l*.95,N,V,P,uNham,0.,ao)+b*l*pow(1.-nv,3.)*(uDa>0.?.12:.38);O=vec4(agx(c*uSang)+hat(),1.);}`;
const VS4=DAU+`layout(location=0)in vec2 aP;uniform mat4 uVP,uM;out vec2 q;out vec3 P;void main(){q=aP;vec4 w=uM*vec4(aP,0.,1.);P=w.xyz;gl_Position=uVP*w;}`;
const FS4=DAU+`in vec2 q;in vec3 P;uniform float uDam,uCat;uniform vec4 uPhu;out vec4 O;void main(){if(P.x>uCat)discard;if(uPhu.w>0.){vec2 a=smoothstep(vec2(1.),vec2(.72),abs(q));O=vec4(uPhu.rgb,a.x*a.y*.93);return;}vec2 k=q*q;float d=1.-smoothstep(.35,1.,mix(length(q),sqrt(sqrt(dot(k,k))),.6));O=vec4(.02,.02,.03,d*uDam);}`;
function chuong(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a.replace('[0]','')]=gl.getUniformLocation(p,a)}return{p,u}}
// ---- tai
const thanh=x=>$('thanh').firstChild.style.width=x+'%';
async function tai(){const kq=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u);return r},J=await(await kq('canh.json')).json();let da=0,tong=0;const R=await Promise.all([0,1,2,3].map(i=>kq('canh.'+i+'.bin')));for(const r of R)tong+=+r.headers.get('content-length')||0;
 const L=await Promise.all(R.map(async r=>{const d=r.body.getReader(),a=[];for(;;){const{done,value}=await d.read();if(done)return new Blob(a);a.push(value);da+=value.length;if(tong)thanh(Math.min(50,da/tong*50))}}));return[J,new Uint8Array(await new Response(new Blob(L).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())]}
function mo(B,off,n,cot,bit){const K=bit/8,A=bit===32?new Uint32Array(n*cot):bit===16?new Uint16Array(n*cot):new Uint8Array(n*cot);let o=off;for(let c=0;c<cot;c++){let v=0;for(let i=0;i<n;i++){let z=B[o+i];if(K>1)z|=B[o+n+i]<<8;if(K>2)z=(z|B[o+2*n+i]<<16|B[o+3*n+i]<<24)>>>0;v+=(z>>>1)^-(z&1);A[i*cot+c]=v}o+=n*K}return A}
const b4=(a,n)=>{const r=new Uint8Array(n*4);for(let i=0;i<n;i++){r[i*4]=a[i*3];r[i*4+1]=a[i*3+1];r[i*4+2]=a[i*3+2];r[i*4+3]=255}return r};
async function hinh(f,lat=false,w=0){const r=await fetch('anh/'+f+'.webp');if(!r.ok)throw Error(f);return createImageBitmap(await r.blob(),{...(w?{resizeWidth:w,resizeHeight:w,resizeQuality:'high'}:{}),imageOrientation:lat?'flipY':'none',premultiplyAlpha:'none',colorSpaceConversion:'none'})}
let ANI;function loc(t,n=8){gl.texParameteri(t,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(ANI)gl.texParameterf(t,ANI.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(n,gl.getParameter(ANI.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))}
async function anh(f,srgb=true,lat=false,w=0){const b=await hinh(f,lat,w),t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,srgb?gl.SRGB8_ALPHA8:gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,b);gl.generateMipmap(gl.TEXTURE_2D);loc(gl.TEXTURE_2D);b.close();return t}
const vb=(l,a,n,ty,nz,st=0)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,ty,nz,st,0)};
function luoiVe(B,k){const a=gl.createVertexArray();gl.bindVertexArray(a);vb(0,mo(B,k.p,k.nv,3,16),3,gl.UNSIGNED_SHORT,true,6);vb(1,b4(mo(B,k.n,k.nv,3,8),k.nv),4,gl.BYTE,true);vb(2,mo(B,k.t,k.nv,2,16),2,gl.UNSIGNED_SHORT,true);const D=mo(B,k.ix,k.ni,1,32);let mx=0;for(let q=0;q<D.length;q++){const v=(mx+1-D[q])>>>0;D[q]=v;if(v>mx)mx=v}const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,D,gl.STATIC_DRAW);return{a,ni:k.ni,b:k.b,u:k.u||[0,0,1,1]}}
// ---- trang thai
let J,P1,P2,P3,P4,K=[],GI={},NGM={},LUOI,ENV,TR,LMT,KE,DL,DV,IB,PL,PS,VX={},VUONG,GU=null,SLOT=[],nangCap=0;
const V={p:[.3,-3.3],yaw:Math.PI/2,pit:-.02,z:-.16,vx:0,vy:0,pha:0,di:0,huong:0,than:Math.PI/2,ngoi:null,tNgoi:0},CUA_={mo:0};let cam=null,mang=null,ngam=null,chon=-1,tg=0,t0=0,chay=false,dpr=1,cW=0,cH=0,tBao=-9,SG=1.8,ngamT=0;
const HI={};// anh net cao cua tung mau: {m:[tex mau, tex be mat], g:[...]}
function net(m){if(HI[m])return HI[m];const id=J.ds[m].id,o=HI[m]={},w=cham?1024:0;o.xong=Promise.all([['',0],['_g',1]].flatMap(([h,g])=>[anh('giay/'+id+h+'_m',true,false,w),anh('giay/'+({aj1_kem:'aj1_do',aj1_panda:'aj1_do',aj1_xanh:'aj1_do',mex_vang:'mex_nau',samba_do:'samba_den',samba_trang:'samba_den',speed_xanh:'speed_do'}[id]||id)+h+'_p',false,false,w)].map((p,i)=>p.then(t=>{(o[g]=o[g]||[])[i]=t})))).catch(()=>{delete HI[m]});
 const k=Object.keys(HI);if(k.length>(cham?3:6)){const x=k.find(a=>+a!==m&&!(cam&&cam.m===+a)&&!(mang&&mang.m===+a));if(x!==undefined){const h=HI[x];h.xong.then(()=>{for(const g of[0,1])if(h[g])h[g].forEach(t=>gl.deleteTexture(t))});delete HI[x]}}return o}
async function dau(){
 if(!gl)return loi('Trình duyệt này chưa hỗ trợ WebGL 2. Bạn thử Chrome, Edge hoặc Safari bản mới nhé.');if(!('DecompressionStream'in window))return loi('Trình duyệt hơi cũ. Bạn cập nhật lên bản mới giúp nhé.');
 ANI=gl.getExtension('EXT_texture_filter_anisotropic');let B;[J,B]=await tai();P1=chuong(VS1,FS1);P2=chuong(VS2,FS2);P3=chuong(VS3,FS3);P4=chuong(VS4,FS4);
 TR=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,TR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
 LUOI={...J.luoi,o:mo(B,J.luoi.o,J.luoi.nu*J.luoi.nv,1,8)};const giai=(o,n)=>Float32Array.from(mo(B,o,n,3,8),x=>Math.pow(x/255,2.2)*J.maxl);PS=giai(J.ps,J.s.length*6);PL=giai(J.pl,3*24*8*6);
 for(const k of J.k){const x=luoiVe(B,k),m=J.vl[k.m];if(k.c==='L')vb(3,mo(B,k.x,k.nv,2,16),2,gl.UNSIGNED_SHORT,true);else if(k.c==='V'||k.c==='C')vb(3,b4(mo(B,k.x,k.nv,3,8),k.nv),4,gl.UNSIGNED_BYTE,true);
  Object.assign(x,{c:k.c,m,kieu:k.c==='E'?2:k.c==='G'||k.c==='CG'?1:k.c==='M'?3:0,tam:[0,1,2].map(i=>k.b[i]+k.b[3+i]/2),r:Math.hypot(k.b[3],k.b[4],k.b[5])/2});K.push(x)}
 K.sort((a,b)=>(a.kieu===1)-(b.kieu===1));thanh(55);
 for(const h in J.g)GI[h]=J.g[h].map(k=>{const x=luoiVe(B,k);vb(3,mo(B,k.x,k.nv,1,8),1,gl.UNSIGNED_BYTE,true);return x});
 for(const h in J.ng){const k=J.ng[h],x=luoiVe(B,k);vb(3,mo(B,k.x,k.nv,1,8),1,gl.UNSIGNED_BYTE,true);vb(4,b4(mo(B,k.x2,k.nv,3,8),k.nv),4,gl.UNSIGNED_BYTE,false);NGM[h]=x}
 // du lieu tung chiec tren ke
 const n=J.s.length,D=new Float32Array(n*8*4);J.s.forEach((s,i)=>{const o=i*32;D.set([...s.p,s.r,s.m,s.g,0,0],o);for(let f=0;f<6;f++)D.set(PS.subarray((i*6+f)*3,(i*6+f)*3+3),o+8+f*4);SLOT.push({...s,i,h:J.ds[s.m].h,an:false})});
 DL=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,DL);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,8,n,0,gl.RGBA,gl.FLOAT,D);for(const p of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST);
 IB=gl.createBuffer();for(const h in GI)for(const x of GI[h]){gl.bindVertexArray(x.a);gl.bindBuffer(gl.ARRAY_BUFFER,IB);gl.enableVertexAttribArray(5);gl.vertexAttribDivisor(5,1)}
 VUONG=gl.createVertexArray();gl.bindVertexArray(VUONG);vb(0,new Float32Array([-1,-1,1,-1,-1,1,1,1]),2,gl.FLOAT,false);gl.bindVertexArray(null);
 // anh
 const ten=[...new Set(K.map(x=>x.m.t).filter(Boolean)),'jean','thun','ng_jean','ng_ao','ng_da','ng_tat','ng_jean_n','ng_ao_n','ng_da_n','ng_tat_n'],tong=ten.length+J.ds.length+4;let q=0;const xong=()=>thanh(55+45*(++q)/tong),TX={},kc=cham?512:1024;
 gl.activeTexture(gl.TEXTURE0);KE=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,KE);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,Math.log2(kc)+1,gl.SRGB8_ALPHA8,kc,kc,J.ds.length);
 await Promise.all([...ten.map(async f=>{TX[f]=await anh(f,!/_n$/.test(f)&&f!=='jean'&&f!=='thun');xong()}),(async()=>{LMT=await anh(cham?'sang_dt':'sang',false,true);xong()})(),
  (async()=>{const I=await Promise.all([0,1,2].map(i=>hinh('moi_truong_'+i))),A=await hinh('moi_truong_mo'),MO=await Promise.all([0,1,2].map(i=>Promise.all([2,3,4,5,6,7,8].map(L=>createImageBitmap(A,i*256,256-(512>>L-1),1024>>L,512>>L,{premultiplyAlpha:'none',colorSpaceConversion:'none'})))));ENV=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,ENV);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,10,gl.RGBA8,I[0].width,I[0].height,3);I.forEach((b,i)=>gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,b.width,b.height,1,gl.RGBA,gl.UNSIGNED_BYTE,b));gl.generateMipmap(gl.TEXTURE_2D_ARRAY);for(let i=0;i<3;i++)for(let L=2;L<9;L++)gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,L,0,0,i,1024>>L,512>>L,1,gl.RGBA,gl.UNSIGNED_BYTE,MO[i][L-2]);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);xong()})(),
  ...J.ds.map(async(d,i)=>{const b=await hinh('giay/'+d.id,false,cham?512:0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,KE);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,kc,kc,1,gl.RGBA,gl.UNSIGNED_BYTE,b);b.close();xong()})]);
 gl.bindTexture(gl.TEXTURE_2D_ARRAY,KE);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);loc(gl.TEXTURE_2D_ARRAY,cham?2:6);for(const x of K)x.tx=x.m.t?TX[x.m.t]:null;for(const k in NGM)NGM[k].tx=TX['ng_'+k],NGM[k].nx=TX['ng_'+k+'_n'];NGM.jean.sx=TX.jean;NGM.ao.sx=TX.thun;
 if(cham)document.body.classList.add('cam');co();thanh(100);$('tin').textContent=cham?'Cần gạt trái để đi, vuốt để nhìn quanh, chạm vào giày để cầm lên.':'W A S D để đi, giữ chuột kéo để nhìn quanh, bấm vào giày để cầm lên.';$('vao').hidden=false;$('thanh').hidden=true;requestAnimationFrame(vong);if(TH.has('thu'))vao()}
function vao(){chay=true;$('cho').classList.add('het');$('nut').hidden=false;$('huong').textContent=cham?'Chạm vào một đôi giày để cầm lên xem':'Bấm vào một đôi giày để cầm lên xem';tBao=tg}
$('vao').onclick=vao;
// ---- va cham
function oL(u,v){const G=LUOI,i=Math.floor((u-G.u0)/G.q),j=Math.floor((v-G.v0)/G.q);return i<0||j<0||i>=G.nu||j>=G.nv?255:G.o[j*G.nu+i]}
const san=(u,v)=>{const a=oL(u,v);return a===255?null:a/100-2};
function vuong(u,v,z){for(let i=0;i<13;i++){const r=i?(i<5?.11:.19):0,a=i*Math.PI/(i<5?2:4),h=san(u+r*Math.cos(a),v+r*Math.sin(a));if(h===null||h>z+.32||h<z-.6)return true}return CUA_.mo<.6&&u>-.15&&u<1.15&&Math.abs(v+.04)<.24}
// khoi sang 6 huong tai mot diem trong phong
function khoiSang(p){const fx=kep((p[0]+1.75)/.5,0,6.999),fy=kep((p[1]+3.4)/.6,0,22.999),zz=[.10,.75,1.45],k=p[2]<.75?0:1,fz=kep((p[2]-zz[k])/(zz[k+1]-zz[k]),0,1),i=fx|0,j=fy|0,R=new Float32Array(18);for(let c=0;c<8;c++){const a=c&1,b=c>>1&1,d=c>>2,w=(a?fx-i:1-fx+i)*(b?fy-j:1-fy+j)*(d?fz:1-fz),o=(((k+d)*24+j+b)*8+i+a)*18;for(let q=0;q<18;q++)R[q]+=PL[o+q]*w}return R}
// ---- khung ve
const NET=()=>Math.min(devicePixelRatio,cham?1.7:2);
function co(){cW=Math.max(2,Math.round(innerWidth*NET()*dpr));cH=Math.max(2,Math.round(innerHeight*NET()*dpr));if(TH.has('w')){cW=+TH.get('w');cH=+TH.get('h')}cv.width=cW;cv.height=cH;if(GU){gl.deleteTexture(GU.t);GU.r.forEach(r=>gl.deleteRenderbuffer(r));GU.f.forEach(f=>gl.deleteFramebuffer(f))}
 const q=cham?.72:.8,w=Math.round(cW*q),h=Math.round(cH*q),t=gl.createTexture(),r=[gl.createRenderbuffer(),gl.createRenderbuffer()],f=[gl.createFramebuffer(),gl.createFramebuffer()];gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
 const s=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));gl.bindFramebuffer(gl.FRAMEBUFFER,f[0]);[[gl.RGBA8,gl.COLOR_ATTACHMENT0],[gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]].forEach(([a,b],i)=>{gl.bindRenderbuffer(gl.RENDERBUFFER,r[i]);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,a,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,b,gl.RENDERBUFFER,r[i])});gl.bindFramebuffer(gl.FRAMEBUFFER,f[1]);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);GU={t,r,f,w,h}}
function matPhang(m){const P=[];for(let i=0;i<3;i++)for(const s of[1,-1]){const a=[0,1,2,3].map(j=>m[j*4+3]+s*m[j*4+i]),l=Math.hypot(a[0],a[1],a[2]);P.push(a.map(x=>x/l))}return P}
const ngoai=(F,c,r)=>F.some(p=>p[0]*c[0]+p[1]*c[1]+p[2]*c[2]+p[3]<-r);
const gan=(i,t,k=gl.TEXTURE_2D)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(k,t)};let soVe=0,soTG=0;
const veL=(x,n)=>{gl.bindVertexArray(x.a);n===undefined?gl.drawElements(gl.TRIANGLES,x.ni,gl.UNSIGNED_INT,0):gl.drawElementsInstanced(gl.TRIANGLES,x.ni,gl.UNSIGNED_INT,0,n);soVe++;soTG+=x.ni/3*(n||1)};
const chung=(C,vp,e,cat)=>{const U=C.u;gl.useProgram(C.p);gl.uniformMatrix4fv(U.uVP,false,vp);gl.uniform1f(U.uCat,cat);if(U.uCam){gl.uniform3f(U.uCam,...e);gl.uniform1f(U.uSang,SG);gl.uniform1i(U.uE,2);gan(2,ENV,gl.TEXTURE_2D_ARRAY)}return U},hop=(U,b)=>{gl.uniform3f(U.uB0,b[0],b[1],b[2]);gl.uniform3f(U.uB1,b[3],b[4],b[5])},mat_=l=>gl.frontFace(l?gl.CW:gl.CCW);
const ID=M.id(),mauKe=s=>{const o=(s.i*6+5)*3;return[0,1,2].map(j=>agxJ(PS[o+j]*.8*SG*KEM))};let KEM=1.5;// mau mat ke tai cho dat giay
const agxJ=v=>{v=Math.max(0,v-(v<.036?v-13.9*v*v:.018));if(v>.76)v=1-.0576/(v-.52);return 1.055*Math.pow(v,1/2.4)-.055};
function motChiec(U,h,ct,g,m,mt,lat,gap,dg){gl.uniform1f(U.uGap,gap);gl.uniform1f(U.uMang,dg);const x=GI[h][ct],t=HI[m]&&HI[m][g],net=!!(t&&t[0]&&t[1]);hop(U,x.b);gl.uniformMatrix4fv(U.uM,false,mt);gl.uniform1f(U.uLat,g?-1:1);gl.uniform1i(U.uNet,net?1:0);gan(4,net?t[0]:TR);gan(5,net?t[1]:TR);mat_(lat!==!!g);gl.bindVertexArray(x.a);gl.disableVertexAttribArray(5);gl.vertexAttrib1f(5,0);if(!net){gl.uniform1i(U.uRieng,1)}veL(x);gl.enableVertexAttribArray(5)}
function ve(vp,e,g){ // g: dang ve trong guong
 const F=matPhang(vp),cat=g?1.948:99;let U=chung(P1,vp,e,cat);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.uniform1f(U.uMx,J.maxl);gl.uniform1i(U.uA,0);gl.uniform1i(U.uS,1);gl.uniform2f(U.uCo,cW,cH);gl.uniform1f(U.uGuong,GU.co&&!g?1:0);gan(1,LMT);mat_(g);const kinh=[];
 const tinh=x=>{const m=x.m;gl.uniformMatrix4fv(U.uM,false,x.c[0]==='C'?CUA_.m:ID);hop(U,x.b);gl.uniform4f(U.uU,...x.u);gl.uniform1i(U.uKieu,x.kieu);gl.uniform3f(U.uMau,...m.c);gl.uniform3f(U.uPhat,...(m.e||[0,0,0]));gl.uniform1f(U.uNham,m.t==='san'?.6:m.r);gl.uniform1f(U.uKim,m.k||0);gl.uniform1i(U.uLM,x.c==='L'?1:0);gl.uniform1i(U.uLa,m.la?1:0);gan(0,x.kieu===3?GU.t:x.tx||TR);veL(x)};
 for(const x of K){if(g&&x.kieu===3||ngoai(F,x.tam,x.r+(x.c[0]==='C'?1.2:0)))continue;x.kieu===1?kinh.push(x):tinh(x)}
 // giay tren ke
 U=chung(P2,vp,e,cat);gl.uniform1i(U.uD,3);gl.uniform1i(U.uA,4);gl.uniform1i(U.uB,5);gl.uniform1i(U.uK,6);gan(3,DL);gan(4,TR);gan(5,TR);gan(6,KE,gl.TEXTURE_2D_ARRAY);gl.uniform1i(U.uRieng,0);gl.uniform1i(U.uNet,0);gl.uniform1f(U.uChon,g||cam?-1:chon);
 const N={};for(const s of SLOT){if(s.an)continue;const c=[s.p[0],s.p[1],s.p[2]+.06];if(ngoai(F,c,.17))continue;const d=Math.hypot(c[0]-e[0],c[1]-e[1],c[2]-e[2])*fv,ct=g||cham?(d<1.5?1:0):d<.85?2:d<3.?1:0;(N[s.h+'|'+s.g+'|'+ct]=N[s.h+'|'+s.g+'|'+ct]||[]).push(s.i)}
 const T=[];let o=0;for(const k in N){N[k].o=o;o+=N[k].length;T.push(...N[k])}gl.bindBuffer(gl.ARRAY_BUFFER,IB);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(T.length?T:[0]),gl.STREAM_DRAW);
 for(const k in N){const[h,gg,ct]=k.split('|'),x=GI[h][+ct];hop(U,x.b);gl.uniform1f(U.uLat,+gg?-1:1);mat_(g!==!!+gg);gl.bindVertexArray(x.a);gl.bindBuffer(gl.ARRAY_BUFFER,IB);gl.vertexAttribPointer(5,1,gl.FLOAT,false,0,N[k].o*4);veL(x,N[k].length)}
 const TR_=SLOT.filter(s=>s.an);if(TR_.length){U=chung(P4,vp,e,cat);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.depthMask(false);gl.bindVertexArray(VUONG);for(const s of TR_){gl.uniformMatrix4fv(U.uM,false,nhan(M.doi(s.p[0],s.p[1],s.p[2]+.0012),M.qz(s.r),M.co(.158,.066,1)));gl.uniform4f(U.uPhu,...mauKe(s),1);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}gl.uniform4f(U.uPhu,0,0,0,0);gl.depthMask(true);gl.disable(gl.BLEND)}
 // nguoi
 const NG_=chay&&!(cam&&!g);if(NG_){U=chung(P3,vp,e,cat);mat_(g);gl.uniform1i(U.uA,0);gl.uniform3fv(U.uC,VX.sang);const fp=!g&&!ngam;gl.uniform1f(U.uBoDau,99);
  gl.uniform1i(U.uB,5);gl.uniform1i(U.uK2,4);gl.uniform1f(U.uTatF,0);const v=(k,r,X,q=0,so=[0,0,0,0])=>{const x=NGM[k];hop(U,x.b);gl.uniform4f(U.uU,...x.u);gl.uniform1f(U.uNham,r);gl.uniform4f(U.uSoi,...so);gl.uniform1f(U.uDa,k==='da'?1:0);gl.uniform1f(U.uQuan,q);gl.uniformMatrix4fv(U.uX,false,X);gan(0,x.tx);gan(5,x.nx);gan(4,x.sx||TR);veL(x)},cao=mang?{AJ1H:1,NB530:.7,AF1:.8}[J.ds[mang.m].h]||.15:0;
  v('jean',.88,VX.X,cao,[20,31,.75,2.05]);if(fp)gl.uniform1f(U.uBoDau,1.44);v('ao',.92,VX.X,0,[15,11,.8,1.08]);v('da',.46,VX.X);gl.uniform1f(U.uBoDau,99);gl.uniform1f(U.uTatF,mang?1:0);
  VX.chan.forEach((c,i)=>{const X=new Float32Array(176),L=i?M.co(1,-1,1):ID;X.set(nhan(c.t,M.doi(0,0,mang?.012:0),L));X.set(nhan(VX.X.subarray(64+i*32,80+i*32),M.doi(0,i?-.085:.085,mang?.012:0),L),16);mat_(g!==!!i);v('tat',.9,X,mang?-1:0)});mat_(g);
  if(mang){U=chung(P2,vp,e,cat);gl.uniform1i(U.uRieng,1);gl.uniform3fv(U.uC,VX.sangChan);VX.chan.forEach((c,i)=>motChiec(U,J.ds[mang.m].h,g&&cham?1:2,i,mang.m,c.g,g,c.gp,1))}
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.depthMask(false);U=chung(P4,vp,e,cat);gl.disable(gl.CULL_FACE);for(const c of VX.chan){const h=c.cao;for(const[a,b,k,d]of[[.075,.178,.078,.80],[.075,.27,.16,.34]]){gl.uniformMatrix4fv(U.uM,false,nhan(M.doi(c.s[0],c.s[1],V.z+.0025),M.qz(c.y),M.doi(a,0,0),M.co(b+h*.5,k+h*.5,1)));gl.uniform1f(U.uDam,d*Math.exp(-h*9));gl.bindVertexArray(VUONG);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}}gl.depthMask(true);gl.disable(gl.BLEND)}
 if(kinh.length){U=chung(P1,vp,e,cat);mat_(g);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.depthMask(false);kinh.forEach(tinh);gl.depthMask(true);gl.disable(gl.BLEND)}
 if(cam&&!g){gl.clear(gl.DEPTH_BUFFER_BIT);U=chung(P2,vp,e,cat);gl.uniform1i(U.uRieng,1);gl.uniform3fv(U.uC,cam.sang);const s=SLOT[cam.i];motChiec(U,s.h,2,s.g,s.m,cam.mt,false,0,0)}
 gl.bindVertexArray(null)}
// ---- dang nguoi: xuong hong/goi/co chan, buoc di hai khop
const HONG=[0,.09,.92],GOI=[.008,.088,.50],CO=[0,.085,.085],L1=Math.hypot(.008,.42),L2=Math.hypot(.008,.415);
function xuong(a0,b0,a,b,up){ // ma tran dua doan a0-b0 (tu the goc) ve a-b, giu huong ngang
 const n=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},x=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],k=(p,q,u)=>{const z=n(q.map((c,i)=>c-p[i])),y=n(u.map((c,i)=>c-z[i]*(u[0]*z[0]+u[1]*z[1]+u[2]*z[2])));return[x(y,z),y,z]},A=k(a0,b0,[0,1,0]),B=k(a,b,up),R=new Float32Array(16);for(let i=0;i<3;i++)for(let j=0;j<3;j++){let s=0;for(let c=0;c<3;c++)s+=B[c][j]*A[c][i];R[i*4+j]=s}for(let j=0;j<3;j++)R[12+j]=a[j]-(R[j]*a0[0]+R[4+j]*a0[1]+R[8+j]*a0[2]);R[15]=1;return R}
function dangNguoi(dt){
 const di=V.di,ng=em(V.tNgoi),W=nhan(M.doi(V.p[0],V.p[1],V.z),M.qz(V.than)),X=new Float32Array(176),huong=goc(V.huong-V.than),cx=Math.cos(huong),cy=Math.sin(huong),S=.52*di;VX.W=W;const bob=-.030*di+.014*di*Math.cos(V.pha*4*Math.PI),h=.92+bob-.40*ng,lx=-.26*ng*0;
 const P=nhan(M.doi(lx,.012*di*Math.sin(V.pha*2*Math.PI),h-.92),M.qy(.03*di));VX.chan=[];const n=(b,m)=>X.set(M.mul(W,m),b*16);n(0,P);
 const T=nhan(P,M.doi(0,0,.95),M.qy(.05*di+.02*Math.sin(tg*1.3)*.15),M.qz(.05*di*Math.sin(V.pha*2*Math.PI)),M.doi(0,0,-.95));n(1,T);n(2,T);
 for(const i of[0,1]){const s=i?-1:1,f=(V.pha+i*.5)%1;let t,z=0,g=0;if(f<.6){const u=f/.6;t=.5-u;g=.55*di*buoc(.68,1,u)-.24*di*(1-buoc(0,.16,u))}else{const u=(f-.6)/.4;t=-.5+em(u);z=.055*di*Math.sin(Math.PI*u);g=di*(.55*(1-buoc(0,.45,u))-.24*buoc(.6,1,u))}
  const x0=t*S*cx+.44*ng,y0=s*(.085+.02*ng)+t*S*cy,ty=s*(.09+.05*(1-di)),px=g>0?.135:-.05; // xoay quanh mui hoac got
  const C=nhan(M.doi(x0,y0,z),M.qz(ty),M.doi(px,0,0),M.qy(g),M.doi(-px,0,0)),co_=M.diem(C,[0,0,.085]),hg=M.diem(P,[0,s*.09,.92]);let d=co_.map((c,j)=>c-hg[j]),l=Math.hypot(...d);const L=Math.min(l,(L1+L2)*.9995);if(l>L){const k=L/l;d=d.map(c=>c*k);l=L}
  const a=(L1*L1-L2*L2+l*l)/(2*l),q=Math.sqrt(Math.max(0,L1*L1-a*a)),u=d.map(c=>c/l),tr=[Math.cos(ty),Math.sin(ty),0],dt_=tr[0]*u[0]+tr[1]*u[1]+tr[2]*u[2];let v=tr.map((c,j)=>c-u[j]*dt_);const lv=Math.hypot(...v);v=v.map(c=>c/lv);const go=hg.map((c,j)=>c+u[j]*a+v[j]*q),up=[-Math.sin(ty),Math.cos(ty),0],cc=hg.map((c,j)=>c+d[j]);
  n(3+i*2,xuong([0,s*.09,.92],[.008,s*.088,.5],hg,go,up));n(4+i*2,xuong([.008,s*.088,.5],[0,s*.085,.085],go,cc,up));
  const Cw=M.mul(W,C),p=M.diem(Cw,[0,0,0]);VX.chan.push({t:Cw,gp:Math.max(0,g),g:M.mul(Cw,M.doi(-.068,0,mang?0:-.001)),s:p,y:V.than+ty,cao:Math.max(0,z+Math.abs(g)*.05)});
  const v2=-.42*di*Math.sin((V.pha+i*.5)*2*Math.PI+.6)-.25*ng,A=nhan(T,M.doi(0,s*.19,1.36),M.qz(Math.PI/2),M.qy(s*.06),M.qz(-Math.PI/2),M.qy(v2-.05),M.doi(0,-s*.19,-1.36));n(7+i*2,A);n(8+i*2,nhan(A,M.doi(0,s*.24,1.13),M.qy(-.16-.22*di-.60*ng),M.qz(-s*1.15*ng),M.doi(0,-s*.24,-1.13)))}
 VX.X=X;const ox=V.p[0]+Math.cos(V.than)*.5*ng,oy=V.p[1]+Math.sin(V.than)*.5*ng,s1=khoiSang([ox,oy,.15]),s2=khoiSang([ox,oy,1.2]);VX.sang=new Float32Array(36);VX.sang.set(s1);VX.sang.set(s2,18);VX.sangChan=khoiSang([ox,oy,.1]).map((x,i)=>x*(i>14?1.15:1)+.07)}
// ---- mat nhin
let fv=1,FOV=1.1;const huongN=(y=V.yaw,p=V.pit)=>[Math.cos(y)*Math.cos(p),Math.sin(y)*Math.cos(p),Math.sin(p)];
function matNhin(){const c=Math.cos(V.than),s=Math.sin(V.than);if(ngam){const q=ngam,E=em(ngamT),r=q.r,cx=V.p[0]+c*(.05+.42*em(V.tNgoi)),cy=V.p[1]+s*(.05+.42*em(V.tNgoi)),t=[cx,cy,V.z+q.z],d=huongN(q.y,q.p);let k=r;for(let a=.2;a<=r;a+=.06){const x=t[0]-d[0]*a,y=t[1]-d[1]*a;if(Math.abs(x)>1.76&&y>0||y>-.15&&y<.1||y>10.8||x>1.90){k=Math.max(.32,a-.1);break}}return{e:t.map((x,i)=>x-d[i]*k),y:q.y,p:q.p}}
 const cui=buoc(-.45,-1.25,V.pit)*(1-em(V.tNgoi)*.4),r=.11+.17*cui,z=V.z+1.64-.385*em(V.tNgoi)-.06*cui+.012*V.di*Math.cos(V.pha*4*Math.PI);return{e:[V.p[0]+c*r,V.p[1]+s*r,z],y:V.yaw,p:V.pit}}
function hinhChieu(){const a=cW/cH;FOV=a<1?1.22:1.05;fv=Math.tan(FOV/2)/Math.tan(.525);return M.phoi(FOV,a,.05,40)}
const chieuTia=(m,x,y)=>{const t=Math.tan(FOV/2),nx=(x/innerWidth*2-1)*t*cW/cH,ny=(1-y/innerHeight*2)*t,f=huongN(m.y,m.p),r=[Math.sin(m.y),-Math.cos(m.y),0],u=[-Math.cos(m.y)*Math.sin(m.p),-Math.sin(m.y)*Math.sin(m.p),Math.cos(m.p)],d=f.map((c,i)=>c+r[i]*nx+u[i]*ny),l=Math.hypot(...d);return d.map(c=>c/l)};
function khung(){soVe=soTG=0;const m=matNhin(),C=hinhChieu(),vp=M.mul(C,M.nhin(m.e,m.y,m.p));if(cam)datCam(m);const G=J.guong;GU.co=false;
 if(m.e[0]<G.x-.02&&m.e[1]>.02&&!ngoai(matPhang(vp),[G.x,(G.y[0]+G.y[1])/2,1.36],1.7)){let x0=1,x1=-1,y0=1,y1=-1,sau=false;for(const y of G.y)for(const z of G.z){const q=[0,1,3].map(j=>vp[j]*G.x+vp[4+j]*y+vp[8+j]*z+vp[12+j]);if(q[2]<.05)sau=true;x0=Math.min(x0,q[0]/q[2]);x1=Math.max(x1,q[0]/q[2]);y0=Math.min(y0,q[1]/q[2]);y1=Math.max(y1,q[1]/q[2])}if(sau){x0=y0=-1;x1=y1=1}x0=kep(x0,-1,1);x1=kep(x1,-1,1);y0=kep(y0,-1,1);y1=kep(y1,-1,1);
  if(x1>x0&&y1>y0){GU.co=true;gl.bindFramebuffer(gl.FRAMEBUFFER,GU.f[0]);gl.viewport(0,0,GU.w,GU.h);const b=[Math.floor((x0+1)/2*GU.w)-2,Math.floor((y0+1)/2*GU.h)-2,Math.ceil((x1-x0)/2*GU.w)+4,Math.ceil((y1-y0)/2*GU.h)+4];gl.enable(gl.SCISSOR_TEST);gl.scissor(...b);gl.clearColor(.6,.62,.64,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const R=M.co(-1,1,1);R[12]=2*G.x;const nho=cam;ve(M.mul(vp,R),[2*G.x-m.e[0],m.e[1],m.e[2]],true);gl.disable(gl.SCISSOR_TEST);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,GU.f[0]);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,GU.f[1]);gl.blitFramebuffer(0,0,GU.w,GU.h,0,0,GU.w,GU.h,gl.COLOR_BUFFER_BIT,gl.NEAREST)}}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cW,cH);gl.clearColor(.74,.80,.86,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);ve(vp,m.e,false)}
// ---- cam giay
function maSlot(s){return nhan(M.doi(...s.p),M.qz(s.r),M.doi(-.145,0,0))}
function datCam(m){const s=SLOT[cam.i],E=em(kep(cam.t,0,1)),f=huongN(m.y,m.p),a=cW/cH,xa=(a<1?.70:.50)*cam.z,up=[-Math.cos(m.y)*Math.sin(m.p),-Math.sin(m.y)*Math.sin(m.p),Math.cos(m.p)],nang=a<1?.035:.015,D=m.e.map((c,i)=>c+f[i]*xa+up[i]*nang),t=[s.p[0],s.p[1],s.p[2]+.055],p=t.map((c,i)=>c+(D[i]-c)*E);p[2]+=.05*Math.sin(Math.PI*E);
 // nhin hong ngoai cua giay, xoay theo tay
 const y1=m.y+(s.g?Math.PI:0)+cam.q[0],y=s.r+goc(y1-s.r)*E+(cam.q[0]-goc(cam.q[0]))*0,pi_=(cam.q[1]-m.p*.0)*E,r=[Math.sin(m.y),-Math.cos(m.y),0],c=Math.cos(pi_),k=Math.sin(pi_),q=1-c,R=new Float32Array([q*r[0]*r[0]+c,q*r[0]*r[1],-k*r[1],0,q*r[0]*r[1],q*r[1]*r[1]+c,k*r[0],0,k*r[1],-k*r[0],c,0,0,0,0,1]);cam.mt=nhan(M.doi(...p),R,M.qz(y-Math.PI/2*0),M.doi(-.145,0,-.055));
 const a1=khoiSang([s.p[0],s.p[1],s.p[2]]),b=khoiSang(D);cam.sang=b.map((x,i)=>a1[i]*(1-E)+(x*(i>14?1.35:.92)+.05)*E)}
function camLen(i){const s=SLOT[i];cam={i,m:s.m,t:0,q:[-Math.PI/2+.42*(s.g?-1:1)+Math.PI/2*0,.30],v:[0,0],z:1,tra:false};s.an=true;net(s.m);$('ten').textContent=J.ds[s.m].t;$('huong').textContent=cham?'Vuốt để xoay, chụm hai ngón để phóng to':'Kéo chuột để xoay, lăn chuột để phóng to';nutBam()}
function datLai(){if(cam&&!cam.tra){cam.tra=true;cam.t=Math.min(cam.t,1);nutBam()}}
// chiec con lai cua doi
function doiCua(i){const s=SLOT[i];let b=-1,d=.2;for(const o of SLOT)if(o.i!==i&&o.m===s.m&&o.g!==s.g){const k=Math.hypot(o.p[0]-s.p[0],o.p[1]-s.p[1],o.p[2]-s.p[2]);if(k<d){d=k;b=o.i}}return b<0?[i]:[i,b]}
function diThu(){if(!cam)return;const L=doiCua(cam.i),m=cam.m;if(mang)coiGiay();mang={m,L};L.forEach(i=>SLOT[i].an=true);cam=null;V.pit=Math.max(V.pit,-.5);$('ten').textContent='';ngamChan(true);bao('Đang đi '+J.ds[m].t);nutBam()}
function coiGiay(){if(!mang)return;mang.L.forEach(i=>SLOT[i].an=false);mang=null;ngamChan(false);nutBam()}
function ngamChan(b){if(b===!!ngam)return;ngam=b?{y:V.than+Math.PI-.75,p:-.42,r:cW<cH?1.15:.95,z:.13}:null;ngamT=0;$('huong').textContent=b?(cham?'Vuốt để xoay quanh chân, gạt cần để bước thử':'Kéo để xoay quanh chân, W A S D để bước thử'):'';tBao=tg;nutBam()}
function soiGuong(){ngamChan(false);if(V.ngoi)dungDay();V.p=[.95,2.75];V.z=san(.95,2.75)??0;V.yaw=V.than=0;V.pit=-.40;bao('')}
function nutBam(){CAN.style.visibility=cam?'hidden':'';$('cam').hidden=!cam||cam.tra;$('mang').hidden=!mang||!!cam;$('ngam').textContent=ngam?'Nhìn thẳng':'Ngắm chân';$('ngoi').textContent=V.ngoi?'Đứng dậy':'Ngồi xuống'}
function ngoiXuong(){if(V.ngoi)return dungDay();const g=J.ghe[1];V.ngoi={tu:[...V.p]};V.toiNgoi=[g[0]-.42,g[1]];V.yaw=V.than=0;V.pit=Math.min(V.pit,-.2);if(ngam)ngam.y=Math.PI-.75;nutBam()}
function dungDay(){if(!V.ngoi)return;V.toiNgoi=null;V.ngoi=null;V.p=[.98,3.45];nutBam()}
$('thu').onclick=diThu;$('tra').onclick=datLai;$('coi').onclick=coiGiay;$('ngam').onclick=()=>ngamChan(!ngam);$('guong').onclick=soiGuong;$('ngoi').onclick=ngoiXuong;
const datCho=i=>{const c={b1:[.3,-3.3,Math.PI/2,-.02],b2:[.62,1.5,Math.PI/2+.35,-.08]}[i];if(cam){SLOT[cam.i].an=false;cam=null;$('ten').textContent=''}ngamChan(false);if(V.ngoi)dungDay();V.p=[c[0],c[1]];V.z=san(c[0],c[1])??0;V.yaw=V.than=c[2];V.pit=c[3];nutBam()};
$('b1').onclick=()=>datCho('b1');$('b2').onclick=()=>datCho('b2');$('b3').onclick=()=>{if(cam)datCho('b2');soiGuong()};
function bao(t){$('bao').textContent=t;tBao=tg}
// ---- tim giay duoi con tro
function tim(x,y){if(ngam||cam)return-1;const m=matNhin(),d=chieuTia(m,x,y),e=m.e;let g=-1,gt=3.6;for(const s of SLOT){if(s.an)continue;const o=[e[0]-s.p[0],e[1]-s.p[1],e[2]-s.p[2]-.06];if(Math.hypot(...o)>3.8)continue;const c=Math.cos(s.r),k=Math.sin(s.r),O=[c*o[0]+k*o[1],-k*o[0]+c*o[1],o[2]],D=[c*d[0]+k*d[1],-k*d[0]+c*d[1],d[2]],H=[.148,.052,s.h==='AJ1H'?.09:.062];let a=0,b=9;for(let i=0;i<3;i++){const q=1/(D[i]||1e-9);let u=(-H[i]-O[i])*q,v=(H[i]-O[i])*q;if(u>v)[u,v]=[v,u];a=Math.max(a,u);b=Math.min(b,v)}if(a<b&&a<gt){gt=a;g=s.i}}
 // tuong ngan giua ngoai duong va trong shop
 if(g>=0&&e[1]<-.1){const t=(0-e[1])/d[1],u=e[0]+d[0]*t,z=e[2]+d[2]*t;if(Math.abs(u)>1.6||z>2.3)return-1}return g}
// ---- dieu khien
const PH={},NG=new Map,CAN=$('can');let gat=[0,0],troX=-1,troY=-1;
addEventListener('keydown',e=>{if(!chay)return;PH[e.code]=1;if(e.code==='Escape'){if(cam)datLai();else if(ngam)ngamChan(false)}if(e.code==='KeyE'&&cam&&!cam.tra)diThu();if(/^(Arrow|Space)/.test(e.code))e.preventDefault()});addEventListener('keyup',e=>PH[e.code]=0);addEventListener('blur',()=>{for(const k in PH)PH[k]=0});
const datCan=(x,y)=>{CAN.style.transform=x===undefined?'':`translate(${x-CAN.offsetLeft-58}px,${y-CAN.offsetTop-58}px)`;CAN.classList.toggle('dung',x!==undefined)},haiNgon=()=>{const[a,b]=[...NG.values()].filter(n=>!n.g);return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0};
cv.addEventListener('pointerdown',e=>{if(!chay)return;const c=e.pointerType!=='mouse',g=c&&!cam&&e.clientX<innerWidth*.46&&e.clientY>innerHeight*.52&&![...NG.values()].some(n=>n.g);if(g)datCan(e.clientX,e.clientY);NG.set(e.pointerId,{g,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,d:0,t:performance.now()});cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{troX=e.pointerType==='mouse'?e.clientX:-1;troY=e.clientY;const n=NG.get(e.pointerId);if(!n)return;if(n.g){const x=e.clientX-n.x0,y=e.clientY-n.y0,l=Math.hypot(x,y),r=l<6?0:Math.min(1,l/46)/l;n.d=Math.max(n.d,l);gat=[x*r,y*r];CAN.firstChild.style.transform=`translate(${gat[0]*40}px,${gat[1]*40}px)`;return}
 const h0=haiNgon(),x=e.clientX-n.x,y=e.clientY-n.y;n.x=e.clientX;n.y=e.clientY;n.d+=Math.abs(x)+Math.abs(y);const h1=haiNgon();if(h0&&h1){phong(h0/h1);return}const k=e.pointerType==='mouse'?.0042:.0052;
 if(cam){cam.q[0]+=x*k*1.8;cam.q[1]=kep(cam.q[1]+y*k*1.5,-1.75,1.75);cam.v=[x*k*1.8,y*k*1.5]}else if(ngam){ngam.y-=x*k*1.4;ngam.p=kep(ngam.p-y*k*1.1,-1.35,-.03)}else{V.yaw+=x*k*fv;V.pit=kep(V.pit+y*k*fv,-1.45,1.2)}});
const tha=e=>{const n=NG.get(e.pointerId);if(!n)return;NG.delete(e.pointerId);if(n.g){gat=[0,0];datCan();CAN.firstChild.style.transform='';if(n.d>10)return}if(e.type==='pointerup'&&n.d<(e.pointerType==='mouse'?5:12)&&performance.now()-n.t<500&&!cam&&!ngam){const i=tim(e.clientX,e.clientY);if(i>=0)camLen(i)}};cv.addEventListener('pointerup',tha);cv.addEventListener('pointercancel',tha);cv.addEventListener('contextmenu',e=>e.preventDefault());
const phong=k=>{if(cam)cam.z=kep(cam.z*k,.5,1.5);else if(ngam)ngam.r=kep(ngam.r*k,.45,2.4)};cv.addEventListener('wheel',e=>{e.preventDefault();phong(Math.exp(kep(e.deltaY,-60,60)*.004))},{passive:false});addEventListener('resize',()=>gl&&GU&&co());
function nhip(dt){tg+=dt;ngamT=Math.min(1,ngamT+dt*2);
 let fx=gat[0],fy=-gat[1];if(chay){fx+=(PH.KeyD||0)-(PH.KeyA||0);fy+=(PH.KeyW||PH.ArrowUp||0)-(PH.KeyS||PH.ArrowDown||0);const q=(PH.ArrowLeft||0)-(PH.ArrowRight||0);if(ngam)ngam.y+=q*dt*1.6;else V.yaw+=q*dt*1.7}
 const l=Math.hypot(fx,fy);if(l>1){fx/=l;fy/=l}if(cam)fx=fy=0;if(V.ngoi&&l>.3)dungDay();const v=1.3*(PH.ShiftLeft?1.7:1),y=ngam?ngam.y:V.yaw,c=Math.cos(y),s=Math.sin(y);V.vx=toi(V.vx,(c*fy+s*fx)*v,10,dt);V.vy=toi(V.vy,(s*fy-c*fx)*v,10,dt);const t=Math.hypot(V.vx,V.vy);
 if(!V.ngoi&&t>.01){let ok=false;const x=V.p[0]+V.vx*dt,w=V.p[1]+V.vy*dt;if(!vuong(x,w,V.z)){V.p=[x,w];ok=true}else if(!vuong(x,V.p[1],V.z)){V.p[0]=x;ok=Math.abs(V.vx)>.15}else if(!vuong(V.p[0],w,V.z)){V.p[1]=w;ok=Math.abs(V.vy)>.15}V.diD=ok?Math.min(1,t/1.1):0;V.huong=Math.atan2(V.vy,V.vx);V.pha=(V.pha+t*dt/1.16*(ok?1:0))%1}else V.diD=0;
 V.di=toi(V.di,V.diD||0,9,dt);if(V.di<.02&&!V.diD)V.pha=toi(V.pha,V.pha>.5?.8:.3,5,dt);
 if(ngam){if(t>.25&&!V.ngoi)V.than+=goc(V.huong-V.than)*(1-Math.exp(-7*dt))}else if(!V.ngoi)V.than+=goc(V.yaw-V.than)*(1-Math.exp(-14*dt));
 V.tNgoi=toi(V.tNgoi,V.ngoi?1:0,5,dt);if(V.toiNgoi)V.p=V.p.map((a,i)=>toi(a,V.toiNgoi[i],5,dt));const h=V.ngoi?0:san(...V.p);if(h!==null)V.z=toi(V.z,h,12,dt);
 const gan_=Math.hypot(V.p[0]-.49,V.p[1])<1.7;CUA_.mo=toi(CUA_.mo,gan_?1:0,3.5,dt);const C=J.cua,g=C.goc*Math.PI/180*CUA_.mo;CUA_.m=nhan(M.doi(C.p[0],C.p[1],0),M.qz(g),M.doi(-C.p[0],-C.p[1],0));
 if(cam){if(cam.tra){cam.t-=dt*2.6;if(cam.t<=0){SLOT[cam.i].an=false;cam=null;$('ten').textContent='';$('huong').textContent='';nutBam()}}else{cam.t=Math.min(1,cam.t+dt*2.2);if(!NG.size){cam.q[0]+=cam.v[0];cam.q[1]=kep(cam.q[1]+cam.v[1],-1.75,1.75);cam.v=cam.v.map(a=>a*Math.exp(-4*dt))}else cam.v=cam.v.map(a=>a*Math.exp(-14*dt))}}
 chon=!cham&&chay&&troX>=0&&!NG.size?tim(troX,troY):-1;cv.style.cursor=chon>=0?'pointer':NG.size?'grabbing':'grab';if(chon>=0&&chon!==nangCap){nangCap=chon;$('ten').textContent=J.ds[SLOT[chon].m].t}else if(chon<0&&!cam&&nangCap!==-1){nangCap=-1;$('ten').textContent=''}
 $('bao').style.opacity=tg-tBao<3.2?1:0;if(!cam)$('huong').style.opacity=tg-tBao<7?1:0;else $('huong').style.opacity=1;dangNguoi(dt)}
// ---- vong ve; tu ha do net neu may khong kip
let fN=0,fT=0,fps=0,tot=0,doiTot=3,vuaTang=false;function vong(t){requestAnimationFrame(vong);const dt=Math.min(.05,(t-t0)/1000||.016);const that=t-t0;t0=t;if(TH.has('thu')&&T_.dung)return;if(document.hidden)return;nhip(dt);khung();
 if(that<200){fN++;fT+=that}if(fT>2000){fps=1000*fN/fT;if(fps<(cham?40:48)){if(vuaTang)doiTot=Math.min(48,doiTot*2);tot=0;vuaTang=false;if(dpr>.6){dpr=Math.max(.6,dpr*.86);co()}}else if(dpr<1&&fps>54){if(++tot>=doiTot){tot=0;vuaTang=true;dpr=Math.min(1,dpr/.86);co()}}else tot=0;fN=fT=0}}
const T_={dung:false,V,get cam(){return cam},get ngam(){return ngam},get mang(){return mang},get so(){return{ve:soVe,tg:soTG,fps:Math.round(fps),dpr}},SLOT,nhip,khung,camLen,diThu,datCho,soiGuong,ngamChan,ngoiXuong,coiGiay,tim,net,HI,sang(x){SG=x},get J(){return J}};if(TH.has('thu'))window.T_=T_;
dau().catch(e=>{console.error(e);loi('Chưa tải được cửa hàng. Bạn kiểm tra mạng rồi tải lại trang giúp nhé.')});
