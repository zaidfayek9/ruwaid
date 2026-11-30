// Ruwaid photo embroidery lab engine (local, deterministic). All sizes relative to W.
import {prepareFaceFromOriginal,prepareFace,toneBands,fineZones,rasterPoly,compsOf,checkLandmarks,zonesFromPoints,zonesFromTones,claheMasked,bandsFromL,cleanIslands} from './face.js';
export const PRESETS={balanced:{s:0.0055,L:0.03,k:14,hairSp:0.008,hairMax:0.06,smooth:0.006,sig:0.015,outW:0.008},
 fine:{s:0.0044,L:0.022,k:16,hairSp:0.0064,hairMax:0.06,smooth:0.006,sig:0.015,outW:0.008},
 texture:{s:0.0069,L:0.0286,k:12,hairSp:0.008,hairMax:0.07,smooth:0.006,sig:0.015,outW:0.008}};
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function lab(r,g,b){const f=v=>{v/=255;return v>.04045?Math.pow((v+.055)/1.055,2.4):v/12.92};r=f(r);g=f(g);b=f(b);
 let x=(r*.4124+g*.3576+b*.1805)/.95047,y=r*.2126+g*.7152+b*.0722,z=(r*.0193+g*.1192+b*.9505)/1.08883;const h2=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;x=h2(x);y=h2(y);z=h2(z);return[116*y-16,500*(x-y),200*(y-z)]}
async function loadImg(url){const i=new Image();i.src=url;await i.decode();return i}
function segment(canvas){const r=window.SG.segment(canvas);const m=r.categoryMask.getAsUint8Array().slice();const w=r.categoryMask.width,h=r.categoryMask.height;r.close();return{m,w,h}}
function bboxOf(m,w,h){let x0=w,y0=h,x1=0,y1=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(m[y*w+x]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}return{x0,y0,x1,y1}}
function cleanMask(m,w,h){ // keep biggest non-bg component, fill small holes, 3x3 majority
 const lab_=new Int32Array(w*h),sizes=[0];let n=0;const st=[];
 for(let i=0;i<w*h;i++)if(m[i]&&!lab_[i]){n++;let c=0;st.push(i);lab_[i]=n;while(st.length){const p=st.pop();c++;const x=p%w,y=(p/w)|0;for(const q of[x>0?p-1:-1,x<w-1?p+1:-1,y>0?p-w:-1,y<h-1?p+w:-1])if(q>=0&&m[q]&&!lab_[q]){lab_[q]=n;st.push(q)}}sizes.push(c)}
 let best=1;for(let k=1;k<=n;k++)if(sizes[k]>sizes[best])best=k;
 const o=new Uint8Array(w*h);for(let i=0;i<w*h;i++)if(lab_[i]===best||(lab_[i]&&sizes[lab_[i]]>0.02*sizes[best]))o[i]=m[i];
 for(let pass=0;pass<2;pass++){const t=o.slice();for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const cnt={};let bk=0,bc=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const v=t[(y+dy)*w+x+dx];cnt[v]=(cnt[v]||0)+1;if(cnt[v]>bc){bc=cnt[v];bk=v}}if(bc>=5)o[y*w+x]=bk}}
 // fill bg holes (bg regions not touching border)
 const seen=new Uint8Array(w*h);st.length=0;for(let x=0;x<w;x++){st.push(x,(h-1)*w+x)}for(let y=0;y<h;y++){st.push(y*w,y*w+w-1)}
 while(st.length){const p=st.pop();if(seen[p]||o[p])continue;seen[p]=1;const x=p%w,y=(p/w)|0;if(x>0)st.push(p-1);if(x<w-1)st.push(p+1);if(y>0)st.push(p-w);if(y<h-1)st.push(p+w)}
 for(let i=0;i<w*h;i++)if(!o[i]&&!seen[i])o[i]=4;
 return o}
function bilateral(src,w,h,rad,ss,sr){const o=new Uint8ClampedArray(src.length);const sp=[];for(let dy=-rad;dy<=rad;dy++)for(let dx=-rad;dx<=rad;dx++)sp.push([dx,dy,Math.exp(-(dx*dx+dy*dy)/(2*ss*ss))]);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;let r=0,g=0,b=0,ws=0;for(const[dx,dy,wsp]of sp){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=w||yy>=h)continue;const j=(yy*w+xx)*4;const d=(src[j]-src[i])**2+(src[j+1]-src[i+1])**2+(src[j+2]-src[i+2])**2;const wt=wsp*Math.exp(-d/(2*sr*sr));r+=src[j]*wt;g+=src[j+1]*wt;b+=src[j+2]*wt;ws+=wt}o[i]=r/ws;o[i+1]=g/ws;o[i+2]=b/ws;o[i+3]=255}return o}
function kmeans(px,k,rnd){ // px: array of [L,a,b,r,g,bb]
 const C=[];for(let i=0;i<k;i++)C.push(px[Math.floor(rnd()*px.length)].slice());const A=new Int32Array(px.length);
 for(let it=0;it<12;it++){const S=C.map(()=>[0,0,0,0,0,0,0]);for(let i=0;i<px.length;i++){let bd=1e9,bi=0;for(let c=0;c<k;c++){const d=(px[i][0]-C[c][0])**2+(px[i][1]-C[c][1])**2+(px[i][2]-C[c][2])**2;if(d<bd){bd=d;bi=c}}A[i]=bi;const s=S[bi];for(let q=0;q<6;q++)s[q]+=px[i][q];s[6]++}
  for(let c=0;c<k;c++)if(S[c][6])for(let q=0;q<6;q++)C[c][q]=S[c][q]/S[c][6]}
 const cnt=new Array(k).fill(0);for(const a of A)cnt[a]++;return C.map((c,i)=>({lab:c.slice(0,3),rgb:c.slice(3,6).map(Math.round),n:cnt[i]})).filter(c=>c.n>0)}
