(function(){
  var marchio=document.querySelector('.marchio');
  var alto=marchio.querySelector('.marchio__punti:not(.marchio__punti--basso)');
  var basso=marchio.querySelector('.marchio__punti--basso');
  var parola='cooking', perRiga=7;
  function riga(off, celle){
    var r=document.createElement('div');
    r.className='riga';
    if(off!==null) r.setAttribute('data-off', off.toString(16).padStart(4,'0'));
    for(var i=0;i<perRiga;i++){
      var c=document.createElement('span');
      c.className='byte';
      if(celle){ var t=document.createElement(celle.tag); t.textContent=celle.testo[i]; c.appendChild(t); }
      r.appendChild(c);
    }
    return r;
  }
  // as many rows as fit; on short phones the CSS lets a block shrink to nothing, and then it gets none
  function righe(el){
    var em=parseFloat(getComputedStyle(marchio).fontSize);
    return Math.floor(el.clientHeight/(1.6*em)+.5);
  }
  function disegna(){
    var n=righe(alto), nb=righe(basso);
    // almeno una riga di punti sopra il byte dump, se c'è spazio per tre righe
    var hexIdx=n>=3 ? Math.max(1,n-4) : 0, asciiIdx=hexIdx+1;
    var hex=parola.split('').map(function(c){return c.charCodeAt(0).toString(16)});
    alto.textContent=''; basso.textContent='';
    var off=0;
    for(var i=0;i<n;i++){
      if(i===asciiIdx){ alto.appendChild(riga(null,{tag:'i',testo:parola.split('')})); continue; }
      alto.appendChild(riga(off, i===hexIdx ? {tag:'b',testo:hex} : null));
      off+=perRiga;
    }
    for(var j=0;j<nb;j++){ basso.appendChild(riga(off,null)); off+=perRiga; }
    [].forEach.call(marchio.querySelectorAll('.riga'),function(r,k){ r.style.setProperty('--r',k); });
    marchio.classList.add('hex');
  }
  var attesa;
  function programma(){ cancelAnimationFrame(attesa); attesa=requestAnimationFrame(disegna); }
  if('ResizeObserver' in window){ new ResizeObserver(programma).observe(marchio); }
  else { window.addEventListener('resize', programma); }
  programma();
})();

/* Stage: il racconto procede a scene, una alla volta. La pagina non scorre: un gesto (rotella, trackpad, swipe, tasto o link)
 * porta alla scena successiva con una transizione a tempo, sempre uguale, qualunque sia la forza del gesto.
 * Prima le scene erano legate allo scorrimento con un aggancio finale, e l'inerzia del trackpad le faceva saltare e ripartire da sole */
