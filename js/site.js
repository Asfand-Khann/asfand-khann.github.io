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

/* alert levels, anchored to published football concussion data: Typical <62 g, Caution 62 g, High risk 98 g, Danger 110 g+ */
const sevColor = g => g>=110?'#D7262E':g>=98?'#FF8A3D':g>=62?'#FFD23F':'#4563ff';
const sevName = g => g>=110?'Danger':g>=98?'High risk':g>=62?'Caution':'Typical';
/* rough force estimate: g x 14 lb (head + helmet mass, about 13.9 lb per g), rounded to the nearest 10 lb */
const lbs = g => (Math.round(g*13.9/10)*10).toLocaleString();

/* live box score (overview) — hits are scored against the alert levels above.
   A rotating roster: each hit lands on one player, and the bars show that player's own hit history. */
const box = $('lvBars');
if (box) {
  const ZONES = ['Front','Back','Left','Right'], RC = {SAFE:'#4563ff',WARNING:'#FFD23F',CRITICAL:'#FF8A3D',PULL:'#D7262E'};
  const ink = '#111214', N = 14;
  /* [number, position, how often they take contact] */
  const ROSTER = [['24','Linebacker',3],['55','Defensive tackle',4],['68','Offensive guard',4],['52','Center',3],['90','Defensive end',3],
                  ['32','Running back',3],['44','Fullback',2],['3','Safety',2],['11','Wide receiver',1],['7','Quarterback',1]]
    .map(([num,pos,w]) => ({num,pos,w,hits:[]}));
  /* most hits are typical (95% of college impacts are under 62.7 g); a few reach the higher levels */
  const randG = () => { const r=Math.random(); let g;
    if(r<.55)g=8+Math.random()*22;else if(r<.85)g=30+Math.random()*32;else if(r<.95)g=62+Math.random()*36;else if(r<.98)g=98+Math.random()*12;else g=110+Math.random()*25;
    return +g.toFixed(1); };
  const risk = hits => { if(!hits.length) return 'SAFE';
    const max=Math.max(...hits), hi=hits.filter(g=>g>=98).length, ca=hits.filter(g=>g>=62).length;
    if(max>=110||hi>=3||ca>=7||hits.length>=14) return 'PULL';
    if(hi>=2||ca>=5) return 'CRITICAL';
    if(max>=98||ca>=2) return 'WARNING'; return 'SAFE'; };
  /* earlier hits this game, so every player already has a history */
  ROSTER.forEach(p => { const n = 1 + Math.floor(Math.random()*(2+p.w)); for (let i=0;i<n;i++){ const g=randG(); if (risk([...p.hits,g])!=='PULL') p.hits.push(g); } });
  for (let i=0;i<N;i++){ const b=document.createElement('div'); b.className='bar'; box.appendChild(b); }

  /* game clock: 12-minute quarters, counting down in real time */
  let q = 1, left = 12*60 - Math.floor(Math.random()*90);
  const tick = () => {
    $('lvQ').textContent = 'Q'+q; $('lvClock').textContent = String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');
    if (--left < 0) { left = 12*60; q = q===4 ? 1 : q+1; if (q===1) ROSTER.forEach(p=>p.hits=[]); }
  };
  tick(); setInterval(tick, 1000);

  const pick = () => {
    const live = ROSTER.filter(p => risk(p.hits)!=='PULL');
    if (!live.length) { ROSTER.forEach(p=>p.hits=[]); return pick(); }
    let r = Math.random()*live.reduce((t,p)=>t+p.w,0);
    return live.find(p => (r-=p.w) < 0) || live[0];
  };
  const hit = () => {
    const p = pick(), g = randG(), z = ZONES[Math.floor(Math.random()*4)];
    p.hits.push(g);
    $('lvWho').textContent = `#${p.num} · ${p.pos} · last impact`;
    $('lvG').innerHTML = g.toFixed(1)+'<small>g</small>'; $('lvLb').textContent = '≈ '+lbs(g)+' lb of force';
    $('lvRot').textContent = Math.round(g*48+Math.random()*900).toLocaleString();
    $('lvZone').textContent = z; $('lvHits').textContent = p.hits.length;
    ZONES.forEach(n=>{ const el=$('z'+n); el.style.fill = n===z?sevColor(g):'#4563ff'; el.style.opacity = n===z?.95:.15; });
    $('lvHistL').textContent = `#${p.num} hit history this game`;
    const recent = p.hits.slice(-N);
    [...box.children].forEach((b,i)=>{ const v=recent[i-(N-recent.length)];
      b.classList.toggle('new', i===N-1);
      if(v===undefined){b.style.height='3px';b.style.background='#E4E4DF';b.title='';} else {b.style.height=Math.max(6,Math.min(100,v/140*100))+'%';b.style.background=sevColor(v);b.title=v.toFixed(1)+' g · ≈ '+lbs(v)+' lb';} });
    const r = risk(p.hits), badge = $('lvBadge'); badge.textContent = r; badge.style.background = RC[r]; badge.style.color = r==='WARNING'?ink:'#fff';
    const al = $('lvAlert');
    if (r==='PULL'||r==='CRITICAL') { $('lvAlertTxt').textContent = r==='PULL'?`Pull #${p.num} — remove now`:`Critical — monitor #${p.num} now`; al.style.background=RC[r]; al.style.color=r==='PULL'?'#fff':ink; al.classList.add('show'); }
    else { al.classList.remove('show'); al.style.background='transparent'; }
  };
  hit();
  const next = () => setTimeout(() => { hit(); next(); }, 4500 + Math.random()*3500);
  if (!reduce) next();
}

