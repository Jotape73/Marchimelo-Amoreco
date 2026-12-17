(function(){
'use strict';

var D = window.DADOS;
var FOTOS = (window.FOTOS || []).map(function(f){ return { src:'img/' + encodeURIComponent(f), cap:(D.legendas || {})[f] || '' }; });
var DAY = 86400000;
var START = new Date(D.inicio[0], D.inicio[1] - 1, D.inicio[2]);

function $(id){ return document.getElementById(id); }
function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
function daysTogether(){ return Math.max(0, Math.floor((Date.now() - START) / DAY)); }
function addDays(d, n){ var r = new Date(d); r.setDate(r.getDate() + n); return r; }
function fmtDate(d){ return d.toLocaleDateString('pt-BR', { day:'numeric', month:'long', year:'numeric' }); }
function fmtNum(n){ return Math.round(n).toLocaleString('pt-BR'); }
function haptic(ms){ if(navigator.vibrate) try{ navigator.vibrate(ms || 12); }catch(e){} }
// primeira letra de cada frase em maiúscula (pra texto digitado ou vindo do banco)
function cap(t){ return String(t).replace(/(^|[^.][.!?]\s+)([a-zà-öø-ÿ])/g, function(m, a, b){ return a + b.toUpperCase(); }); }
function icon(n){ return '<svg class="i" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
function photo(i){ return FOTOS.length ? FOTOS[((i % FOTOS.length) + FOTOS.length) % FOTOS.length] : { src:'', cap:'' }; }

// localStorage pode falhar (aba anônima etc.) — o site funciona sem ele
var store = {
  get:function(k, def){ try{ var v = localStorage.getItem('mea.' + k); return v ? JSON.parse(v) : def; }catch(e){ return def; } },
  set:function(k, v){ try{ localStorage.setItem('mea.' + k, JSON.stringify(v)); }catch(e){} }
};

// ---------- efeitos ----------
function confetti(x, y, count){
  var colors = ['#55489D','#a399e6','#6e1018','#fbf8f4'];
  for(var i = 0; i < (count || 18); i++){
    var d = el('div', 'confetti');
    var size = 5 + Math.random() * 5;
    d.style.width = size + 'px';
    d.style.height = (size * .45) + 'px';
    d.style.left = x + (Math.random() * 140 - 70) + 'px';
    d.style.top = y + 'px';
    d.style.background = colors[i % colors.length];
    d.style.animationDuration = (.9 + Math.random() * .9) + 's';
    document.body.appendChild(d);
    setTimeout(d.remove.bind(d), 2000);
  }
}
function confettiFrom(node, count){ var r = node.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + r.height / 3, count); }

var toastTimer;
function toast(msg){
  var t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){ t.classList.remove('show'); }, 2600);
}

function celebrate(title, text){
  $('celebrateTitle').textContent = title;
  $('celebrateText').textContent = text;
  $('celebrate').classList.add('show');
  confetti(window.innerWidth / 2, 40, 50);
  haptic([30, 60, 30]);
}
$('celebrateClose').addEventListener('click', function(){ $('celebrate').classList.remove('show'); });

function countUp(node, target, ms){
  var t0 = performance.now();
  (function step(t){
    var p = Math.min(1, (t - t0) / ms);
    node.textContent = fmtNum(target * (1 - Math.pow(1 - p, 3)));
    if(p < 1) requestAnimationFrame(step);
  })(t0);
}

// modais fecham com o botão "voltar" do celular
var modalClose = null;
function openModal(closeFn){
  modalClose = closeFn;
  document.body.classList.add('modal-open');
  history.pushState({ modal:true }, '');
}
function closeModal(){
  if(!modalClose) return;
  var fn = modalClose; modalClose = null;
  document.body.classList.remove('modal-open');
  fn();
  if(history.state && history.state.modal) history.back();
}
window.addEventListener('popstate', function(){
  if(!modalClose) return;
  var fn = modalClose; modalClose = null;
  document.body.classList.remove('modal-open');
  fn();
});
document.addEventListener('keydown', function(e){ if(e.key === 'Escape') closeModal(); });

// ---------- corações flutuando ----------
(function(){
  var box = $('floatingHearts');
  for(var i = 0; i < 14; i++){
    var h = el('span', 'fh', '♥');
    h.style.left = (Math.random() * 100) + 'vw';
    h.style.fontSize = (12 + Math.random() * 16) + 'px';
    h.style.animationDuration = (10 + Math.random() * 12) + 's';
    h.style.animationDelay = (Math.random() * 14) + 's';
    box.appendChild(h);
  }
})();

// ---------- abertura ----------
(function(){
  var intro = $('intro');
  function enter(){
    intro.classList.add('gone');
    document.body.classList.remove('locked');
    var d = daysTogether();
    if(d && d % 50 === 0) setTimeout(function(){ toast('Hoje é o dia ' + d); }, 900);
    setTimeout(mostraRecados, 700);
  }
  try{ if(sessionStorage.getItem('mea.intro')){ intro.classList.add('gone'); document.body.classList.remove('locked'); return; } }catch(e){}

  $('giftBtn').addEventListener('click', function(){
    this.classList.add('open');
    haptic(40);
    confettiFrom(this, 40);
    setTimeout(function(){
      intro.classList.add('revealed');
      countUp($('introNum'), daysTogether(), 1600);
    }, 550);
  });
  $('introGo').addEventListener('click', function(){
    try{ sessionStorage.setItem('mea.intro', '1'); }catch(e){}
    confettiFrom(this, 30);
    enter();
  });
})();

// ---------- hero ----------
(function(){
  if(!FOTOS.length) return;
  var i = 0, img = $('heroImg'), bg = $('heroBg');
  function show(){
    img.style.opacity = 0;
    setTimeout(function(){
      img.src = photo(i).src;
      bg.style.backgroundImage = 'url("' + photo(i).src + '")';
      img.style.opacity = 1;
    }, 400);
  }
  img.src = photo(0).src;
  bg.style.backgroundImage = 'url("' + photo(0).src + '")';
  setInterval(function(){ i++; show(); }, 4500);
  $('heroPhoto').addEventListener('click', function(){ openLightbox(i % FOTOS.length); });
})();

