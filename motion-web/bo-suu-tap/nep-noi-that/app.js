import * as THREE from '../_shared-3d/three.module.min.js';
const $=s=>document.querySelector(s),kep=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),em=x=>{x=kep(x);return x*x*(3-2*x)},tron=(a,b,k)=>a+(b-a)*k;
const it=matchMedia('(prefers-reduced-motion:reduce)').matches;
const VAI=[['Chàm','#2f4699','#a3b1d3',0],['Gạch','#bd4327','#dcaa98',0],['Rêu','#707a35','#bcc193',0],['Cát','#d3ba8f','#dcd2bd',400],['Mực','#2a2b30','#aeb0b4',400]];
/* khối ghế: tâm x, z, rộng, sâu, có lưng, tay vịn (-1 trái, 1 phải) */
const DANG=[['Băng ba',[[-.88,0,.88,.92,1,-1],[0,0,.88,.92,1,0],[.88,0,.88,.92,1,1]],'296 × 92 cm',27600],['Băng hai',[[-.44,0,.88,.92,1,-1],[.44,0,.88,.92,1,1]],'208 × 92 cm',19200],['Ghế đơn',[[0,0,.88,.92,1,2]],'120 × 92 cm',11400]];
let dang=0,vai=0,phieu='';
DANG.forEach((d,i)=>$('#dang').insertAdjacentHTML('beforeend',`<label><input type="radio" name="dang" value="${i}"${i?'':' checked'}><span>${d[0]}</span></label>`));
VAI.forEach((d,i)=>$('#vai').insertAdjacentHTML('beforeend',`<label><input type="radio" name="vai" value="${i}"${i?'':' checked'} aria-label="${d[0]}"><span style="--m:${d[1]}"></span></label>`));
let doi=()=>{};
function tinh(){const g=(DANG[dang][3]+VAI[vai][3])*1000;$('#gia').textContent=g.toLocaleString('vi-VN')+'\u00a0đ';$('#kich').textContent=`Vải ${VAI[vai][0]}, ${DANG[dang][2]}, giá minh họa`;phieu=`Nếp: ${DANG[dang][0]} (${DANG[dang][2]}), vải ${VAI[vai][0]}. Giá minh họa ${g.toLocaleString('vi-VN')} đ.`}
$('#form').addEventListener('change',()=>{dang=+$('[name=dang]:checked').value;vai=+$('[name=vai]:checked').value;tinh();doi()});$('#form').addEventListener('submit',e=>e.preventDefault());
$('#chep').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(phieu)}catch(e){ok=false}$('#xong').textContent=(ok?'Đã chép. ':'')+phieu};tinh();
let R;try{R=new THREE.WebGLRenderer({canvas:$('#gl'),antialias:true,powerPreference:'high-performance'})}catch(e){document.body.classList.add('khong-gl');$('#gl').hidden=true}
if(R)document.fonts.load('900 100px Darker','Để vải tự xếp nếp Giặt').then(chay);

function chay(){
let W=innerWidth,H=innerHeight,NHO=W<761;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.NoToneMapping;
const canh=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.1,60);const nen=new THREE.Color(VAI[0][2]),nenM=nen.clone();
canh.add(new THREE.HemisphereLight('#ffffff','#8d8a86',1.25));
const nang=new THREE.DirectionalLight('#fff1dc',3.1);nang.position.set(-5.4,4.4,3);nang.target.position.set(0,.4,0);nang.castShadow=true;nang.shadow.mapSize.set(2048,2048);{const c=nang.shadow.camera;c.left=-3.6;c.right=3.6;c.top=3.8;c.bottom=-3;c.near=1;c.far=15}nang.shadow.bias=-.0004;nang.shadow.normalBias=.04;nang.shadow.radius=7;canh.add(nang,nang.target);
const phu=new THREE.DirectionalLight('#cfdcff',.75);phu.position.set(5,2.4,2);canh.add(phu);
/* phông liền: sàn cong lên tường */
const mNen=new THREE.MeshStandardMaterial({color:nen,roughness:1});{const sh=[];for(let i=0;i<=40;i++){const k=i/40;if(k<.45)sh.push([tron(9,-1.9,k/.45),0]);else if(k<.7){const a=(k-.45)/.25*Math.PI/2;sh.push([-1.9-Math.sin(a)*1.5,1.5-Math.cos(a)*1.5])}else sh.push([-3.4,tron(1.5,9,(k-.7)/.3)])}const g=new THREE.BufferGeometry(),p=[],id=[];sh.forEach(([z,y])=>p.push(-16,y,z,16,y,z));for(let i=0;i<40;i++){const a=i*2;id.push(a,a+1,a+2,a+1,a+3,a+2)}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(id);g.computeVertexNormals();const m=new THREE.Mesh(g,mNen);m.receiveShadow=true;canh.add(m)}
/* hộp bo tròn */
function boTron(w,h,d,r){const g=new THREE.BoxGeometry(w,h,d,8,8,8),p=g.attributes.position,n=g.attributes.normal,v=new THREE.Vector3(),c=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const q=(x,s)=>{const t=x/s*2;const k=Math.sign(t)*Math.pow(Math.abs(t),.42);return k*s/2};v.set(q(v.x,w),q(v.y,h),q(v.z,d));c.set(kep(v.x,-w/2+r,w/2-r),kep(v.y,-h/2+r,h/2-r),kep(v.z,-d/2+r,d/2-r));v.sub(c).normalize();n.setXYZ(i,v.x,v.y,v.z);p.setXYZ(i,c.x+v.x*r,c.y+v.y*r,c.z+v.z*r)}return g}
const moc=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');for(let y=0;y<256;y+=4)for(let x=0;x<256;x+=4){const o=((x+y)/4)%2,v=110+Math.random()*50+(o?56:-24);g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x,y,4,4)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t})();
const mDem=new THREE.MeshStandardMaterial({color:'#e9e2d2',roughness:.95,bumpMap:moc,bumpScale:.5}),mGo=new THREE.MeshStandardMaterial({color:'#a9794a',roughness:.6});
const ghe=new THREE.Group();canh.add(ghe);let khoi=[],va=[];
const DAY=.026;
function dungGhe(){ghe.traverse(o=>o.geometry?.dispose());ghe.clear();khoi=[];DANG[dang][1].forEach(([x,z,w,d,l,t],i)=>{const g=new THREE.Group(),hop=(mat,a,b,c,r,px,py,pz)=>{const m=new THREE.Mesh(boTron(a,b,c,r),mat);m.position.set(px,py,pz);m.castShadow=m.receiveShadow=true;g.add(m);return{m,h:[a/2,b/2,c/2],r}};const vs=[];
  hop(mGo,w-.05,.09,d-.05,.02,0,.13,0);for(const sx of [-1,1])for(const sz of [-1,1])hop(mGo,.06,.12,.06,.015,sx*(w/2-.1),.06,sz*(d/2-.1));
  {const a=hop(mDem,w-.012,.27,d,.09,0,.31,0);vs.push({...a,h:[a.h[0],.22,a.h[2]],y:.225})}if(l)vs.push(hop(mDem,w-.012,.5,.27,.11,0,.62,-d/2+.135));for(const n of t===2?[-1,1]:t?[t]:[]){const a=hop(mDem,.2,.52,d,.09,n*(w/2+.1),.37,0);vs.push({...a,h:[a.h[0],.31,a.h[2]],y:.32});hop(mGo,.14,.1,d-.08,.02,n*(w/2+.1),.07,0)}
  g.position.set(x,0,z);ghe.add(g);khoi.push({g,x,z,vs,i})})}
