((scope)=>{
 'use strict';
 const clamp=x=>Math.max(0,Math.min(1,x));
 const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
 const ramp=(x,a,b)=>ease((x-a)/(b-a));
 const beat=['01 / MỞ CỬA','02 / HẠ ĐÈN','03 / VÒNG SÁNG'];
 function festival(x){
   x=clamp(x);
   const close=ramp(x,0,.83);
   const night=ramp(x,.08,.43);
   const flare=ramp(x,.45,.69)*(1-.67*ramp(x,.76,1));
   return {scale:1+.20*close,ey:2.1*close,hue:night*16,rim:.08+.79*flare,beam:-55+108*ramp(x,.38,.93),tick:x>.66?2:x>.27?1:0};
 }
 const relayLabels=['01 / TIẾP NHẬN','02 / PHÂN TUYẾN','03 / XỬ LÝ'];
 function relay(x){x=clamp(x);const slide=ramp(x,.14,.64);return {slide,phase:x>.74?2:x>.29?1:0,track:x,sweep:ramp(x,.46,.91)}}
 const api={clamp,ease,ramp,festival,relay,beat,relayLabels};
 if(typeof module==='object'&&module.exports)module.exports=api;
 else scope.SeasonCamera=api;
})(globalThis);