/* biomechanics waveform (science page) — half-sine style impact pulse with a lagging rotational trace */
const wave = $('wave');
if (wave) {
  let pulse = null;
  const FONT = 'Montserrat, Arial, sans-serif', DISP = 'Druk Wide, Arial Black, sans-serif';
  const newPulse = () => { const peak = 45 + Math.random()*80, dur = 9 + Math.random()*7, rot = peak*48 + Math.random()*900; pulse = {peak, dur, rot}; };
  const drawWave = () => {
    const W = wave.clientWidth, H = wave.clientHeight; if(!W||!H) return;
    const pad = {l:44,r:14,t:14,b:30}, iw = W-pad.l-pad.r, ih = H-pad.t-pad.b, T = 30, gMax = 140;
    const x = t => pad.l + t/T*iw, y = g => pad.t + ih - g/gMax*ih;
    const small = W < 520;
    let grid='';
    /* shaded alert levels, as in NeuroGuard's threshold chart */
    [[0,62,'#4563ff',.07,'TYPICAL'],[62,98,'#FFD23F',.28,'CAUTION 62g'],[98,110,'#FF8A3D',.25,'HIGH RISK 98g'],[110,140,'#D7262E',.16,'DANGER 110g+']].forEach(([a,b,c,o,t])=>{
      grid+=`<rect x="${pad.l}" y="${y(b)}" width="${iw}" height="${y(a)-y(b)}" fill="${c}" opacity="${o}"/>`;
      if(a) grid+=`<line x1="${pad.l}" x2="${W-pad.r}" y1="${y(a)}" y2="${y(a)}" stroke="${c}" stroke-dasharray="5 5" stroke-width="1.5"/>`;
      grid+=`<text x="${W-pad.r-8}" y="${y(b)+(b-a<20?15:17)}" text-anchor="end" font-size="10" font-weight="800" letter-spacing=".8" fill="#3B3E44" font-family="${FONT}">${t}</text>`; });
    (small?[0,40,80,120]:[0,20,40,60,80,100,120,140]).forEach(g=>{ grid+=`<line x1="${pad.l}" x2="${W-pad.r}" y1="${y(g)}" y2="${y(g)}" stroke="${g?'rgba(17,18,20,.08)':'#111214'}" stroke-width="${g?1:2}"/>`;
      grid+=`<text x="${pad.l-8}" y="${y(g)+4}" text-anchor="end" font-size="11" fill="#6A6D74" font-family="${FONT}" font-weight="700">${g}g</text>`; });
    (small?[0,10,20,30]:[0,5,10,15,20,25,30]).forEach(t=>{ grid+=`<text x="${x(t)}" y="${H-8}" text-anchor="middle" font-size="11" fill="#6A6D74" font-family="${FONT}" font-weight="700">${t}ms</text>`; });
    const t0 = 6, {peak,dur,rot} = pulse; let lin='', rt='';
    for(let i=0;i<=160;i++){ const t=i/160*T;
      let g = (t>t0 && t<t0+dur) ? peak*Math.sin(Math.PI*(t-t0)/dur)**1.6 : 0; g += Math.sin(t*9)*.8+1;
      let r = (t>t0+1 && t<t0+dur+5) ? (rot/90)*Math.sin(Math.PI*(t-t0-1)/(dur+4))**1.3 : 0; r += Math.cos(t*7)*.6+1;
      lin += (i?'L':'M')+x(t).toFixed(1)+' '+y(g).toFixed(1); rt += (i?'L':'M')+x(t).toFixed(1)+' '+y(r).toFixed(1); }
    const px = x(t0+dur/2), py = y(peak);
    wave.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Impact waveform peaking at ${peak.toFixed(0)} g">${grid}
      <path d="${lin} L${x(T)} ${y(0)} L${x(0)} ${y(0)}Z" fill="#4563ff" opacity=".12"/>
      <path d="${rt}" fill="none" stroke="#111214" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="${lin}" fill="none" stroke="#4563ff" stroke-width="3.5" stroke-linejoin="round"/>
      <circle cx="${px}" cy="${py}" r="6" fill="#fff" stroke="#4563ff" stroke-width="3.5"/>
      <text x="${Math.min(px+12,W-(small?118:230))}" y="${Math.max(py-10,18)}" font-size="14" font-weight="900" font-family="${DISP}" fill="#111214">PEAK ${peak.toFixed(1)}g${small?'':' · '+sevName(peak).toUpperCase()}</text></svg>`;
    $('pkLin').innerHTML = peak.toFixed(1)+'<small>g</small>'; $('pkLb').innerHTML = '≈ '+lbs(peak)+'<small>lb</small>'; $('pkRot').innerHTML = Math.round(rot).toLocaleString()+'<small>rad/s²</small>'; $('pkDur').innerHTML = dur.toFixed(1)+'<small>ms</small>';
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
