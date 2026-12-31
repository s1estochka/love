(() => {
const c = document.getElementById('sky'), x = c.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let w, h, mode = '', since = 0, px = 0, sparks = [];
const R = Math.random;
const dots = n => Array.from({length:n}, () => ({x:R(), y:R(), r:R()*1.6+.4, p:R()*7}));
const stars = dots(130), snow = dots(80), gold = dots(35), heart = dots(150);
function size(){ const d = Math.min(devicePixelRatio||1, 2); w = innerWidth; h = innerHeight; c.width = w*d; c.height = h*d; x.setTransform(d,0,0,d,0,0); if(calm) draw(0); }
function dot(a, b, r, col, o){ x.globalAlpha = o; x.fillStyle = col; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }
function burst(){ const bx = w*(.15+R()*.7), by = h*(.1+R()*.35);
  for(let i=0;i<36;i++){ const a = i/36*6.283, v = 1+R(); sparks.push({x:bx,y:by,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1}); } }
function draw(t){
  x.clearRect(0,0,w,h);
  stars.forEach(s => dot(s.x*w+px*s.r, s.y*h, s.r*.8, '#F5EEE2', .5+.4*Math.sin(t/900+s.p)));
  gold.forEach(s => dot((s.x*w+Math.sin(t/4000+s.p)*30), ((s.y-t/90000)%1+1)%1*h, s.r*1.3, '#E8C98C', .35));
  snow.forEach(s => dot((s.x*w+Math.sin(t/2000+s.p)*20+px*s.r*3), (s.y*h+t*.012*s.r)%h, s.r*1.4, '#fff', .45));
  if(mode==='heart' || mode==='party'){
    const k = calm ? 1 : Math.min((t-since)/5000, 1), e = k*k*(3-2*k);
    const scale = Math.min(w,h)/40 * (calm ? 1 : 1+.025*Math.sin(t/600));
    heart.forEach((s,i) => { const a = i/heart.length*6.283;
      const hx = w/2 + 16*Math.sin(a)**3*scale;
      const hy = h/2 - (13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*scale;
      const X = s.x*w+(hx-s.x*w)*e, Y = s.y*h+(hy-s.y*h)*e, bright = mode==='party';
      dot(X,Y,s.r*4,'#E8C98C',bright?.18:.07); dot(X,Y,s.r,'#E8C98C',bright?1:.6); });
  }
  if(mode==='party' && !calm){
    if(R()<.018) burst();
    if(R()<.08) sparks.push({x:R()*w,y:h+20,vx:0,vy:-1,life:2.5,heart:1});
    sparks = sparks.filter(s => (s.life -= .008) > 0);
    sparks.forEach(s => { s.x+=s.vx; s.y+=s.vy; const o = Math.min(s.life,.8);
      if(s.heart){ x.globalAlpha=o; x.fillStyle='#e9b4bd'; x.font='20px serif'; x.fillText('♥',s.x,s.y); }
      else { s.vy+=.008; dot(s.x,s.y,1.8,'#E8C98C',o); } });
  }
  x.globalAlpha = 1;
}
addEventListener('resize', size);
addEventListener('pointermove', e => px = (e.clientX/w-.5)*6);
size();
if(!calm) (function loop(t){ draw(t||0); requestAnimationFrame(loop); })();
window.FX = { calm, set(m){ mode = m; since = performance.now(); sparks = []; if(calm) draw(0); } };
})();