function tickLive(){
  var ms = Date.now() - START;
  $('cDias').textContent = Math.floor(ms / DAY);
  $('cHoras').textContent = Math.floor(ms / 3600000) % 24;
  $('cMin').textContent = Math.floor(ms / 60000) % 60;
  $('cSeg').textContent = Math.floor(ms / 1000) % 60;
}
tickLive();
setInterval(tickLive, 1000);

// ---------- stories ----------
var STORY_MS = 5000;
var groups = [];
(function(){
  var names = ['A gente', 'Sorrisos', 'Rolês', 'Dengos', 'Nós dois', 'Momentos', 'Selfies', 'Amoreco', 'Marchimelo', 'Noitadas', 'Bobeiras', '100 dias'];
  var per = 5;
  for(var i = 0; i < FOTOS.length; i += per) groups.push({ name:names[groups.length % names.length], items:FOTOS.slice(i, i + per) });
  var seen = store.get('stories', []);
  var row = $('storyRow');
  groups.forEach(function(g, gi){
    var b = el('button', 'story-bubble' + (seen.indexOf(gi) >= 0 ? ' seen' : ''));
    b.innerHTML = '<span class="story-ring"><img loading="lazy" alt=""></span><span></span>';
    b.querySelector('img').src = g.items[0].src;
    b.lastChild.textContent = g.name;
    b.addEventListener('click', function(){ openStory(gi, 0); });
    row.appendChild(b);
  });
})();

var sv = { g:0, i:0, t0:0, elapsed:0, paused:false, raf:0 };
function openStory(g, i){
  $('storyViewer').classList.add('show');
  openModal(function(){ cancelAnimationFrame(sv.raf); $('storyViewer').classList.remove('show'); });
  showStory(g, i);
}
function showStory(g, i){
  if(g >= groups.length){ closeModal(); return; }
  if(g < 0){ g = 0; i = 0; }
  sv.g = g; sv.i = i; sv.elapsed = 0; sv.t0 = performance.now(); sv.paused = false;
  var grp = groups[g], item = grp.items[i];
  var seen = store.get('stories', []);
  if(seen.indexOf(g) < 0){ seen.push(g); store.set('stories', seen); }
  document.querySelectorAll('.story-bubble')[g].classList.add('seen');

  var bars = $('svBars');
  bars.innerHTML = '';
  grp.items.forEach(function(_, k){
    var bar = el('i', null, '<b></b>');
    if(k < i) bar.firstChild.style.width = '100%';
    bars.appendChild(bar);
  });
  $('svImg').src = item.src;
  $('storyViewer').style.setProperty('--sv-bg', 'url("' + item.src + '")');
  $('svAvatar').style.backgroundImage = 'url("' + grp.items[0].src + '")';
  $('svLabel').textContent = '· ' + grp.name;
  $('svCaption').textContent = item.cap;
  var liked = store.get('likes', []);
  $('svLike').classList.toggle('on', liked.indexOf(item.src) >= 0);
  cancelAnimationFrame(sv.raf);
  sv.raf = requestAnimationFrame(storyTick);
}
function storyTick(t){
  if(!sv.paused){
    var p = (sv.elapsed + (t - sv.t0)) / STORY_MS;
    var bar = $('svBars').children[sv.i];
    if(bar) bar.firstChild.style.width = Math.min(100, p * 100) + '%';
    if(p >= 1){ nextStory(); return; }
  }
  sv.raf = requestAnimationFrame(storyTick);
}
function nextStory(){
  var grp = groups[sv.g];
  if(sv.i + 1 < grp.items.length) showStory(sv.g, sv.i + 1);
  else showStory(sv.g + 1, 0);
}
function prevStory(){
  if(sv.i > 0) showStory(sv.g, sv.i - 1);
  else if(sv.g > 0) showStory(sv.g - 1, groups[sv.g - 1].items.length - 1);
  else showStory(0, 0);
}
function pauseStory(){ if(!sv.paused){ sv.paused = true; sv.elapsed += performance.now() - sv.t0; } }
function resumeStory(){ if(sv.paused){ sv.paused = false; sv.t0 = performance.now(); } }
function likeStory(){
  var src = groups[sv.g].items[sv.i].src;
  var liked = store.get('likes', []);
  if(liked.indexOf(src) < 0){ liked.push(src); store.set('likes', liked); }
  $('svLike').classList.add('on');
  var h = el('div', 'big-heart', icon('heart'));
  document.body.appendChild(h);
  setTimeout(h.remove.bind(h), 950);
  haptic(25);
}

(function(){
  // toque curto navega, segurar pausa, toque duplo curte, arrastar pra baixo fecha
  var downAt = 0, downY = 0, lastTap = 0, tapTimer;
  function down(e){ downAt = Date.now(); downY = e.clientY; pauseStory(); }
  function up(dir){
    return function(e){
      resumeStory();
      if(e.clientY - downY > 90){ closeModal(); return; }
      if(Date.now() - downAt > 250) return;
      var now = Date.now();
      if(now - lastTap < 280){ clearTimeout(tapTimer); lastTap = 0; likeStory(); return; }
      lastTap = now;
      tapTimer = setTimeout(function(){ dir > 0 ? nextStory() : prevStory(); }, 230);
    };
  }
  [['svLeft', -1], ['svRight', 1]].forEach(function(p){
    var z = $(p[0]);
    z.addEventListener('pointerdown', down);
    z.addEventListener('pointerup', up(p[1]));
    z.addEventListener('pointercancel', resumeStory);
  });
  $('svClose').addEventListener('click', closeModal);
  $('svLike').addEventListener('click', likeStory);
  document.addEventListener('keydown', function(e){
    if(!$('storyViewer').classList.contains('show')) return;
    if(e.key === 'ArrowRight') nextStory();
    if(e.key === 'ArrowLeft') prevStory();
  });
})();