function capVa(){va=[];for(const k of khoi)for(const v of k.vs)va.push([k.g.position.x+v.m.position.x,v.y??v.m.position.y,k.g.position.z+v.m.position.z,...v.h,v.r])}
dungGhe();

/* ---------- Tấm vải: lưới hạt, ràng buộc khoảng cách, va chạm với ghế ---------- */
const CW=5.15,CH=3.1,NX=NHO?74:96,NY=NHO?42:54,N=NX*NY,P=new Float32Array(N*3),Q=new Float32Array(N*3),im=new Float32Array(N).fill(1),NV=new Float32Array(N*3);const dx=CW/(NX-1),dy=CH/(NY-1);
/* mỗi dáng ghế có một tấm áo cắt riêng: hệ số dài, rộng so với tấm rèm */
const CO=[[.88,.905],[.72,.905],[.55,.905]],MEP=[[-1.36,1.11],[-1.36,1.11],[-1.36,1.11]];let sx=1,sy=1;const cA=[],cB=[],cL=[],cX=[],cY=[],cK=[];const noi=(a,b,l,k)=>{cA.push(a);cB.push(b);cL.push(l);cX.push(Math.abs(b%NX-a%NX)*dx);cY.push(Math.abs((b/NX|0)-(a/NX|0))*dy);cK.push(k)};
for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*NX+i;if(i<NX-1)noi(a,a+1,dx,1);if(j<NY-1)noi(a,a+NX,dy,1);if(i<NX-1&&j<NY-1){const d=Math.hypot(dx,dy);noi(a,a+NX+1,d,.32);noi(a+1,a+NX,d,.32)}if(i<NX-2)noi(a,a+2,dx*2,.035);if(j<NY-2)noi(a,a+NX*2,dy*2,j>NY-7||j<5?.16:.06)}
const A=new Uint16Array(cA),B=new Uint16Array(cB),L=new Float32Array(cL),K=new Float32Array(cK),nc=A.length;const coGian=(a,b)=>{if(a===sx&&b===sy)return;sx=a;sy=b;for(let i=0;i<nc;i++)L[i]=Math.hypot(cX[i]*a,cY[i]*b)};
const YT=3.35,ZC=1.55;
/* mốc giữ hai mép: rèm -> nhấc cao -> thả */
const mep=(u,j,k,o)=>{const x=(u-.5)*CW;if(!j){const a=em(kep(k*1.15));o[0]=x*tron(.92,.84*CO[dang][0],a);o[1]=tron(YT,2.8,a)+Math.sin(a*Math.PI)*.35+a*Math.cos(u*88)*.05;o[0]+=a*0;o[2]=tron(ZC,MEP[dang][0],a)+(1-a)*Math.sin(u*62)*.06}else{const a=em(kep(k*1.25-.1));o[0]=x*tron(.92,.84*CO[dang][0],a);o[1]=tron(YT-CH*.985,2.7,a)+a*Math.cos(u*88)*.05;o[0]+=a*0;o[2]=tron(ZC,MEP[dang][1],a)+Math.sin(a*Math.PI)*.95}return o};
{const o=[];for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=(j*NX+i)*3;mep(i/(NX-1),0,0,o);P[a]=Q[a]=o[0];P[a+1]=Q[a+1]=YT-j*dy*.985;P[a+2]=Q[a+2]=o[2]*1+Math.sin(i/(NX-1)*62)*.05}}
let nam=0;const MS=NHO?.5:.42;let giu=[1,0],ghim=[1,0],keoI=-1,keoP=new THREE.Vector3(),keo0=new THREE.Vector3(),t=0,yen=0;const o=[0,0,0];
function buoc(h,muc,gio){const g=-9.8*h*h,vm=nam>1.1?.955:.991;
 for(let i=0;i<N;i++){if(im[i]===0)continue;const a=i*3;let vx=(P[a]-Q[a])*vm,vy=(P[a+1]-Q[a+1])*vm,vz=(P[a+2]-Q[a+2])*vm;const n0=NV[a],n1=NV[a+1],n2=NV[a+2],vn=(vx*n0+vy*n1+vz*n2)*.045;vx-=vn*n0;vy-=vn*n1;vz-=vn*n2;Q[a]=P[a];Q[a+1]=P[a+1];Q[a+2]=P[a+2];P[a]+=vx;P[a+1]+=vy+g;P[a+2]+=vz+(gio?Math.sin(t*1.25+P[a]*1.6+P[a+1]*.7)*gio*h*h:0)}
 for(let s=0;s<(NHO?8:11);s++){for(let c=0;c<nc;c++){const a=A[c]*3,b=B[c]*3,x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],d=Math.sqrt(x*x+y*y+z*z)||1e-6,ia=im[A[c]],ib=im[B[c]],w=ia+ib;if(!w)continue;const k=(d-L[c])/d*K[c]/w,q=k*ia,r=k*ib;P[a]+=x*q;P[a+1]+=y*q;P[a+2]+=z*q;P[b]-=x*r;P[b+1]-=y*r;P[b+2]-=z*r}
  if((s%4===2||s===(NHO?7:10))&&!veRem)vaCham()}
 /* rèm cuối trang: gỡ khỏi ghế rồi về đúng chỗ treo để chữ không méo */
 if(veRem>.001)for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=(j*NX+i)*3,k=veRem*.05;mep(i/(NX-1),0,0,o1);const d0=(o1[0]-P[a])*k,d1=(YT-j*dy*.985-P[a+1])*k,d2=(o1[2]-P[a+2])*k;P[a]+=d0;P[a+1]+=d1;P[a+2]+=d2;Q[a]+=d0*.8;Q[a+1]+=d1*.8;Q[a+2]+=d2*.8}}
