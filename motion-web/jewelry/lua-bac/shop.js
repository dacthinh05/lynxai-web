(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const fmt = v => new Intl.NumberFormat("vi-VN").format(v) + " đ";
  const models = {
    regular: { name:"Bản 4 mm · Đánh bóng", pic:"4 MM / ĐÁNH BÓNG", price:790000, img:"regular.webp", alt:"Mô hình nhẫn bạc Vòng Nước bản 4 mm, bề mặt bóng" },
    wide: { name:"Bản 6 mm · Phay mờ", pic:"6 MM / PHAY MỜ", price:940000, img:"wide.webp", alt:"Mô hình nhẫn bạc Vòng Nước bản 6 mm, bề mặt phay mờ" }
  };
  const sizes = ["15","16","17","18","19"];
  const carton = $("#cart"), guide = $("#guide");
  const cartBody = $("#cart-body"), cartBottom = $("#cart-bottom");
  const openCart = $("#open-cart"), count = $("#cart-count"), buy = $("#add");
  const key = "lynx-motion-jewelry-lua-bac-cart-v1";
  let items = [], ordered = false;
  try {
    const payload = JSON.parse(sessionStorage.getItem(key) || "[]");
    if (Array.isArray(payload)) items = payload.filter(i => i && Object.hasOwn(models, i.style) && sizes.includes(i.size) && Number.isInteger(i.n) && i.n > 0 && i.n <= 9).slice(0, 10);
  } catch {}
  const style = () => $('input[name="style"]:checked').value;
  const size = () => $('input[name="size"]:checked').value;
  function product() {
    const model = models[style()];
    $("#product-img").src = model.img;
    $("#product-img").alt = model.alt;
    $("#pic-label").textContent = model.pic;
    $("#price").textContent = fmt(model.price);
    $("#shop-note").textContent = "Bản demo, không thu tiền hay nhận đơn thật.";
  }
  document.querySelectorAll(".shop input").forEach(el => el.addEventListener("change", product));
  product();
  function sync() {
    try { sessionStorage.setItem(key, JSON.stringify(items)); } catch {}
    const quantity = items.reduce((n, i) => n + i.n, 0);
    count.textContent = quantity;
    openCart.setAttribute("aria-label", "Giỏ: " + quantity + " sản phẩm");
  }
  function render() {
    sync();
    if (ordered) {
      $("#cart-title").textContent = "Xong đơn thử";
      cartBody.innerHTML = "<p><strong>Bạn đã thử xong bước đặt hàng.</strong></p><p>Không có giao dịch, không thu tiền và không gửi thông tin đi đâu.</p>";
      cartBottom.innerHTML = '<button id="finish" type="button" class="btn dark">Quay về xem nhẫn <span aria-hidden="true">↗</span></button>';
      $("#finish").addEventListener("click",()=>{carton.close();document.getElementById("nhan").scrollIntoView({block:"start"});buy.focus({preventScroll:true});});
      return;
    }
    $("#cart-title").textContent = "Giỏ của bạn";
    if (!items.length) {
      cartBody.innerHTML = "<p>Chưa có nhẫn trong giỏ.</p><p>Chọn bản bạc và cỡ nhẫn để thử đặt hàng.</p>";
      cartBottom.replaceChildren();
      return;
    }
    cartBody.innerHTML = items.map((i, k) => {
      const m = models[i.style];
      return '<article class="cart-row"><img src="' + m.img + '" alt=""><div><strong>Vòng Nước</strong><small>' + m.name + ' / Cỡ ' + i.size + '</small><b>' + fmt(m.price*i.n) + '</b><div class="qty"><button type="button" data-row="'+k+'" data-delta="-1" aria-label="Giảm số lượng">−</button><span>' + i.n + '</span><button type="button" data-row="'+k+'" data-delta="1" aria-label="Tăng số lượng"' + (i.n >= 9 ? ' disabled' : '') + '>+</button><button type="button" class="remove" data-row="'+k+'" data-delta="0">Bỏ</button></div></div></article>';
    }).join("");
    cartBottom.innerHTML = '<div class="total"><span>Tạm tính</span><b aria-live="polite">' + fmt(items.reduce((total,i)=>total+models[i.style].price*i.n,0)) + '</b></div><button id="checkout" type="button" class="btn dark">Xác nhận đơn thử <span aria-hidden="true">↗</span></button><small>Không nhập địa chỉ, không thanh toán.</small>';
    $("#checkout").addEventListener("click",()=>{
      ordered = true; items = []; render(); $("#finish").focus();
    });
  }
  cartBody.addEventListener("click", e => {
    const button = e.target.closest("button[data-row]");
    if (!button) return;
    const idx = +button.dataset.row, delta = +button.dataset.delta;
    if (!items[idx]) return;
    if (!delta || items[idx].n+delta < 1) items.splice(idx,1); else items[idx].n = Math.min(9, items[idx].n+delta);
    render();
    (cartBody.querySelector('button[data-row="'+idx+'"][data-delta="'+delta+'"]:not(:disabled)')||$("#checkout")||carton.querySelector("[data-close]")).focus();
  });
  openCart.addEventListener("click", () => { ordered = false; render(); carton.showModal(); });
  buy.addEventListener("click", () => {
    const next = {style:style(),size:size(),n:1};
    const i = items.find(x=>x.style===next.style && x.size===next.size);
    if (i && i.n < 9) i.n++; else if (!i) items.push(next);
    $("#shop-note").textContent = "Đã chọn " + models[next.style].name.toLowerCase() + ", cỡ " + next.size + ".";
    ordered = false; render(); carton.showModal();
  });
  $("#open-guide").addEventListener("click", ()=>guide.showModal());
  [guide, carton].forEach(d => {
    d.querySelector("[data-close]").addEventListener("click", () => d.close());
    d.addEventListener("click", e => { if (e.target === d) {
      const r = d.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
    }});
  });
  sync();
  const motion = matchMedia("(prefers-reduced-motion: reduce)"), film = $("#film"), toggle = $("#toggle"), hero = $(".hero");
  let movieWanted = !motion.matches, visible = true;
  function display() {
    toggle.innerHTML = movieWanted ? '<span aria-hidden="true">Ⅱ</span> Dừng phim' : '<span aria-hidden="true">▶</span> Phát phim';
    toggle.setAttribute("aria-pressed", String(movieWanted));
  }
  function play() {
    if (!visible || !movieWanted || document.hidden) { film.pause(); return; }
    if (!film.getAttribute("src")) film.src = film.dataset.src;
    film.muted = true;
    film.play().catch(() => {
      if (!movieWanted || !visible || document.hidden) return;
      movieWanted = false; display();
    });
  }
  toggle.hidden = false;
  toggle.addEventListener("click", () => {movieWanted=!movieWanted;display();play();});
  motion.addEventListener("change", e => {
    movieWanted=!e.matches; if (e.matches) film.classList.remove("visible"); display(); play(); offsets();
  });
  film.addEventListener("playing",()=>film.classList.add("visible"));
  film.addEventListener("error",()=>{movieWanted=false;display();film.classList.remove("visible");});
  document.addEventListener("visibilitychange",play);
  if ("IntersectionObserver" in window) new IntersectionObserver(([e])=>{visible=e.isIntersecting;play();}, {threshold:0.12}).observe(hero);
  display(); play();
  const look=$(".look"), stone=$(".detail-shot");
  const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
  let ticking = false;
  function offsets(){
    ticking = false;
    if (motion.matches) return;
    const vh=window.innerHeight, s=window.scrollY, b=look.getBoundingClientRect(), c=stone.getBoundingClientRect();
    if(s<vh) hero.style.setProperty("--hero",clamp(s*.13,0,64)+"px");
    if(b.bottom>-80 && b.top<vh+80){
      const p=clamp((vh-b.top)/(vh+b.height),0,1);
      look.style.setProperty("--look-scale",1.015+0.125*p);
      look.style.setProperty("--lift",((.52-p)*48)+"px");
    }
    if(c.bottom>0&&c.top<vh){
      const p=clamp((vh-c.top)/(vh+c.height),0,1);
      stone.style.setProperty("--stone",1.02+0.16*p);
    }
  }
  const move = () => {if(!ticking){ticking=true;requestAnimationFrame(offsets);}};
  addEventListener("scroll",move,{passive:true}); addEventListener("resize",move); offsets();
})();
