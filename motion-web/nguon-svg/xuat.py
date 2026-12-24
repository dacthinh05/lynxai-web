"""python nguon-svg/xuat.py <mẫu,...> [--goc http://127.0.0.1:8472/motion-web/]
Vẽ lại hình tĩnh của các mẫu dựng bằng SVG: mở trang trống trên máy chủ, chạy mô-đun trong thư mục này, ghi ảnh webp vào mẫu.
Trang mẫu chỉ dán ảnh đã nướng nên mở ra là có hình, không phải tính lại ánh sáng trên máy người xem.
Cần Playwright cho Python, Chrome và Pillow."""
import argparse, base64, io, os, sys
from PIL import Image
from playwright.sync_api import sync_playwright

G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
# mẫu: [(mã chạy trả về {tên tệp: data URL}, chất lượng webp)]
VIEC = {
    'lua-ben-tam': [("""async()=>{const {K}=await import('GOC/nguon-svg/do-nghe.js'),{lua}=await import('GOC/nguon-svg/lua.js'),{DAU,TREO,banDo,phaDau,GAT}=await import('GOC/bo-suu-tap/lua-ben-tam/vai.js');
      const ra={},ve=async(ten,svg,w,h)=>ra[ten]=await K.nuong(svg,w,h);
      const [t,s]=lua(DAU,{mau:[[.045,.010,.10],[.86,.56,.33]]});
      for(const [duoi,w] of [['',1920],['-nho',960]]){await ve('dau-toi'+duoi,t,w,w*.625);await ve('dau-sang'+duoi,s,w,w*.625)}
      /* ảnh chờ: đúng khung đầu tiên của phần động, nên lúc phần động hiện ra không thấy nhảy hình */
      const anh=async u=>{const i=new Image();i.src=u;await i.decode();return i};
      for(const [duoi,w] of [['',1920],['-nho',960]]){const h=w*.625,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),m=banDo(DAU,w,h,phaDau),p=m.data;
        for(let i=0;i<p.length;i+=4)p[i+3]=Math.max(0,Math.min(255,127.5+GAT*(p[i]-127.5)));g.putImageData(m,0,0);g.globalCompositeOperation='source-in';g.drawImage(await anh(ra['dau-sang'+duoi]),0,0);g.globalCompositeOperation='destination-over';g.drawImage(await anh(ra['dau-toi'+duoi]),0,0);ra['dau'+duoi]=c.toDataURL('image/png')}
      const [a,b]=lua(TREO,{mau:[[.075,.018,.16],[.93,.90,.93]],den:[-.72,-.42,.62],bong:.8,sang:1.2,toi:6});
      await ve('treo-toi',a,900,900);await ve('treo-sang',b,900,900);return ra}""", 74)],
    'ngoc-trai-vinh-em': [("""async()=>{const {K}=await import('GOC/nguon-svg/do-nghe.js'),{hat,sac,MAU,HAI_HAT}=await import('GOC/nguon-svg/ngoc.js'),T=await import('GOC/bo-suu-tap/ngoc-trai-vinh-em/tham.js');
      const ra={},anh=async u=>{const i=new Image();i.src=u;await i.decode();return i},khung=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')]};
      /* bảng hạt đầu trang: bốn màu sáng, hai màu sậm, bốn độ nhòe */
      const [b,g]=khung(T.O*T.COT,T.O*T.HANG),loai=[MAU.trang,{...MAU.trang,nen:[.94,.82,.69]},{...MAU.trang,nen:[.93,.80,.76],hong:.16},{...MAU.trang,nen:[.90,.84,.80],hong:.14},MAU.den,{...MAU.den,nen:[.066,.060,.072]}];
      for(const [c,m] of loai.entries()){const s=hat(m);for(const [h,n] of T.NHOE.entries())g.drawImage(await anh(await K.nuong(s,T.O,T.O,n)),c*T.O,h*T.O)}
      ra.bang=b.toDataURL();
      /* mặt nhung */
      const nhung=(w,h,x,y,r)=>K.svg(`<defs><radialGradient id="a" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}"><stop offset="0" stop-color="#1c5a4c"/><stop offset=".35" stop-color="#0f3f36"/><stop offset=".75" stop-color="#06211d"/><stop offset="1" stop-color="#03110f"/></radialGradient><filter id="s" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="3" result="a"/><feDiffuseLighting in="a" surfaceScale="1.5" diffuseConstant="1.25" lighting-color="#fff" result="n"><feDistantLight azimuth="229" elevation="52"/></feDiffuseLighting><feComposite in="SourceGraphic" in2="n" operator="arithmetic" k1="1" k2=".08"/></filter></defs><rect width="${w}" height="${h}" fill="url(#a)" filter="url(#s)"/>`,w,h);
      for(const [duoi,k,w,o] of [['',T.DAU,1920,[120,40,1050]],['-nho',T.NHO,1040,[120,1000,1100]]]){const nw=Math.max(w,k.W);ra['nhung'+duoi]=await K.nuong(nhung(k.W,k.H,...o),nw,nw*k.H/k.W);
        const h=w*k.H/k.W,[c,q]=khung(w,h);q.scale(w/k.W,w/k.W);q.imageSmoothingQuality='high';T.ve(q,k,T.xep(k),b,await anh(ra['nhung'+duoi]),0,...T.noiPhong(k,0));ra['dau'+duoi]=c.toDataURL()}
      /* vòng cổ: đèn chạy từ trái qua phải, phòng sáng */
      const phong={ben:HAI_HAT,phong:.09,san:[.15,.16,.145]},V=T.VONG,[v,p]=khung(V.o*V.cot,V.o*V.mau.length);
      for(const [h,m] of V.mau.entries())for(let i=0;i<V.cot;i++)p.drawImage(await anh(await K.nuong(hat({...MAU[m],...phong,den:V.den(i)},0,72),V.o,V.o)),i*V.o,h*V.o);
      ra.vong=v.toDataURL();
      for(const m of V.mau)ra['hat-'+m]=await K.nuong(hat({...MAU[m],...phong,ben:[]},0),420,420);
      return ra}""", 80)],
}


def main():
    a = argparse.ArgumentParser()
    a.add_argument('mau')
    a.add_argument('--goc', default='http://127.0.0.1:8472/motion-web/')
    a = a.parse_args()
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome', args=['--ignore-gpu-blocklist'])
        g = b.new_page()
        g.goto(a.goc + 'LICENSE.txt')
        for m in a.mau.split(','):
            for ma, q in VIEC[m]:
                for ten, d in g.evaluate(ma.replace('GOC', a.goc.rstrip('/'))).items():
                    ra = os.path.join(G, 'bo-suu-tap', m, 'anh', ten + '.webp')
                    im = Image.open(io.BytesIO(base64.b64decode(d.split(',')[1])))
                    im.convert('RGBA' if im.getextrema()[-1][0] < 255 else 'RGB').save(ra, quality=q, method=6)
                    print(m, ten, im.size, os.path.getsize(ra) // 1024, 'KB', flush=True)
        b.close()


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()