function dp(pts,eps){if(pts.length<3)return pts;let md=0,mi=0;const a=pts[0],b=pts[pts.length-1];const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;for(let i=1;i<pts.length-1;i++){const d=Math.abs((pts[i][0]-a[0])*dy-(pts[i][1]-a[1])*dx)/l;if(d>md){md=d;mi=i}}
 if(md>eps){const L=dp(pts.slice(0,mi+1),eps),R=dp(pts.slice(mi),eps);return L.slice(0,-1).concat(R)}return[a,b]}
function chaikin(p,n){for(let k=0;k<n;k++){const o=[p[0]];for(let i=0;i<p.length-1;i++){o.push([.75*p[i][0]+.25*p[i+1][0],.75*p[i][1]+.25*p[i+1][1]],[.25*p[i][0]+.75*p[i+1][0],.25*p[i][1]+.75*p[i+1][1]])}o.push(p[p.length-1]);p=o}return p}
function contours(bin,w,h){ // marching squares on binary grid -> chained polylines
 const segs=new Map();const key=(x,y)=>x*4096+y;const add=(a,b)=>{const ka=key(a[0]*2,a[1]*2),kb=key(b[0]*2,b[1]*2);if(!segs.has(ka))segs.set(ka,[]);if(!segs.has(kb))segs.set(kb,[]);segs.get(ka).push(b);segs.get(kb).push(a)};
 for(let y=0;y<h-1;y++)for(let x=0;x<w-1;x++){const c=(bin[y*w+x]?8:0)|(bin[y*w+x+1]?4:0)|(bin[(y+1)*w+x+1]?2:0)|(bin[(y+1)*w+x]?1:0);if(c===0||c===15)continue;
  const T=[x+.5,y],R=[x+1,y+.5],B=[x+.5,y+1],Lf=[x,y+.5];
  const E={1:[[Lf,B]],2:[[B,R]],3:[[Lf,R]],4:[[T,R]],5:[[Lf,T],[B,R]],6:[[T,B]],7:[[Lf,T]],8:[[Lf,T]],9:[[T,B]],10:[[Lf,B],[T,R]],11:[[T,R]],12:[[Lf,R]],13:[[B,R]],14:[[Lf,B]]}[c];for(const[a,b]of E)add(a,b)}
 const used=new Set();const out=[];const k2=p=>key(p[0]*2,p[1]*2);
 for(const[k0,nb]of segs){if(used.has(k0))continue;// start at endpoint-ish: just walk
  const start=[Math.floor(k0/4096)/2,(k0%4096)/2];let cur=start,line=[start];used.add(k0);let go=true;
  while(go){go=false;const nbs=segs.get(k2(cur))||[];for(const n of nbs){const kn=k2(n);if(!used.has(kn)){used.add(kn);line.push(n);cur=n;go=true;break}}}
  if(line.length>4)out.push(line)}
 return out}
