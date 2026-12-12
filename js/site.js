{
/* ================== SETTINGS — edit these ================== */
const SETTINGS = {
  FORM_ENDPOINT: "",                       // paste a Formspree/Basin/Getform URL; blank = opens email app
  CONTACT_EMAIL: "hello@neuroguard.com",   // your real email
  DASHBOARD_URL: "https://neuroguardmobile.netlify.app/",
  INSTAGRAM: "", TIKTOK: "", LINKEDIN: ""  // full profile URLs once the accounts exist
};
/* =========================================================== */
const $ = id => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* intro: overview page only, once per visit; tap, click or any key skips it */
const intro = $('intro');
if (intro) {
  let seen = false;
  try { seen = sessionStorage.getItem('ngIntro')==='1'; sessionStorage.setItem('ngIntro','1'); } catch(e) {}
  const end = () => { if (intro.classList.contains('gone')) return; intro.classList.add('done'); setTimeout(()=>intro.classList.add('gone'), reduce?350:520); removeEventListener('keydown', end); };
  if (seen) intro.classList.add('gone');
  else { intro.addEventListener('click', end); addEventListener('keydown', end); setTimeout(end, reduce?900:2200); }
}

/* settings into the page */
if ($('yr')) $('yr').textContent = new Date().getFullYear();
if ($('contactEmail')) { $('contactEmail').href = 'mailto:' + SETTINGS.CONTACT_EMAIL; $('contactEmail').textContent = SETTINGS.CONTACT_EMAIL; }
if ($('demoOpen')) $('demoOpen').href = SETTINGS.DASHBOARD_URL;
if ($('demoFrame')) $('demoFrame').src = SETTINGS.DASHBOARD_URL;
document.querySelectorAll('[data-social]').forEach(a => {
  const url = SETTINGS[a.dataset.social.toUpperCase()];
  if (url) a.href = url; else { a.removeAttribute('target'); a.title = 'Coming soon'; a.addEventListener('click', e => e.preventDefault()); }
});

/* nav */
const nav = $('nav'), menuBtn = $('menuBtn'), mbar = $('mbar');
const onScroll = () => { nav.classList.toggle('solid', scrollY > 40); if (mbar) mbar.classList.toggle('show', scrollY > innerHeight*0.6 && (innerHeight + scrollY) < document.body.scrollHeight - 300); };
addEventListener('scroll', onScroll, {passive:true}); onScroll();
const closeMenu = () => { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false); menuBtn.setAttribute('aria-label','Open menu'); };
menuBtn.addEventListener('click', () => { const o = nav.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', o); menuBtn.setAttribute('aria-label', o?'Close menu':'Open menu'); });
addEventListener('keydown', e => { if (e.key==='Escape' && nav.classList.contains('open')) { closeMenu(); menuBtn.focus(); } });
document.querySelectorAll('#navLinks a').forEach(a => a.addEventListener('click', closeMenu));

const sevColor = g => g>=130?'#D7262E':g>=100?'#FF8A3D':g>=80?'#FFD23F':g>=60?'#9DA1A8':'#4563ff';
const sevName = g => g>=130?'Danger':g>=100?'High risk':g>=80?'Caution':g>=60?'Monitor':'Safe';

/* live ticker (every page) + box score (overview) — same thresholds and risk rules as the coach dashboard */
const ZONES = ['Front','Back','Left','Right'], RC = {SAFE:'#4563ff',WARNING:'#FFD23F',CRITICAL:'#FF8A3D',PULL:'#D7262E'};
const ROSTER = [['7','QB'],['55','DL'],['32','RB'],['11','WR'],['68','OL'],['3','S'],['44','FB']];
const randG = () => { const r=Math.random(); let g;
  if(r<.38)g=8+Math.random()*20;else if(r<.66)g=28+Math.random()*30;else if(r<.84)g=58+Math.random()*24;else if(r<.95)g=82+Math.random()*30;else g=112+Math.random()*30;
  return +g.toFixed(1); };
const zone = () => ZONES[Math.floor(Math.random()*4)];
const tk = $('tkList'), bars = $('lvBars'), N = 18;
let hits = [], feed = [];
if (bars) for (let i=0;i<N;i++){ const b=document.createElement('div'); b.className='bar'; b.style.cssText='height:4px;background:#2A2D33'; bars.appendChild(b); }
const risk = () => { if(!hits.length) return 'SAFE';
  const max=Math.max(...hits), a100=hits.filter(g=>g>=100).length, a80=hits.filter(g=>g>=80).length;
  if(max>=150||a100>=3||a80>=7||hits.length>=14) return 'PULL';
  if(max>=130||a100>=2||a80>=5) return 'CRITICAL';
  if(max>=100||a80>=2) return 'WARNING'; return 'SAFE'; };
function pushFeed(num,pos,g,z){
  if (!tk) return;
  feed.unshift({num,pos,g,z}); feed = feed.slice(0,10);
  tk.innerHTML = feed.map(f=>`<span>#${f.num} ${f.pos}<b style="color:${f.g>=80?sevColor(f.g):'#fff'}">${f.g.toFixed(1)}g</b>${f.z} · ${sevName(f.g)}</span>`).join('');
}
function hit(){
  if (hits.length>=14 || risk()==='PULL') hits=[];
  const g=randG(), z=zone(); hits.push(g);
  if ($('lvG')) {
    $('lvG').innerHTML = g.toFixed(1)+'<small>g</small>'; $('lvG').style.color = g>=80?sevColor(g):'#fff';
    $('lvRot').textContent = Math.round(g*48+Math.random()*900).toLocaleString();
    $('lvZone').textContent=z; $('lvHits').textContent=hits.length;
    ZONES.forEach(n=>{ const p=$('z'+n); p.style.fill = n===z?sevColor(g):'#4563ff'; p.style.opacity = n===z?.95:.2; });
    const recent=hits.slice(-N);
    [...bars.children].forEach((b,i)=>{ const v=recent[i-(N-recent.length)];
      if(v===undefined){b.style.height='4px';b.style.background='#2A2D33';} else {b.style.height=Math.max(6,Math.min(100,v/150*100))+'%';b.style.background=sevColor(v);} });
    const r=risk(), badge=$('lvBadge'); badge.textContent=r; badge.style.background=RC[r]; badge.style.color=r==='WARNING'?'#111':'#fff';
    const al=$('lvAlert');
    if(r==='PULL'||r==='CRITICAL'){ $('lvAlertTxt').textContent = r==='PULL'?'Pull player — remove now':'Critical — monitor now'; al.style.background=RC[r]; al.style.color=r==='CRITICAL'?'#111':'#fff'; al.classList.add('show'); }
    else { al.classList.remove('show'); al.style.background='transparent'; }
  }
  pushFeed('24','LB',g,z);
  const o = ROSTER[Math.floor(Math.random()*ROSTER.length)];
  pushFeed(o[0],o[1],randG(),zone());
}
if (tk || bars) { for(let i=0;i<3;i++) hit(); if(!reduce) setInterval(hit, 1900); }

/* biomechanics waveform (science page) — half-sine style impact pulse with a lagging rotational trace */
const wave = $('wave');
if (wave) {
  let pulse = null;
  const FONT = 'Montserrat, Arial, sans-serif', DISP = 'Druk Wide, Arial Black, sans-serif';
  const newPulse = () => { const peak = 55 + Math.random()*75, dur = 9 + Math.random()*7, rot = peak*48 + Math.random()*900; pulse = {peak, dur, rot}; };
  const drawWave = () => {
    const W = wave.clientWidth, H = wave.clientHeight; if(!W||!H) return;
    const pad = {l:44,r:14,t:14,b:30}, iw = W-pad.l-pad.r, ih = H-pad.t-pad.b, T = 30, gMax = 150;
    const x = t => pad.l + t/T*iw, y = g => pad.t + ih - g/gMax*ih;
    const small = W < 520;
    let grid='';
    [0,50,100,150].forEach(g=>{ grid+=`<line x1="${pad.l}" x2="${W-pad.r}" y1="${y(g)}" y2="${y(g)}" stroke="${g?'#E4E4DF':'#111214'}" stroke-width="${g?1:2}"/>`;
      grid+=`<text x="${pad.l-8}" y="${y(g)+4}" text-anchor="end" font-size="11" fill="#6A6D74" font-family="${FONT}" font-weight="700">${g}g</text>`; });
    (small?[0,10,20,30]:[0,5,10,15,20,25,30]).forEach(t=>{ grid+=`<text x="${x(t)}" y="${H-8}" text-anchor="middle" font-size="11" fill="#6A6D74" font-family="${FONT}" font-weight="700">${t}ms</text>`; });
    [80,100,130].forEach(g=>{ grid+=`<line x1="${pad.l}" x2="${W-pad.r}" y1="${y(g)}" y2="${y(g)}" stroke="${sevColor(g)}" stroke-dasharray="5 5" stroke-width="1.5"/>`; });
    const t0 = 6, {peak,dur,rot} = pulse; let lin='', rt='';
    for(let i=0;i<=160;i++){ const t=i/160*T;
      let g = (t>t0 && t<t0+dur) ? peak*Math.sin(Math.PI*(t-t0)/dur)**1.6 : 0; g += Math.sin(t*9)*.8+1;
      let r = (t>t0+1 && t<t0+dur+5) ? (rot/90)*Math.sin(Math.PI*(t-t0-1)/(dur+4))**1.3 : 0; r += Math.cos(t*7)*.6+1;
      lin += (i?'L':'M')+x(t).toFixed(1)+' '+y(g).toFixed(1); rt += (i?'L':'M')+x(t).toFixed(1)+' '+y(r).toFixed(1); }
    const px = x(t0+dur/2), py = y(peak);
    wave.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Impact waveform peaking at ${peak.toFixed(0)} g">${grid}
      <path d="${lin} L${x(T)} ${y(0)} L${x(0)} ${y(0)}Z" fill="#4563ff" opacity=".12"/>
      <path d="${rt}" fill="none" stroke="#D7262E" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="${lin}" fill="none" stroke="#4563ff" stroke-width="3.5" stroke-linejoin="round"/>
      <circle cx="${px}" cy="${py}" r="6" fill="#fff" stroke="#4563ff" stroke-width="3.5"/>
      <text x="${Math.min(px+12,W-118)}" y="${Math.max(py-10,18)}" font-size="14" font-weight="900" font-family="${DISP}" fill="#111214">PEAK ${peak.toFixed(1)}g</text></svg>`;
    $('pkLin').textContent = peak.toFixed(1)+' g'; $('pkRot').textContent = Math.round(rot).toLocaleString()+' rad/s²'; $('pkDur').textContent = dur.toFixed(1)+' ms';
  };
  newPulse(); const waveObs = new ResizeObserver(drawWave); waveObs.observe(wave);
  if(!reduce) setInterval(()=>{ newPulse(); drawWave(); }, 4200);
}

/* waitlist */
const form = $('joinForm');
if (form) form.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, msg = $('formMsg'), data = Object.fromEntries(new FormData(f));
  if (!data.name.trim() || !/^\S+@\S+\.\S+$/.test(data.email)) { msg.textContent = 'Please add your name and a valid email.'; return; }
  if (SETTINGS.FORM_ENDPOINT) {
    msg.textContent = 'Sending…';
    try { const r = await fetch(SETTINGS.FORM_ENDPOINT, {method:'POST', headers:{'Accept':'application/json','Content-Type':'application/json'}, body: JSON.stringify(data)});
      if (!r.ok) throw 0; f.reset(); msg.textContent = "You're on the list. We'll be in touch."; }
    catch { msg.textContent = 'Something went wrong. Email us at ' + SETTINGS.CONTACT_EMAIL; }
  } else {
    const body = encodeURIComponent(`Name: ${data.name}\nEmail: ${data.email}\nRole: ${data.role}\nTeam/School: ${data.organization||''}`);
    location.href = `mailto:${SETTINGS.CONTACT_EMAIL}?subject=NeuroGuard%20waitlist&body=${body}`;
    msg.textContent = 'Opening your email app… or write to ' + SETTINGS.CONTACT_EMAIL;
  }
});
}