let veRem=0;
function vaCham(){for(let i=0;i<N;i++){if(im[i]===0)continue;const a=i*3;let x=P[a],y=P[a+1],z=P[a+2];if(y<DAY){y=DAY;Q[a]+=(x-Q[a])*.6;Q[a+2]+=(z-Q[a+2])*.6}
 if(y<1.1)for(let c=0;c<va.length;c++){const v=va[c],px=x-v[0],py=y-v[1],pz=z-v[2],r=v[6],ax=Math.abs(px)-v[3]+r,ay=Math.abs(py)-v[4]+r,az=Math.abs(pz)-v[5]+r;const m=r+DAY;if(ax>m||ay>m||az>m)continue;let ox=ax>0?ax:0,oy=ay>0?ay:0,oz=az>0?az:0,d=Math.sqrt(ox*ox+oy*oy+oz*oz),nx,ny,nz,s;if(d>1e-6){s=d-r;if(s>DAY)continue;nx=ox/d*Math.sign(px);ny=oy/d*Math.sign(py);nz=oz/d*Math.sign(pz)}else{nx=ny=nz=0;if(ay>ax&&ay>az){ny=Math.sign(py)||1;s=ay-r}else if(ax>az){nx=Math.sign(px);s=ax-r}else{nz=Math.sign(pz);s=az-r}}
  const e=DAY-s;x+=nx*e;y+=ny*e;z+=nz*e;Q[a]+=(x-Q[a])*MS;Q[a+1]+=(y-Q[a+1])*MS;Q[a+2]+=(z-Q[a+2])*MS}
 P[a]=x;P[a+1]=y;P[a+2]=z}}
