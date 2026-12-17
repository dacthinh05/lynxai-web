(function(scope){
const D='#151929', W='#fff8e8', Y='#efec54', R='#ef3f30', gold='#ffb638';
const p=(d,c,s='none',w=0)=>'<path d="'+d+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>',line=(d,c,w)=>p(d,'none',c,w);
const e=(x,y,rx,ry,c,s='none',w=0)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const rect=(x,y,w,h,r,c,s='none',sw=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+sw+'"/>';
const g=(body,tf='')=>'<g transform="'+tf+'">'+body+'</g>';
const mov=(key,body)=>'<g data-part="'+key+'">'+body+'</g>';
const label=(x,y,v,size,c,face='DejaVu Sans')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'" font-family="'+face+'" font-weight="bold" font-size="'+size+'">'+v+'</text>';
const many=(n,func)=>Array.from({length:n},(_,i)=>func(i)).join('');
const both=(body)=>g(body)+g(body,'translate(600 0) scale(-1 1)');
const grad=(k,a,b,hor=false)=>'<linearGradient id="'+k+'" x1="0%" x2="'+(hor?'100%':'20%')+'" y1="0%" y2="100%"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';
const dots=(x,y,n,m,r,c)=>many(m,j=>many(n,i=>e(x+i*r*2.7+j%2*r,y+j*r*2.7,r,r,c)));
function cat(){
let ear=p('M182 157Q131 31 157 36Q194 34 264 90L231 160Z','url(#fur)',D,7)+p('M179 116L167 58Q195 65 233 96Z','#fe9877')+p('M193 112L183 76L217 98Z','#e2675e');
let face=both(ear)+p('M300 71Q207 67 171 141L151 138L162 165L139 167Q147 198 173 211Q199 246 300 250Q389 249 425 214L450 187L437 177L457 155L433 153Q394 76 300 71','url(#fur)',D,6)+both(p('M289 77L263 78L279 107Z M247 85L228 96L252 111Z','#566276')+p('M169 185Q210 190 230 176Q201 167 170 170Z','#778395'))+p('M300 175C259 175 251 190 228 196Q186 192 191 212C214 241 270 247 300 247C355 247 388 234 409 212Q412 192 372 196C342 191 332 174 300 175','#fff0cd')+both(line('M267 205Q208 193 133 207 M244 214Q187 210 156 227',D,3))+p('M285 190 Q300 185 315 190 Q313 201 300 203 Q288 201 285 190',D)+line('M300 203Q292 223 277 211 M300 203Q307 223 323 211',D,4)+p('M163 124Q220 107 285 122Q299 126 315 122Q392 104 437 124L431 158Q426 183 374 185Q330 186 317 146Q311 136 292 144Q278 187 227 183Q175 185 168 154Z','url(#glass)',D,8)+both(p('M183 133L200 131L218 175L201 169Z M205 130L215 129L232 175L223 176Z','#ffffff66'))+line('M181 129Q226 120 269 126 M333 126 Q391 119 421 131','#ebfdf1',4);
let shoe=p('M228 440Q225 477 202 493Q168 520 176 540L273 540Q290 519 270 458Z','#f8f0dc',D,6)+p('M181 527Q215 520 221 483L243 482L259 508L277 512L279 533Z','url(#coat)')+p('M174 529L279 529L278 548L176 548Z',W,D,6)+line('M219 487L243 491M211 498L240 502M195 510L229 514',D,5);
let leg=p('M216 357L303 363L279 477L274 489Q233 497 207 468L215 450L205 453Z','#2f3749',D,6)+line('M226 390L217 451M241 473L274 473','#75839b',4)+shoe;
let arm=p('M226 234Q158 225 146 306L133 341L150 365L193 374L216 332L226 285Z','url(#coat)',D,7)+p('M155 275L207 297L197 320L146 299Z',W,D,4)+p('M140 347L195 363L188 393L127 375Z',D)+e(150,393,29,31,'#2d3245',D,5)+line('M150 401L146 420M164 403L162 418','#7e8999',4);
let coat=p('M195 248L258 215H339L412 251L393 315L403 382Q299 416 196 379L207 311Z','url(#coat)',D,7)+p('M216 324Q290 360 389 324L396 373Q299 402 206 372Z','#00000022')+p('M203 252L259 221L304 241L339 216L398 251L374 272L330 249L300 265L259 249L224 272Z','#fff0cf',D,5)+p('M201 370 Q295 396 397 370L397 395Q308 418 201 395Z',D)+line('M301 253V400',D,8)+line('M301 262V386','#b9c6d3',2)+label(354,320,'R',54,W)+both(line('M264 327L226 354 M260 334L234 355',D,4))+rect(291,301,16,26,4,'#bec1c1',D,4);
return '<defs>'+grad('coat','#f95439','#be2325',true)+grad('fur','#455067','#1c202e')+grad('glass','#9dfcff','#413d92')+'</defs>'+mov('shade',e(300,544,163,17,'#1a11152f'))+mov('tail',line('M369 354C458 352 444 236 504 246S561 362 507 316',D,38)+line('M449 292L455 273M479 250L507 246M539 262L540 279','#596475',31))+mov('left',leg)+mov('right',g(leg,'translate(600) scale(-1 1)'))+mov('jacket',mov('arm',arm)+mov('arm2',g(arm,'translate(600) scale(-1 1)'))+coat+mov('face',face));
}
function chef(){
const brown='#a95639',dark='#392221',cream='#ffe2ac';
const ear=e(190,172,32,34,brown,dark,7)+e(187,170,17,20,'#69362a');
const hat=p('M203 141L197 102C139 88 145 17 201 24Q222 11 254 35C265 -6 338 -6 354 32Q399 4 435 47Q455 85 398 112L391 144Z','#fffcf0',dark,7)+p('M170 62Q195 82 208 67L220 80Q282 65 363 76Q395 99 429 60C439 92 387 98 387 120L211 114Z','#e2e1cf')+line('M202 104Q303 84 398 104 M240 93L224 63M354 96L364 62',dark,5);
const head=both(ear)+p('M300 98Q402 94 420 195Q438 296 300 298Q158 298 179 195Q198 97 300 98','url(#moss)',dark,7)+p('M297 198Q271 186 226 200Q184 199 184 232Q213 293 300 290Q405 285 415 228Q408 196 365 198Q317 180 297 198',cream)+both(mov('eyes',e(245,181,12,17,dark)+e(248,174,4,5,W))+line('M222 158Q236 147 254 156',dark,5)+e(215,220,17,8,'#ff9972')+line('M255 223L182 207 M252 232L169 236',dark,3))+p('M274 208C273 194 325 195 326 207Q300 239 274 208Z',dark)+line('M300 218Q298 237 276 229 M300 218Q305 237 326 230',dark,4)+p('M281 242Q301 245 320 242Q300 275 281 242','#f77961',dark,4)+g(hat,'rotate(-7 300 130)');
const coat=p('M217 277Q120 293 110 477L203 498L198 550H407L394 489Q500 499 467 364Q451 267 357 268Z','#fff6de',dark,7)+p('M220 281Q254 345 306 330L268 382L359 310L409 278Q292 310 220 281',R,dark,6)+line('M378 319L317 360L313 491',dark,4)+many(4,i=>e(292,365+28*i,6,6,dark)+e(336,365+28*i,6,6,dark));
const fire=many(8,i=>g(p('M0 5C-38 -25 -1 -52 -13 -89Q32 -58 34 -15L33 4Z',i%2?'#ff772c':'#ffc349'),'translate('+(260+31*i)+' 539) scale(.85 '+(.8+i%3*.19)+')'));
const pan=p('M222 409L473 409Q453 503 346 504Q245 493 222 409Z','url(#pan)',dark,6)+p('M228 422L100 370L80 390L246 456Z','#99513a',dark,7)+e(347,410,126,25,'#392221','#f9da91',7)+line('M268 448 Q297 476 347 479','#a1caca',5)+e(168,403,38,28,brown,dark,6)+line('M151 399L173 413M164 390L184 403','#6e3027',4)+many(5,i=>line('M'+(278+i*13)+' 411q45 -27 83 -9t46 1',i%2?gold:'#ffe18e',4));
const veg=many(10,i=>mov('v'+i,g(i%3===0?p('M-20 0Q7 -35 25 0Q-5 27 -20 0','#56ba60',dark,3)+line('M-20 0L15 -4',dark,2):i%3===1?rect(-14,-9,28,18,5,'#ffbd56',dark,3):e(0,0,11,11,'#ed441d',dark,3)+e(-3,-2,3,3,cream),'translate('+ (335+i*12) +' 402)')));
const hand=p('M401 378Q396 332 437 312L460 318Q480 375 455 390Z',brown,dark,5)+line('M418 335L541 163M443 339L571 213',dark,9)+line('M436 309L542 165M468 308L570 213','#ffb03c',3)+e(434,330,29,25,brown,dark,6);
return '<defs>'+grad('moss','#ba7850','#8d4027')+grad('pan','#092e30','#1e5350')+'</defs>'+e(306,552,221,15,'#5c120d39')+mov('torso',coat+mov('face',head)+mov('chop',hand))+rect(54,510,481,42,8,'#ef4225',dark,6)+mov('flame',fire)+rect(201,525,318,26,9,dark)+mov('pan',pan)+veg;
}
function bunny(){
const B='#4e313d',dark='#301c32',fur='#fff6da',pink='#ff9d9b',green='#3b8368';
const ear=p('M219 185Q107 22 190 15Q255 8 258 163Z',fur,B,7)+p('M221 152Q156 36 198 40Q231 42 238 145Z',pink);
const head=mov('ear1',ear)+mov('ear2',g(ear,'translate(600) scale(-1 1)'))+p('M300 139Q420 132 436 241Q474 273 427 317Q380 363 299 354Q135 358 151 263Q166 237 177 215Q196 132 300 139','url(#bun)',B,7)
+both(mov('eyes',e(248,250,11,15,B)+e(250,246,3,4,fur))+e(213,284,25,12,pink)+line('M216 278L209 287M226 279L220 287','#ea7170',4))+p('M288 269Q299 262 312 269Q300 284 288 269',B)+rect(291,291,19,16,3,W,B,3)+line('M300 277Q293 300 275 286 M300 277Q308 301 325 285',B,5)+p('M174 205C151 174 199 159 228 148L252 129Q331 88 412 131Q434 154 407 177Q289 155 174 205','#dc4c31',dark,6)+line('M313 114Q316 93 330 86',B,12)+p('M180 211Q293 161 411 176L409 160Q292 144 183 194Z','#f97450',B,4)+e(371,140,16,12,'#ffdc62',B,4);
const body=p('M192 312Q264 286 390 313Q486 319 476 481L123 475Q108 352 192 312',green,B,7)+both(p('M147 373L201 396L177 428L125 400Z','#b9dd8a',B,4))+p('M208 330L234 343L246 373H351L355 342L382 328L373 471H228Z','#ffb8a9',B,5)+label(301,409,'BB',32,B);
const pin=rect(108,424,381,26,13,'#bf6a33',B,5)+rect(188,400,225,74,28,'url(#wood)',B,6)+line('M214 421H382','#ffe1a1',7)+both(e(158,424,36,30,fur,B,6)+line('M161 434L154 452M173 433L170 449',B,3));
return '<defs>'+grad('wood','#ffc071','#c97526')+grad('bun','#fffdf6','#ffe3c1')+'</defs>'+e(300,554,265,17,'#40254921')+mov('torso',body+mov('face',head))+rect(26,449,548,94,32,'#d37d3d',B,6)+rect(24,431,552,85,33,'#ffca75',B,6)+many(14,i=>e(68+i*37,460+(i*3)%49,2.9,1.8,W))+mov('dough',e(304,476,144,29,'#fff3b5',B,4)+e(304,469,126,20,'#fff8d9'))+mov('pin',pin)+many(8,i=>mov('dot'+i,e(i%2?406-i*6:174+i*8,455,3+i%3*1.2,4+i%3,W)));
}
const rad=Math.PI*2;
const rot=(a,x,y)=>'rotate('+a+' '+x+' '+y+')',tra=(x,y)=>'translate('+x+' '+y+')',sc=(x,y,a,b)=>tra(x,y)+' scale('+a+' '+b+') '+tra(-x,-y);
function pose(id,t){
const n=t*rad,step=Math.sin(n),stride=Math.cos(n),bounce=Math.cos(2*n),f={};
if(id==='ram'){
f.tail=rot(step*12,373,349);f.face=rot(step*4,300,232)+' '+tra(0,3*Math.cos(n));
f.jacket=tra(5*step,5*bounce)+' '+rot(-step*3,300,344);
for(const [name,sign] of [['left',1],['right',-1]]){
const leg=sign*step;
f[name]=tra(-8*leg,-Math.max(0,-sign*stride)*30-4)+' '+rot(-leg*10,300,352)+' '+sc(300,480,1+leg*.10,1+leg*.08);
}
f.arm=rot(-step*20-6,212,251);f.arm2=rot(-step*20+6,388,251);f.shade=sc(300,544,1+.06*bounce,1);
}else if(id==='chao'){
f.torso=tra(0,5*step);f.face=rot(5*stride,308,257);f.chop=rot(-9*step,424,386);f.pan=tra(0,3*step)+' '+rot(7*Math.sin(n+.5),165,393);
f.flame=sc(361,537,1+.03*bounce,.82+Math.sin(4*n)*.15);
for(let i=0;i<10;++i){
 let q=((t+1-i*.035)%1)/.78, y=Math.min(1,q),v=4*y*(1-y);
 f['v'+i]=tra(-20+v*(i%2?55:-18),-v*(80+26*(i%6))+Math.sin(n+.4)*19)+' '+rot(360*y*(i%2?-1:1),335+i*12,402);
}
}else{
 f.torso=tra(0,6*step);f.face=rot(-4*step,300,319);f.ear1=rot(7*stride-7,232,146);f.ear2=rot(-7*stride+7,365,146);
 f.pin=tra(0,step*32)+' '+rot(-3*stride,300,427);
 f.dough=sc(300,476,1+.12*step,1-.22*step);
 for(let i=0;i<8;i++){
 const q=(t+1-i*.06)%1, u=Math.max(0,1-Math.abs(q-.38)*2);
 const x=i%2?406-i*6:174+i*8;
 f['dot'+i]=tra((i%2?1:-1)*q*98,-Math.sin(q*Math.PI)*65)+' '+sc(x,455,u,u);
 }
}
f.eyes=sc(300,id==='chao'?180:251,1,1-.92*Math.max(0,1-Math.abs((t/3)%1-.8)*25));
return f;
}
function body(id){return (id==='ram'?cat:id==='chao'?chef:bunny)()}
scope.Toons={pose,body,label,rect,e,g,p,line,dots};
})(typeof module==='object'?module.exports:window)
