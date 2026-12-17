'use strict';
function openCauCamera(model,view){
 if(model.id!=='cau')return()=>{};
 const G=InspectStage,{box,wheel,rot,add,material:m,orbit,smooth}=G;
 const mesh=[],brand=m([61,96,76]),cover=m([41,74,64]),cream=m([240,225,190]),table=m([119,122,95]),leaf=m([145,171,108]),accent=m([205,118,67]),pencil=m([230,160,83],.18),dark=m([48,57,49]),shadow=[];
 box(mesh,[0,-.28,.05],[9.5,.52,6.9],{...table,layer:-3},-.1);
 box(mesh,[-1.53,.092,.85],[1.73,.2,2.45],cover,.25);
 box(mesh,[-1.53,.233,.85],[1.62,.105,2.29],cream,.25);
 box(mesh,[-1.53,.301,.85],[1.73,.042,2.45],brand,.25);
 for(let i=0;i<5;i++)box(mesh,[1.18,.045+.055*i,.88],[2.27,.041,1.35],i%2?leaf:cream,-.105+.022*i);
 box(mesh,[-.34,.066,-1.40],[2.37,.074,.13],pencil,-.28);
 box(mesh,[-1.43,.066,-1.09],[.31,.06,.12],dark,-.28);
 box(mesh,[.87,.066,-1.74],[.224,.073,.13],accent,-.28);
 wheel(mesh,[2.25,.025,1.58],[[0,0],[.44,0],[.55,.06],[.57,.498],[.50,.55],[.435,.491],[.394,.132],[0,.105]],cream,30);
 wheel(mesh,[2.25,.028,1.58],[[0,.39],[.45,.39],[0,.41]],m([83,65,49]),29);
 shadow.push({x:-1.33,z:.99,y:.012,rx:1.15,rz:1.08,c:'#1d362e35',bias:.54},{x:1.34,z:.94,y:.014,rx:1.22,rz:.69,c:'#1d362e47',bias:.55},{x:2.49,z:1.71,y:.013,rx:.71,rz:.6,c:'#172f2948',bias:.54});
 const old=view.querySelector('.presentation'),find=s=>old?.querySelector(s),read=()=>({term:find('[data-key="term"]')?.textContent?.trim()||'Wander',example:find('[data-key="sample"]')?.textContent?.trim()||'We wander through the city.',index:find('[data-key="index"]')?.textContent?.trim()||'1 / 4',flip:!!find('.flash.flipped')});
 function wordPaint(state){return(c,W,H)=>{
  const is=state.flip;c.fillStyle=is?'#e8bd7b':'#eeead1';c.fillRect(0,0,W,H);
  c.fillStyle=is?'#694326':'#326345';c.fillRect(10,10,W-20,3);c.fillRect(10,H-13,W-20,3);
  c.fillStyle='#243c31';c.font='800 16px system-ui';c.fillText(is?'NGHĨA TIẾNG VIỆT':'ENGLISH / VOCABULARY',17,39);c.textAlign='right';c.fillText(state.index,W-17,39);
  c.textAlign='left';c.font='700 57px Georgia';c.fillText(state.term,17,105,W-40);c.font='400 18px system-ui';
  const words=state.example.split(' ');let row='',y=140;
  for(const w of words){const a=row+(row?' ':'')+w;if(c.measureText(a).width>W-37){c.fillText(row,17,y);y+=21;row=w}else row=a}
  c.fillText(row,17,y,W-37);
 }}
 function scene(t,s){
  const k=smooth(t),pos=[.49,.71+.25*k,.41],tilt=-.33-.31*k+(s.flip?Math.PI:0),yaw=-.14+.09*k;
  const trans=p=>add(pos,rot([p[0],p[1]*Math.cos(tilt)-p[2]*Math.sin(tilt),p[1]*Math.sin(tilt)+p[2]*Math.cos(tilt)],yaw));
  const M=mesh.slice(),w=1.29,h=.81;
  const bottom=[[-w,-.022,-h],[w,-.022,-h],[w,-.022,h],[-w,-.022,h]],top=bottom.map(p=>[p[0],.022,p[2]]);
  for(let i=0;i<4;i++)G.face(M,[bottom[i],bottom[(i+1)%4],top[(i+1)%4],top[i]].map(trans),{...cream,double:true,layer:1});
  G.face(M,[...top].reverse().map(trans),{...cream,layer:1});G.face(M,bottom.map(trans),{...accent,layer:1});
  const b=s.flip?-1:1;
  const labels=[{p:[[-w,.034*b,h*b],[w,.034*b,h*b],[-w,.034*b,-h*b]].map(trans),bias:.13,draw:wordPaint(s)},
   {p:[[-2.31,.332,1.87],[-.89,.332,1.57],[-2.62,.332,-.12]],bias:.08,draw:(c,w,h)=>{c.fillStyle='#dde3b2';c.textAlign='center';c.font='600 23px system-ui';c.fillText('ENGLISH CLUB / 01',w/2,50);c.font='italic 58px Georgia';c.fillText('Chào!',w/2,115);c.font='500 16px system-ui';c.fillText('SỔ TỪ VỰNG',w/2,151)}}];
  const at=[-.26+.67*k,.45+.42*k,.30],eye=orbit(at,6.7-2.34*k,-.61+1.16*k,3.25+.74*k);
  return {mesh:M,eye,at,f:765,light:[-5,8,-2],tint:[7,12,4],bg:[[182,186,149],[127,145,118],[87,110,92]],labels,shades:shadow,caption:s.flip?'CHÀO!  /  MẶT NGHĨA':'CHÀO!  /  MẶT TỪ',captionColor:'#f3efdc'};
 }
 return G.attach({id:'cau',theme:'study3',view,kicker:'CHÀO! / GÓC HỌC TỪ',heading:'Một thẻ trên bàn.',intro:'Cuộn quanh góc bàn hoặc chọn góc máy. Lật đúng thẻ ở phần trên để đọc nghĩa và câu ví dụ.',alt:'Góc bàn ba chiều với một thẻ từ tiếng Anh, sổ từ vựng, bút chì và cốc trên bàn',scene,read,note:s=>(s.flip?'Mặt nghĩa: ':'Mặt từ: ')+s.term,
  shots:[['Góc bàn','Từ cạnh sổ','Sổ và cốc đứng ở hai phía, thẻ học nằm trên bộ thẻ.'],['Sát thẻ','Đọc mặt thẻ','Máy quay vòng sang bên và tiến sát. Dùng Lật thẻ để đọc mặt kia.'],['Từ trên','Chữ ở giữa khung','Nhìn từ cao để đọc từ, nghĩa hoặc câu ví dụ đang chọn.']],
  actions:[['Lật thẻ',()=>find('[data-act="flip"]')?.click()],['Từ tiếp',()=>find('[data-act="word"]')?.click()]]});
}
(window.LynxSceneModules||(window.LynxSceneModules={})).cau=(frame,model,view)=>openCauCamera(model,view);