/* lưới vẽ dày gấp đôi, nội suy Catmull-Rom */
const MX=NX*2-1,MY=NY*2-1,G=new THREE.BufferGeometry(),VP=new Float32Array(MX*MY*3),VN=new Float32Array(MX*MY*3),VC=new Float32Array(MX*MY*3).fill(1),UV=new Float32Array(MX*MY*2),ID=[];
for(let j=0;j<MY;j++)for(let i=0;i<MX;i++){const a=j*MX+i;UV[a*2]=i/(MX-1);UV[a*2+1]=1-j/(MY-1);if(i<MX-1&&j<MY-1)ID.push(a,a+MX,a+1,a+1,a+MX,a+MX+1)}
G.setAttribute('position',new THREE.BufferAttribute(VP,3).setUsage(THREE.DynamicDrawUsage));G.setAttribute('normal',new THREE.BufferAttribute(VN,3).setUsage(THREE.DynamicDrawUsage));G.setAttribute('color',new THREE.BufferAttribute(VC,3).setUsage(THREE.DynamicDrawUsage));G.setAttribute('uv',new THREE.BufferAttribute(UV,2));G.setIndex(ID);G.boundingSphere=new THREE.Sphere(new THREE.Vector3(),20);
const cr=(a,b,c,d)=>(-a+9*b+9*c-d)/16;
function luoi(){for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=(j*NX+i)*3,b=(j*2*MX+i*2)*3;VP[b]=P[a];VP[b+1]=P[a+1];VP[b+2]=P[a+2]}
 for(let j=0;j<MY;j+=2)for(let i=1;i<MX;i+=2){const b=(j*MX+i)*3,l=i>1?9:3,r=i<MX-2?9:3;for(let k=0;k<3;k++)VP[b+k]=cr(VP[b+k-l],VP[b+k-3],VP[b+k+3],VP[b+k+r])}
 const S=MX*3;for(let j=1;j<MY;j+=2)for(let i=0;i<MX;i++){const b=(j*MX+i)*3,l=j>1?S*3:S,r=j<MY-2?S*3:S;for(let k=0;k<3;k++)VP[b+k]=cr(VP[b+k-l],VP[b+k-S],VP[b+k+S],VP[b+k+r])}
 for(let j=0;j<MY;j++)for(let i=0;i<MX;i++){const b=(j*MX+i)*3,l=i?3:0,r=i<MX-1?3:0,u=j?S:0,d=j<MY-1?S:0;const ax=VP[b+r]-VP[b-l],ay=VP[b+r+1]-VP[b-l+1],az=VP[b+r+2]-VP[b-l+2],bx=VP[b+d]-VP[b-u],by=VP[b+d+1]-VP[b-u+1],bz=VP[b+d+2]-VP[b-u+2];if(VP[b+1]<.014)VP[b+1]=.014;let nx=by*az-bz*ay,ny=bz*ax-bx*az,nz=bx*ay-by*ax;const q=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);nx*=q;ny*=q;nz*=q;VN[b]=nx;VN[b+1]=ny;VN[b+2]=nz;
  /* chỗ lõm của nếp tối hơn */
  const e=6,l2=i>1?e:0,r2=i<MX-2?e:0,u2=j>1?S*2:0,d2=j<MY-2?S*2:0;const lx=VP[b+r2]+VP[b-l2]+VP[b+d2]+VP[b-u2]-4*VP[b],ly=VP[b+r2+1]+VP[b-l2+1]+VP[b+d2+1]+VP[b-u2+1]-4*VP[b+1],lz=VP[b+r2+2]+VP[b-l2+2]+VP[b+d2+2]+VP[b-u2+2]-4*VP[b+2];const c=kep(1-(lx*nx+ly*ny+lz*nz)*8,.5,1.1);VC[b]=VC[b+1]=VC[b+2]=c}
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=(j*NX+i)*3,b=(j*2*MX+i*2)*3;NV[a]=VN[b];NV[a+1]=VN[b+1];NV[a+2]=VN[b+2]}
 G.attributes.position.needsUpdate=G.attributes.normal.needsUpdate=G.attributes.color.needsUpdate=true}
