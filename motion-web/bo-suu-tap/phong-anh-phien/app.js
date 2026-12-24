(()=>{'use strict';
const $=s=>document.querySelector(s),kep=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),em=x=>{x=kep(x);return x*x*(3-2*x)},so=n=>n.toFixed(1).replace('.',',');
const it=matchMedia('(prefers-reduced-motion:reduce)').matches;
const PHIM=[
 {f:'chan-dung',t:'Julia Jackson',g:'Julia Margaret Cameron, 1867',l:'The Met, New York',w:1100,h:1480,y:.36},
 {f:'hoa',t:'Cành dâm bụt',g:'Adolphe Braun, khoảng 1854',l:'The Met, New York',w:900,h:791,y:.45},
 {f:'qua',t:'Tĩnh vật trái cây',g:'Roger Fenton, 1860',l:'The Met, New York',w:870,h:694,y:.5},
 {f:'thuy-tinh',t:'Đồ thủy tinh',g:'William Henry Fox Talbot, trước 6/1844, in từ âm bản giấy',l:'The Met, New York',w:806,h:689,y:.5},
 {f:'gac-mai',t:'Gác mái Kelmscott',g:'Frederick H. Evans, 1897',l:'Thư viện Quốc hội Mỹ',w:794,h:593,y:.5}];

/* Một tờ giấy ảnh trong khay: vùng tối hiện trước, vùng sáng hiện sau, có chất lỏng phủ trên. */
const VS='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const FS=`precision highp float;varying vec2 v;uniform sampler2D anh,chu,lo;uniform vec2 kt;uniform vec4 o;uniform float t,hien,chieu,che,sang,phong,song;uniform vec2 que;uniform vec3 gon[6];
float r(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(r(i),r(i+vec2(1,0)),f.x),mix(r(i+vec2(0,1)),r(i+vec2(1,1)),f.x),f.y);}
float nuoc(vec2 q){float h=sin(q.x*7.+t*.9+n(q*3.+t*.2)*3.)*.5+sin(q.y*9.-t*.7+n(q*2.5-t*.15)*4.)*.5;
 for(int i=0;i<6;i++){float a=gon[i].z;if(a<2.6){float d=distance(q,gon[i].xy);h+=sin((d-a*.42)*46.)*exp(-pow((d-a*.42)*9.,2.))*exp(-a*1.5)*2.;}}return h;}
