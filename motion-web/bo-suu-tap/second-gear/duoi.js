/* Phần dưới trang: phim theo ngày, ngã ba bằng lái, tháng, thư hỏi chỗ */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], still = matchMedia('(prefers-reduced-motion:reduce)');
const MONTHS = $$('#mo option').map(o => o.textContent);

/* Phim chỉ nạp và chạy khi nằm trong tầm nhìn */
const live = new Map(); let stop = false;
const sync = () => live.forEach((ok, v) => { if (ok && !stop && !still.matches && !document.hidden) { if (!v.src) v.src = innerWidth <= 500 && v.dataset.nho || v.dataset.src; v.play().catch(() => { }); } else v.pause(); });
const CAP = ['Riders on a pass in Ha Giang', 'Limestone country, Ha Giang', 'Nho Que River, Tu San Canyon', 'A valley in Meo Vac'];
const boxes = $$('.khung'), vids = boxes.map(b => b.firstElementChild); let day = 0, onStage = false;
const pick = () => { boxes.forEach((b, i) => b.classList.toggle('on', i == day)); vids.forEach((v, i) => live.set(v, onStage && i == day)); $('#cap').textContent = CAP[day]; sync(); };
new IntersectionObserver(e => { onStage = e.at(-1).isIntersecting; pick(); }).observe($('#man'));
const mid = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { day = e.target.dataset.n - 1; pick(); } }, { rootMargin: '-55% 0px -44% 0px' });
$$('.ngay').forEach(x => mid.observe(x));
new IntersectionObserver(e => { live.set($('#vc'), e.at(-1).isIntersecting); sync(); }).observe($('#vc'));
const tell = () => $$('.dung').forEach(b => { b.hidden = still.matches; b.textContent = stop ? 'Play video' : 'Pause video'; });
$$('.dung').forEach(b => b.addEventListener('click', () => { stop = !stop; tell(); sync(); })); tell();
still.addEventListener('change', () => { tell(); sync(); }); document.addEventListener('visibilitychange', sync);

/* Bằng lái: chỉ nói lại điều trang chính thức ghi, kèm link. Đọc ngày 23/12/2026. Mỹ: chưa đọc được trang chính thức nào nói rõ, nên không hứa. */
const LAW = {
  uk: ['lai', 'You can drive, with both papers', 'Bring your UK license and the 1968 version of the international driving permit, and carry both. You also need third-party insurance by law. If you aren’t an experienced rider, take the back seat.', 'GOV.UK travel advice', 'https://www.gov.uk/foreign-travel-advice/vietnam/safety-and-security'],
  au: ['sau', 'Back seat', 'Your embassy says you need a Vietnamese license for anything of 50cc or more, and a short visit isn’t long enough to get one. Our bikes are bigger than that.', 'the Australian Embassy in Hanoi', 'https://vietnam.embassy.gov.au/hnoi/Driving_in_Vietnam.html'],
  nz: ['sau', 'Back seat', 'Your foreign ministry says a Vietnamese license is mandatory on motorcycles over 50cc. Our bikes are bigger than that.', 'New Zealand MFAT', 'https://www.mfat.govt.nz/en/countries-and-regions/asia/viet-nam/new-zealand-embassy/driving-in-viet-nam'],
  ca: ['sau', 'Back seat', 'Vietnam doesn’t recognize Canadian licenses, or international permits issued in Canada.', 'the Government of Canada', 'https://travel.gc.ca/destinations/vietnam'],
  us: ['sau', 'Plan on the back seat', 'As of December 23, 2026 we haven’t found an official page that says a US license is good here, so we won’t put you up front on a guess. If you hold another license, send us a photo.', 'State Department page on Vietnam', 'https://travel.state.gov/content/travel/en/international-travel/International-Travel-Country-Information-Pages/Vietnam.html'],
  xx: ['', 'Ask us first', 'It depends on your license and on which international permit your country gives out. Check with your embassy, then send us a photo of both papers before you pay. We’ll hold a back seat for you while we sort it out.'],
};
$$('.nuoc button').forEach(b => b.addEventListener('click', () => {
  const [seat, head, say, name, url] = LAW[b.dataset.c];
  $$('.nuoc button').forEach(x => x.setAttribute('aria-pressed', x == b));
  $('#dap').innerHTML = `<h3>${head}</h3><p>${say}</p><p class="ng">${!url ? '' : b.dataset.c == 'us' ? `Start with the <a href="${url}">${name}</a>. ` : `From <a href="${url}">${name}</a>, read on December 23, 2026. `}Rules change, so check again before you fly.</p>`;
  for (const id of ['lai', 'sau']) $('#' + id).classList.toggle('on', id == seat);
  $('.b1').classList.toggle('on', seat == 'lai'); $('.b2').classList.toggle('on', seat == 'sau');
}));

/* Tháng và thư dùng chung một lựa chọn */
const n = { back: 2, drive: 0 }, WORD = ['', 'one', 'two', 'three', 'four', 'five', 'six'];
function month(i) {
  $$('#hang button').forEach((b, j) => b.setAttribute('aria-pressed', i == j)); $('#tn').textContent = MONTHS[i]; $('#tt').textContent = $$('#hang button')[i].dataset.t;
  if (!$('#mo').options[i].disabled) $('#mo').value = i; letter();
}
function letter() {
  const all = n.back + n.drive, sum = n.back * 289 + n.drive * 259, m = MONTHS[$('#mo').value];
  $('#nb').textContent = n.back; $('#nd').textContent = n.drive; $('#tong').textContent = '$' + sum.toLocaleString('en-US'); $('#tg').textContent = all == 1 ? 'for four days, just you' : `for four days, for ${WORD[all]} of you`;
  $$('.dem button').forEach(b => b.disabled = b.dataset.d > 0 ? all >= 6 : n[b.dataset.f] == 0 || all == 1);
  const who = [n.back && `${n.back} on the back`, n.drive && `${n.drive} driving`].filter(Boolean).join(' and ');
  $('#gui').href = 'mailto:ride@secondgear.example?subject=' + encodeURIComponent(`Ha Giang Loop in ${m}`) + '&body=' + encodeURIComponent(`Hi,\n\nWe'd like to ride the loop in ${m}: ${who}.\nDates that work for us: \n${n.drive ? 'Licenses are from: \n' : ''}\nThanks!`).replace("We'd", all == 1 ? "I'd" : "We'd").replace('for%20us', all == 1 ? 'for%20me' : 'for%20us');
}
$$('#hang button').forEach((b, i) => b.addEventListener('click', () => month(i)));
$('#mo').addEventListener('change', e => month(+e.target.value));
$$('.dem button').forEach(b => b.addEventListener('click', () => { n[b.dataset.f] += +b.dataset.d; letter(); }));
$('#f').addEventListener('submit', e => e.preventDefault()); letter();