/* chữ in trên vải */
const tranh=document.createElement('canvas');tranh.width=2048;tranh.height=Math.round(2048*CH/CW);const tx=new THREE.CanvasTexture(tranh);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=16;
const may_=(g,m,w,h,v)=>{/* đường may quanh mép */g.strokeStyle=v===3?'#8d774f':v===4?'#6c6d73':'#ffffff55';g.lineWidth=2.5;g.setLineDash([11,8]);g.strokeRect(.04*m,.04*m,w-.08*m,h-.08*m);g.setLineDash([])};
function in_(ds,mau,v,len=0){const g=tranh.getContext('2d'),w=tranh.width,h=tranh.height,m=w/CW;g.fillStyle=mau;g.fillRect(0,0,w,h);may_(g,m,w,h,v);if(!ds)return void(tx.needsUpdate=true);if(ds===TREN){/* chữ đặt lại cho đúng lưng tựa và mặt trước đệm */g.fillStyle=v===3?'#2a2b30':'#f3f0e6';g.textAlign='center';for(const [c,y,f] of ds){g.font=`900 ${f*m}px Darker`;try{g.letterSpacing=-f*m*.045+'px'}catch(e){}g.fillText(c,w/2,(y/CO[0][1]+f*.25)*m)}tx.needsUpdate=true;return}const rong=(NHO?(len?1.08:1.2):Math.min(3.72,2.46*innerWidth/innerHeight))/.92*m,sang=v===3?'#2a2b30':'#f3f0e6';g.fillStyle=sang;g.textAlign='left';let f=300;g.font=`900 ${f}px Darker`;try{g.letterSpacing='-14px'}catch(e){}const k=Math.max(...ds.map(s=>g.measureText(s).width));f=Math.min(f*rong/k,(NHO?.565:1.0)*m)*(NHO?1:Math.min(1,1.73*innerHeight/innerWidth));g.font=`900 ${f}px Darker`;try{g.letterSpacing=-f*.047+'px'}catch(e){}const cao=f*.76,y0=(YT-1.72-len)*m-cao*ds.length/2+f*.56,x0=w/2-Math.max(...ds.map(s=>g.measureText(s).width))/2;ds.forEach((s,i)=>g.fillText(s,x0,y0+i*cao));tx.needsUpdate=true}
const TREN=[['Để vải',1.62,.6],['tự xếp nếp',2.32,.86]];const CHU1=()=>NHO?['Để vải','tự xếp','nếp']:['Để vải','tự xếp nếp'],CHU2=()=>NHO?['Giặt xong,','phủ lại,','nếp khác']:['Giặt xong, phủ lại,','nếp khác'];
moc.repeat.set(34,26);const mVai=new THREE.MeshPhysicalMaterial({map:tx,vertexColors:true,roughness:.86,side:THREE.DoubleSide,bumpMap:moc,bumpScale:1.1,sheen:.22,sheenRoughness:.8,sheenColor:new THREE.Color('#8ea2e6')});
/* mặt trái vải: chữ in chỉ hằn mờ */
const uNen={value:new THREE.Color()};mVai.onBeforeCompile=s=>{s.uniforms.uNen=uNen;s.fragmentShader='uniform vec3 uNen;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nif(!gl_FrontFacing)diffuseColor.rgb=mix(diffuseColor.rgb,uNen,.86);')};
const vaiM=new THREE.Mesh(G,mVai);vaiM.castShadow=vaiM.receiveShadow=true;vaiM.frustumCulled=false;canh.add(vaiM);
let inDang='';function chuyenIn(loai){const k=loai+vai;if(k===inDang)return;inDang=k;uNen.value.set(VAI[vai][1]);in_(loai==='1'?CHU1():loai==='3'?TREN:loai==='2'?CHU2():null,VAI[vai][1],vai,loai==='2'?(NHO?.5:.34):0);mVai.sheenColor.set(VAI[vai][1]).lerp(new THREE.Color('#fff'),.4);document.documentElement.style.setProperty('--nen',VAI[vai][2]);nenM.set(VAI[vai][2])}
chuyenIn('1');
/* vạch 60 cm trên sàn */
const vach=new THREE.Group();canh.add(vach);const mv=new THREE.MeshBasicMaterial({color:'#10131f',transparent:true,opacity:0,depthTest:false}),mv2=new THREE.MeshBasicMaterial({color:'#f3f0e6',transparent:true,opacity:0,depthTest:false});
function dungVach(){vach.traverse(q=>q.geometry?.dispose());vach.clear();let x0=9,x1=-9,z0=9,z1=-9;for(const v of va){x0=Math.min(x0,v[0]-v[3]);x1=Math.max(x1,v[0]+v[3]);z0=Math.min(z0,v[2]-v[5]);z1=Math.max(z1,v[2]+v[5])}x0-=.6;x1+=.6;z0-=.6;z1+=.6;const th=(a,b,c,d)=>{const L0=Math.hypot(c-a,d-b),n=Math.round(L0/.16);for(let i=0;i<n;i++){const k=(i+.5)/n,m=new THREE.Mesh(new THREE.PlaneGeometry(a===c?.022:.09,a===c?.09:.022),mv);m.rotation.x=-Math.PI/2;m.position.set(tron(a,c,k),.006,tron(b,d,k));vach.add(m)}};th(x0,z0,x1,z0);th(x1,z0,x1,z1);th(x1,z1,x0,z1);th(x0,z1,x0,z0);
 const net=(w,d,x,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mv2);m.rotation.x=-Math.PI/2;m.position.set(x,.007,z);vach.add(m)},a0=x0+.6,a1=x1-.6,b0=z0+.6,b1=z1-.6;net(a1-a0,.03,(a0+a1)/2,b0);net(a1-a0,.03,(a0+a1)/2,b1);net(.03,b1-b0,a0,(b0+b1)/2);net(.03,b1-b0,a1,(b0+b1)/2);
 const ten=(x,z,doc)=>{net(doc?.03:.6,doc?.6:.03,x,z);for(const s of [-1,1]){const t=new THREE.Mesh(new THREE.CircleGeometry(.075,3),mv2);t.rotation.set(-Math.PI/2,0,doc?-s*Math.PI/2:(s>0?0:Math.PI));t.position.set(x+(doc?0:s*.24),.007,z+(doc?s*.24:0));vach.add(t)}};
 const c=document.createElement('canvas');c.width=512;c.height=176;const g=c.getContext('2d');g.fillStyle='#10131f';g.fillRect(0,0,512,176);g.fillStyle='#f3f0e6';g.font='900 150px Darker';g.textAlign='center';g.fillText('60 cm',256,122);const mt=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,opacity:0,depthTest:false});mt.map.colorSpace=THREE.SRGBColorSpace;
 const the=(x,z)=>{const l=new THREE.Mesh(new THREE.PlaneGeometry(NHO?.72:.58,NHO?.25:.2),mt);l.rotation.x=-Math.PI/2;l.position.set(x,.008,z);vach.add(l)},gx=(a0+a1)/2,gz=(b0+b1)/2;ten(gx,z1-.3,1);the(gx+(NHO?.5:.42),z1-.3);ten(x0+.3,gz,0);the(x0+.3,gz-.24);vach.userData.l=mt;vach.children.forEach(q=>q.renderOrder=5)}