void main(){vec2 u=vec2(v.x,1.-v.y),q=vec2(u.x*kt.x/kt.y,u.y);
 float e=.006,h=nuoc(q);vec2 g=vec2(nuoc(q+vec2(e,0.))-h,nuoc(q+vec2(0.,e))-h)/e;
 vec2 w=u+g*.00042*song*vec2(kt.y/kt.x,1.);
 vec2 a=(w-o.xy)/o.zw;float ngoai=max(max(1.-smoothstep(0.,.3,a.x),(1.-smoothstep(0.,.12,a.y))*step(0.,o.y)),smoothstep(.78,1.,a.y));
 float D=1.-texture2D(anh,clamp(a,0.002,.998)).r;D=smoothstep(.04,.93,D);D=mix(D,.985-.05*n(q*1.7),chieu<0.?ngoai:0.);
 float c=texture2D(chu,u+(w-u)*.3).a;
 float mat=D;
 if(chieu>=0.){float E=texture2D(lo,u).r*2.;mat=E<.012?0.:clamp(D+log2(max(E,.02))*.3,0.,1.);mat*=smoothstep(.0,.22,E);}
 mat*=1.-c;
 float loang=(n(q*2.3+3.)-.5)*.24+(n(q*9.)-.5)*.07;
 float k=clamp((hien*1.55-(1.-mat)*.62+loang)/.62,0.,1.);k=k*k*(3.-2.*k);
 float d=mat*k;if(hien>=1.&&chieu>=0.)d=mat;
 d+=(r(gl_FragCoord.xy)-.5)*.05*d;
 vec3 do_=mix(vec3(1.,.185,.11),vec3(.032,.006,.005),pow(d,.82));
 vec3 tr=mix(vec3(.985,.975,.955),vec3(.055,.052,.05),pow(d,.9));
 vec2 dd=vec2(.72,.08)-u;float quang=1.18-.62*dot(dd,dd);
 vec3 m=mix(do_*quang,tr,sang);
 float bong=pow(clamp(1.-abs(dot(normalize(vec3(g*.1,1.)),normalize(vec3(.34,.5,.8)))-.985)*26.,0.,1.),5.);
 m+=vec3(1.,.36,.25)*bong*.22*song*(1.-sang);
 if(chieu>0.){float bk=distance(q,que*vec2(kt.x/kt.y,1.));float tay=mix(1.,smoothstep(.075,.15,bk),che);
  float ax=abs(q.x-que.x*kt.x/kt.y);if(u.y>que.y)tay*=mix(1.,smoothstep(.002,.007,ax),che);
  m=mix(m,vec3(1.,.93,.8)*(pow(D,1.35)*.95+.03)*tay+vec3(.09,.008,.004),chieu);}
 gl_FragColor=vec4(m,1.);}`;
class To{constructor(c){this.c=c;const g=this.g=c.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});if(!g)throw 0;
  const sh=(k,s)=>{const x=g.createShader(k);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));return x},p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,VS));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(p);g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const l=g.getAttribLocation(p,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
  this.u={};for(const k of ['anh','chu','lo','kt','o','t','hien','chieu','che','sang','song','que','gon'])this.u[k]=g.getUniformLocation(p,k);
  g.uniform1i(this.u.anh,0);g.uniform1i(this.u.chu,1);g.uniform1i(this.u.lo,2);this.gon=new Float32Array(18).fill(9);this.i=0;
  for(let i=0;i<3;i++){g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,g.createTexture());for(const [a,b] of [[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4))}
  g.pixelStorei(g.UNPACK_ALIGNMENT,1)}
 nap(i,x){const g=this.g;g.activeTexture(g.TEXTURE0+i);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,x)}
 lo(a,n){const g=this.g;g.activeTexture(g.TEXTURE2);g.texImage2D(g.TEXTURE_2D,0,g.LUMINANCE,n,n,0,g.LUMINANCE,g.UNSIGNED_BYTE,a)}
 co(){const r=this.c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.5),w=Math.round(r.width*d),h=Math.round(r.height*d);if(w!==this.c.width||h!==this.c.height){this.c.width=w;this.c.height=h}this.w=r.width;this.h=r.height}
 cham(x,y){const i=this.i++%6*3;this.gon[i]=x*this.w/this.h;this.gon[i+1]=y;this.gon[i+2]=0}
 ve(s,dt){const g=this.g,u=this.u;for(let i=2;i<18;i+=3)this.gon[i]+=dt;g.viewport(0,0,this.c.width,this.c.height);g.uniform2f(u.kt,this.c.width,this.c.height);g.uniform4fv(u.o,s.o);g.uniform1f(u.t,s.t);g.uniform1f(u.hien,s.hien);g.uniform1f(u.chieu,s.chieu);g.uniform1f(u.che,s.che||0);g.uniform1f(u.sang,s.sang||0);g.uniform1f(u.song,s.song);g.uniform2f(u.que,...(s.que||[0,0]));g.uniform3fv(u.gon,this.gon);g.drawArrays(g.TRIANGLES,0,3)}}
/* khung ảnh (x,y,rộng,cao theo tỉ lệ màn) để ảnh phủ kín */
const phu=(w,h,p,x=.5)=>{const s=Math.max(w/p.w,h/p.h),iw=p.w*s/w,ih=p.h*s/h;return[(1-iw)*x,(1-ih)*p.y,iw,ih]};
const napAnh=f=>new Promise(k=>{const i=new Image;i.onload=()=>k(i);i.src=f+'.webp'});

const khay=$('#khay'),phoi=$('#phoi'),goc=document.body;let A,B;
try{A=new To($('#to-1'));B=new To($('#to-2'))}catch(e){goc.classList.add('khong-gl')}
/* 1. Khay thuốc */
const LOI=[[0,'Tờ giấy trắng vừa thả xuống khay.'],[9,'Mười giây đầu gần như chưa có gì. Chỉ lay nhẹ khay cho thuốc chảy đều.'],[20,'Vùng tối lên trước. Tóc và áo đã đen, da mặt còn nhạt.'],[44,'Tới lượt gò má, sống mũi. Lúc này đừng vội vớt.'],[68,'Mắt đã rõ. Đợi thêm một chút cho vùng da có chi tiết.'],[88,'Chín mươi giây. Vớt ra, thả sang khay hãm.']];
let hienA=0,moDau=it?1:0,loi=-1,oA;
function datA(){if(!A)return;A.co();const nho=A.w<700,w=A.w,h=A.h,p=PHIM[0];
 if(nho){const iw=1.2,ih=iw*w/p.w*p.h/h;oA=[-.12,.06,iw,ih]}else{const ih=1.2,iw=ih*h/p.h*p.w/w;oA=[1.015-iw,-.15,iw,ih]}
 const c=document.createElement('canvas'),x=c.getContext('2d'),d=Math.min(devicePixelRatio||1,1.5);c.width=w*d;c.height=h*d;x.scale(d,d);
 const m=nho?16:Math.max(16,w*.034);x.font='850 200px Archivo';try{x.fontStretch=nho?'extra-condensed':'expanded'}catch(e){}
 const k=x.measureText('Phiến').width,f=200*(w-2*m)/k;x.font='850 '+f+'px Archivo';try{x.fontStretch=nho?'extra-condensed':'expanded'}catch(e){}
 x.fillStyle='#fff';x.textBaseline='alphabetic';x.fillText('Phiến',m-f*.05,h-(nho?Math.max(56,h*.055):h*.06));A.nap(1,c)}
/* 2. Bàn chiếu */
const N=96,E=new Float32Array(N*N),Eb=new Uint8Array(N*N);let phim=0,tt='cho',gio=0,hienB=0,oB,que=[.5,.5],che=0,anhB=[],chieuB=0,daChe=0,inRa='',inGio=0,qua=false,du_=false;
const nhan=$('#nhan'),nut=$('#giu'),moi=$('#moi');
function datB(){if(!B)return;B.co();oB=phu(B.w,B.h,PHIM[phim])}
function sach(){E.fill(0);gio=0;hienB=0;tt='cho';daChe=0;moi.classList.remove('an');$('#so').textContent='0,0';nhan.textContent='Phim này cần khoảng 4 giây.';nut.hidden=false;$('#moi-to').hidden=$('#tai').hidden=true;napLo()}
function napLo(){for(let i=0;i<E.length;i++)Eb[i]=Math.min(255,E[i]/16*255);B&&B.lo(Eb,N)}
async function chonPhim(i){phim=i;[...$('#phim').children].forEach((b,k)=>b.setAttribute('aria-pressed',k===i));if(!B)return;const a=anhB[i]||(anhB[i]=await napAnh(PHIM[i].f));if(phim!==i)return;B.nap(0,a);datB();sach()}
PHIM.forEach((p,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',p.t+', '+p.g);b.innerHTML='<img src="'+p.f+'.webp" alt="" loading="lazy" width="92" height="82">';b.onclick=()=>chonPhim(i);$('#phim').append(b)});
function batDau(co){if(tt==='chieu'||tt==='hien')return;if(tt==='xong')sach();tt='chieu';qua=du_=false;che=co?1:0;moi.classList.add('an');nhan.textContent=co?'Đang chiếu. Rê que che vào chỗ muốn giữ sáng.':'Đang chiếu.'}
function dung(){if(tt!=='chieu')return;tt='hien';napLo();B.cham(.5,.5);nhan.textContent='Thả giấy vào khay, đợi hình lên.'}
/* que che để yên một chỗ thì vùng đó gần như không nhận sáng: đếm phần giấy bị bỏ trắng */
const boTrang=()=>{let c=0;for(let i=0;i<N*N;i++)if(E[i]<gio*2*.4)c++;return c/N/N};
function xong(){tt='xong';const g=inGio=gio,banPhim=document.activeElement===nut;nhan.textContent=g>=3.1&&g<=6.6&&boTrang()>.012?'Que che đứng yên một chỗ nên để lại một mảng trắng. Tờ sau rê tay liên tục, đừng dừng.':(g<1.5?'Quá ít sáng, giấy gần như còn trắng.':g<3.1?'Hơi non. Vùng tối còn xám, cần thêm vài giây.':g<=5.2?'Vừa đẹp. Đen ra đen mà vùng sáng vẫn còn chi tiết.':g<=6.6?'Hơi già tay. Chỗ sáng bắt đầu xám lại.':'Cháy rồi. Vùng sáng xám xịt, chi tiết chìm gần hết.')+(daChe>.8&&g>=1.5?' Chỗ bạn che đã sáng hơn hẳn.':'');nut.hidden=true;$('#moi-to').hidden=$('#tai').hidden=false;if(banPhim)$('#moi-to').focus({preventScroll:true});
 const s=$('#to-2'),c=document.createElement('canvas');B.ve({o:oB,t:0,hien:1,chieu:0,sang:1,song:0},0);c.width=s.width;c.height=s.height;c.getContext('2d').drawImage(s,0,0);inRa=c.toDataURL('image/jpeg',.86);$('#khung img').src=inRa;$('#khung').dataset.cua='1';$('#nhan-tuong').textContent='Tờ bạn vừa in';xepHang()}
if(B){let hen=0;const c=$('#to-2');const vt=e=>{const r=c.getBoundingClientRect();que=[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
 c.addEventListener('pointerdown',e=>{if(e.button)return;vt(e);const giu=()=>{batDau(true);try{c.setPointerCapture(e.pointerId)}catch(_){}};if(e.pointerType==='touch'){clearTimeout(hen);hen=setTimeout(giu,170)}else giu()});
 /* ngón tay: giữ yên một nhịp thì chiếu, vuốt ngay thì cuộn trang; đang chiếu thì rê hướng nào cũng không cuộn */
 c.addEventListener('touchmove',e=>{if(tt==='chieu'&&e.cancelable)e.preventDefault()},{passive:false});c.addEventListener('pointermove',e=>{vt(e);if(tt!=='chieu'&&Math.random()<.12)B.cham(...que)});
 for(const k of ['pointerup','pointercancel'])c.addEventListener(k,()=>{clearTimeout(hen);dung()});c.addEventListener('contextmenu',e=>e.preventDefault());
 nut.addEventListener('pointerdown',e=>{try{nut.setPointerCapture(e.pointerId)}catch(_){}batDau(false)});for(const k of ['pointerup','pointercancel','blur'])nut.addEventListener(k,dung);
 nut.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();batDau(false)}});nut.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')dung()});
 $('#moi-to').onclick=()=>{sach();nut.focus({preventScroll:true})};
 $('#tai').onclick=()=>{const i=new Image;i.onload=()=>{const v=Math.round(i.width*.05),k=document.createElement('canvas');k.width=i.width+2*v;k.height=i.height+2*v+30;const x=k.getContext('2d');x.fillStyle='#fbf9f4';x.fillRect(0,0,k.width,k.height);x.drawImage(i,v,v);x.fillStyle='#55524d';x.font='500 18px Archivo';x.fillText(PHIM[phim].t+', '+PHIM[phim].g+'. Chiếu '+so(inGio)+' giây.',v,k.height-v*.5);const a=document.createElement('a');a.download='phien-ban-in.jpg';a.href=k.toDataURL('image/jpeg',.92);a.click()};i.src=inRa};
}else{$('#chieu').hidden=true}
/* 3. Dây phơi: mỗi tờ là một con lắc */
let to=[],dai=0;const hang=$('#hang');
function xepHang(){const nho=innerWidth<700,H=innerHeight,ds=PHIM.map(p=>({src:p.f+'.webp',t:p.t,g:p.g+'<br>'+p.l,r:p.w/p.h,y:p.y}));if(inRa)ds.splice(1,0,{src:inRa,t:'Tờ bạn vừa in',g:'Chiếu '+so(inGio)+' giây',r:B.w/B.h,y:.5,m:1});
 hang.innerHTML='';to=[];let x=nho?innerWidth*.12:innerWidth*.26;ds.forEach((d,i)=>{let h=H*(nho?[.5,.46,.44,.46,.44,.46]:[.56,.42,.5,.4,.52,.42])[i%6]*(H<760?.8:1),w=h*Math.max(.72,Math.min(1.45,d.r));if(nho&&w>innerWidth*.8){w=innerWidth*.8;h=Math.min(h,w*1.12)}
  const l=document.createElement('li');l.className='to';l.style.width=w+'px';l.innerHTML='<figure><div class="anh" style="height:'+h+'px"><img alt="'+d.t+'" src="'+d.src+'" style="object-position:50% '+d.y*100+'%"></div></figure><figcaption>'+d.t+'<span>'+d.g+'</span></figcaption>';hang.append(l);to.push({l,x,w,a:0,v:0});x+=w+(nho?46:innerWidth*.07)});dai=x;}
let sangTay=null,sang=false,nhay=0;
function datSang(b){if(b===sang)return;sang=b;$('#den').setAttribute('aria-pressed',b);$('#den span').textContent=b?'Tắt đèn trắng':'Bật đèn trắng';clearTimeout(nhay);goc.classList.toggle('sang',b);
 if(b&&!it){nhay=setTimeout(()=>{goc.classList.remove('sang');nhay=setTimeout(()=>goc.classList.toggle('sang',sang),260)},90)}}
$('#den').onclick=()=>{sangTay=!sang;datSang(sangTay)};
/* 4. Gửi phim */
const CO=[[18,24,120],[24,30,170],[30,40,260],[40,50,390]],MAT=[['Bóng',0],['Mờ',0],['Sợi cotton',90]];
CO.forEach((c,i)=>$('#co').insertAdjacentHTML('beforeend','<label class="o"><input type="radio" name="co" value="'+i+'"'+(i===2?' checked':'')+'><span>'+c[0]+' × '+c[1]+'</span></label>'));
MAT.forEach((c,i)=>$('#mat').insertAdjacentHTML('beforeend','<label class="o"><input type="radio" name="mat" value="'+i+'"'+(i?'':' checked')+'><span>'+c[0]+'</span></label>'));
$('#sl').addEventListener('change',()=>{$('#sl').value=kep(Math.round(+$('#sl').value)||1,1,50)});
let phieu='';function tinh(){const c=CO[$('[name=co]:checked').value],m=MAT[$('[name=mat]:checked').value],n=kep(Math.round(+$('#sl').value)||1,1,50),t=$('#tuong'),k=t.clientHeight*.8/50;
 const f=$('#khung');f.style.width=c[0]*k+'px';f.style.height=c[1]*k+'px';f.style.padding=1.1*k+'px';const a=$('#a4'),w=t.clientWidth;a.style.width=21*k+'px';a.style.height=29.7*k+'px';a.style.left=w*.6+c[0]*k/2+5*k+'px';a.style.top=t.clientHeight*.46-29.7*k/2+'px';
 f.firstElementChild.style.filter='grayscale(1) contrast('+[1.08,.94,.98][$('[name=mat]:checked').value]+') sepia('+[0,0,.14][$('[name=mat]:checked').value]+')';
 const g=(c[2]+m[1])*n*1000;$('#gia').textContent=g.toLocaleString('vi-VN')+'\u00a0đ';$('#chi').textContent=(+$('#sl').value>50?'Mỗi lần gửi tối đa 50 tấm. ':'')+'Giá minh họa cho '+n+' tấm, chưa gồm phí gửi';phieu='Gửi Phiến: in tay '+n+' tấm cỡ '+c[0]+' × '+c[1]+' cm, giấy '+m[0].toLowerCase()+'. Tạm tính '+g.toLocaleString('vi-VN')+' đ.'}
$('.chon').addEventListener('input',()=>{tinh();$('#xong').textContent=''});$('#chep').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(phieu)}catch(e){ok=false}$('#xong').textContent=(ok?'Đã chép: ':'Phiếu của bạn: ')+phieu};
/* Vòng vẽ */
let y0=scrollY,luc=0,t=0,hx=0;const thay=e=>{const r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight};
const tien=e=>{const r=e.getBoundingClientRect();return kep(-r.top/Math.max(1,r.height-innerHeight))};
function khung(ms){const dt=Math.min(.05,(ms-luc)/1000||.016);luc=ms;t+=dt;const y=scrollY;if(Math.abs(y-y0)>4){document.querySelector('header').classList.toggle('an',y>y0&&y>innerHeight*.6);document.querySelector('header').classList.toggle('nen',y>innerHeight*.6);y0=y}
 if(A&&thay(khay)){moDau=Math.min(1,moDau+dt/2.1);const p=tien(khay),d=.3*em(moDau)+p*.78;hienA+=(d-hienA)*(it?1:1-Math.exp(-dt*7));
  if(!it&&Math.random()<dt*.5)A.cham(Math.random(),Math.random()*.8);A.ve({o:oA,t,hien:it?1.05:hienA<.3?hienA:.3+.78*Math.pow((hienA-.3)/.78,1.55),chieu:-1,song:it?0:1},dt);
  const g=it?90:Math.round(kep((hienA-.0)/1.04)*90);$('#giay').textContent=g;let i=0;LOI.forEach((l,k)=>{if(g>=l[0])i=k});if(i!==loi){loi=i;$('#loi').textContent=LOI[i][1]}$('#ghi').classList.toggle('on',moDau>.72);$('#ghi').classList.toggle('cuon',it||p>.03);$('.xuong').style.opacity=it||p>.03||moDau<.9?0:1}
 if(B&&oB&&thay($('#giay-in'))){if(tt==='chieu'){const b=dt*2;gio+=dt;const ar=B.w/B.h;for(let j=0;j<N;j++)for(let i=0;i<N;i++){let k=1;if(che){const dx=(i/N-que[0])*ar,dy=j/N-que[1],d=Math.sqrt(dx*dx+dy*dy);k=em((d-.075)/.075)}E[j*N+i]+=b*k}if(che)daChe+=b*.4;$('#so').textContent=so(gio);if(gio>5.2&&!qua){qua=true;nhan.textContent='Quá giờ rồi, thả tay ra.'}else if(gio>3.8&&!du_){du_=true;nhan.textContent='Đủ sáng. Thả tay được rồi.'}if(gio>=8)dung()}
  chieuB+=((tt==='chieu'?1:0)-chieuB)*(1-Math.exp(-dt*26));if(tt==='hien'){hienB+=dt/(it?.2:3.2);if(hienB>=1.05){hienB=1.05;xong()}}
  B.ve({o:oB,t,hien:tt==='xong'?1.05:hienB,chieu:chieuB,che,que,song:it?.0:tt==='chieu'?.0:1},dt)}
 if(!it&&to.length&&thay(phoi)){const p=tien(phoi),nho=innerWidth<700,W=innerWidth,H=innerHeight,muc=p<.86?p/.86:1,x=-(dai-W*(nho?.98:.96))*(muc);const vx=(x-hx)/dt;hx=x;hang.style.transform='translateX('+x+'px)';
  const cao=i=>H*(nho?.19:.12)+Math.sin(kep(i)*Math.PI)*H*.045;let duong='M0 '+cao(0);for(let i=1;i<=24;i++)duong+=' L'+W*i/24+' '+cao(i/24);$('.day path').setAttribute('d',duong);
  to.forEach((o,i)=>{const L=3.4+(i%3)*.7;o.v+=(-o.a*L*9-o.v*1.1-kep(vx/W,-3,3)*2.6*(1+.2*(i%2)))*dt+Math.sin(t*1.1+i*2)*.0012;o.a=kep(o.a+o.v*dt,-.3,.3);o.l.style.transform='translate('+o.x+'px,'+cao((o.x+x+o.w/2)/W)+'px) rotate('+o.a+'rad)'});
  const b=p>.66;if(khung.b!==b){if(khung.b!==undefined||b)sangTay=null;khung.b=b}if(sangTay===null)datSang(b)}
 else if(sangTay===null&&!it){const r=phoi.getBoundingClientRect();datSang(r.bottom<innerHeight)}
 requestAnimationFrame(khung)}
if(it){goc.classList.remove('sang')}
function doi(){datA();datB();xepHang();const s=$('.day');s.setAttribute('viewBox','0 0 '+innerWidth+' '+innerHeight*.4);tinh()}
let rong=innerWidth;addEventListener('resize',()=>{if(innerWidth<700&&innerWidth===rong){datB();return}rong=innerWidth;doi()});
(async()=>{$('.day').setAttribute('viewBox','0 0 '+innerWidth+' '+innerHeight*.4);await Promise.all([document.fonts.load('850 100px Archivo','Phiến'),document.fonts.ready]);if(A)A.nap(0,anhB[0]=await napAnh('chan-dung'));doi();await chonPhim(0);requestAnimationFrame(khung)})();
})();