// ---------- números ----------
(function(){
  var days = daysTogether();
  var mins = (Date.now() - START) / 60000;
  var anoFim = new Date(START.getFullYear() + 1, START.getMonth(), START.getDate());
  var pctAno = Math.min(100, (Date.now() - START) / (anoFim - START) * 100);
  var items = [
    ['calendar', days, 'Dias juntos'],
    ['clock', mins / 60, 'Horas de nós'],
    ['pulse', mins * 80, 'Batidas de coração (acelerado)'],
    ['camera', FOTOS.length, 'Fotos no álbum'],
    ['heart', days * 25, 'Beijos (estimativa por baixo)'],
    ['moon', days / 7, 'Semanas de Amoreco'],
  ];
  var box = $('stats');
  items.forEach(function(it){
    var s = el('div', 'stat', '<div class="e">' + icon(it[0]) + '</div><b data-n="' + it[1] + '">0</b><span>' + it[2] + '</span>');
    box.appendChild(s);
  });
  var wide = el('div', 'stat wide',
    '<div class="e">' + icon('target') + '</div><span>Rumo a 1 ano, '  + fmtDate(anoFim) + '</span>' +
    '<div class="progress"><i id="anoBar"></i></div><span><b style="display:inline;font-size:20px">' + pctAno.toFixed(1).replace('.', ',') + '%</b> do primeiro ano</span>');
  box.appendChild(wide);

  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(!e.isIntersecting) return;
      box.querySelectorAll('b[data-n]').forEach(function(b){ countUp(b, +b.dataset.n, 1400); });
      $('anoBar').style.width = pctAno + '%';
      io.disconnect();
    });
  }, { threshold:.3 });
  io.observe(box);
})();

// ---------- álbum + lightbox ----------
(function(){
  var box = $('masonry');
  FOTOS.forEach(function(f, i){
    var it = el('figure', 'm-item');
    it.style.setProperty('--r', (Math.random() * 4 - 2).toFixed(1) + 'deg');
    it.innerHTML = '<img loading="lazy" alt="foto nossa ' + (i + 1) + '">' + (f.cap ? '<figcaption class="cap"></figcaption>' : '');
    it.firstChild.src = f.src;
    if(f.cap) it.lastChild.textContent = f.cap;
    it.addEventListener('click', function(){ openLightbox(i); });
    box.appendChild(it);
  });
})();

var lbIndex = 0;
function openLightbox(i){
  if(!FOTOS.length) return;
  $('lightbox').classList.add('show');
  openModal(function(){ $('lightbox').classList.remove('show'); });
  showLightbox(i);
}
function showLightbox(i){
  lbIndex = (i + FOTOS.length) % FOTOS.length;
  $('lbImg').src = FOTOS[lbIndex].src;
  $('lbCap').textContent = FOTOS[lbIndex].cap;
  $('lbCount').textContent = (lbIndex + 1) + ' / ' + FOTOS.length;
}
(function(){
  var lb = $('lightbox'), img = $('lbImg'), x0 = null, dx = 0;
  $('lbClose').addEventListener('click', closeModal);
  $('lbPrev').addEventListener('click', function(e){ e.stopPropagation(); showLightbox(lbIndex - 1); });
  $('lbNext').addEventListener('click', function(e){ e.stopPropagation(); showLightbox(lbIndex + 1); });
  lb.addEventListener('click', function(e){ if(e.target === lb) closeModal(); });
  lb.addEventListener('touchstart', function(e){ x0 = e.touches[0].clientX; dx = 0; img.style.transition = 'none'; }, { passive:true });
  lb.addEventListener('touchmove', function(e){ if(x0 === null) return; dx = e.touches[0].clientX - x0; img.style.transform = 'translateX(' + dx + 'px) rotate(' + dx / 30 + 'deg)'; }, { passive:true });
  lb.addEventListener('touchend', function(){
    img.style.transition = '';
    img.style.transform = '';
    if(Math.abs(dx) > 60){ showLightbox(lbIndex + (dx < 0 ? 1 : -1)); haptic(); }
    x0 = null;
  });
  document.addEventListener('keydown', function(e){
    if(!lb.classList.contains('show')) return;
    if(e.key === 'ArrowRight') showLightbox(lbIndex + 1);
    if(e.key === 'ArrowLeft') showLightbox(lbIndex - 1);
  });
})();

// ---------- linha do tempo ----------
function timeline(list, marcos){
  var days = daysTogether();
  var nomes = window.FOTOS || [];
  marcos.forEach(function(m){
    // só mostra foto quando o marco escolhe uma em dados.js (campo "foto")
    var pi = m.foto ? nomes.indexOf(m.foto) : -1;
    var li = el('li', 'tl reveal' + (m.dia > days ? ' future' : '') + (m.dia === days ? ' today' : ''));
    li.innerHTML = '<div class="tl-card">' + (pi >= 0 ? '<img loading="lazy" alt="">' : '') +
      '<div><span class="tl-day"></span><h3></h3><p></p></div></div>';
    if(pi >= 0){
      li.querySelector('img').src = photo(pi).src;
      li.querySelector('img').addEventListener('click', function(){ openLightbox(pi); });
    }
    li.querySelector('.tl-day').textContent = 'Dia ' + m.dia + ' · ' + fmtDate(addDays(START, m.dia));
    li.querySelector('h3').textContent = m.titulo;
    li.querySelector('p').textContent = m.texto;
    list.appendChild(li);
  });
}
timeline($('timeline'), D.linhaDoTempo);

// ---------- 100 motivos ----------
(function(){
  var M = D.motivos, read = store.get('lidos', []), cur = -1;
  var card = $('reasonCard'), grid = $('hundred');
  for(var i = 0; i < M.length; i++){
    var b = el('button', read.indexOf(i) >= 0 ? 'read' : '', String(i + 1));
    b.setAttribute('aria-label', 'motivo ' + (i + 1));
    b.addEventListener('click', show.bind(null, i, 0));
    grid.appendChild(b);
  }
  $('reasonRead').textContent = read.length;

  function show(i, dir){
    i = (i + M.length) % M.length;
    if(dir){
      card.classList.add(dir > 0 ? 'out-left' : 'out-right');
      setTimeout(function(){ card.classList.remove('out-left', 'out-right'); render(i); }, 220);
    } else render(i);
  }
  function render(i){
    cur = i;
    $('reasonNum').textContent = '#' + (i + 1);
    $('reasonText').textContent = M[i];
    card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
    grid.querySelectorAll('.cur').forEach(function(b){ b.classList.remove('cur'); });
    grid.children[i].classList.add('cur', 'read');
    if(read.indexOf(i) < 0){
      read.push(i);
      store.set('lidos', read);
      $('reasonRead').textContent = read.length;
      if(read.length === M.length) setTimeout(function(){ celebrate('Você leu os 100 motivos!', 'E mesmo assim ainda faltou motivo. Eu te amo por mais coisa do que cabe aqui, Amoreco.'); }, 500);
    }
    haptic(8);
  }
  function next(){ show(cur + 1, 1); }
  function prev(){ show(cur - 1, -1); }
  function random(){
    var unread = [];
    for(var i = 0; i < M.length; i++) if(read.indexOf(i) < 0) unread.push(i);
    var pool = unread.length ? unread : M.map(function(_, k){ return k; });
    show(pool[Math.floor(Math.random() * pool.length)], 1);
    confettiFrom(card, 10);
  }
  $('reasonNext').addEventListener('click', next);
  $('reasonPrev').addEventListener('click', prev);
  $('reasonRandom').addEventListener('click', random);

  var x0 = null, dx = 0;
  card.addEventListener('touchstart', function(e){ x0 = e.touches[0].clientX; dx = 0; }, { passive:true });
  card.addEventListener('touchmove', function(e){ if(x0 === null) return; dx = e.touches[0].clientX - x0; card.style.transform = 'translateX(' + dx + 'px) rotate(' + dx / 20 + 'deg)'; }, { passive:true });
  card.addEventListener('touchend', function(){ card.style.transform = ''; x0 = null; });
  card.addEventListener('click', function(){
    if(Math.abs(dx) > 50){ dx < 0 ? next() : prev(); dx = 0; return; }
    dx = 0;
    next();
  });
})();