/* ---------- Kịch bản theo cuộn ---------- */
let yCu=0,S={},may=[],daTha=0,mucV=0;const goc=e=>e.getBoundingClientRect().top+scrollY;
function do_(){W=innerWidth;H=innerHeight;NHO=W<761;const c=$('#gl');R.setPixelRatio(Math.min(devicePixelRatio||1,NHO?1.6:1.5));R.setSize(W,c.clientHeight||H,false);cam.aspect=W/(c.clientHeight||H);cam.updateProjectionMatrix();const y=s=>goc($(s));S={b1:y('#phu'),b2:y('.b2'),b3:y('.b3'),thu:y('#thu'),thuC:y('#thu')+$('#thu').offsetHeight-H,do:y('#do'),ket:y('#ket'),cuoi:document.documentElement.scrollHeight-H};
 const m=NHO,af=Math.max(1,1.6/cam.aspect),/* chân trang đẩy nút lên: hạ máy quay để chữ trên rèm không nằm sau nút */ha=Math.max(0,(document.querySelector('footer').offsetHeight+150)/2/H*.536*((m?6.65:Math.min(6.5,ZC+4.5/(.536*cam.aspect)))-ZC)-(m?.43:.34)),xaRem=m?6.65:Math.min(6.5,ZC+4.5/(.536*cam.aspect));may=[[0,[0,1.72,xaRem],[0,1.72,0]],[H*.25,[0,1.72,xaRem],[0,1.72,0]],[S.b1-H*.1,m?[1.8,1.9,15.6]:[1.6,1.3,8.5*af],m?[0,.75,0]:[-1.5,1.05,0]],[S.b1+H*.7,m?[2.3,2.1,15.4]:[1.9,1.4,7.3*af],m?[0,.9,0]:[-1.35,1,0]],[S.b2-H*.05,m?[-1.9,2.3,15.4]:[-1.5,1.6,6.6*af],m?[0,.8,0]:[.95,.85,0]],[S.b2+H*.75,m?[-2.5,2.2,14.6]:[-2,1.4,5.9*af],m?[0,.75,0]:[.85,.75,0]],[S.b3+H*.05,m?[-2.1,1.1,5]:[-2.3,1.15,3.4],m?[-.3,.75,.2]:[-.2,.78,.1]],[S.b3+H*.85,m?[1.9,1,4.8]:[2.1,1.05,3.2],m?[.2,.75,.2]:[.15,.78,.1]],[S.thu-H*.05,m?[3.15,3.55,16.3]:[2,1.9*af,5.6*af],m?[0,.05,.2]:[0,.4,.1]],[S.thuC,m?[3.15,3.55,16.3]:[2,1.9*af,5.6*af],m?[0,.05,.2]:[0,.4,.1]],[S.do+H*.05,m?[0,19.6,2.6]:[-1.62,10.2*af,1.3],m?[0,0,2.1]:[-1.62,0,.12]],[S.do+H*1.15,m?[0,19.6,2.6]:[-1.62,10.2*af,1.3],m?[0,0,2.1]:[-1.62,0,.12]],[S.ket+H*.35,[0,1.72,xaRem],[0,1.72,0]],[S.cuoi,[0,1.72-ha,xaRem],[0,1.72-ha,0]]]}
