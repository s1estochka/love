const $ = s => document.querySelector(s), screens = [...document.querySelectorAll('.screen')];
const audio = $('#piano'), musicBtn = $('#music'), G = window.gsap;
let level = .35, busy = false;

function fade(v){ level = v; if(G) G.to(audio,{volume:v,duration:2}); else audio.volume = v; }
musicBtn.onclick = async () => {
  if(audio.paused){
    try { audio.volume = 0; await audio.play(); fade(level); musicBtn.textContent = '♫ Вимкнути музику'; }
    catch { musicBtn.textContent = '♫ Музика недоступна'; }
  } else { audio.pause(); musicBtn.textContent = '♫ Увімкнути музику'; }
};

function reveal(screen){
  if(!G || FX.calm) return;
  let at = .2;
  screen.querySelectorAll('.r').forEach(el => {
    at += Number(el.dataset.delay || 0);
    G.fromTo(el,{autoAlpha:0,y:12},{autoAlpha:1,y:0,duration:1.2,delay:at});
    at += el.matches('.btn') ? 0 : .9;
  });
}
function show(next){
  if(busy) return; busy = true;
  const old = $('.screen.active');
  const swap = () => {
    old.classList.remove('active'); next.classList.add('active'); scrollTo(0,0);
    const sky = next.dataset.sky || '';
    FX.set(sky); document.body.classList.toggle('dim', sky==='dark');
    fade(sky==='dark' ? .15 : sky==='party' ? .6 : .35);
    $('#progress').style.width = Math.min(screens.indexOf(next)/6,1)*100+'%';
    if(G) G.set(next,{opacity:1});
    reveal(next); busy = false;
  };
  if(G && !FX.calm) G.to(old,{opacity:0,duration:.8,onComplete:swap}); else swap();
}
document.querySelectorAll('.next').forEach(b => b.onclick = () => show(screens[screens.indexOf(b.closest('.screen'))+1]));
$('#yes').onclick = () => show($('#a-yes'));
$('#later').onclick = () => show($('#a-later'));
reveal(screens[0]);

// Фото: assets/images/1.jpg ... 8.jpg
const gallery = $('#gallery'), box = $('#box'), big = box.querySelector('img');
let current = 0, failed = 0, startX = 0;
const photos = () => [...gallery.querySelectorAll('img')];
function open(i){ const p = photos(); current = (i+p.length)%p.length; big.src = p[current].src; if(!box.open) box.showModal(); }
for(let n=1;n<=8;n++){
  const card = document.createElement('button'), img = new Image();
  card.className = 'card'; img.loading = 'lazy'; img.alt = 'Фото '+n;
  img.onerror = () => { card.remove(); if(++failed===8) $('#empty').hidden = false; };
  img.src = `assets/images/${n}.jpg`;
  card.append(img); gallery.append(card);
  card.onclick = () => open(photos().indexOf(img));
}
box.querySelector('.x').onclick = () => box.close();
box.querySelector('.prev').onclick = () => open(current-1);
box.querySelector('.nxt').onclick = () => open(current+1);
box.onclick = e => { if(e.target===box) box.close(); };
box.onkeydown = e => { if(e.key==='ArrowLeft') open(current-1); if(e.key==='ArrowRight') open(current+1); };
big.ontouchstart = e => startX = e.touches[0].clientX;
big.ontouchend = e => { const d = e.changedTouches[0].clientX-startX; if(Math.abs(d)>50) open(current+(d<0?1:-1)); };

document.querySelectorAll('.send').forEach(b => b.onclick = async () => {
  const text = b.dataset.msg;
  try {
    if(navigator.share) await navigator.share({text});
    else { await navigator.clipboard.writeText(text); b.textContent = 'Скопійовано. Встав у наш чат ❤️'; }
  } catch(e) { if(e.name !== 'AbortError') b.textContent = 'Напиши мені свою відповідь ❤️'; }
});