// ---------- raspadinha ----------
function scratch(wrap, prize){
  var cv = wrap.querySelector('canvas'), ctx = cv.getContext('2d');
  wrap.querySelector('.scratch-prize').textContent = prize;
  var drawing = false, done = false, moves = 0;

  function paint(){
    var r = wrap.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    if(!r.width) return;
    cv.width = r.width * dpr; cv.height = r.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var g = ctx.createLinearGradient(0, 0, r.width, r.height);
    g.addColorStop(0, '#5d50a8'); g.addColorStop(1, '#463b85');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = g; ctx.fillRect(0, 0, r.width, r.height);
    ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.font = '16px sans-serif';
    for(var y = 14; y < r.height; y += 34) for(var x = (y / 34 % 2) * 20; x < r.width; x += 40) ctx.fillText('♥', x, y);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = '500 18px "DM Sans", sans-serif';
    ctx.fillText('Raspe aqui', r.width / 2, r.height / 2 + 6);
  }
  function scratchAt(e){
    var r = cv.getBoundingClientRect();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath(); ctx.arc(e.clientX - r.left, e.clientY - r.top, 22, 0, Math.PI * 2); ctx.fill();
    if(++moves % 12 === 0) check();
  }
  function check(){
    var data = ctx.getImageData(0, 0, cv.width, cv.height).data, clear = 0, total = 0;
    for(var i = 3; i < data.length; i += 4 * 40){ total++; if(data[i] === 0) clear++; }
    if(clear / total > .55 && !done){
      done = true;
      wrap.classList.add('done');
      confettiFrom(wrap, 40);
      haptic([20, 40, 20]);
    }
  }
  cv.addEventListener('pointerdown', function(e){ drawing = true; cv.setPointerCapture(e.pointerId); scratchAt(e); });
  cv.addEventListener('pointermove', function(e){ if(drawing) scratchAt(e); });
  cv.addEventListener('pointerup', function(){ drawing = false; check(); });
  paint();
  if(document.fonts) document.fonts.ready.then(function(){ if(!done && !moves) paint(); });
  window.addEventListener('resize', function(){ if(!done && !moves) paint(); });
}
scratch($('scratch'), D.raspadinha);

// ---------- supabase (dates e bilhetinhos) ----------
// com D.supabase preenchido, os dados ficam nas tabelas do Supabase e são os mesmos em todos os celulares.
// sem ele, ficam só no aparelho. nos dois casos o localStorage guarda uma cópia pra abrir rápido e sem internet.
var SB = D.supabase && D.supabase.url && D.supabase.chave ? D.supabase : null;
function sb(tabela, method, query, body){
  return fetch(SB.url.replace(/\/+$/, '').replace(/\/rest\/v1$/, '') + '/rest/v1/' + tabela + query, {
    method:method,
    headers:{ apikey:SB.chave, Authorization:'Bearer ' + SB.chave, 'Content-Type':'application/json', Prefer:'return=representation' },
    body:body ? JSON.stringify(body) : undefined
  }).then(function(r){
    if(!r.ok){ var e = new Error('supabase ' + r.status); e.status = r.status; throw e; }
    return r.json();
  });
}
// o que foi salvo só no aparelho (sem id) sobe pra nuvem antes de baixar a lista; repetido o banco recusa
function sobePendentes(tabela, lista, corpo){
  return Promise.all(lista.filter(function(x){ return x.id == null; }).map(function(x){
    return sb(tabela, 'POST', '', corpo(x)).catch(function(){});
  }));
}