const vt=[new THREE.Vector3(),new THREE.Vector3()],cp=new THREE.Vector3(),ct=new THREE.Vector3();let camD=0;
const moC=$('.mo-c'),bang=$('#form'),tua=$('.thu h2'),dau=$('header');const chus=[...document.querySelectorAll('.b,.do')].map(e=>{const c=e.querySelector('.chu');return[e,c]});function chuHien(){for(const [e,c] of chus){const q=e.getBoundingClientRect(),p=-q.top/H,h=q.height/H-1,st=parseFloat(getComputedStyle(c).top)/H||0;let v=em((p+st+(e.classList.contains('b3')?.05:.3))/.16)*(1-em((p-(q.height-c.offsetHeight)/H+st+.16)/.14));if(e.classList.contains('b2'))v*=em(kep((nam-.7)/.45));c.style.opacity=v;c.style.visibility=v<.01?'hidden':'visible'}tua.style.opacity=em((.14-bang.parentElement.getBoundingClientRect().top/H)/.12)*(1-em((scrollY-S.thuC+H*.08)/(H*.16)));{const y=scrollY;if(Math.abs(y-yCu)>5){dau.classList.toggle('an',y>yCu&&y>H*.3);yCu=y}}dau.classList.toggle('toi',mucV>.25);{const o=1-em(scrollY/H/.09);moC.style.opacity=o;moC.style.visibility=o<.02?'hidden':'visible'}const f=1-em((scrollY-S.thuC+H*.08)/(H*.16));bang.style.opacity=f;bang.style.pointerEvents=f<.3?'none':''}
function mayQuay(y,dt){let i=1;while(i<may.length-1&&may[i][0]<y)i++;const a=may[i-1],b=may[i],k=em((y-a[0])/(b[0]-a[0]||1));vt[0].fromArray(a[1]).lerp(cp.fromArray(b[1]).clone(),k);vt[1].fromArray(a[2]).lerp(ct.fromArray(b[2]).clone(),k);const e=!camD||it?1:1-Math.exp(-dt*7);camD=1;cam.position.lerp(vt[0],e);nhin.lerp(vt[1],e);cam.lookAt(nhin)}
const nhin=new THREE.Vector3(0,1.72,0);
let thaLai=0,dangCho=-1,daKeo=false;doi=()=>{daKeo=false;thaLai=1.3;dangCho=dang};$('#tha').onclick=()=>{daKeo=false;thaLai=1.05;dangCho=-1};
let roi=false,cho=.14;const o1=[0,0,0],o2=[0,0,0];
function cang(){mucV=1;coGian(...CO[dang]);for(let i=0;i<NX;i++){mep(i/(NX-1),0,1,o1);mep(i/(NX-1),1,1,o2);for(let j=0;j<NY;j++){const v=j/(NY-1),a=(j*NX+i)*3;P[a]=Q[a]=tron(o1[0],o2[0],v);P[a+1]=Q[a+1]=tron(o1[1],o2[1],v)-Math.sin(v*Math.PI)*.95;P[a+2]=Q[a+2]=tron(o1[2],o2[2],v)}}}
/* cả hai mép phải tới nơi mới được thả, thiếu một mép là vải rơi ra sau ghế */
function lech(){let m=0;for(const j of [0,1])for(let i=0;i<NX;i+=8){mep(i/(NX-1),j,1,o1);const a=((j?NY-1:0)*NX+i)*3;m=Math.max(m,Math.hypot(P[a]-o1[0],P[a+1]-o1[1],P[a+2]-o1[2]))}return m}
const tren=()=>{let c=0;for(let i=0;i<N;i++)if(P[i*3+1]>.35)c++;return c/N};
function capNhat(dt){const y=scrollY;t+=dt;
 /* muc: 0 rèm, 1 nhấc cao; tha: đã buông */
 const a0=H*.3,a1=S.b1-H*.12,th0=S.b2-H*.1,k0=S.ket-H*.75,k1=S.ket+H*.15;let muc,tha=false;
 if(y<th0)muc=kep((y-a0)/(a1-a0));else if(y<k0){tha=true;muc=1}else muc=1-kep((y-k0-H*.12)/(k1-k0-H*.12));
 if(thaLai>0){thaLai-=dt;if(tha){tha=false;muc=1}if(dangCho>=0&&thaLai<.8){dungGhe();dangCho=-1}}
 /* nhảy thẳng tới giữa trang: dựng sẵn tấm vải đang căng trên cao rồi mới thả */
 if(tha&&!roi){if(mucV<.5||mucV<.98&&y>S.b2+H*.5)cang();if(mucV<.98||lech()>.22){tha=false;muc=1;daTha=0}else if((cho-=dt)>0)tha=false;else roi=true}else if(!tha)roi=false;if(!roi&&mucV<.98)cho=dang?.4:.14;
 if(tha)daTha=.75;else if(daTha>0){muc=1;daTha-=dt}if(tha)mucV=1;else{const d=muc-mucV,m=dt*(it?8:y>th0?2:1.15);mucV+=kep(d,-m,m)}muc=mucV;
 {const c=muc>.6||tha?CO[dang]:[1,1],b=it?1:dt*.9;coGian(sx+kep(c[0]-sx,-b,b),sy+kep(c[1]-sy,-b,b))}
 const trong=y<S.thu-H*.6;if(tha||muc>.8||y>k0){chuyenIn(y>k0+H*.1&&muc>.4||y>k1?'2':trong?(y>S.b1-H*.15?'3':'1'):'0')}
 if(y<a1&&inDang[0]!=='1')chuyenIn('1');
 /* khối ghế trượt vào nhau khi vải đang ở trên cao */
 const gh=it?1:em(kep((y-(S.b1+H*.02))/(H*.62)));khoi.forEach((k,i)=>{const e=1-gh;k.g.position.set(k.x+(i-1)*.36*e,0,k.z+(i===1?.35:-.1)*e);});capVa();
 /* giữ mép */
 const muon=[tha?0:1,(!tha&&muc>.02)?1:0],spd=dt*5.2;
 for(let r=0;r<2;r++){const j=r?NY-1:0;for(let i=0;i<NX;i++){const n=j*NX+i,a=n*3,g=muon[r]&&(i%(r?2:1)===0||i===NX-1);if(!g){im[n]=1;continue}im[n]=0;mep(i/(NX-1),r,muc,o);const ex=o[0]-P[a],ey=o[1]-P[a+1],ez=o[2]-P[a+2],d=Math.hypot(ex,ey,ez)||1e-6,s=Math.min(1,Math.max(.12,spd/d*(1+d)));Q[a]=P[a];Q[a+1]=P[a+1];Q[a+2]=P[a+2];P[a]+=ex*s;P[a+1]+=ey*s;P[a+2]+=ez*s}}
 if(keoI>=0){const a=keoI*3;im[keoI]=0;/* tay chỉ kéo được trong tầm, kéo giật quá thì vải thắt nút */{const dx=keoP.x-keo0.x,dy=keoP.y-keo0.y,dz=keoP.z-keo0.z,l=Math.hypot(dx,dy,dz);if(l>1.15){const k=1.15/l;keoP.set(keo0.x+dx*k,keo0.y+dy*k,keo0.z+dz*k)}}Q[a]=P[a];Q[a+1]=P[a+1];Q[a+2]=P[a+2];const lx=keoP.x-P[a],ly=Math.max(.05,keoP.y)-P[a+1],lz=keoP.z-P[a+2],e=Math.min(1-Math.exp(-dt*16),dt*3.2/(Math.hypot(lx,ly,lz)||1));P[a]+=lx*e;P[a+1]+=ly*e;P[a+2]+=lz*e}
 /* mạnh lúc mới về, nhả dần để rèm còn đung đưa */if(y>k0&&!tha&&muc<.9){remT+=dt;veRem=remT<1.6?1:Math.max(.12,1-(remT-1.6)*.9)}else{veRem=0;remT=0}
 const rem=!tha&&muc<.05;if(rem&&dc>0){dc*=.92}
 mv.opacity+=((y>S.do-H*.35&&y<S.do+H*1.2?1:0)-mv.opacity)*(1-Math.exp(-dt*6));if(vach.userData.l)vach.userData.l.opacity=mv.opacity;mv2.opacity=mv.opacity;vach.visible=mv.opacity>.01;if(vach.visible&&vach.userData.d!==dang+'/'+khoi.length+gh){vach.userData.d=dang+'/'+khoi.length+gh;dungVach()}
 nen.lerp(nenM,1-Math.exp(-dt*5));mNen.color.copy(nen);canh.background=nen;return{rem,tha}}