(function(){
  var radice=document.documentElement;
  // senza GSAP la pagina torna alla versione senza JavaScript, che si legge tutta
  if(!window.gsap){ radice.className=''; return; }
  var shortScreen=matchMedia('(max-height: 480px)');
  radice.classList.add(shortScreen.matches ? 'story-flow' : 'js');
  var battute=[].slice.call(document.querySelectorAll('.battuta'));
  var tappe=[].slice.call(document.querySelectorAll('.tappa'));
  var scene=battute.concat(tappe);            // l'ultimo passo, oltre le scene, è il poster
  var ultimo=scene.length;
  var cifre=[].slice.call(document.querySelectorAll('.cifra'));
  var anni=[].slice.call(document.querySelectorAll('.righello a'));
  var sezioni=[].slice.call(document.querySelectorAll('.testa__nav a'));
  var cenno=document.querySelector('.cenno');
  // the hint's two texts come from the template, in the page's language
  var scrollHint=cenno.textContent, moreHint=cenno.getAttribute('data-more')||scrollHint;
  var finale=document.querySelector('.finale');
  var contatore=document.querySelector('.anno');
  var nome=document.querySelector('.marchio__28');
  // misura il volo del contatore verso il marchio: da dove sta, senza trasformazioni, a moca//28
  function volo(){
    contatore.style.transition='none'; contatore.style.transform='none';
    var a=contatore.getBoundingClientRect(), n=nome.getBoundingClientRect();
    contatore.style.transform=''; void contatore.offsetWidth; contatore.style.transition='';
    if(!a.height) return;
    var coda=parseFloat(getComputedStyle(nome).letterSpacing)||0;   // la spaziatura dopo l'ultimo 8 non conta
    radice.style.setProperty('--vx',(n.right-coda-a.right)+'px');
    radice.style.setProperty('--vy',(n.top+n.height/2-a.top-a.height/2)+'px');
    radice.style.setProperty('--vs',((n.width-coda)/a.width).toFixed(3));
  }
  /* Moka su canvas. I punti vengono letti dall'SVG; ogni punto ha un valore tra spento e acceso che insegue il suo bersaglio.
   * Il ciclo di disegno gira solo mentre qualcosa si muove: fermo il racconto, fermo anche lui */
  var figura=document.querySelector('.moka'), svg=figura.querySelector('svg');
  var fermo=window.matchMedia('(prefers-reduced-motion:reduce)');
  var tela=document.createElement('canvas'), ctx=tela.getContext && tela.getContext('2d');
  function leggi(sel){
    return [].map.call(svg.querySelectorAll(sel),function(r){
      var w=+r.getAttribute('width');
      // f, age, amp, last: the dot's flash while a bubble passes through it (see the boil below)
      return {x:+r.getAttribute('x')+w/2, y:+r.getAttribute('y')+w/2, w:w, v:0, t:0, f:0, age:-1, amp:0, last:-9};
    });
  }
  var corpo=leggi('.corpo rect'), fumo=leggi('.vapore rect');
  // the dots sit on a 20-unit grid: a bubble climbs from a dot to one of the three above it
  var grid={};
  corpo.forEach(function(p){ p.col=Math.round(p.x/20); p.row=Math.round(p.y/20); grid[p.col+','+p.row]=p; });
  // the flame: the two bottom rows of the boiler stay lit in every scene, so the moka is there from the very first one.
  // The intro's bubbles start from it, and the story fills the moka above it
  var fondoRiga=Math.max.apply(null,corpo.map(function(p){ return p.row; }));
  var fiamma=corpo.filter(function(p){ return p.row>=fondoRiga-1; });
  fiamma.forEach(function(p){ p.t=1; });
  // dal basso verso l'alto, con un po' di disordine
  var punti=corpo.map(function(p,i){ return {p:p, k:-(p.y-p.w/2)+((i*7919)%97)*.9}; }).filter(function(o){ return o.p.t<1; }).sort(function(a,b){return a.k-b.k}).map(function(o){return o.p});
  var accesi=0;
  var stato={inchiostro:0, inchiostroT:0, vapore:0, vaporeT:0, t:0};

  /* The boil. At every change of scene the moka simmers for a few seconds: bubbles are born on the surface of the coffee (the edge
   * between lit and unlit dots; in the intro, at the bottom of the boiler) and climb a few rows, one dot at a time, fading as they go.
   * The closer the story gets to 2028 the more bubbles there are and the higher they climb; going back, the moka is cooling and they
   * are fewer. The finale ends with a last, thicker gurgle, then the steam starts.
   * Each burst dies out within five seconds, so it needs no pause control (WCAG 2.2.2) and the drawing loop still goes to sleep.
   * A dot never lights up again within REST seconds, so no dot blinks three times a second (WCAG 2.3.1).
   * The flash rises fast and fades slowly, darker at its peak and cooling back to the dot colour, as in FastLED's TwinkleFOX;
   * the climb is the heat propagation of PSX DOOM's fire (fabiensanglard.net/doom_fire_psx) */
  var ATTACK=.07, DECAY=.5, REST=.35, STEP=.075;
  // clock: seconds, it runs only while the moka is boiling · end/len: the current burst · rate: bubbles per second at its start ·
  // rise: rows a bubble climbs · top: the finale's gurgle · queue: flashes waiting along the bubbles' way · steam: the steam waits for the burst
  var boil={clock:0, end:0, len:1, rate:0, rise:0, top:false, next:0, queue:[], steam:false};
  // exponential gaps between bubbles (a Poisson process): they never fall into a beat and rarely bunch up
  function gap(rate){ return -Math.log(1-Math.random())/Math.max(rate,.01); }
  function startBoil(i,back){
    if(!ctx || fermo.matches) return;
    var top=i===ultimo, q=i<primaTappa ? .08 : top ? 1 : (i-primaTappa+1)/(ultimo-primaTappa);
    boil.top=top; boil.len=top ? 3 : 2.6;
    boil.rate=(top ? 16 : 3+8*q)*(back ? .4 : 1);
    boil.rise=Math.max(1,Math.round((top ? 6 : 2+4*q)-(back ? 1 : 0)));
    // the finale's gurgle waits for the moka to reach the poster (the CSS moves it after 1.45 s on phones)
    var start=boil.clock+(top ? 1.5 : 0);
    boil.end=start+boil.len; boil.next=start+gap(boil.rate)*.3;
    sveglia();
  }
  function spawn(){
    var n=punti.length, lo, hi, p;
    if(boil.top){ lo=Math.floor(n*.55); hi=n; }   // the gurgle is in the upper chamber
    else { hi=accesi; lo=Math.max(0,hi-14); }
    p=hi>lo ? punti[lo+Math.floor(Math.random()*(hi-lo))] : fiamma[Math.floor(Math.random()*fiamma.length)];
    var amp=.65+.35*Math.random(), steps=boil.rise+Math.floor(Math.random()*2);
    for(var k=0;p && k<=steps;k++){
      boil.queue.push({p:p, at:boil.clock+k*STEP, amp:amp*(1-.5*k/(steps+1))});
      if(k && Math.random()<.12) break;   // some bubbles burst early
      // the heat goes up, now and then drifting to a side column
      var r=Math.random(), d=r<.2 ? -1 : r<.4 ? 1 : 0, up=p.row-1;
      p=grid[(p.col+d)+','+up] || grid[p.col+','+up] || grid[(p.col-d)+','+up];
    }
  }
  function flash(p,amp){
    if(boil.clock-p.last<REST) return;
    p.last=boil.clock; p.age=0; p.amp=amp;
  }
  function envelope(p){
    if(p.age<ATTACK){ var a=p.age/ATTACK; return p.amp*a*(2-a); }
    var d=(p.age-ATTACK)/DECAY; return d>=1 ? 0 : p.amp*(1-d)*(1-d);
  }
  function steam(){ if(boil.steam){ boil.steam=false; stato.vaporeT=1; } }
  // stops the boil at once: reduced motion turned on, or the tab hidden
  function quiet(){
    boil.queue=[]; boil.end=boil.clock;
    corpo.forEach(function(p){ p.age=-1; p.f=0; });
    steam();
  }
  function simmer(dt){
    if(fermo.matches){ quiet(); return false; }
    var busy=boil.queue.length>0, i, p;
    for(i=0;!busy && i<corpo.length;i++) if(corpo[i].age>=0) busy=true;
    if(!busy && boil.clock>=boil.end){ steam(); return false; }
    boil.clock+=dt;
    while(boil.clock<boil.end && boil.next<=boil.clock){
      spawn();
      // the burst runs out: fewer and fewer bubbles towards its end
      var u=Math.min(.99,(boil.next-(boil.end-boil.len))/boil.len);
      boil.next+=gap(boil.rate*Math.pow(1-u,1.4));
    }
    boil.queue=boil.queue.filter(function(e){ if(e.at>boil.clock) return true; flash(e.p,e.amp); return false; });
    for(i=0;i<corpo.length;i++){
      p=corpo[i]; if(p.age<0) continue;
      p.age+=dt; p.f=envelope(p);
      if(!p.f) p.age=-1;
    }
    return true;
  }
  document.addEventListener('visibilitychange',function(){ if(document.hidden) quiet(); });
  function rgb(nome,riserva){
    var c=document.createElement('canvas'); c.width=c.height=1; var x=c.getContext('2d');
    x.fillStyle='#010203'; x.fillStyle=getComputedStyle(radice).getPropertyValue(nome).trim();
    if(x.fillStyle==='#010203') return riserva;   // il browser non capisce oklch() nel canvas
    x.fillRect(0,0,1,1); var d=x.getImageData(0,0,1,1).data; return [d[0],d[1],d[2]];
  }
  var cPunto=rgb('--punto',[135,140,107]), cNero=rgb('--nero',[14,17,9]);
  function verso(v,t,dt,tau){ return Math.abs(t-v)<.002 ? t : v+(t-v)*(1-Math.exp(-dt/tau)); }
  function avanza(dt){
    var svelto=fermo.matches, mosso=false, i, p;
    for(i=0;i<corpo.length;i++){ p=corpo[i]; if(p.v!==p.t){ p.v=svelto?p.t:verso(p.v,p.t,dt,.16); mosso=true; } }
    // before the steam: the end of the finale's burst is what lets the steam start
    if(simmer(dt)) mosso=true;
    ['inchiostro','vapore'].forEach(function(k){
      if(stato[k]!==stato[k+'T']){ stato[k]=svelto?stato[k+'T']:verso(stato[k],stato[k+'T'],dt,k==='inchiostro'?.22:.35); mosso=true; }
    });
    if(!svelto && stato.vapore>0){ stato.t+=dt; mosso=true; }
    return mosso;
  }
  function disegna(){
    var k=tela.width/620, m=stato.inchiostro, i, p, v, lato;
    var base=[0,1,2].map(function(j){ return cPunto[j]+(cNero[j]-cPunto[j])*m; });
    var col='rgb('+base.map(Math.round).join(',')+')';
    var pieno=.85+(.82-.85)*m;
    ctx.setTransform(k,0,0,k,0,0); ctx.clearRect(0,0,620,620);
    ctx.fillStyle=col;
    for(i=0;i<corpo.length;i++){
      p=corpo[i]; if(p.f) continue;
      lato=p.w*(.38+.62*p.v);
      ctx.globalAlpha=pieno*(.2+.8*p.v); ctx.fillRect(p.x-lato/2,p.y-lato/2,lato,lato);
    }
    // the dots a bubble is passing through, on top: lit, a little bigger, and darker at the peak of the flash
    for(i=0;i<corpo.length;i++){
      p=corpo[i]; if(!p.f) continue;
      // the growth is the same for every dot: the dots of the upper chamber are a third of the boiler's, and a share of theirs would not show
      v=Math.min(1,p.v+p.f); lato=p.w*(.38+.62*v)+3.5*p.f;
      ctx.fillStyle='rgb('+base.map(function(b,j){ return Math.round(b+(cNero[j]-b)*.9*p.f); }).join(',')+')';
      ctx.globalAlpha=pieno*(.2+.8*v); ctx.fillRect(p.x-lato/2,p.y-lato/2,lato,lato);
    }
    ctx.fillStyle=col;
    if(stato.vapore>0){
      var f=(stato.t/3.6)%1, e=1-Math.abs(2*f-1); e=fermo.matches?1:(e<.5?2*e*e:1-2*(1-e)*(1-e));
      var su=fermo.matches?0:10-14*e;
      for(i=0;i<fumo.length;i++){ p=fumo[i]; ctx.globalAlpha=pieno*stato.vapore*(.3+.7*e); ctx.fillRect(p.x-p.w/2,p.y-p.w/2+su,p.w,p.w); }
    }
    ctx.globalAlpha=1;
  }
  var inMoto=false, ultimoT=0;
  function fotogramma(t){
    var dt=ultimoT ? Math.min(.05,(t-ultimoT)/1000) : .016; ultimoT=t;
    var mosso=avanza(dt); disegna();
    if(mosso) requestAnimationFrame(fotogramma); else { inMoto=false; ultimoT=0; }
  }
  function sveglia(){ if(ctx && !inMoto){ inMoto=true; requestAnimationFrame(fotogramma); } }
  // il canvas ha i pixel dello schermo, e sul telefono anche quelli dell'ingrandimento che la moka ha durante il racconto
  function taglia(){
    var lato=tela.clientWidth; if(!lato) return;
    var ingr=parseFloat(getComputedStyle(radice).getPropertyValue('--ingr'))||1;
    var px=Math.min(1600,Math.round(lato*(window.devicePixelRatio||1)*ingr));
    if(tela.width!==px){ tela.width=tela.height=px; disegna(); }
  }
  if(ctx){
    tela.width=tela.height=620; tela.setAttribute('role','img'); tela.setAttribute('aria-label',svg.getAttribute('aria-label'));
    figura.appendChild(tela); figura.classList.add('tela');
    if('ResizeObserver' in window) new ResizeObserver(taglia).observe(tela); else window.addEventListener('resize',taglia);
    taglia();
    if(fermo.addEventListener) fermo.addEventListener('change',sveglia);
  }
  var passoOra=-1;
  // Una lastra per ogni tappa con foto. Le foto vicine si caricano subito, le altre appena la pagina ha finito di caricarsi:
  // un salto lungo attraversa le tappe in pochi decimi di secondo, e una foto ancora da decodificare comparirebbe a metà dissolvenza
  var sfondo=document.querySelector('.sfondo');
  var foto=scene.map(function(s){
    var src=s.getAttribute('data-foto'); if(!src) return null;
    var f=document.createElement('div'); f.className='foto'; f.setAttribute('data-src',src);
    sfondo.appendChild(f); return f;
  });
  function carica(f){
    if(!f || !f.hasAttribute('data-src')) return;
    var src=f.getAttribute('data-src'); f.removeAttribute('data-src');
    var img=new Image(), metti=function(){ f.style.backgroundImage='url('+src+')'; };
    img.src=src;
    if(img.decode) img.decode().then(metti,metti); else metti();
  }
  window.addEventListener('load',function(){ (window.requestIdleCallback||setTimeout)(function(){ foto.forEach(carica); }); });

  function moka(n){
    if(n===accesi) return;
    for(;accesi<n;accesi++) punti[accesi].t=1;
    for(;accesi>n;accesi--) punti[accesi-1].t=0;
    sveglia();
  }
  var palco=document.querySelector('.palco'), fondo=document.querySelector('.fondo i');
  var cronaca=document.querySelector('.cronaca');
  var nastri=cifre.map(function(c){ return c.querySelector('.nastro'); });
  var primaTappa=battute.length;
  var annate=tappe.map(function(t){ return t.getAttribute('data-anno'); }).concat('2028');
  var meta=0;         // la scena verso cui si sta andando, o quella in cui si è fermi
  var D=.95, su=28;   // D: secondi per passare da una scena alla successiva · su: di quanti px sale una battuta che entra

  /* Battute e tappe non stanno nella timeline: ogni cambio di scena le muove con due tween a tempo che conoscono la direzione.
   * Avanti, la scena esce verso l'alto e la nuova sale dal basso; indietro, il contrario. Una timeline percorsa al contrario invece
   * ribalta anche le curve, e tornando indietro la scena restava ferma per mezzo passo prima di andarsene */
  function mostra(i,verso,subito){
    scene.forEach(function(s,j){
      if(j===i) return;
      // anche una scena ancora invisibile può avere un'entrata in attesa: in un salto lungo va annullata, o comparirebbe dopo
      var visibile=gsap.getProperty(s,'opacity')>0;
      gsap.killTweensOf(s);
      if(subito){ gsap.set(s,{opacity:0,y:0}); return; }
      if(visibile) gsap.to(s,{opacity:0,y:gsap.getProperty(s,'y')-verso*su*.5,duration:.26*D,ease:'power2.in'});
    });
    var s=scene[i]; if(!s) return;
    gsap.killTweensOf(s);
    if(subito){ gsap.set(s,{opacity:1,y:0}); return; }
    // la nuova entra quando la vecchia è sparita: due battute nella stessa cella, anche per un attimo, si impastano.
    // Se la scena è ancora mezza visibile (si è tornati indietro a metà) riparte da dov'è, senza aspettare
    var gia=gsap.getProperty(s,'opacity')>.05, attesa=gia ? 0 : .3*D;
    if(!gia) gsap.set(s,{y:verso*su});
    gsap.to(s,{opacity:1,duration:.5*D,delay:attesa,ease:'power2.out'});
    gsap.to(s,{y:0,duration:.85*D,delay:attesa,ease:'expo.out'});
  }

  /* pos va da 0 all'ultimo passo ed è il tempo della timeline: qui stanno gli stati che scattano (scena, fase, link, righello) e i punti della moka.
   * Gli stati seguono la meta, non la scena più vicina: appena si parte verso la scena successiva il righello e la fase sono già i suoi,
   * mentre il dito trascina senza aver deciso restano quelli di partenza, e in un salto lungo cambiano una tappa alla volta */
  function aggiorna(pos){
    fondo.style.opacity=(pos/ultimo).toFixed(3);
    var i=pos<meta ? Math.min(meta,Math.ceil(pos-1e-3)) : Math.max(meta,Math.floor(pos+1e-3));
    var quota=(pos-(primaTappa-.5))/(ultimo-.5-(primaTappa-.5));
    moka(i===ultimo ? punti.length : Math.round(Math.max(0,Math.min(1,quota))*punti.length));
    if(i===passoOra) return;
    var indietro=i<passoOra;
    mostra(i, i>passoOra ? 1 : -1, passoOra<0);
    passoOra=i;
    scene.forEach(function(s,j){
      s.classList.toggle('ora', j===i);
      [].forEach.call(s.querySelectorAll('a'),function(l){ l.tabIndex = shortScreen.matches || j===i ? 0 : -1; });
    });
    foto.forEach(function(f,j){ if(Math.abs(j-i)<=1) carica(f); });
    radice.classList.toggle('foto-su', !!foto[i]);
    var fase=i<primaTappa ? 'intro' : i<ultimo ? 'storia' : 'fine';
    if(fase==='fine') volo();
    radice.setAttribute('data-fase',fase);
    // in the finale the steam waits for the last gurgle; with reduced motion there is none, and it comes at once
    stato.inchiostroT=foto[i]?1:0; stato.vaporeT=0; boil.steam=fase==='fine';
    startBoil(i,indietro);
    if(fermo.matches || !ctx) steam();
    sveglia();
    var t=tappe[Math.max(0,Math.min(tappe.length-1,i-primaTappa))];
    anni.forEach(function(a,k){
      if(fase==='storia' && a.hash==='#'+t.getAttribute('data-anno')) a.setAttribute('aria-current','true');
      else a.removeAttribute('aria-current');
      a.classList.toggle('passato', fase!=='intro' && k<i-primaTappa);
    });
    sezioni.forEach(function(a){
      if(a.getAttribute('data-fase')===fase) a.setAttribute('aria-current','true');
      else a.removeAttribute('aria-current');
    });
    cenno.textContent=fase==='intro' ? scrollHint : moreHint;
  }
  function cifreDi(a){ return String(a).split('').map(Number); }
  function limita(n){ return Math.max(0,Math.min(ultimo,n)); }
  // ogni segno della pista è un'ancora: #intro, #1994 … #2028. Aprendo la pagina con un'ancora si parte da quella scena
  var ancore={};
  [].forEach.call(document.querySelectorAll('[data-scene]'),function(s){ ancore[s.id]=parseInt(s.dataset.scene,10); });
  function scenaDi(hash){ var k=(hash||'').slice(1); return Object.prototype.hasOwnProperty.call(ancore,k) ? ancore[k] : -1; }
  if('scrollRestoration' in history) history.scrollRestoration='manual';
  meta=Math.max(0,scenaDi(location.hash));
  radice.classList.toggle('direct-signup',meta===ultimo);

  /* La timeline tiene il contesto che accompagna le scene: contatore, foto, comparsa della cronaca, colore del fondo, punti della moka.
   * Non è legata allo scorrimento: un gesto la porta da un passo al successivo in D secondi a velocità costante, quindi le curve
   * di ogni pezzo sono quelle scritte qui. Un'unità di tempo è un passo, e ogni pezzo ha una curva simmetrica perché regga anche all'indietro */
  var tl=null, guida=null;
  // force3D tiene scene e foto sul loro strato grafico per tutta la pagina, invece di crearlo e buttarlo a ogni passaggio
  gsap.config({force3D:true});
  gsap.matchMedia().add({fermo:'(prefers-reduced-motion: reduce)', mosso:'(prefers-reduced-motion: no-preference)'},function(c){
    // con il movimento ridotto restano dissolvenze brevi, senza spostamenti né ingrandimenti
    var calmo=c.conditions.fermo;
    D=calmo ? .4 : .95; su=calmo ? 0 : 28;
    if(guida) guida.kill();
    tl=gsap.timeline({paused:true, defaults:{ease:'none'}, onUpdate:function(){ aggiorna(this.time()); }});
    tl.to({},{duration:ultimo},0);
    gsap.set(cronaca,{opacity:0});
    tl.to(cronaca,{opacity:1,duration:.5,ease:'sine.inOut'},primaTappa-1+.25);
    // le foto si danno il cambio in dissolvenza incrociata; quella che entra si assesta da un leggero ingrandimento
    foto.forEach(function(f,j){
      if(!f) return;
      tl.fromTo(f,{opacity:0},{opacity:.4,duration:.7,ease:'sine.inOut'},j-1+.15);
      if(!calmo) tl.fromTo(f,{scale:1.08},{scale:1,duration:.85,ease:'sine.out'},j-1+.15);
      tl.to(f,{opacity:0,duration:.7,ease:'sine.inOut'},j+.15);
    });
    // il contatore gira da un anno al successivo, una cifra appena dopo l'altra, e arriva a 2028 prima del finale
    gsap.set(nastri,{yPercent:function(i){ return -10*cifreDi(annate[0])[i]; }});
    annate.forEach(function(a,k){
      if(!k) return;
      var d=cifreDi(a);
      nastri.forEach(function(n,i){ tl.to(n,{yPercent:-10*d[i],duration:.62,ease:'power3.inOut'},primaTappa+k-1+.12+i*.03); });
    });
    // ricostruita (per esempio quando cambia il movimento ridotto) riparte dalla scena in cui si era
    passoOra=-1;
    tl.time(meta);
    aggiorna(meta);
  });

  /* vai() porta il racconto a una scena. Un passo dura D a velocità costante; i gesti accodati attraversano le scene una per una.
   * Arrivati, l'indirizzo segue la scena */
  function indirizzo(){
    var id=null, k;
    for(k in ancore) if(ancore[k]===meta) id=k;
    if(id ? location.hash!=='#'+id : location.hash) history.replaceState(null,'',id ? '#'+id : location.pathname+location.search);
  }
  /* Un salto (un anno, una sezione, Avvisami, Inizio e Fine) va dritto alla meta, senza attraversare le tappe di mezzo: dall'inizio ad Avvisami
   * il viaggio durava quasi tre secondi. La timeline si sposta subito sulla meta, e contatore, foto, cronaca e fondo passano in dissolvenza
   * dallo stato di partenza a quello d'arrivo; ogni cifra del contatore gira per la sua strada. La scena cambia come in un passo normale */
  var salti=[];
  function fermaSalto(){ salti.forEach(function(t){ t.progress(1).kill(); }); salti=[]; }
  function salta(n){
    var pezzi=[cronaca,fondo].concat(nastri,foto.filter(Boolean)), props=['opacity','yPercent','scale'];
    var prima=pezzi.map(function(el){ return props.map(function(k){ return gsap.getProperty(el,k); }); });
    meta=n; tl.time(n); aggiorna(n);
    pezzi.forEach(function(el,j){
      var da={}, a={duration:D*1.1, ease:'power2.inOut'}, cambia=false;
      props.forEach(function(k,q){
        var ora=gsap.getProperty(el,k);
        if(Math.abs(ora-prima[j][q])>1e-3){ da[k]=prima[j][q]; a[k]=ora; cambia=true; }
      });
      if(cambia) salti.push(gsap.fromTo(el,da,a));
    });
    guida=gsap.delayedCall(D*1.1,indirizzo);
  }
  function vai(n,curva,salto){
    n=limita(n);
    fermaSalto();
    if(guida) guida.kill();
    radice.classList.toggle('direct-signup', !!salto && n===ultimo);
    if(fermo.matches || (salto && n===ultimo)){
      meta=n; tl.time(n); aggiorna(n); indirizzo(); return;
    }
    if(salto && Math.abs(n-tl.time())>1.01){ salta(n); return; }
    meta=n;
    var da=tl.time(), strada=Math.abs(n-da);
    aggiorna(da);
    if(strada<1e-3){ indirizzo(); return; }
    var dur=strada<=1 ? D*Math.max(.5,strada) : Math.min(3*D, D*(1+.45*(strada-1)));
    guida=gsap.to(tl,{time:n, duration:dur, ease:strada>1.6 ? 'power1.inOut' : curva||'none', onComplete:indirizzo});
  }
  function inMovimento(){ return !!(guida && guida.isActive()); }
  // un gesto vale una scena; durante un passaggio se ne può accodare un altro, così chi va di fretta non resta indietro
  function passa(v){
    var n=limita(meta+v);
    if(n===meta || Math.abs(n-tl.time())>2.01) return;
    vai(n);
  }

  /* Rotella e trackpad. Un trackpad manda decine di eventi per gesto e poi, con l'inerzia, altri ancora per un secondo, sempre più piccoli:
   * è un gesto nuovo solo quello che arriva dopo una pausa, cambia verso o accelera di colpo. Il gesto avanza di una scena appena ha percorso 24 px;
   * se continua a spingere senza smorzarsi, come una rotella girata a lungo, avanza ancora, una scena per passaggio */
  var R={t:-1e4, verso:0, a:0, somma:0, picco:0, fatto:false, quando:-1e4};
  window.addEventListener('wheel',function(e){
    if(shortScreen.matches || e.ctrlKey) return;   // pizzico sul trackpad: è lo zoom del browser
    e.preventDefault();
    var k=e.deltaMode===1 ? 16 : e.deltaMode===2 ? window.innerHeight : 1, dy=e.deltaY*k;
    if(!dy || Math.abs(e.deltaX*k)>Math.abs(dy)) return;
    var t=e.timeStamp, a=Math.abs(dy), v=dy>0 ? 1 : -1;
    var nuovo=t-R.t>200 || v!==R.verso || (t-R.quando>450 && a>2*R.a && a>12);
    R.t=t; R.a=a;
    if(nuovo){ R.verso=v; R.somma=0; R.picco=0; R.fatto=false; }
    R.somma+=a; R.picco=Math.max(R.picco,a);
    if(!R.fatto && R.somma>=24){ R.fatto=true; R.quando=t; passa(v); }
    // l'inerzia cala sempre: dopo un passaggio intero è ben sotto il picco, mentre una rotella che gira resta lì
    else if(R.fatto && t-R.quando>D*1000 && a>=R.picco*.85){ R.quando=t; passa(v); }
  },{passive:false});

  // Tastiera: frecce, pagina su e giù e spazio cambiano scena, Inizio e Fine vanno ai due capi. Nei campi del modulo i tasti restano al campo
  document.addEventListener('keydown',function(e){
    if(shortScreen.matches || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    var el=e.target, tag=el && el.tagName;
    if(el && (el.isContentEditable || tag==='INPUT' || tag==='TEXTAREA' || tag==='SELECT' || tag==='BUTTON')) return;
    var k=e.key, v=0;
    if(k==='ArrowDown' || k==='PageDown' || (k===' ' && !e.shiftKey)) v=1;
    else if(k==='ArrowUp' || k==='PageUp' || (k===' ' && e.shiftKey)) v=-1;
    else if(k==='Home' || k==='End'){ e.preventDefault(); vai(k==='Home' ? 0 : ultimo, null, true); return; }
    if(!v) return;
    e.preventDefault();
    if(!e.repeat || !inMovimento()) passa(v);
  });

  /* Dito. La scena segue il dito con una resistenza crescente e il contesto accenna il passaggio; lasciando, si passa alla scena
   * successiva se il trascinamento è stato abbastanza lungo o veloce, altrimenti tutto torna al suo posto. Durante un passaggio
   * uno swipe ne accoda un altro. Con due dita il gesto resta al browser, per lo zoom */
  var T=null;
  function altezza(){ return palco.offsetHeight || window.innerHeight; }
  function trascina(p){
    var r=.5*Math.tanh(p*1.8);   // il dito può accennare il passaggio, non compierlo
    if((meta===0 && r<0) || (meta===ultimo && r>0)) r*=.25;   // ai due capi del racconto la resistenza è più forte
    var s=scene[meta];
    if(s){ gsap.killTweensOf(s); gsap.set(s,{y:-r*110, opacity:1-Math.abs(r)*1.2}); }
    if(guida) guida.kill();
    guida=gsap.to(tl,{time:limita(meta+r*.3), duration:.25, ease:'power2.out'});
  }
  function rilascia(annulla){
    if(!T) return;
    var t=T; T=null;
    if(!t.attivo) return;
    // velocità degli ultimi cento millisecondi, in px/ms, positiva verso la scena successiva
    var c=t.campioni, b=c[c.length-1], a=b;
    for(var j=c.length-1;j>=0 && b[0]-c[j][0]<=100;j--) a=c[j];
    var vel=b[0]>a[0] ? (a[1]-b[1])/(b[0]-a[0]) : 0, p=t.dy/altezza();
    var verso=Math.abs(p)>.02 ? (p>0 ? 1 : -1) : (vel>0 ? 1 : -1);
    var deciso=!annulla && (Math.abs(p)>.1 || Math.abs(vel)>.35) && !(vel*verso<-.2);
    if(deciso && limita(meta+verso)!==meta){ if(t.segui) vai(meta+verso); else passa(verso); return; }
    if(!t.segui) return;
    var s=scene[meta];
    if(s){ gsap.killTweensOf(s); gsap.to(s,{y:0, opacity:1, duration:.5, ease:'power3.out'}); }
    vai(meta,'power3.out');
  }
  document.addEventListener('touchstart',function(e){
    if(shortScreen.matches || e.touches.length!==1){ rilascia(true); return; }
    var p=e.touches[0];
    T={x:p.clientX, y:p.clientY, dy:0, attivo:false, segui:!fermo.matches && !inMovimento(), campioni:[[e.timeStamp,p.clientY]]};
  },{passive:true});
  document.addEventListener('touchmove',function(e){
    if(!T) return;
    if(e.touches.length!==1){ rilascia(true); return; }
    var p=e.touches[0], dy=T.y-p.clientY, dx=T.x-p.clientX;
    if(e.cancelable && e.target.tagName!=='INPUT') e.preventDefault();
    if(!T.attivo){
      if(Math.abs(dy)<8 && Math.abs(dx)<8) return;
      if(Math.abs(dx)>Math.abs(dy)){ T=null; return; }
      T.attivo=true;
    }
    T.dy=dy; T.campioni.push([e.timeStamp,p.clientY]); if(T.campioni.length>8) T.campioni.shift();
    if(T.segui) trascina(dy/altezza());
  },{passive:false});
  document.addEventListener('touchend',function(){ rilascia(false); });
  document.addEventListener('touchcancel',function(){ rilascia(true); });

  // Anni, sezioni e Avvisami: un link porta dritto alla sua scena (un salto, se è lontana)
  [].forEach.call(document.querySelectorAll('a[href^="#"]'),function(a){
    var n=scenaDi(a.hash); if(n<0) return;
    a.addEventListener('click',function(e){ if(shortScreen.matches) return; e.preventDefault(); vai(n,null,true); });
  });
  window.addEventListener('hashchange',function(){ var n=scenaDi(location.hash); if(n>=0 && n!==meta) vai(n,null,true); });
  // il blocco finale è sempre raggiungibile: quando riceve il focus fuori dal finale, il racconto salta fino in fondo
  finale.addEventListener('focusin',function(){ if(!shortScreen.matches && meta!==ultimo) vai(ultimo,null,true); });
  // sul telefono la tastiera del campo mail può spostare la pagina, che non ha altro da scorrere: chiusa la tastiera, torna a posto
  finale.addEventListener('focusout',function(){ setTimeout(function(){ if(!shortScreen.matches && window.scrollY) window.scrollTo(0,0); },120); });
  function syncLayout(){
    radice.classList.toggle('story-flow',shortScreen.matches);
    radice.classList.toggle('js',!shortScreen.matches);
    passoOra=-1;
    meta=Math.max(0,scenaDi(location.hash));
    tl.time(meta); aggiorna(meta);
    if(shortScreen.matches){
      var target=document.getElementById(location.hash.slice(1));
      if(target) target.scrollIntoView();
    }else window.scrollTo(0,0);
  }
  shortScreen.addEventListener('change',syncLayout);
  // il volo del contatore verso il marchio dipende dalle misure: se la finestra cambia durante il finale, si rimisura
  var rimisura;
  window.addEventListener('resize',function(){
    clearTimeout(rimisura);
    rimisura=setTimeout(function(){ if(radice.getAttribute('data-fase')==='fine') volo(); },150);
  });
  // sul telefono il dump di byte parte sotto il blocco finale: gli serve la sua altezza
  function misura(){ radice.style.setProperty('--finale-h',finale.offsetHeight+'px'); }
  if('ResizeObserver' in window) new ResizeObserver(misura).observe(finale);
  misura();
  // in the finale the languages take the sign-up link's place: they need its width plus the gap (both change with
  // the language, the breakpoint and the font loading, and the header's right side grows or shrinks with them)
  var fine=document.querySelector('.testa__fine'), fuori=fine.querySelector('.testa__fuori');
  function misuraFuori(){
    var spazio=parseFloat(getComputedStyle(fine).columnGap)||0;
    fine.style.setProperty('--fuori-w',(fuori.getBoundingClientRect().width+spazio)+'px');
  }
  if('ResizeObserver' in window) new ResizeObserver(misuraFuori).observe(fine);
  misuraFuori();
})();

/* Language switch on the home page: the other language opens on the same scene (#1994, #2028…), not back at the start.
 * home.js keeps location.hash in step with the current scene, so the hash is read at click time */
(function(){
  [].forEach.call(document.querySelectorAll('.lang-switch a'),function(a){
    a.addEventListener('click',function(){ if(location.hash) a.hash=location.hash; });
  });
})();