// ---------- roleta ----------
// cada date: { id, t: texto, f: quando foi feito (null = ainda tá na roleta) }
(function(){
  var cv = $('wheel'), ctx = cv.getContext('2d'), n, roda = [];
  // com nuvem, aparelho novo começa vazio e espera a lista dela (senão reenviaria dates que já foram excluídos)
  var items = store.get('dates', SB ? [] : D.dates).map(function(x){ return typeof x === 'string' ? { id:null, t:x, f:null } : x; });
  var colors = ['#55489D', '#fbf8f4', '#6e1018', '#2a2438', '#a399e6', '#463b85'];
  var ink = ['#fff', '#1d1724', '#fbf8f4', '#f6f4fa', '#1d1724', '#fff'];
  var R = cv.width / 2, seg, rot = 0, spinning = false, busy = false, ultimo = null;

  function refresh(){
    if(!SB || spinning || busy) return;
    sobePendentes('dates', items, function(x){ return { texto:x.t }; }).then(function(){
      return sb('dates', 'GET', '?select=*&order=id'); // "*": funciona mesmo antes da coluna feito_em existir
    }).then(function(rows){
      if(spinning || busy) return;
      items = rows.map(function(r){ return { id:r.id, t:r.texto, f:r.feito_em || null }; });
      save();
    }).catch(function(){}); // sem internet: continua com a cópia salva
  }
  function fail(e){
    toast(e && e.status === 409 ? 'Esse date já tá na lista' : 'Não deu pra salvar, confere a internet');
    refresh();
  }

  function draw(){
    roda = items.filter(function(x){ return !x.f; });
    n = roda.length; seg = Math.PI * 2 / Math.max(n, 1);
    ctx.clearRect(0, 0, cv.width, cv.height);
    if(!n){ ctx.beginPath(); ctx.arc(R, R, R - 6, 0, Math.PI * 2); ctx.fillStyle = '#e6e1ee'; ctx.fill(); }
    for(var i = 0; i < n; i++){
      var a0 = -Math.PI / 2 + i * seg, t = cap(roda[i].t);
      ctx.beginPath(); ctx.moveTo(R, R); ctx.arc(R, R, R - 6, a0, a0 + seg); ctx.closePath();
      ctx.fillStyle = colors[i % colors.length]; ctx.fill();
      ctx.save();
      ctx.translate(R, R); ctx.rotate(a0 + seg / 2);
      ctx.fillStyle = ink[i % ink.length]; ctx.textAlign = 'right'; ctx.font = '500 21px "DM Sans", sans-serif';
      ctx.fillText(t.length > 22 ? t.slice(0, 21) + '…' : t, R - 26, 7);
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(R, R, R - 4, 0, Math.PI * 2); ctx.lineWidth = 8; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    var g = ctx.createRadialGradient(R - 10, R - 10, 4, R, R, 40); g.addColorStop(0, '#8a1a24'); g.addColorStop(1, '#4d0a10');
    ctx.beginPath(); ctx.arc(R, R, 38, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
    ctx.fillStyle = '#f3d9dc'; ctx.font = '30px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('♥', R, R + 10);
  }
  function linha(it, acoes){
    var li = el('li', null, '<span></span>');
    li.firstChild.textContent = cap(it.t);
    if(it.f){
      var q = el('small'); q.textContent = new Date(it.f).toLocaleDateString('pt-BR', { day:'numeric', month:'short', year:'numeric' });
      li.firstChild.appendChild(q);
    }
    acoes.forEach(function(a){
      var b = el('button', a[0], icon(a[1]));
      b.type = 'button';
      b.setAttribute('aria-label', a[2] + ' ' + it.t);
      b.title = a[2];
      b.addEventListener('click', function(){ a[3](it); });
      li.appendChild(b);
    });
    return li;
  }
  function renderList(){
    var ul = $('dateList'), feitos = items.filter(function(x){ return x.f; }).sort(function(a, b){ return a.f < b.f ? 1 : -1; });
    ul.innerHTML = '';
    roda.forEach(function(it){ ul.appendChild(linha(it, [['ok', 'check', 'A gente fez', function(x){ marca(x, true); }], ['', 'x', 'Excluir', remove]])); });
    if(!n) ul.appendChild(el('li', 'empty', 'A roleta tá vazia — adiciona um date aí em cima'));
    var fl = $('doneList');
    fl.innerHTML = '';
    feitos.forEach(function(it){ fl.appendChild(linha(it, [['', 'reset', 'Voltar pra roleta', function(x){ marca(x, false); }]])); });
    $('doneBox').hidden = !feitos.length;
    $('doneCount').textContent = feitos.length + (feitos.length === 1 ? ' date' : ' dates');
  }
  function save(){ store.set('dates', items); draw(); renderList(); }

  function marca(it, feito){
    if(spinning || busy) return;
    var f = feito ? new Date().toISOString() : null;
    function aplica(){
      it.f = f; save();
      if(feito){ toast('Mais um date pra conta'); confettiFrom($('doneBox').hidden ? $('dateList') : $('doneBox'), 24); haptic([20, 40, 20]); }
      if(ultimo === it) $('doneBtn').hidden = true;
    }
    if(!SB){ aplica(); return; }
    if(it.id == null){ fail(); return; }
    busy = true;
    sb('dates', 'PATCH', '?id=eq.' + it.id, { feito_em:f }).then(aplica).catch(fail).then(function(){ busy = false; });
  }
  function remove(it){
    if(spinning || busy || !confirm('Tirar "' + cap(it.t) + '" da lista?')) return;
    if(!SB){ items.splice(items.indexOf(it), 1); save(); return; }
    if(it.id == null){ fail(); return; }
    busy = true;
    sb('dates', 'DELETE', '?id=eq.' + it.id).then(function(){
      items = items.filter(function(x){ return x.id !== it.id; });
      save();
    }).catch(fail).then(function(){ busy = false; });
  }

  $('dateForm').addEventListener('submit', function(e){
    e.preventDefault();
    var inp = $('dateInput'), t = inp.value.trim();
    if(!t || spinning || busy) return;
    var igual = items.filter(function(x){ return x.t.toLowerCase() === t.toLowerCase(); })[0];
    if(igual){ toast(igual.f ? 'Esse a gente já fez, dá pra voltar ele lá embaixo' : 'Esse date já tá na roleta'); return; }
    function ok(it){ items.push(it); inp.value = ''; save(); toast('Date adicionado na roleta'); haptic(15); }
    if(!SB){ ok({ id:null, t:t, f:null }); return; }
    busy = true;
    sb('dates', 'POST', '', { texto:t }).then(function(rows){ ok({ id:rows[0].id, t:rows[0].texto, f:null }); })
      .catch(fail).then(function(){ busy = false; });
  });
  $('doneBtn').addEventListener('click', function(){ if(ultimo) marca(ultimo, true); });

  draw();
  renderList();
  refresh();
  document.addEventListener('visibilitychange', function(){ if(!document.hidden) refresh(); });
  if(document.fonts) document.fonts.ready.then(draw);

  $('spinBtn').addEventListener('click', function(){
    if(spinning) return;
    if(n < 2){ toast('Coloca pelo menos 2 dates na roleta'); return; }
    spinning = true;
    $('wheelResult').textContent = '';
    $('doneBtn').hidden = true;
    var target = Math.floor(Math.random() * n), pick = roda[target];
    var segDeg = 360 / n;
    var want = (360 - (target + .5) * segDeg + (Math.random() - .5) * segDeg * .6 + 360) % 360;
    rot += 360 * 6 + ((want - rot % 360) + 360) % 360;
    cv.style.transform = 'rotate(' + rot + 'deg)';
    haptic(15);
    setTimeout(function(){
      spinning = false;
      ultimo = pick;
      $('wheelResult').textContent = cap(pick.t);
      $('doneBtn').hidden = false;
      confettiFrom(cv, 30);
      haptic([20, 40, 20]);
    }, 4600);
  });
})();

// ---------- bilhetinhos ----------
(function(){
  var notes = store.get('bilhetes', []), busy = false, box = $('notes'), txt = $('noteText');
  var autores = D.autores || ['Marchimelo', 'Amoreco'], autor = store.get('autor', autores[0]);
  // "novo" = chegou depois da última vez que este aparelho abriu a aba e não foi escrito aqui.
  // compara por horário (número) porque o id muda quando um bilhete salvo offline sobe pra nuvem
  var meus = store.get('bilhetes.meus', []), visto = store.get('bilhetes.visto', 0), avisados = -1;
  if(!visto){ visto = Date.now(); store.set('bilhetes.visto', visto); } // aparelho novo não começa com tudo "novo"
  function ts(b){ return Date.parse(b.criado_em) || 0; }
  function novo(b){ return ts(b) > visto && meus.indexOf(ts(b)) < 0; }
  function abaAberta(){ return !$('tbilhetes').hidden; }
  function avisa(){
    var k = notes.filter(novo).length, aba = document.querySelector('.nav a[href="#tbilhetes"]');
    aba.classList.toggle('tem-novo', k > 0);
    aba.setAttribute('aria-label', k ? 'Bilhetes, ' + k + (k === 1 ? ' novo' : ' novos') : 'Bilhetes');
    if(avisados >= 0 && k > avisados) toast(k === 1 ? 'Chegou bilhetinho novo' : 'Chegaram ' + k + ' bilhetinhos novos');
    avisados = k;
  }
  function marcaVisto(){
    if(!notes.length) return;
    visto = Math.max(Date.now(), Math.max.apply(null, notes.map(ts)));
    store.set('bilhetes.visto', visto);
    avisa();
  }
  window.addEventListener('aba', function(e){ if(e.detail === 'tbilhetes') setTimeout(marcaVisto, 1500); }); // dá tempo de ver o destaque

  autores.forEach(function(a, i){
    var l = el('label', null, '<input type="radio" name="autor"><span></span>');
    l.firstChild.value = a;
    l.firstChild.checked = a === autor || (i === 0 && autores.indexOf(autor) < 0);
    l.lastChild.textContent = a;
    $('noteAutor').appendChild(l);
  });

  function quando(iso){
    return new Date(iso).toLocaleString('pt-BR', { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' });
  }
  function render(){
    box.innerHTML = '';
    if(!notes.length){ box.appendChild(el('p', 'notes-empty', 'Nenhum bilhetinho ainda, escreve o primeiro')); return; }
    notes.forEach(function(b, i){
      var c = el('article', 'note' + (autores.indexOf(b.autor) % 2 ? ' alt' : '') + (novo(b) ? ' novo' : ''),
        '<p></p><footer><span><b></b> · <time></time></span><button type="button">' + icon('trash') + '</button></footer>');
      c.style.setProperty('--r', ((i % 3) - 1) * .8 + 'deg');
      c.querySelector('p').textContent = cap(b.texto);
      c.querySelector('b').textContent = b.autor;
      c.querySelector('time').textContent = quando(b.criado_em);
      c.querySelector('button').setAttribute('aria-label', 'apagar bilhetinho');
      c.querySelector('button').addEventListener('click', function(){ remove(b); });
      box.appendChild(c);
    });
  }
  function save(){ store.set('bilhetes', notes); render(); avisa(); }
  function fail(){ toast('Não deu pra salvar, confere a internet'); refresh(); }
  function refresh(){
    if(!SB || busy) return;
    sobePendentes('bilhetes', notes, function(x){ return { texto:x.texto, autor:x.autor, criado_em:x.criado_em }; }).then(function(){
      return sb('bilhetes', 'GET', '?select=id,texto,autor,criado_em&order=criado_em.desc');
    }).then(function(rows){ if(!busy){ notes = rows; save(); if(abaAberta()) setTimeout(marcaVisto, 1500); } }).catch(function(){});
  }
  function remove(b){
    if(busy || !confirm('Apagar esse bilhetinho?')) return;
    if(!SB){ notes.splice(notes.indexOf(b), 1); save(); return; }
    if(b.id == null){ fail(); return; }
    busy = true;
    sb('bilhetes', 'DELETE', '?id=eq.' + b.id).then(function(){
      notes = notes.filter(function(x){ return x.id !== b.id; });
      save();
    }).catch(fail).then(function(){ busy = false; });
  }

  txt.addEventListener('input', function(){ $('noteCount').textContent = txt.value.length + '/280'; });
  $('noteForm').addEventListener('submit', function(e){
    e.preventDefault();
    var t = txt.value.trim(), a = $('noteAutor').querySelector('input:checked').value;
    if(!t || busy) return;
    store.set('autor', a);
    function ok(b){
      meus.push(ts(b)); store.set('bilhetes.meus', meus.slice(-200));
      notes.unshift(b); txt.value = ''; $('noteCount').textContent = '0/280'; save();
      toast('Bilhetinho guardado'); confettiFrom(box, 16); haptic(20);
    }
    if(!SB){ ok({ id:null, texto:t, autor:a, criado_em:new Date().toISOString() }); return; }
    busy = true;
    sb('bilhetes', 'POST', '', { texto:t, autor:a }).then(function(rows){ ok(rows[0]); })
      .catch(fail).then(function(){ busy = false; });
  });

  render();
  avisa();
  refresh();
  document.addEventListener('visibilitychange', function(){ if(!document.hidden) refresh(); });
  setInterval(function(){ if(!document.hidden) refresh(); }, 60000); // com o site aberto, olha a cada minuto
})();

// ---------- recadinhos na entrada ----------
// ao entrar, a tela enche de bilhetinhos assinados pelo primeiro autor (o Marchimelo):
// os fixos de dados.js + os que ele escreveu na aba bilhetes. toque num pra tirar da frente.
function mostraRecados(){
  var autor = (D.autores || ['Marchimelo'])[0];
  var escritos = store.get('bilhetes', []).filter(function(b){ return b.autor === autor; }).map(function(b){ return b.texto; });
  var textos = escritos.concat(D.recadinhos || []).slice(0, 14);
  if(!textos.length) return;
  var box = $('recados'), mesa = $('recadosMesa');
  mesa.innerHTML = '';
  textos.reverse().forEach(function(t, i){ // o mais recente fica por cima
    var c = el('button', 'note recado' + (i % 2 ? ' alt' : ''), '<p></p><footer><span><b></b></span></footer>');
    c.type = 'button';
    c.querySelector('p').textContent = cap(t);
    c.querySelector('b').textContent = autor;
    c.style.setProperty('--r', (Math.random() * 14 - 7).toFixed(1) + 'deg');
    c.style.setProperty('--x', Math.random().toFixed(3));
    c.style.setProperty('--y', Math.random().toFixed(3));
    c.style.animationDelay = (i * 160) + 'ms';
    c.setAttribute('aria-label', 'recadinho: ' + t + '. toque pra tirar');
    c.addEventListener('click', function(){
      c.classList.add('lido');
      haptic(10);
      setTimeout(function(){ c.remove(); if(!mesa.children.length) closeModal(); }, 350);
    });
    mesa.appendChild(c);
  });
  box.classList.add('show');
  openModal(function(){ box.classList.remove('show'); });
}
$('recadosFechar').addEventListener('click', closeModal);

// ---------- vales ----------
// com Supabase, a lista e o "usado" ficam na tabela "vales" (a mesma em todos os celulares);
// sem ele, ficam no aparelho (key guarda os índices usados, como sempre foi).
function vales(box, list, key){
  var used = store.get(key, []);
  var rows = (SB && store.get(key + '.nuvem', null)) || list.map(function(v, i){
    return { id:null, ordem:i, emoji:v.emoji, titulo:v.titulo, texto:v.texto, usado:used.indexOf(i) >= 0 };
  });

  function salva(){
    if(SB) store.set(key + '.nuvem', rows);
    else store.set(key, rows.filter(function(r){ return r.usado; }).map(function(r){ return r.ordem; }));
  }
  function render(){
    box.innerHTML = '';
    rows.forEach(function(v){
      var b = el('button', 'coupon' + (v.usado ? ' used' : ''), '<span class="ce"></span><span><b></b><small></small></span>');
      b.querySelector('.ce').textContent = v.emoji;
      b.querySelector('b').textContent = cap(v.titulo);
      b.querySelector('small').textContent = cap(v.texto);
      b.addEventListener('click', function(){ toggle(v, b); });
      box.appendChild(b);
    });
  }
  function toggle(v, b){
    if(v.usado && !confirm('Desmarcar esse vale como usado?')) return;
    var novo = !v.usado;
    function aplica(){
      v.usado = novo;
      b.classList.toggle('used', novo);
      if(novo){ confettiFrom(b, 20); haptic(30); toast('Vale usado, me mostra essa tela'); }
      salva();
    }
    if(!SB){ aplica(); return; }
    if(v.id == null){ toast('Sem conexão com a nuvem, tenta de novo'); refresh(); return; }
    sb('vales', 'PATCH', '?id=eq.' + v.id, { usado:novo, usado_em:novo ? new Date().toISOString() : null })
      .then(aplica).catch(function(){ toast('Não deu pra salvar, confere a internet'); });
  }
  function refresh(){
    if(!SB) return;
    sb('vales', 'GET', '?select=id,ordem,emoji,titulo,texto,usado&order=ordem').then(function(server){
      if(!server.length) return; // tabela vazia: continua com a lista do site
      // uma vez só: o que já tinha sido usado neste aparelho antes da nuvem sobe marcado como usado
      var sobe = store.get(key + '.migrado', false) ? [] : server.filter(function(r){ return !r.usado && used.indexOf(r.ordem) >= 0; });
      return Promise.all(sobe.map(function(r){
        return sb('vales', 'PATCH', '?id=eq.' + r.id, { usado:true, usado_em:new Date().toISOString() }).then(function(){ r.usado = true; });
      })).then(function(){
        store.set(key + '.migrado', true);
        rows = server; salva(); render();
      });
    }).catch(function(){}); // sem internet: fica com a cópia salva
  }

  render();
  refresh();
  document.addEventListener('visibilitychange', function(){ if(!document.hidden) refresh(); });
}
vales($('coupons'), D.vales, 'vales');

// ---------- próximos capítulos ----------
(function(){
  var now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  var nextMes = new Date(today.getFullYear(), today.getMonth(), START.getDate());
  if(nextMes <= today) nextMes.setMonth(nextMes.getMonth() + 1);
  var marcos = [
    ['moon', 'Próximo mesversário', nextMes],
    ['gift', '150 dias, tem mais surpresa', addDays(START, 150)],
    ['heart', '200 dias', addDays(START, 200)],
    ['calendar', '6 meses', new Date(START.getFullYear(), START.getMonth() + 6, START.getDate())],
    ['cake', '1 ano', new Date(START.getFullYear() + 1, START.getMonth(), START.getDate())],
  ];
  var box = $('countdowns');
  marcos.forEach(function(m){
    var falta = Math.round((m[2] - today) / DAY);
    var c = el('div', 'cd', '<span class="e"></span><span><b></b><small></small></span><span class="n"></span>');
    c.querySelector('.e').innerHTML = icon(m[0]);
    c.querySelector('b').textContent = m[1];
    c.querySelector('small').textContent = fmtDate(m[2]);
    c.querySelector('.n').innerHTML = falta > 0 ? falta + '<small>dias</small>' : falta === 0 ? 'Hoje' : '✓<small>Já foi</small>';
    box.appendChild(c);
  });
})();

// ---------- música ----------
$('vinylToggle').addEventListener('click', function(){ $('vinylWrap').classList.toggle('spin'); haptic(); });

// ---------- carta ----------
function carta(root, c){
  var card = root.querySelector('.letter-card'), env = root.querySelector('.envelope'), hint = root.querySelector('.env-hint');
  var p = el('p', 'letter-open'); p.textContent = c.abertura; card.appendChild(p);
  c.paragrafos.forEach(function(t, i){
    var q = el('p', 'para'); q.textContent = t; q.style.transitionDelay = (.3 + i * .25) + 's'; card.appendChild(q);
  });
  var s = el('p', 'letter-sign'); s.textContent = c.assinatura; card.appendChild(s);

  function open(){
    if(env.classList.contains('open')) return;
    env.classList.add('open');
    hint.style.display = 'none';
    confettiFrom(env, 24);
    haptic(30);
    setTimeout(function(){ card.classList.add('show'); }, 380);
  }
  env.addEventListener('click', open);
  env.addEventListener('keydown', function(e){ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); open(); } });
}
carta($('carta'), D.carta);

// ---------- especial 150 dias ----------
(function(){
  var E = D.especial150;
  if(!E) return;
  $('intro150').textContent = E.intro;
  timeline($('timeline150'), E.linhaDoTempo);
  scratch($('scratch150'), E.raspadinha);
  carta($('carta150'), E.carta);
})();

// ---------- quebra-cabeça ----------
// cada peça mostra um pedaço da foto, recortada no centro em quadrado só com CSS
// (canvas não serve: abrindo o site pelo arquivo, o navegador bloqueia ler a imagem)
(function(){
  var box = $('puzzle');
  if(!box || !FOTOS.length) return;
  var nomes = window.FOTOS, E = D.especial150 || {};
  var fi = Math.max(0, nomes.indexOf(E.quebraCabeca)), n = 3, perm = [], sel = -1, moves = 0, url = '', ratio = 1;

  function solved(){ return perm.every(function(v, k){ return v === k; }); }
  function shuffle(){
    perm = []; for(var k = 0; k < n * n; k++) perm.push(k);
    do{ for(var k = perm.length - 1; k > 0; k--){ var j = Math.floor(Math.random() * (k + 1)), t = perm[k]; perm[k] = perm[j]; perm[j] = t; } }while(solved());
    moves = 0; sel = -1; box.classList.remove('solved'); render();
  }
  function render(){
    box.style.setProperty('--n', n);
    box.innerHTML = '';
    // tamanho da foto medido em peças: o lado menor ocupa o quebra-cabeça, o maior sobra e é centralizado
    var W = n * Math.max(1, ratio), H = n * Math.max(1, 1 / ratio);
    perm.forEach(function(p, k){
      var b = el('button', k === sel ? 'sel' : '');
      b.setAttribute('aria-label', 'peça ' + (k + 1));
      b.style.backgroundImage = 'url("' + url + '")';
      b.style.backgroundSize = W * 100 + '% ' + H * 100 + '%';
      b.style.backgroundPosition = (p % n + (W - n) / 2) / (W - 1) * 100 + '% ' + (Math.floor(p / n) + (H - n) / 2) / (H - 1) * 100 + '%';
      b.addEventListener('click', function(){ tap(k); });
      box.appendChild(b);
    });
    $('puzzleMoves').textContent = moves + (moves === 1 ? ' troca' : ' trocas');
  }
  function tap(k){
    if(box.classList.contains('solved')) return;
    if(sel < 0){ sel = k; haptic(8); render(); return; }
    if(sel !== k){ var t = perm[sel]; perm[sel] = perm[k]; perm[k] = t; moves++; haptic(12); }
    sel = -1; render();
    if(solved()){
      box.classList.add('solved');
      confettiFrom(box, 40);
      setTimeout(function(){ celebrate('Montou a gente', 'Em ' + moves + ' trocas. Peça por peça, igual a gente vem se encaixando nesses 150 dias.'); }, 500);
    }
  }
  function load(){
    var img = new Image();
    img.onload = function(){
      url = img.src;
      ratio = img.naturalWidth / img.naturalHeight || 1;
      shuffle();
    };
    img.onerror = function(){ toast('Não consegui abrir essa foto'); };
    img.src = photo(fi).src;
  }
  $('puzzleShuffle').addEventListener('click', shuffle);
  $('puzzlePhoto').addEventListener('click', function(){ fi = (fi + 1) % FOTOS.length; load(); });
  $('puzzleSize').addEventListener('click', function(){
    n = n === 3 ? 4 : 3;
    this.textContent = n === 3 ? '4 × 4' : '3 × 3';
    shuffle();
  });
  load();
})();

// ---------- mosaico final ----------
(function(){
  var box = $('mosaic');
  if(!FOTOS.length) return;
  for(var i = 0; i < 25; i++){
    var im = el('img'); im.loading = 'lazy'; im.alt = ''; im.src = photo(i).src; box.appendChild(im);
  }
})();

// ---------- coraçõezinhos escondidos ----------
(function(){
  var hearts = document.querySelectorAll('.secret-heart'), total = hearts.length;
  var found = store.get('coracoes', []);
  function update(){ $('heartCounter').lastChild.textContent = found.length + '/' + total; }
  hearts.forEach(function(h){
    if(found.indexOf(h.dataset.id) >= 0){ h.classList.add('found'); h.textContent = '★'; }
    h.addEventListener('click', function(){
      if(found.indexOf(h.dataset.id) >= 0) return;
      found.push(h.dataset.id);
      store.set('coracoes', found);
      h.classList.add('found');
      h.textContent = '★';
      update();
      $('heartCounter').classList.remove('bump'); void $('heartCounter').offsetWidth; $('heartCounter').classList.add('bump');
      confettiFrom(h, 16);
      haptic(25);
      if(found.length === total) setTimeout(function(){
        celebrate('Você achou os ' + total + ' coraçõezinhos!', 'Escondidos em cada cantinho do site, assim como eu escondo um tanto de amor por você em cada coisa que faço. Te amo, Amoreco.');
      }, 400);
      else toast('Achou um, faltam ' + (total - found.length));
    });
  });
  update();
})();

// ---------- navegação e animações de entrada ----------
(function(){
  var links = document.querySelectorAll('.nav a'), panels = document.querySelectorAll('.tab-panel');
  function showTab(id){
    panels.forEach(function(p){ p.hidden = p.id !== id; });
    links.forEach(function(a){ a.classList.toggle('active', a.getAttribute('href') === '#' + id); });
    window.dispatchEvent(new CustomEvent('aba', { detail:id }));
    var dias = $(id).dataset.dias;
    if(dias){ $('badge').textContent = 'Especial de ' + dias + ' dias'; $('stamp').textContent = dias; }
    window.dispatchEvent(new Event('resize')); // raspadinha de aba escondida só desenha quando aparece
    $(id).scrollIntoView({ behavior:'smooth' });
  }
  document.querySelectorAll('a[data-tab]').forEach(function(a){
    a.addEventListener('click', function(e){ e.preventDefault(); showTab(a.getAttribute('href').slice(1)); });
  });
  links.forEach(function(a){ a.addEventListener('click', function(){ haptic(8); }); });

  document.querySelectorAll('.head, .panel, .stat, .reason-stage, .music-card, .envelope-wrap').forEach(function(n){ n.classList.add('reveal'); });
  var ro = new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); ro.unobserve(e.target); } });
  }, { rootMargin:'0px 0px -8% 0px' });
  document.querySelectorAll('.reveal').forEach(function(n){ ro.observe(n); });
})();

})();