let dc=0,remT=0;
/* chuột: đẩy rèm ở đầu trang, cầm kéo vải ở phần thử */
const tia=new THREE.Raycaster(),chuot=new THREE.Vector2(9,9),mp=new THREE.Plane(),vv=new THREE.Vector3();let mx=0,my=0;
addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;chuot.set(mx/W*2-1,1-my/H*2);if(keoI>=0){tia.setFromCamera(chuot,cam);tia.ray.intersectPlane(mp,keoP)}},{passive:true});
function cham(e){if(e.target.closest('a,button,label,form,header'))return;const y=scrollY;if(y<S.thu-H*.5||y>S.thuC+H*.4)return;chuot.set(e.clientX/W*2-1,1-e.clientY/H*2);let b=e.pointerType==='touch'?.05:.075,k=-1;const xa=cam.position.length();for(let i=0;i<N;i++){vv.set(P[i*3],P[i*3+1],P[i*3+2]);const z=cam.position.distanceTo(vv);vv.project(cam);const d=Math.hypot((vv.x-chuot.x)*W/H,vv.y-chuot.y)+(z-xa)*.012;if(d<b+.09&&(k<0||d<b)){b=d;k=i}}if(k<0)return;keoI=k;daKeo=true;keoP.set(P[k*3],P[k*3+1],P[k*3+2]);keo0.copy(keoP);cam.getWorldDirection(vv);mp.setFromNormalAndCoplanarPoint(vv.negate(),keoP);document.body.style.cursor='grabbing';if(e.pointerType==='touch')e.preventDefault()}
addEventListener('pointerdown',cham);for(const k of ['pointerup','pointercancel'])addEventListener(k,()=>{if(keoI>=0){im[keoI]=1;keoI=-1;document.body.style.cursor=''}});
addEventListener('touchmove',e=>{if(keoI>=0&&e.cancelable)e.preventDefault()},{passive:false});
function dayRem(){if(chuot.x>2)return;tia.setFromCamera(chuot,cam);mp.set(vv.set(0,0,1),-ZC);if(!tia.ray.intersectPlane(mp,keoP))return;for(let i=0;i<N;i++){const a=i*3,x=P[a]-keoP.x,y=P[a+1]-keoP.y,d=x*x+y*y;if(d<.3)P[a+2]-=.0065*(1-d/.3)}}
let luc=0,du=0,dem=0;const HB=NHO?1/72:1/90;
function khung(ms){const dt=Math.min(.034,(ms-luc)/1000||.016);luc=ms;const q=capNhat(dt);mayQuay(scrollY,dt);du=it?HB*(NHO?9:14):Math.min(du+dt,.036);nam=q.tha&&keoI<0?nam+dt*(it?4:1):0;/* vải lỡ trượt khỏi ghế thì tự nhấc lên phủ lại */if(nam>1.3&&!daKeo&&tren()<.24){cang();thaLai=.5;dangCho=-1;nam=0}const ngu=nam>3;while(du>=HB&&!ngu){if(q.rem&&!it)dayRem();buoc(HB,0,q.rem&&!it?1.5:0);du-=HB}if(ngu)du=0;else luoi();chuHien();R.render(canh,cam);requestAnimationFrame(khung)}
window.__vai=()=>{let c=0,z=0,lz=0;for(let i=0;i<N;i++){if(P[i*3+1]>.35)c++;z+=P[i*3+2];lz=Math.max(lz,Math.abs(P[i*3+2]-ZC))}return{cao:+(c/N).toFixed(3),z:+(z/N).toFixed(2),lz:+lz.toFixed(2),mucV:+mucV.toFixed(2),nam:+nam.toFixed(1)}};
do_();capVa();let w0=W;addEventListener('resize',()=>{if(innerWidth!==w0||innerWidth>760){w0=innerWidth;do_()}});
/* cho vải lắng trước khi hiện */
for(let i=0;i<70;i++){capNhat(HB);buoc(HB,0,0)}luoi();R.compile(canh,cam);requestAnimationFrame(khung)}