export async function run(url,P=PRESETS.balanced,opt={}){
 const T0=performance.now();const img=await loadImg(url);const Wc=720;
 // 1. orientation-aware decode via canvas, working copy
 let sc=Math.min(1,1800/Math.max(img.naturalWidth,img.naturalHeight));let full=cv(Math.round(img.naturalWidth*sc),Math.round(img.naturalHeight*sc));full.getContext('2d').drawImage(img,0,0,full.width,full.height);
 const original=cv(img.naturalWidth,img.naturalHeight);original.getContext('2d').drawImage(img,0,0);let orientedOriginal=original;
 // 2. segment full -> subject bbox -> crop with margin
 {const rot=(c,q)=>{const o=q%2?cv(c.height,c.width):cv(c.width,c.height);const g=o.getContext('2d');g.translate(o.width/2,o.height/2);g.rotate(q*Math.PI/2);g.drawImage(c,-c.width/2,-c.height/2);return o};
 let best=null;for(const q of[0,1,3,2]){const t=q?rot(full,q):full;const r=window.FL.detect(t);if(r.faceLandmarks&&r.faceLandmarks[0]){const L=r.faceLandmarks[0];const xs=L.map(p=>p.x),ys=L.map(p=>p.y);const sz=(Math.max(...xs)-Math.min(...xs))*(Math.max(...ys)-Math.min(...ys));if(q===0&&sz>0.003){best=null;break}if(!best||sz>best.sz)best={q,sz,t}}}
 if(best){full=best.t;orientedOriginal=rot(original,best.q)}}
 let s0=segment(full);let m0=new Uint8Array(s0.w*s0.h);for(let i=0;i<m0.length;i++)m0[i]=s0.m[i]?1:0;const c0=cleanMask(m0,s0.w,s0.h);let bb=bboxOf(c0,s0.w,s0.h);
 const mw=bb.x1-bb.x0,mh=bb.y1-bb.y0,mg=0.08*Math.max(mw,mh);let x0=Math.max(0,bb.x0-mg),y0=Math.max(0,bb.y0-mg),x1=Math.min(full.width,bb.x1+mg),y1=Math.min(full.height,bb.y1+mg);
 const fr0=window.FL.detect(full);let fbox=null;const toBox=(L,ox,oy,sx,sy)=>{const xs=L.map(p=>ox+p.x*sx),ys=L.map(p=>oy+p.y*sy);return{x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)}};let whole=false;
 if(fr0.faceLandmarks&&fr0.faceLandmarks[0])fbox=toBox(fr0.faceLandmarks[0],0,0,full.width,full.height);
 if(!fbox){const bw=x1-x0,bh=y1-y0;const regs=[[x0,y0,bw,bh],[x0,y0,bw,bh*0.4],[x0,y0,bw*0.6,bh*0.4],[x0+bw*0.4,y0,bw*0.6,bh*0.4],[x0+bw*0.2,y0,bw*0.6,bh*0.3]];
  for(const[rx,ry,rw,rh]of regs){const k=Math.min(8,1100/rw);const tc=cv(Math.round(rw*k),Math.round(rh*k));tc.getContext('2d').drawImage(full,rx,ry,rw,rh,0,0,tc.width,tc.height);const tr=window.FL.detect(tc);if(tr.faceLandmarks&&tr.faceLandmarks[0]){fbox=toBox(tr.faceLandmarks[0],rx,ry,rw,rh);break}}}
 if(fbox){const fw=fbox.x1-fbox.x0,fcx=(fbox.x0+fbox.x1)/2;
  if(fw/(x1-x0)<0.26){x0=Math.max(0,fcx-1.9*fw);x1=Math.min(full.width,fcx+1.9*fw);y0=Math.max(0,fbox.y0-1.0*fw);y1=Math.min(full.height,fbox.y1+2.4*fw)}}
 else{const area=c0.reduce((q,v)=>q+(v?1:0),0)/c0.length;if(area<0.5){whole=true;x0=0;y0=0;x1=full.width;y1=full.height}}
 const cw=x1-x0,ch=y1-y0;const H=Math.round(Wc*ch/cw);const crop=cv(Wc,H);const cx=crop.getContext('2d');cx.imageSmoothingQuality='high';cx.drawImage(full,x0,y0,cw,ch,0,0,Wc,H);
 // 3. masks on crop
 const s1=segment(crop);const cls0=new Uint8Array(Wc*H);if(s1.w!==Wc||s1.h!==H){const t=cv(s1.w,s1.h);/* resample nearest */for(let y=0;y<H;y++)for(let x=0;x<Wc;x++)cls0[y*Wc+x]=s1.m[Math.min(s1.h-1,(y*s1.h/H)|0)*s1.w+Math.min(s1.w-1,(x*s1.w/Wc)|0)]}else cls0.set(s1.m);
 const subj=new Uint8Array(Wc*H);for(let i=0;i<subj.length;i++)subj[i]=cls0[i]?1:0;const sj=cleanMask(subj,Wc,H);const cls=new Uint8Array(Wc*H);for(let i=0;i<cls.length;i++)cls[i]=sj[i]?(cls0[i]||4):0;
 if(whole){sj.fill(1);for(let i=0;i<cls.length;i++)cls[i]=cls0[i]||4}
 // class ids: 1 hair,2 bodySkin,3 faceSkin,4 clothes,5 accessories
 const imgd=cx.getImageData(0,0,Wc,H).data;
 // 4. landmarks
 const lr=window.FL.detect(crop);const lmAll=(lr.faceLandmarks||[]).map(L=>L.map(p=>[p.x*Wc,p.y*H])).filter(L=>{const xs=L.map(p=>p[0]);return Math.max(...xs)-Math.min(...xs)>0.07*Wc});const lm=lr.faceLandmarks&&lr.faceLandmarks[0]?lr.faceLandmarks[0].map(p=>[p.x*Wc,p.y*H]):null;
 // 5. smoothed S
 const rad=Math.max(2,Math.round(P.smooth*Wc*1.3));const S=bilateral(imgd,Wc,H,rad,rad*0.7,22);
 const sm2=cv(Wc,H);{const id=new ImageData(S,Wc,H);sm2.getContext('2d').putImageData(id,0,0)}
 // 6. palette
 const rnd=rng(12345);const px=[];for(let i=0;i<Wc*H;i+=3)if(cls[i]){const j=i*4;px.push([...lab(S[j],S[j+1],S[j+2]),S[j],S[j+1],S[j+2]])}
 let pal=kmeans(px,P.k,rnd);
 const nearest=(r,g,b)=>{const l=lab(r,g,b);let bd=1e9,bi=0;for(let i=0;i<pal.length;i++){const d=(l[0]-pal[i].lab[0])**2+(l[1]-pal[i].lab[1])**2+(l[2]-pal[i].lab[2])**2;if(d<bd){bd=d;bi=i}}return pal[bi].rgb};
 const colAtS=(x,y)=>{x=Math.max(0,Math.min(Wc-1,x|0));y=Math.max(0,Math.min(H-1,y|0));const j=(y*Wc+x)*4;const q=nearest(S[j],S[j+1],S[j+2]);const k=cls[y*Wc+x];if(k===1){const m=0.7;return[q[0]*(1-m)+S[j]*m,q[1]*(1-m)+S[j+1]*m,q[2]*(1-m)+S[j+2]*m]}if(k===2||k===3){const m=k===3?0.6:0.45;return[Math.min(255,(q[0]*(1-m)+S[j]*m)*1.04+3),(q[1]*(1-m)+S[j+1]*m)*0.995,(q[2]*(1-m)+S[j+2]*m)*0.95]}return q};
 // 7. direction field
 const Lm=new Float32Array(Wc*H);for(let i=0;i<Wc*H;i++)Lm[i]=.299*S[i*4]+.587*S[i*4+1]+.114*S[i*4+2];
 const gauss=(a,sg)=>{const r=Math.ceil(sg*2.5),k=[];let t=0;for(let i=-r;i<=r;i++){const v=Math.exp(-i*i/(2*sg*sg));k.push(v);t+=v}const tmp=new Float32Array(a.length),o=new Float32Array(a.length);
  for(let y=0;y<H;y++)for(let x=0;x<Wc;x++){let s=0;for(let i=-r;i<=r;i++){const xx=Math.min(Wc-1,Math.max(0,x+i));s+=a[y*Wc+xx]*k[i+r]}tmp[y*Wc+x]=s/t}
  for(let y=0;y<H;y++)for(let x=0;x<Wc;x++){let s=0;for(let i=-r;i<=r;i++){const yy=Math.min(H-1,Math.max(0,y+i));s+=tmp[yy*Wc+x]*k[i+r]}o[y*Wc+x]=s/t}return o};
 const Jxx=new Float32Array(Wc*H),Jxy=new Float32Array(Wc*H),Jyy=new Float32Array(Wc*H);
 for(let y=1;y<H-1;y++)for(let x=1;x<Wc-1;x++){const i=y*Wc+x;const gx=(Lm[i+1]-Lm[i-1])/2,gy=(Lm[i+Wc]-Lm[i-Wc])/2;Jxx[i]=gx*gx;Jxy[i]=gx*gy;Jyy[i]=gy*gy}
 const sg1=P.sig*Wc;const A=gauss(Jxx,sg1),B=gauss(Jxy,sg1),Cc=gauss(Jyy,sg1);
 const c2=new Float32Array(Wc*H),s2=new Float32Array(Wc*H),coh=new Float32Array(Wc*H);
 // distance to mask edge gradient for priors (cheap: blurred subject mask)
 const dm=gauss(Float32Array.from(sj,v=>v?1:0),0.03*Wc);
 for(let i=0;i<Wc*H;i++){const th=0.5*Math.atan2(2*B[i],A[i]-Cc[i]);// gradient direction angle; tangent = +90deg
  const tr=A[i]+Cc[i]+1e-6,df=Math.hypot(A[i]-Cc[i],2*B[i]);coh[i]=df/tr;let tan=th+Math.PI/2;
  // prior: tangent of iso-distance lines of the blurred mask
  const x=i%Wc,y=(i/Wc)|0;const px_=x<Wc-1&&x>0?(dm[i+1]-dm[i-1]):0,py_=y<H-1&&y>0?(dm[i+Wc]-dm[i-Wc]):0;let pr=Math.atan2(py_,px_)+Math.PI/2;if(Math.hypot(px_,py_)<1e-4)pr=Math.PI/2;
  const cl=cls[i];const lowW=Math.max(0,Math.min(1,(0.3-coh[i])/0.3));let prior=(cl===4||cl===0)?Math.PI/2:pr;
  const cs=Math.cos(2*tan)*(1-lowW)+Math.cos(2*prior)*lowW,sn=Math.sin(2*tan)*(1-lowW)+Math.sin(2*prior)*lowW;c2[i]=cs;s2[i]=sn}
 const sg2=0.01*Wc;const C2=gauss(c2,sg2),S2=gauss(s2,sg2);const theta=new Float32Array(Wc*H);for(let i=0;i<Wc*H;i++)theta[i]=0.5*Math.atan2(S2[i],C2[i]);
 // 8. stitch planning
 const faceGroups=[];let activeFaceGroup=-1;
 const stitches=[];// {layer,x1,y1,x2,y2,r,g,b,w}
 const s=P.s*Wc,Ls=P.L*Wc;
 let curMap=null;let TH=theta;const inReg=(x,y,set)=>{x|=0;y|=0;if(x<0||y<0||x>=Wc||y>=H)return false;return set((curMap||cls)[y*Wc+x])};
 function streamFill(set,spacing,maxLen,minLen,layer,wmul,lenF,rr,order){
  const occ=new Uint8Array(Math.ceil(Wc/(spacing*.8))*Math.ceil(H/(spacing*.8))+8);const cs=spacing*.8,cw_=Math.ceil(Wc/cs);
  const seeds=[];for(let y=0;y<H;y+=spacing*0.9)for(let x=0;x<Wc;x+=spacing*0.9){const sx=x+(rr()-.5)*spacing,sy=y+(rr()-.5)*spacing;if(inReg(sx,sy,set))seeds.push([sx,sy])}
  for(let i=seeds.length-1;i>0;i--){const j=(rr()*(i+1))|0;[seeds[i],seeds[j]]=[seeds[j],seeds[i]]}
  const step=Math.max(0.8,spacing*0.5);const made=[];
  for(const[sx,sy]of seeds){const ck=((sy/cs)|0)*cw_+((sx/cs)|0);if(occ[ck])continue;
   const dir=sgn=>{const pts=[];let x=sx,y=sy,pt=null,tot=0,turn=0;while(tot<maxLen/2){const i=(y|0)*Wc+(x|0);if(x<1||y<1||x>=Wc-1||y>=H-1)break;let a=TH[i];let dx=Math.cos(a),dy=Math.sin(a);if(pt&&dx*pt[0]+dy*pt[1]<0){dx=-dx;dy=-dy}if(!pt&&sgn<0){dx=-dx;dy=-dy}
     if(pt){const cr=Math.acos(Math.max(-1,Math.min(1,dx*pt[0]+dy*pt[1])));turn+=cr;if(turn>1.05)break}
     x+=dx*step*(1);y+=dy*step;pt=[dx,dy];tot+=step;if(!inReg(x,y,set))break;const k2=((y/cs)|0)*cw_+((x/cs)|0);if(occ[k2]&&pts.length>2)break;pts.push([x,y])}return pts};
   const a=dir(1),b=dir(-1);const line=b.reverse().concat([[sx,sy]],a);if(line.length*step<minLen)continue;
   for(const p of line)occ[((p[1]/cs)|0)*cw_+((p[0]/cs)|0)]=1;made.push(line)}
  return made}
 function emit(lines,layer,wmul,lenF,rr,colFn,shade){for(const line of lines){let acc=0,start=0;let target=Ls*lenF*(0.75+rr()*.5);let seg=[line[0]];let d=0;
   for(let i=1;i<line.length;i++){d+=Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]);seg.push(line[i]);if(d>=target||i===line.length-1){if(d>1){const mid=seg[(seg.length/2)|0];const c=colFn(mid[0],mid[1]);const k=1+(rr()-.5)*0.2;stitches.push({faceGroup:activeFaceGroup,layer,pts:seg,r:Math.min(255,c[0]*k),g:Math.min(255,c[1]*k),b:Math.min(255,c[2]*k),w:s*0.8*wmul})}seg=[line[i]];d=0;target=Ls*lenF*(0.75+rr()*.5)}}}}
 const rr=rng(777);
 // Layer 1: hair underlay (dark base), skin, clothes, accessories
 const hairU=streamFill(c=>c===1,s*1.1,Wc*0.05,s*2,1,1,1,rr);emit(hairU,1,1.1,1,rr,(x,y)=>{const c=colAtS(x,y);return c.map(v=>v*0.82)});
  emit(streamFill(c=>c===2,s*0.95,Wc*0.05,s*2,1,1,1,rr),1,1,1,rr,colAtS);
 emit(streamFill(c=>c===4||c===5,s,Wc*0.06,s*2,1,1,1,rr),1,1,1,rr,colAtS);
 // second sparser pass to close gaps
 for(const set of[c=>c===2,c=>c===4||c===5]){const fc=set(3);emit(streamFill(set,s*(fc?1.1:1.8),Wc*0.04,s*1.5,1,1,1,rr),1,fc?0.7:0.9,fc?0.5:0.9,rr,colAtS)}

 // ---- v3 PATH: face from tones (prepareFace, toneBands, fineZones, checkLandmarks live in face.js) ----
 const faceInfoLog=[]; const toneDebug=new Uint8Array(Wc*H).fill(255);
 const FLc=window.FaceLandmarker;
 const faceRegion=(reg)=>{
  const {mask,dIO}=reg;const N=Wc*H;
  const light=opt.originalFace?prepareFaceFromOriginal(orientedOriginal,[x0*orientedOriginal.width/full.width,y0*orientedOriginal.height/full.height,cw*orientedOriginal.width/full.width,ch*orientedOriginal.height/full.height],mask,Wc,H,dIO,{lab,bilateral,cv}):prepareFace(imgd,mask,Wc,H,dIO,{lab,bilateral});
  const band=toneBands(light,mask,Wc,H);
  const zones=fineZones(reg.zones,band,mask,Wc,H,dIO);
  const ci=cleanIslands(band,mask,Wc,H,(0.05*dIO)**2,zones);
  for(let i=0;i<N;i++)if(mask[i])toneDebug[i]=band[i];
  // direction: calm curves from the nose outward blended with the image direction (no circles on the cheek)
  const thF=Float32Array.from(theta);const cx=reg.nose?reg.nose[0]:reg.center[0],cy=reg.nose?reg.nose[1]:reg.center[1];
  for(let i=0;i<N;i++)if(mask[i]){const x=i%Wc,y=(i/Wc)|0;const a=Math.atan2(y-cy,x-cx);const t=theta[i];const vx=0.5*Math.cos(2*t)+0.5*Math.cos(2*a),vy=0.5*Math.sin(2*t)+0.5*Math.sin(2*a);thF[i]=0.5*Math.atan2(vy,vx)}
  // fineZones + stitching
  const spacing=Math.max(1.0,0.025*dIO),maxLen=0.12*dIO,minLen=0.03*dIO;
  const bm=new Uint8Array(N);
  const colHard=(x,y)=>{x=Math.max(0,Math.min(Wc-1,x|0));y=Math.max(0,Math.min(H-1,y|0));const j=(y*Wc+x)*4;const q=nearest(imgd[j],imgd[j+1],imgd[j+2]);return[q[0]*0.1+imgd[j]*0.9,q[1]*0.1+imgd[j+1]*0.9,q[2]*0.1+imgd[j+2]*0.9]};
  const wm=f=>f*1.3*spacing/(0.8*s);
  TH=thF;
  for(let b=4;b>=0;b--){activeFaceGroup=faceGroups.length;faceGroups.push({band:b});bm.fill(0);let n=0;for(let i=0;i<N;i++)if(mask[i]&&band[i]===b){bm[i]=10+b;n++}if(!n)continue;curMap=bm;
   const lines=streamFill(c=>c===10+b,spacing,maxLen,minLen,1,1,1,rr);emit(lines,1,wm(1),maxLen*0.9/Ls,rr,b>=2?colAtS:colHard)}
  for(let b=4;b>=0;b--){activeFaceGroup=faceGroups.length-1-b;bm.fill(0);let n=0;for(let i=0;i<N;i++)if(mask[i]&&zones[i]&&band[i]===b){bm[i]=10+b;n++}if(!n)continue;curMap=bm;
   const lines=streamFill(c=>c===10+b,spacing/2,maxLen/2,minLen/2,1,1,1,rr);emit(lines,1,wm(0.5),maxLen*0.45/Ls,rr,b>=2?colAtS:colHard)}
  activeFaceGroup=-1;TH=theta;curMap=null;
  faceInfoLog.push({dIO,landmarksTrusted:!!reg.zones,merged:ci.merged,keptDark:ci.kept,spacing,maxLen});
 };
 {const N=Wc*H;const fm=new Uint8Array(N);for(let i=0;i<N;i++)fm[i]=cls[i]===3?1:0;const used=new Uint8Array(N);
  for(const L of lmAll){const chk=checkLandmarks(L,FLc,cls,Wc,H,cv);if(!chk.ok){faceInfoLog.push({landmarksTrusted:false,rejected:true,frac:chk.frac,ratio:chk.ratio});continue}
   const [x0,y0,x1,y1]=chk.box;const pad=0.1*(x1-x0);const m=new Uint8Array(N);let any=0;
   for(let y=Math.max(0,(y0-pad)|0);y<Math.min(H,y1+pad);y++)for(let x=Math.max(0,(x0-pad)|0);x<Math.min(Wc,x1+pad);x++){const i=y*Wc+x;if(fm[i]&&!used[i]){m[i]=1;used[i]=1;any++}}
   if(any<200)continue;
   faceRegion({mask:m,dIO:chk.dIO,zones:zonesFromPoints(L,FLc,Wc,H,cv),nose:chk.nose,center:[(x0+x1)/2,(y0+y1)/2]})}
  const left=new Uint8Array(N);for(let i=0;i<N;i++)left[i]=(fm[i]&&!used[i])?1:0;
  const {lab:cl,comps}=compsOf(left,Wc,H,0.0015*N);
  for(const c of comps){const m=new Uint8Array(N);for(let i=0;i<N;i++)if(cl[i]===c.id)m[i]=1;const fw=c.bbox[2]-c.bbox[0];
   faceRegion({mask:m,dIO:Math.max(12,0.4*fw),zones:null,nose:null,center:[(c.bbox[0]+c.bbox[2])/2,(c.bbox[1]+c.bbox[3])/2]})}
 }
 // Layer 2: hair streamlines dark->light
 const hl=streamFill(c=>c===1,P.hairSp*Wc,P.hairMax*Wc,0.015*Wc,2,1,1,rr);
 const lumOf=l=>{const c=colAtS(l[(l.length/2)|0][0],l[(l.length/2)|0][1]);return c[0]*.3+c[1]*.59+c[2]*.11};hl.sort((a,b)=>lumOf(a)-lumOf(b));emit(hl,2,1,1.5,rr,colAtS);
 {const sp=0.011*Wc;let hs=0,hn=0;for(let y=0;y<H;y+=4)for(let x=0;x<Wc;x+=4)if(cls[y*Wc+x]===1){const c=colAtS(x,y);hs+=c[0]*.3+c[1]*.59+c[2]*.11;hn++}const mean=hs/Math.max(1,hn);
  for(let y=sp;y<H-sp;y+=sp*0.9)for(let x=sp;x<Wc-sp;x+=sp*0.9){const px=x+(rr()-.5)*sp,py=y+(rr()-.5)*sp;if(cls[(py|0)*Wc+(px|0)]!==1)continue;const c=colAtS(px,py);const l=c[0]*.3+c[1]*.59+c[2]*.11;const k=1+0.55*(l-mean)/Math.max(30,mean);const a0=rr()*6.28,r0=sp*(0.5+rr()*0.5),pts=[];for(let t=0;t<5;t++){const an=a0+t*0.7;pts.push([px+Math.cos(an)*r0*(t/4),py+Math.sin(an)*r0*(t/4)])}
   if(pts.every(q=>cls[(q[1]|0)*Wc+(q[0]|0)]===1))stitches.push({layer:2,pts,r:Math.max(0,Math.min(255,c[0]*k)),g:Math.max(0,Math.min(255,c[1]*k)),b:Math.max(0,Math.min(255,c[2]*k)),w:0.0042*Wc})}}
 // Layer 3: outlines from mask boundaries
 const dark=(x,y)=>{const c=colAtS(x,y);return c.map(v=>v*0.45)};
 const outl=[];const addOut=(bin,minL,soft)=>{const bl=bin;for(const ln of contours(bl,Wc,H)){let p=dp(ln,0.003*Wc);p=chaikin(p,2);let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(L<(minL||0.03)*Wc)continue;p.soft=soft;outl.push(p)}};
 const smoothBin=(f)=>{const a=Float32Array.from({length:Wc*H},(_, i)=>f(cls[i])?1:0);const g=gauss(a,1.5);return Uint8Array.from(g,v=>v>0.5?1:0)};
 addOut(smoothBin(c=>c>0),0.1);addOut(smoothBin(c=>c===3),0.12,true);
 for(const p of outl){const cp=[];for(let i=0;i<p.length;i++)cp.push(p[i]);const segsz=Ls*2;let d=0,seg=[p[0]];for(let i=1;i<p.length;i++){seg.push(p[i]);d+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(d>segsz||i===p.length-1){const m=seg[(seg.length/2)|0];const c0=dark(m[0],m[1]);const c=p.soft?c0.map(v=>v*1.55):c0;stitches.push({layer:3,pts:seg,r:c[0],g:c[1],b:c[2],w:P.outW*Wc*(p.soft?0.55:1)});seg=[p[i]];d=0}}}
 // Layer 4 removed (v3 PATH): the face is stitched from tones, no line is drawn from landmark points.
 // 9. render
 const rs=opt.scale||1;const render=(maxLayer,minLayer=1,bg=true)=>{const c=cv(Wc*rs,H*rs);const g=c.getContext('2d');if(!opt.transparent){g.fillStyle='#f3ebdf';g.fillRect(0,0,c.width,c.height);}g.lineCap='round';g.lineJoin='round';
  for(const L of[1,2,3,4]){if(L>maxLayer)continue;
   for(const group of[-1,...(L===1?faceGroups.map((_,i)=>i):[])]){for(const pass of[0,1,2]){for(const st of stitches){if(st.layer!==L||(st.faceGroup??-1)!==group)continue;const p=st.pts;g.beginPath();const ox=pass===0?0.3*st.w:pass===2?-0.28*st.w:0,oy=pass===0?0.5*st.w:pass===2?-0.28*st.w:0;
     g.moveTo((p[0][0]+ox)*rs,(p[0][1]+oy)*rs);if(p.length===2)g.lineTo((p[1][0]+ox)*rs,(p[1][1]+oy)*rs);else{for(let i=1;i<p.length-1;i++){const mx=(p[i][0]+p[i+1][0])/2+ox,my=(p[i][1]+p[i+1][1])/2+oy;g.quadraticCurveTo((p[i][0]+ox)*rs,(p[i][1]+oy)*rs,mx*rs,my*rs)}g.lineTo((p[p.length-1][0]+ox)*rs,(p[p.length-1][1]+oy)*rs)}
     if(pass===0){g.strokeStyle=group>=0?'rgba(0,0,0,.07)':(L===4?'rgba(0,0,0,.14)':'rgba(0,0,0,.34)');g.lineWidth=st.w*1.25*rs}else if(pass===1){g.strokeStyle=`rgb(${st.r|0},${st.g|0},${st.b|0})`;g.lineWidth=st.w*rs}else{const l=v=>Math.min(255,v+0.18*255*.8);g.strokeStyle=`rgba(${l(st.r)|0},${l(st.g)|0},${l(st.b)|0},.6)`;g.lineWidth=Math.max(.5,st.w*.32)*rs}
     g.stroke()}}}}
  // mask: subject only (background stays fabric already since only subject stitched)
  return c};
 // panels
 const panels={};panels.crop=crop;
 {const c=cv(Wc,H),g=c.getContext('2d'),id=g.createImageData(Wc,H);const colors=[[35,28,40],[83,63,82],[145,111,119],[202,163,145],[243,220,182]];for(let i=0;i<Wc*H;i++){const col=colors[toneDebug[i]]||[250,249,246];id.data.set([...col,255],i*4)}g.putImageData(id,0,0);panels.tones=c}
 {const c=cv(Wc,H);const g=c.getContext('2d');const id=g.createImageData(Wc,H);const colr=[[243,235,223],[90,60,40],[214,170,140],[236,200,170],[60,120,190],[160,60,160]];for(let i=0;i<Wc*H;i++){const q=colr[cls[i]];id.data.set([q[0],q[1],q[2],255],i*4)}g.putImageData(id,0,0);panels.masks=c}
 {const c=cv(Wc,H);const g=c.getContext('2d');g.drawImage(crop,0,0);if(lm){g.fillStyle='#0f0';for(const p of lm)g.fillRect(p[0]-1,p[1]-1,2,2)}panels.landmarks=c}
 panels.S=sm2;
 {const c=cv(Wc,60);const g=c.getContext('2d');let t=0;pal.forEach(p=>t+=p.n);let x=0;for(const p of pal){const w=Wc*p.n/t;g.fillStyle=`rgb(${p.rgb})`;g.fillRect(x,0,w,60);x+=w}panels.palette=c}
 {const c=cv(Wc,H);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,Wc,H);for(let y=8;y<H;y+=16)for(let x=8;x<Wc;x+=16){if(!cls[y*Wc+x])continue;const a=theta[y*Wc+x],h=coh[y*Wc+x];g.strokeStyle=`hsl(${Math.min(1,h*2)*220},80%,40%)`;g.beginPath();g.moveTo(x-Math.cos(a)*6,y-Math.sin(a)*6);g.lineTo(x+Math.cos(a)*6,y+Math.sin(a)*6);g.stroke()}panels.direction=c}
 panels.L1=render(1);panels.L12=render(2);panels.L123=render(3);panels.final=render(4);
 // stats
 const cov=(()=>{const c=cv(Wc,H);const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,Wc,H);g.strokeStyle='#fff';g.lineCap='round';g.lineJoin='round';for(const st of stitches){if(st.layer>3)continue;g.lineWidth=st.w;g.beginPath();const p=st.pts;g.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1]);g.stroke()}const d=g.getImageData(0,0,Wc,H).data;let n=0,t=0;for(let i=0;i<Wc*H;i++)if(sj[i]){t++;if(d[i*4]>128)n++}return n/t})();
 const facesInfo=(()=>{const FLc=window.FaceLandmarker;const idxs=n=>Array.from(new Set(FLc[n].flatMap(c=>[c.start,c.end])));const bxOf=(L,ids)=>{const xs=ids.map(i=>L[i][0]),ys=ids.map(i=>L[i][1]);return[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]};return lmAll.map(L=>{const eL=idxs('FACE_LANDMARKS_LEFT_EYE'),eR=idxs('FACE_LANDMARKS_RIGHT_EYE');const cc=ids=>[ids.reduce((q,i)=>q+L[i][0],0)/ids.length,ids.reduce((q,i)=>q+L[i][1],0)/ids.length];const a=cc(eL),b=cc(eR);return{box:bxOf(L,idxs('FACE_LANDMARKS_FACE_OVAL')),dIO:Math.hypot(a[0]-b[0],a[1]-b[1]),eyeL:bxOf(L,eL.concat(idxs('FACE_LANDMARKS_LEFT_EYEBROW'))),eyeR:bxOf(L,eR.concat(idxs('FACE_LANDMARKS_RIGHT_EYEBROW'))),mouth:bxOf(L,idxs('FACE_LANDMARKS_LIPS'))}})})();
 return{panels,stitches:stitches.filter(q=>q.layer<=3),rs,Wc,H,stats:{stitches:stitches.length,coverage:cov,faceFound:!!lm,ms:Math.round(performance.now()-T0),W:Wc,H,pointStitches:stitches.filter(q=>q.layer===4).length,faces:facesInfo,faceLog:faceInfoLog,advice:(()=>{const w=facesInfo.length?Math.max(...facesInfo.map(f=>f.box[2]-f.box[0])):0;return facesInfo.length>3?'many-faces':(w<0.18*Wc?'small-face':null)})()},stitches}}
