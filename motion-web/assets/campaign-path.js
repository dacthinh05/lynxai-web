((root)=>{
  'use strict';
  // Shared camera direction for the landing pages and the local 6s trailers.
  const clamp=p=>Math.min(1,Math.max(0,p));
  const curve=(p,a,b)=>{const q=clamp((p-a)/(b-a));return q*q*(3-2*q)};
  const lerp=(a,b,q)=>a+(b-a)*q;
  const reset=(from,to)=>({from,to});
  const paths={
    afterlight:{
      names:['01 / Kính hổ phách','02 / Ánh sáng xuyên qua'],
      title:'Afterlight.',
      strap:'EAU DE PARFUM  /  ÁNH HỔ PHÁCH',
      demo:'Nắng đọng trong kính. Cuộn để thấy ánh sáng đi qua.',
      art:['afterlight-hero.webp'],
      styles:[[0,0,0,1],[0,0,0,1]],
      pose(p){const z=curve(p,.02,.86),s=curve(p,.12,.91),glow=curve(p,.11,.39)*(1-.86*curve(p,.62,.98));
        return {scales:[lerp(1,1.18,z)],alphas:[1],lens:.02+glow*.82,sweep:lerp(-57,47,s),chapter:p>.55?1:0,primary:1,drift:[lerp(0,-.019,z)]};}
    },
    stillwild:{
      names:['01 / Lối vào trong sương','02 / Căn phòng qua tán cây','03 / Hiên lúc chạng vạng'],
      title:'Stillwild.',
      strap:'KỲ NGHỈ NHỎ  /  CAO NGUYÊN',
      demo:'Qua màn sương. Bước vào nơi yên tĩnh.',
      art:['stillwild-arrival.webp','stillwild-room.webp','stillwild-evening.webp'],
      pose(p){const second=curve(p,.2,.52),third=curve(p,.57,.87);
        return {scales:[1+.10*curve(p,0,.46),1+.085*curve(p,.24,.79),1+.07*curve(p,.58,1)],
          alphas:[1,second,third],lens:0,chapter:third>.52?2:second>.52?1:0, primary:1,drift:[0,0,0]};}
    }
  };
  if(typeof module==='object'&&module.exports)module.exports=paths;
  else root.CampaignPaths=paths;
})(globalThis);
