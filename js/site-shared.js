/* Shared sitewide behavior extracted from repeated inline scripts. */
(function () {
  if (window.__tfaSiteShared) return;
  window.__tfaSiteShared = 1;

  /* Keep legacy ?vin= links working without leaving a full VIN in the address bar. */
  (function () {
    try {
      var url = new URL(window.location.href);
      if (!url.searchParams.has("vin")) return;
      var vin = String(url.searchParams.get("vin") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 17);
      url.searchParams.delete("vin");
      if (window.history && history.replaceState) history.replaceState(null, "", url.pathname + url.search + url.hash);
      if (vin.length === 17) {
        var key = "tfa-toolbox-vehicle";
        var cur = {};
        try { cur = JSON.parse(sessionStorage.getItem(key) || "{}") || {}; } catch (err) { cur = {}; }
        cur.vin = vin;
        sessionStorage.setItem(key, JSON.stringify(cur));
      }
    } catch (err) {}
  })();
  function onReady(fn) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
  }

  /* Cross-document view transitions throw InvalidStateError when the next URL
     carries a hash or query, which is how the fluid guide and sample report open. */
  (function () {
    function skipHashedTransition(event) {
      if (!event.viewTransition) return;
      var next = "";
      try {
        next = (event.activation && event.activation.entry && event.activation.entry.url) || "";
      } catch (err) { next = ""; }
      if (!next) return;
      try {
        var url = new URL(next, location.href);
        if (url.hash || url.search) {
          event.viewTransition.skipTransition();
          if (event.viewTransition.finished && event.viewTransition.finished.catch) event.viewTransition.finished.catch(function () {});
        }
      } catch (err) {}
    }
    window.addEventListener("pageswap", skipHashedTransition);
    window.addEventListener("pagereveal", skipHashedTransition);
  })();

  /* Shared clipboard + Web Share helpers. Success UI runs only after copy resolves. */
  (function () {
    function fallbackCopy(text) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "0";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.focus();
      area.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
      area.remove();
      return ok;
    }
    function copyText(text) {
      var value = String(text || "");
      if (!value) return Promise.reject(new Error("empty"));
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(value).catch(function () {
          if (!fallbackCopy(value)) throw new Error("copy");
        });
      }
      return fallbackCopy(value) ? Promise.resolve() : Promise.reject(new Error("copy"));
    }
    function hideManualCopy() {
      var box = document.getElementById("tfa-copy-fallback");
      if (box) box.remove();
    }
    function showManualCopy(text, anchor) {
      hideManualCopy();
      var wrap = document.createElement("div");
      wrap.id = "tfa-copy-fallback";
      wrap.className = "tfa-copy-fallback";
      wrap.setAttribute("role", "dialog");
      wrap.setAttribute("aria-label", "Copy this text manually");
      var note = document.createElement("p");
      note.textContent = "Copy is blocked in this browser. Select the text below, then copy it.";
      var area = document.createElement("textarea");
      area.readOnly = true;
      area.value = text;
      area.setAttribute("aria-label", "Text to copy");
      var close = document.createElement("button");
      close.type = "button";
      close.textContent = "Close";
      close.addEventListener("click", hideManualCopy);
      wrap.appendChild(note);
      wrap.appendChild(area);
      wrap.appendChild(close);
      var host = (anchor && anchor.parentNode) || document.body;
      host.appendChild(wrap);
      area.focus();
      area.select();
      return wrap;
    }
    function sharePayload(payload, btn) {
      if (!payload || !payload.text) return Promise.resolve(false);
      if (navigator.share) {
        return navigator.share({
          title: payload.title,
          text: payload.text,
          url: payload.url
        }).then(function () {
          return true;
        }).catch(function (err) {
          if (err && err.name === "AbortError") return false;
          return copyText(payload.text).then(function () {
            return true;
          }).catch(function () {
            showManualCopy(payload.text, btn);
            return false;
          });
        });
      }
      return copyText(payload.text).then(function () {
        return true;
      }).catch(function () {
        showManualCopy(payload.text, btn);
        return false;
      });
    }
    var share = window.TFAShare || {};
    share.copyText = share.copyText || copyText;
    share.showManualCopy = share.showManualCopy || showManualCopy;
    share.hideManualCopy = share.hideManualCopy || hideManualCopy;
    share.sharePayload = share.sharePayload || sharePayload;
    window.TFAShare = share;
  })();

  /* New Year's marquee: fireworks, copy code, dismiss, hide at Jan 2, 2027 5:00 PM America/Denver */
(function(){
  // Jan 2, 2027 17:00:00 America/Denver (MST, UTC-7)
  var HIDE_AT=Date.parse('2027-01-02T17:00:00-07:00');
  var KEY='tfaNyeBannerDismissed';
  var COLORS=['#f6d365','#fff8e1','#7dd87d'];
  function nowMs(){return (typeof window.__tfaNow==='number')?window.__tfaNow:Date.now();}
  function dismissed(){try{return sessionStorage.getItem(KEY)==='1';}catch(e){return false;}}
  function hideBar(){
    document.documentElement.classList.add('tfa-nye-off');
    var bar=document.getElementById('tfa-holiday');
    if(!bar)return;
    bar.hidden=true;
    if(bar.parentNode)bar.parentNode.removeChild(bar);
  }
  function hideExpiredPromo(){
    var nodes=document.querySelectorAll('[data-promo-expires-ms], #active-promo, #tfa-promo-jsonld');
    for(var i=0;i<nodes.length;i++){
      var el=nodes[i];
      var ms=Number(el.getAttribute('data-promo-expires-ms')||HIDE_AT);
      if(nowMs()>=ms){
        if(el.id==='tfa-promo-jsonld'&&el.parentNode)el.parentNode.removeChild(el);
        else el.hidden=true;
      }
    }
  }
  function applyExpiry(){
    if(nowMs()>=HIDE_AT||dismissed())hideBar();
    hideExpiredPromo();
  }
  function startFireworks(bar){
    var canvas=bar.querySelector('.nye-fireworks');
    if(!canvas||!canvas.getContext)return {burst:function(){}};
    var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)');
    if(reduce&&reduce.matches)return {burst:function(){}};
    var ctx=canvas.getContext('2d');
    var particles=[];
    var raf=0;
    var running=false;
    var visible=true;
    var lastAmbient=0;
    function resize(){
      var rect=bar.getBoundingClientRect();
      var dpr=Math.min(window.devicePixelRatio||1,2);
      canvas.width=Math.max(1,Math.round(rect.width*dpr));
      canvas.height=Math.max(1,Math.round(rect.height*dpr));
      canvas.style.width=rect.width+'px';
      canvas.style.height=rect.height+'px';
      ctx.setTransform(dpr,0,0,dpr,0,0);
    }
    var flashes=[];
    function burst(x,y,count){
      var n=count||28;
      flashes.push({x:x,y:y,life:1});
      for(var i=0;i<n;i++){
        var angle=(Math.PI*2*i)/n+(Math.random()*0.22);
        var speed=1.15+Math.random()*2.15;
        particles.push({
          x:x,y:y,
          vx:Math.cos(angle)*speed,
          vy:Math.sin(angle)*speed*0.72,
          life:1,
          decay:0.012+Math.random()*0.01,
          color:COLORS[i%COLORS.length],
          size:1.5+Math.random()*1.1
        });
      }
      if(particles.length>220)particles.splice(0,particles.length-220);
      kick();
    }
    function ambient(){
      var rect=bar.getBoundingClientRect();
      var x=28+Math.random()*Math.max(48,rect.width-180);
      var y=12+Math.random()*Math.max(8,rect.height-24);
      burst(x,y,22);
    }
    function draw(){
      raf=0;
      if(!running)return;
      var rect=bar.getBoundingClientRect();
      ctx.clearRect(0,0,rect.width,rect.height);
      for(var f=flashes.length-1;f>=0;f--){
        var flash=flashes[f];
        flash.life-=0.045;
        if(flash.life<=0){flashes.splice(f,1);continue;}
        var glow=ctx.createRadialGradient(flash.x,flash.y,0,flash.x,flash.y,18);
        glow.addColorStop(0,'rgba(246,211,101,'+(0.42*flash.life)+')');
        glow.addColorStop(0.45,'rgba(125,216,125,'+(0.16*flash.life)+')');
        glow.addColorStop(1,'rgba(7,18,12,0)');
        ctx.fillStyle=glow;
        ctx.beginPath();
        ctx.arc(flash.x,flash.y,18,0,Math.PI*2);
        ctx.fill();
      }
      for(var i=particles.length-1;i>=0;i--){
        var p=particles[i];
        p.x+=p.vx;
        p.y+=p.vy;
        p.vy+=0.01;
        p.vx*=0.982;
        p.life-=p.decay;
        if(p.life<=0){particles.splice(i,1);continue;}
        ctx.globalAlpha=Math.max(0,p.life);
        ctx.strokeStyle=p.color;
        ctx.lineWidth=1.15;
        ctx.beginPath();
        ctx.moveTo(p.x,p.y);
        ctx.lineTo(p.x-p.vx*4.4,p.y-p.vy*4.4);
        ctx.stroke();
        ctx.fillStyle=p.color;
        ctx.beginPath();
        ctx.arc(p.x,p.y,p.size,0,Math.PI*2);
        ctx.fill();
      }
      ctx.globalAlpha=1;
      var now=nowMs();
      if(now-lastAmbient>1800){lastAmbient=now;ambient();}
      if(particles.length||running)raf=window.requestAnimationFrame(draw);
    }
    function kick(){
      if(!running||raf)return;
      raf=window.requestAnimationFrame(draw);
    }
    function setRunning(on){
      running=!!on&&visible&&document.visibilityState!=='hidden';
      if(running)kick();
      else if(raf){window.cancelAnimationFrame(raf);raf=0;}
    }
    resize();
    window.addEventListener('resize',resize);
    document.addEventListener('visibilitychange',function(){setRunning(visible);});
    if('IntersectionObserver' in window){
      var io=new IntersectionObserver(function(entries){
        visible=!!(entries[0]&&entries[0].isIntersecting);
        setRunning(visible);
      },{threshold:0.05});
      io.observe(bar);
    }
    lastAmbient=nowMs()-800;
    setRunning(true);
    return {burst:burst,resize:resize};
  }
  function bind(){
    applyExpiry();
    var bar=document.getElementById('tfa-holiday');
    if(!bar)return;
    var fx=startFireworks(bar);
    var dismiss=bar.querySelector('.nye-dismiss');
    var codeBtn=bar.querySelector('.nye-code');
    var copied=bar.querySelector('.nye-copied');
    if(dismiss){
      dismiss.addEventListener('click',function(e){
        e.stopPropagation();
        try{sessionStorage.setItem(KEY,'1');}catch(err){}
        hideBar();
      });
    }
    function copyCode(e){
      if(e){e.preventDefault();e.stopPropagation();}
      var code=(codeBtn&&codeBtn.getAttribute('data-code'))||'TRUEFIX27';
      function done(){
        if(codeBtn){
          codeBtn.classList.add('is-copied');
          codeBtn.textContent='COPIED!';
        }
        if(copied)copied.hidden=false;
        var rect=codeBtn?codeBtn.getBoundingClientRect():bar.getBoundingClientRect();
        var barRect=bar.getBoundingClientRect();
        fx.burst(rect.left-barRect.left+rect.width/2,rect.top-barRect.top+rect.height/2,34);
        window.setTimeout(function(){
          if(codeBtn){codeBtn.classList.remove('is-copied');codeBtn.textContent=code;}
          if(copied)copied.hidden=true;
        },1400);
      }
      var share=window.TFAShare;
      var write=share&&share.copyText?share.copyText(code):(navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(code):Promise.reject(new Error('copy')));
      write.then(function(){
        done();
        try{document.dispatchEvent(new CustomEvent('tfa:promo-copy'));}catch(err){}
      }).catch(function(){
        if(share&&share.showManualCopy)share.showManualCopy(code,codeBtn);
        if(copied){
          copied.hidden=false;
          copied.textContent='Copy the code manually';
        }
      });
    }
    if(codeBtn)codeBtn.addEventListener('click',copyCode);
    bar.addEventListener('click',function(e){
      if(e.target.closest&&e.target.closest('a,button'))return;
      var rect=bar.getBoundingClientRect();
      fx.burst(e.clientX-rect.left,e.clientY-rect.top,32);
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind);
  else bind();
  setInterval(applyExpiry,30000);
})();


  /* console greeting */
(function () {
  if (window.__tfaHood) return;
  window.__tfaHood = 1;
  if (!window.console || typeof console.log !== "function") return;
  console.log(
    (document.documentElement.lang === "es"
      ? "%cTRUEFIX AUTO%c | ¿Mirando bajo el cofre? Lo respetamos. Taller de propiedad de un veterano, familiar, en Colorado Springs. Donde la integridad conduce."
      : "%cTRUEFIX AUTO%c | Looking under the hood? We respect that. Veteran-owned, family-run in Colorado Springs. Where Integrity Drives."),
    "background:#111;color:#438B35;font-weight:700;padding:6px 10px;",
    "background:#111;color:#fff;padding:6px 10px;"
  );
})();


  /* footer interactions */
  onReady(function () {
  (function () {
  var SHOP = '3cb3215a-6490-4fc7-a79a-b58e09e67d48';
  function book() {
    if (typeof onShowBooking === 'function') onShowBooking(SHOP);
    else if (window.TFABooking && typeof window.TFABooking.showFallback === 'function') window.TFABooking.showFallback();
  }

  var cel = document.querySelector('.tfa-cel');
  if (cel) {
    var btn = cel.querySelector('.tfa-cel-btn');
    var toast = cel.querySelector('.tfa-cel-toast');
    function hideToast() { toast.hidden = true; }
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      btn.classList.add('is-clear');
      btn.setAttribute('aria-pressed', 'true');
      var other = document.querySelector('.tfa-10mm-toast');
      if (other) {
        other.hidden = true;
        var wrench = other.closest('.tfa-10mm');
        if (wrench) wrench.classList.remove('is-open');
      }
      if (typeof window.tfaFillEgg === "function") window.tfaFillEgg("battery", toast);
      toast.hidden = false;
      var body = toast.querySelector('.tfa-batt-body');
      if (body) {
        body.style.maxHeight = '';
        body.style.overflowY = '';
        var top = toast.getBoundingClientRect().top;
        if (top < 8) {
          var room = Math.max(120, Math.floor(body.getBoundingClientRect().height - (8 - top)));
          body.style.maxHeight = room + 'px';
          body.style.overflowY = 'auto';
        }
      }
    });
    cel.querySelector('.tfa-pop-x').addEventListener('click', function (e) {
      e.stopPropagation();
      hideToast();
    });
    cel.querySelector('.tfa-cel-book').addEventListener('click', function (e) {
      e.stopPropagation();
      hideToast();
      book();
    });
    function celOutside(e) {
      if (toast.hidden) return;
      if (!e.target || cel.contains(e.target)) return;
      hideToast();
    }
    document.addEventListener('click', celOutside);
    document.addEventListener('touchend', celOutside);
    document.addEventListener('pointerup', celOutside);
    btn.addEventListener('touchend', function (e) { e.stopPropagation(); });
    btn.addEventListener('pointerup', function (e) { e.stopPropagation(); });
    toast.addEventListener('touchend', function (e) { e.stopPropagation(); });
    toast.addEventListener('pointerup', function (e) { e.stopPropagation(); });
  }

  var elev = document.querySelector('.tfa-elev');
  if (elev) {
    elev.addEventListener('click', function (e) {
      e.preventDefault();
      elev.classList.toggle('is-open');
    });
    document.addEventListener('click', function (e) {
      if (!elev.contains(e.target)) elev.classList.remove('is-open');
    });
  }

  var socketBtn = document.querySelector('.tfa-10mm-btn');
  if (socketBtn) {
    var socketToast = document.querySelector('.tfa-10mm-toast');
    var socketRoot = socketBtn.closest('.tfa-10mm');
    function socketShown(on) {
      if (!socketToast) return;
      socketToast.hidden = !on;
      if (socketRoot) socketRoot.classList.toggle('is-open', !!on);
    }
    function footBar() {
      var bar = document.querySelector('.callbar');
      if (!bar) return 0;
      var s = window.getComputedStyle(bar);
      if (s.display === 'none' || s.visibility === 'hidden') return 0;
      return bar.getBoundingClientRect().height || 0;
    }
    function fitSocket() {
      var card = socketToast.querySelector('.tfa-wrench-card');
      socketToast.style.maxHeight = 'none';
      socketToast.style.overflow = 'visible';
      socketToast.style.transform = '';
      if (card) {
        card.style.maxHeight = 'none';
        card.style.overflowY = 'visible';
      }
      var box = socketToast.getBoundingClientRect();
      var limit = window.innerHeight - footBar() - 8;
      if (window.innerWidth <= 640) limit = Math.min(limit, window.innerHeight - 128);
      var shift = box.bottom - limit;
      if (shift > 0) {
        var nextTop = box.top - shift;
        if (nextTop < 8) {
          var room = Math.max(140, Math.floor(limit - 8 - 24));
          if (card) {
            card.style.maxHeight = room + 'px';
            card.style.overflowY = 'auto';
          }
          socketToast.style.transform = 'translateY(' + (8 - box.top) + 'px)';
        } else {
          socketToast.style.transform = 'translateY(' + (-shift) + 'px)';
        }
      }
    }
    socketBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (!socketToast) return;
      var other = document.querySelector('.tfa-cel-toast');
      if (other) other.hidden = true;
      if (typeof window.tfaFillEgg === "function") window.tfaFillEgg("wrench", socketToast);
      socketShown(true);
      fitSocket();
      requestAnimationFrame(function () {
        if (!socketToast.hidden) fitSocket();
      });
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () {
          if (!socketToast.hidden) fitSocket();
        });
      }
    });
    var socketClose = socketToast && socketToast.querySelector('.tfa-pop-x');
    if (socketClose) {
      socketClose.addEventListener('click', function (e) {
        e.stopPropagation();
        socketShown(false);
      });
    }
    function socketOutside(e) {
      if (!socketToast || socketToast.hidden) return;
      var t = e.target;
      if (!t) return;
      if (socketToast.contains(t) || socketBtn.contains(t)) return;
      socketShown(false);
    }
    document.addEventListener('click', socketOutside);
    document.addEventListener('touchend', socketOutside);
    document.addEventListener('pointerup', socketOutside);
    socketBtn.addEventListener('touchend', function (e) { e.stopPropagation(); });
    socketBtn.addEventListener('pointerup', function (e) { e.stopPropagation(); });
    socketToast.addEventListener('touchend', function (e) { e.stopPropagation(); });
    socketToast.addEventListener('pointerup', function (e) { e.stopPropagation(); });
  }

  var stamp;
  var stampTimer = 0;
  function showStamp(anchor) {
    if (!stamp) {
      stamp = document.createElement('div');
      stamp.className = 'tfa-stamp';
      stamp.setAttribute('role', 'status');
      stamp.hidden = true;
      stamp.textContent = document.documentElement.lang === "es" ? 'Respaldado por llaves de verdad, no por letra chica.' : 'Backed by real wrenches, not fine print.';
      document.body.appendChild(stamp);
    }
    var r = anchor.getBoundingClientRect();
    stamp.style.left = Math.max(12, Math.min(r.left, window.innerWidth - 272)) + 'px';
    stamp.style.top = Math.max(12, r.top - 56) + 'px';
    stamp.hidden = false;
    if (stampTimer) clearTimeout(stampTimer);
    stampTimer = setTimeout(function () { stamp.hidden = true; }, 3200);
  }
  var warrantyRe = /24\s*-?\s*mo(nth)?s?\s*\/\s*24[,.]?000\s*-?\s*mi(le)?s?/i;
  var armed = [];
  function armWarranty(el) {
    if (!el || armed.indexOf(el) !== -1) return;
    armed.push(el);
    var link = el.tagName === 'A' ? el : (el.closest ? el.closest('a') : null);
    if (!link) {
      el.addEventListener('dblclick', function (e) {
        e.preventDefault();
        showStamp(el);
      });
      var tap = 0;
      el.addEventListener('touchend', function (e) {
        var now = Date.now();
        if (now - tap < 450) {
          e.preventDefault();
          tap = 0;
          showStamp(el);
          return;
        }
        tap = now;
      });
      return;
    }
    var wait = 0;
    link.addEventListener('click', function (e) {
      if (link.getAttribute('data-tfa-go') === '1') {
        link.removeAttribute('data-tfa-go');
        return;
      }
      e.preventDefault();
      if (wait) {
        clearTimeout(wait);
        wait = 0;
        showStamp(link);
        return;
      }
      wait = setTimeout(function () {
        wait = 0;
        link.setAttribute('data-tfa-go', '1');
        link.click();
      }, 300);
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll('h2, h3, a'), function (el) {
    var sample = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (sample.length > 90) {
      var heading = el.querySelector && el.querySelector('h2, h3');
      sample = heading ? (heading.textContent || '').replace(/\s+/g, ' ').trim() : '';
    }
    if (!warrantyRe.test(sample)) return;
  });

  var note;
  var noteTimer = 0;
  var noteAnchor = null;
  var noteOpened = 0;
  var noteMode = '';
  function hideNote() {
    if (!note) return;
    note.hidden = true;
    if (noteTimer) { clearTimeout(noteTimer); noteTimer = 0; }
  }
  function placeNote(anchor, mode) {
    var r = anchor.getBoundingClientRect();
    note.style.left = '12px';
    note.style.top = '12px';
    var w = note.offsetWidth;
    var h = note.offsetHeight;
    var left;
    var top;
    if (mode === 'below') {
      left = r.left + (r.width - w) / 2;
      left = Math.max(12, Math.min(left, window.innerWidth - w - 12));
      top = r.bottom + 8;
    } else {
      left = Math.max(12, Math.min(r.left, window.innerWidth - w - 12));
      top = r.top - h - 8;
      if (top < 12) top = r.bottom + 8;
      if (top + h > window.innerHeight - 12) top = Math.max(12, window.innerHeight - h - 12);
    }
    note.style.left = left + 'px';
    note.style.top = top + 'px';
  }
  function showNote(anchor, text, mode) {
    if (!note) {
      note = document.createElement('div');
      note.className = 'tfa-note';
      note.setAttribute('role', 'status');
      note.hidden = true;
      note.innerHTML = '<button type="button" class="tfa-note-x" aria-label="' + (document.documentElement.lang === "es" ? 'Cerrar' : 'Close') + '">' + (document.documentElement.lang === "es" ? 'Cerrar' : 'Close') + '</button><p></p>';
      document.body.appendChild(note);
      note.querySelector('button').addEventListener('click', function (e) {
        e.stopPropagation();
        hideNote();
      });
      note.addEventListener('touchend', function (e) { e.stopPropagation(); });
      note.addEventListener('pointerup', function (e) { e.stopPropagation(); });
      document.addEventListener('click', noteOutside);
      document.addEventListener('touchend', noteOutside);
      document.addEventListener('pointerup', noteOutside);
      window.addEventListener('resize', function () {
        if (note && !note.hidden && noteAnchor) placeNote(noteAnchor, noteMode);
      });
    }
    note.querySelector('p').textContent = text;
    noteAnchor = anchor;
    noteMode = mode || '';
    noteOpened = Date.now();
    note.hidden = false;
    placeNote(anchor, noteMode);
    if (noteTimer) clearTimeout(noteTimer);
    noteTimer = setTimeout(hideNote, 3200);
  }
  function noteOutside(e) {
    if (!note || note.hidden) return;
    if (Date.now() - noteOpened < 450) return;
    var t = e.target;
    if (!t || note.contains(t)) return;
    if (noteAnchor && (t === noteAnchor || (noteAnchor.contains && noteAnchor.contains(t)))) return;
    hideNote();
  }
  var tripleArmed = [];
  function plainText(el) {
    return (el.textContent || '').replace(/\s+/g, ' ').trim();
  }
  function armTriple(el, message, mode) {
    if (!el || tripleArmed.indexOf(el) !== -1) return;
    if (el.tagName === 'A') return;
    if (el.closest && (el.closest('a') || el.closest('.vet-badge') || el.closest('.vet-pic'))) return;
    tripleArmed.push(el);
    var times = [];
    el.addEventListener('pointerup', function (e) {
      if (e.button && e.button !== 0) return;
      var now = Date.now();
      times = times.filter(function (t) { return now - t < 1500; });
      times.push(now);
      if (times.length < 3) return;
      times = [];
      e.preventDefault();
      e.stopPropagation();
      showNote(el, message, mode);
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll('p'), function (el) {
    if (plainText(el) !== 'TrueFix Auto. Where Integrity Drives.') return;
    armTriple(el, 'Veteran-owned, family-run, still turning wrenches the right way in Colorado Springs.');
  });
  var path = location.pathname || '';
  var homePage = path === '/' || path === '/index.html';
  if (homePage) {
    var rating = document.querySelector('p.hero-meta');
    if (rating && /Google reviews/.test(plainText(rating))) {
      armTriple(rating, 'Real Colorado Springs neighbors, real repairs. Zero paid reviews.', 'below');
    }
    Array.prototype.forEach.call(document.querySelectorAll('.why-card'), function (card) {
      if (card.tagName === 'A') return;
      var heading = card.querySelector('h3');
      if (!heading || plainText(heading) !== 'Veteran-owned') return;
      armTriple(card, 'Thank you for your service. From one veteran family to yours.', 'below');
    });
  }
  if (/\/military-discount\.html$/.test(path)) {
    var mission = document.querySelector('header.hero h1');
    if (mission) armTriple(mission, 'Thank you for your service. From one veteran family to yours.');
  }

  var logo = document.querySelector('.nav-logo');
  var insider = document.querySelector('.tfa-insider');
  if (!logo || !insider) return;
  var card = insider.querySelector('.tfa-insider-card');
  var closer = insider.querySelector('.tfa-insider-x');
  var taps = [];
  function onHome() {
    return location.pathname === '/' || location.pathname === '/index.html';
  }
  function openInsider() {
    if (typeof window.tfaFillEgg === "function") window.tfaFillEgg("insider", insider);
    insider.hidden = false;
    closer.focus();
  }
  function closeInsider() {
    if (insider.hidden) return;
    insider.hidden = true;
    logo.focus();
  }
  logo.addEventListener('click', function (e) {
    if (!onHome()) return;
    var now = Date.now();
    taps = taps.filter(function (t) { return now - t < 1500; });
    taps.push(now);
    if (taps.length >= 3) {
      e.preventDefault();
      taps = [];
      openInsider();
      return;
    }
    e.preventDefault();
    if (taps.length === 1 && window.scrollY > 8) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
  closer.addEventListener('click', closeInsider);
  insider.querySelector('.tfa-insider-back').addEventListener('click', closeInsider);
  insider.querySelector('.tfa-insider-book').addEventListener('click', function () {
    closeInsider();
    book();
  });
  insider.addEventListener('click', function (e) {
    if (e.target === insider) closeInsider();
  });
  card.addEventListener('click', function (e) { e.stopPropagation(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !insider.hidden) closeInsider();
  });
})();

  });

  /* hide safe-drive on toolbox pages */
  onReady(function () {
  (function () {
  var hide = {
    "toolbox.html": 1, toolbox: 1,
    "code-lookup.html": 1, "code-lookup": 1,
    "obd2-code-lookup.html": 1, "obd2-code-lookup": 1,
    "warning-lights.html": 1, "warning-lights": 1,
    "vin-validator.html": 1, "vin-validator": 1,
    "sample-inspection.html": 1, "sample-inspection": 1,
    "fluid-check-guide.html": 1, "fluid-check-guide": 1,
    "fluid-color-checker.html": 1, "fluid-color-checker": 1,
    "whats-due.html": 1, "whats-due": 1,
    "recall-checker.html": 1, "recall-checker": 1,
    "is-it-safe-to-drive.html": 1, "is-it-safe-to-drive": 1,
    "jump-start-a-car.html": 1, "jump-start-a-car": 1,
    "changing-a-flat-tire.html": 1, "changing-a-flat-tire": 1,
    "checking-engine-oil.html": 1, "checking-engine-oil": 1,
    "checking-tire-pressure.html": 1, "checking-tire-pressure": 1,
    "checking-coolant.html": 1, "checking-coolant": 1,
    "replacing-wiper-blades.html": 1, "replacing-wiper-blades": 1,
    "first-car-checklist.html": 1, "first-car-checklist": 1,
    "replacing-engine-air-filter.html": 1, "replacing-engine-air-filter": 1,
    "replacing-cabin-air-filter.html": 1, "replacing-cabin-air-filter": 1,
    "topping-off-washer-fluid.html": 1, "topping-off-washer-fluid": 1,
    "checking-brake-fluid.html": 1, "checking-brake-fluid": 1,
    "cleaning-battery-corrosion.html": 1, "cleaning-battery-corrosion": 1
  };
  var ids = { "tfa-toolbox": 1, "tfa-codes": 1, "tfa-lights": 1, "tfa-vin": 1, "tfa-sample": 1, "tfa-fluids": 1, "tfa-due": 1, "tfa-recall": 1, "tfa-safe": 1, "tfa-jump": 1, "tfa-guide": 1 };
  var path = String(location.pathname || "").split("?")[0].replace(/\/+$/, "");
  var file = (path.split("/").pop() || "").toLowerCase();
  var body = document.body;
  if (!(body && (body.classList.contains("tfa-hide-drive") || (body.id && ids[body.id]))) && !hide[file] && path.toLowerCase() !== "/toolbox") return;
  var drive = document.getElementById("tfa-drive");
  if (drive && drive.parentNode) drive.parentNode.removeChild(drive);
})();

  });

  /* safe-drive launcher */
  onReady(function () {
  (function () {
  var root = document.getElementById('tfa-drive');
  if (!root || root.getAttribute('data-ready') === '1') return;
  root.setAttribute('data-ready', '1');
  (function deferAreaLauncher() {
    var path = String(location.pathname || "").split("?")[0].replace(/\/+$/, "");
    var file = (path.split("/").pop() || "").toLowerCase();
    if (!/^auto-repair-.+-co\.html$/.test(file)) return;
    root.classList.add("is-deferred");
    function reveal() {
      var intro = document.querySelector(".intro-lift") || document.querySelector(".hero");
      var pastIntro = intro ? intro.getBoundingClientRect().bottom <= 72 : false;
      if (pastIntro || window.scrollY >= 600) root.classList.add("is-ready");
      else root.classList.remove("is-ready");
    }
    reveal();
    window.addEventListener("scroll", reveal, { passive: true });
    window.addEventListener("resize", reveal);
  })();
  var launch = root.querySelector('.tfa-drive-launch');
  var dim = root.querySelector('.tfa-drive-dim');
  var panel = document.getElementById('tfa-drive-panel');
  var readout = root.querySelector('.tfa-drive-readout');
  var actions = root.querySelector('.tfa-drive-actions');
  var live = document.getElementById('tfa-drive-status');
  var scheduled = false;
  var activeHotspot = '';
  var activeHotspotLabel = '';
  var tipShowTimer = 0;
  var tipHideTimer = 0;

  function clearTipTimers() {
    if (tipShowTimer) {
      clearTimeout(tipShowTimer);
      tipShowTimer = 0;
    }
    if (tipHideTimer) {
      clearTimeout(tipHideTimer);
      tipHideTimer = 0;
    }
  }
  function hideLaunchTip() {
    clearTipTimers();
    root.classList.remove('is-tip-on');
  }
  function tipProbe() {
    var tip = document.getElementById('tfa-drive-tip');
    var tipBox = tip ? tip.getBoundingClientRect() : null;
    var launchBox = launch.getBoundingClientRect();
    if (tipBox && tipBox.width > 2 && tipBox.height > 2) {
      return { left: tipBox.left, right: tipBox.right, top: tipBox.top, bottom: tipBox.bottom };
    }
    return {
      left: launchBox.left,
      right: launchBox.left + Math.min(210, window.innerWidth - 24),
      top: launchBox.top - 44,
      bottom: launchBox.top
    };
  }
  function hitsTappable(box) {
    if (!box) return false;
    var nodes = document.querySelectorAll('a[href], button, input, select, textarea, summary, [role="button"], .callbar');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (root.contains(el)) continue;
      var rect = shown(el);
      if (rect && hits(box, rect, 4)) return true;
    }
    return false;
  }
  function tipHitsFooterCard() {
    var card = document.getElementById('garage-club');
    if (!card) return false;
    var cardBox = card.getBoundingClientRect();
    if (cardBox.bottom < 0 || cardBox.top > window.innerHeight) return false;
    return hits(tipProbe(), cardBox, 2);
  }
  function tipBlocked() {
    return tipHitsFooterCard() || hitsTappable(tipProbe()) || hitsTappable(launch.getBoundingClientRect());
  }
  function syncTipClear() {
    root.classList.toggle('is-tip-clear', !tipBlocked());
    if (root.classList.contains('is-tip-on') && tipBlocked()) hideLaunchTip();
  }
  function showLaunchTip() {
    if (!panel.hidden) return;
    syncTipClear();
    if (tipBlocked()) return;
    root.classList.add('is-tip-on');
    if (tipBlocked()) {
      hideLaunchTip();
      return;
    }
    tipHideTimer = setTimeout(function () {
      tipHideTimer = 0;
      root.classList.remove('is-tip-on');
    }, 3000);
  }
  function scheduleLaunchTip() {
    clearTipTimers();
    tipShowTimer = setTimeout(function () {
      tipShowTimer = 0;
      showLaunchTip();
    }, 800);
  }

  function trackEvent(name, params) {
    if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
  }

  function shown(el) {
    if (!el) return null;
    var s = window.getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden' || s.visibility === 'collapse') return null;
    var r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return null;
    if (r.bottom < 0 || r.top > window.innerHeight || r.right < 0 || r.left > window.innerWidth) return null;
    return r;
  }
  function hits(a, b, pad) {
    if (!a || !b) return false;
    return !(a.right < b.left - pad || a.left > b.right + pad || a.bottom < b.top - pad || a.top > b.bottom + pad);
  }
  function callbarBox() {
    var bar = document.querySelector('.callbar');
    if (!bar) return null;
    var s = window.getComputedStyle(bar);
    if (s.display === 'none' || s.visibility === 'hidden' || s.visibility === 'collapse') return null;
    var r = bar.getBoundingClientRect();
    if (r.height < 2 || r.width < 2) return null;
    return r;
  }
  function place() {
    var barBox = callbarBox();
    var mobileTuck = window.matchMedia && window.matchMedia('(max-width: 640px)').matches;
    var gap = mobileTuck ? 12 : 14;
    var bottom = barBox ? Math.ceil(barBox.height) + gap : (mobileTuck ? 12 : 16);
    root.style.right = 'auto';
    root.style.left = mobileTuck ? '10px' : '16px';
    root.style.bottom = bottom + 'px';
    root.classList.remove('is-dock-right');
    syncTipClear();
  }
  function drawLeads() {
    var svg = root.querySelector('.tfa-drive-leads');
    var canvas = root.querySelector('.tfa-drive-canvas');
    if (!svg || !canvas || panel.hidden) return;
    var box = canvas.getBoundingClientRect();
    if (box.width < 2 || box.height < 2) return;
    svg.setAttribute('viewBox', '0 0 ' + box.width + ' ' + box.height);
    svg.setAttribute('width', String(box.width));
    svg.setAttribute('height', String(box.height));
    var spots = root.querySelectorAll('.tfa-spot');
    var parts = [
      '<defs><marker id="tfa-lead-arrow" viewBox="0 0 8 8" refX="7.2" refY="4" markerWidth="5.5" markerHeight="5.5" orient="auto" markerUnits="strokeWidth">',
      '<path d="M0.4 0.6 L7.4 4 L0.4 7.4 Z" fill="#f5a623" fill-opacity="0.85"></path>',
      '</marker></defs>'
    ];
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    for (var i = 0; i < spots.length; i++) {
      var spot = spots[i];
      var label = spot.querySelector('.tfa-spot-label');
      var dot = spot.querySelector('.tfa-dot');
      if (!label || !dot) continue;
      var lr = label.getBoundingClientRect();
      var dr = dot.getBoundingClientRect();
      var below = spot.classList.contains('tfa-spot-below');
      var dotCx = (dr.left + dr.right) / 2 - box.left;
      var dotCy = (dr.top + dr.bottom) / 2 - box.top;
      var labelLeft = lr.left - box.left;
      var labelRight = lr.right - box.left;
      var startX = clamp(dotCx, labelLeft + 8, labelRight - 8);
      var startY = (below ? lr.top : lr.bottom) - box.top;
      var dx = startX - dotCx;
      var dy = startY - dotCy;
      var len = Math.sqrt(dx * dx + dy * dy) || 1;
      var radius = 9;
      var endX = dotCx + (dx / len) * radius;
      var endY = dotCy + (dy / len) * radius;
      parts.push(
        '<line x1="' + startX.toFixed(1) + '" y1="' + startY.toFixed(1) +
        '" x2="' + endX.toFixed(1) + '" y2="' + endY.toFixed(1) +
        '" stroke="#f5a623" stroke-width="1.5" stroke-opacity="0.85" stroke-linecap="round" marker-end="url(#tfa-lead-arrow)"></line>'
      );
    }
    svg.innerHTML = parts.join('');
  }
  function fitPanel() {
    panel.style.width = '';
    panel.style.maxWidth = '';
    var launchBox = launch.getBoundingClientRect();
    var nav = document.querySelector('.nav');
    var floor = nav ? nav.getBoundingClientRect().bottom + 8 : 8;
    if (!readout.hidden) floor = 8;
    var room = Math.floor(launchBox.top - 12 - floor);
    panel.style.maxHeight = Math.max(180, room) + 'px';
    var pr = panel.getBoundingClientRect();
    var qq = shown(document.querySelector('.tfa-qq-launch'));
    var wrench = shown(document.querySelector('.tfa-10mm-btn'));
    var side = [qq, wrench];
    for (var i = 0; i < side.length; i++) {
      var o = side[i];
      if (!o || !hits(pr, o, 6)) continue;
      if (o.left <= pr.left + 140) continue;
      var w = Math.floor(o.left - 8 - pr.left);
      if (w >= 260) {
        panel.style.width = w + 'px';
        panel.style.maxWidth = w + 'px';
        pr = panel.getBoundingClientRect();
      }
    }
    fitSpotLabels();
    drawLeads();
  }
  function fitSpotLabels() {
    var canvas = root.querySelector('.tfa-drive-canvas');
    if (!canvas || panel.hidden) return;
    canvas.style.paddingTop = '';
    canvas.style.paddingBottom = '';
    var panelBox = panel.getBoundingClientRect();
    var labels = root.querySelectorAll('.tfa-spot-label');
    var overflow = 0;
    for (var i = 0; i < labels.length; i++) {
      var lr = labels[i].getBoundingClientRect();
      overflow = Math.max(overflow, lr.bottom - panelBox.bottom, panelBox.top - lr.top);
    }
    if (overflow <= 1) return;
    var style = window.getComputedStyle(canvas);
    var top = parseFloat(style.paddingTop) || 0;
    var bottom = parseFloat(style.paddingBottom) || 0;
    var shrink = Math.ceil(overflow + 4);
    var nextTop = Math.max(8, top - shrink);
    var remain = shrink - (top - nextTop);
    canvas.style.paddingTop = nextTop + 'px';
    canvas.style.paddingBottom = Math.max(8, bottom - Math.max(0, remain)) + 'px';
  }
  function setAdvice(kind) {
    if (!actions) return;
    actions.classList.toggle('is-tow', kind === 'tow');
    actions.classList.toggle('is-visit', kind === 'visit');
  }
  function showSymptom(id) {
    var results = root.querySelectorAll('.tfa-drive-result');
    var spots = root.querySelectorAll('.tfa-spot');
    for (var i = 0; i < results.length; i++) results[i].hidden = true;
    for (var s = 0; s < spots.length; s++) {
      spots[s].classList.remove('is-on');
      spots[s].setAttribute('aria-pressed', 'false');
    }
    panel.classList.toggle('is-result', !!id);
    if (!id) {
      readout.hidden = true;
      setAdvice('');
      activeHotspot = '';
      activeHotspotLabel = '';
      panel.scrollTop = 0;
      if (live) live.textContent = '';
      drawLeads();
      return;
    }
    readout.hidden = false;
    var result = document.getElementById('tfa-drive-' + id);
    var spot = root.querySelector('.tfa-spot[data-sym="' + id + '"]');
    if (spot) {
      spot.classList.add('is-on');
      spot.setAttribute('aria-pressed', 'true');
      setAdvice(spot.getAttribute('data-advice') || 'visit');
      activeHotspot = id;
      activeHotspotLabel = spot.getAttribute('aria-label') || '';
    }
    if (!result) return;
    result.hidden = false;
    if (live) live.textContent = result.innerText.replace(/\s+/g, ' ').trim();
    var copy = root.querySelector('.tfa-drive-copy');
    if (copy) copy.scrollTop = 0;
    panel.scrollTop = 0;
    fitPanel();
    drawLeads();
    result.focus({ preventScroll: true });
  }
  function setOpen(on) {
    panel.hidden = !on;
    if (dim) dim.hidden = !on;
    launch.setAttribute('aria-expanded', on ? 'true' : 'false');
    root.classList.toggle('is-open', !!on);
    if (on) {
      hideLaunchTip();
      trackEvent('safe_to_drive_open');
      place();
      fitPanel();
      drawLeads();
      panel.focus();
    } else {
      showSymptom('');
      panel.style.width = '';
      panel.style.maxWidth = '';
      panel.style.maxHeight = '';
      launch.focus();
    }
  }
  function focusable() {
    var nodes = panel.querySelectorAll('button, a[href]');
    var list = [];
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].disabled || nodes[i].closest('[hidden]')) continue;
      var r = nodes[i].getBoundingClientRect();
      if (r.width < 1 && r.height < 1) continue;
      list.push(nodes[i]);
    }
    return list;
  }
  launch.addEventListener('click', function () { setOpen(panel.hidden); });
  if (dim) dim.addEventListener('click', function () { setOpen(false); });
  root.querySelector('.tfa-drive-x').addEventListener('click', function () { setOpen(false); });
  function spotAtPoint(x, y) {
    var spots = root.querySelectorAll('.tfa-spot');
    var labelHits = [];
    var buttonHits = [];
    for (var i = 0; i < spots.length; i++) {
      var spot = spots[i];
      var label = spot.querySelector('.tfa-spot-label');
      var lr = label ? label.getBoundingClientRect() : null;
      var br = spot.getBoundingClientRect();
      var dot = spot.querySelector('.tfa-dot');
      var dr = dot ? dot.getBoundingClientRect() : br;
      var dist = Math.hypot(x - (dr.left + dr.right) / 2, y - (dr.top + dr.bottom) / 2);
      if (lr && x >= lr.left && x <= lr.right && y >= lr.top && y <= lr.bottom) labelHits.push({ spot: spot, dist: dist });
      else if (x >= br.left && x <= br.right && y >= br.top && y <= br.bottom) buttonHits.push({ spot: spot, dist: dist });
    }
    var pool = labelHits.length ? labelHits : buttonHits;
    if (!pool.length) return null;
    pool.sort(function (a, b) { return a.dist - b.dist; });
    return pool[0].spot;
  }
  function chooseSpot(spot) {
    var id = spot.getAttribute('data-sym');
    showSymptom(id);
    trackEvent('safe_to_drive_hotspot', {
      hotspot_id: id,
      hotspot_label: spot.getAttribute('aria-label') || ''
    });
    fitPanel();
  }
  panel.addEventListener('click', function (e) {
    if (panel.hidden || !e.detail) return;
    var spot = spotAtPoint(e.clientX, e.clientY);
    if (!spot) return;
    e.preventDefault();
    e.stopPropagation();
    chooseSpot(spot);
  }, true);
  var parts = root.querySelectorAll('[data-sym]');
  for (var p = 0; p < parts.length; p++) {
    parts[p].addEventListener('click', function (e) {
      chooseSpot(e.currentTarget);
    });
  }
  var decoder = root.querySelector('.tfa-drive-decoder');
  if (decoder) {
    decoder.addEventListener('click', function () {
      trackEvent('safe_to_drive_decoder_click');
    });
  }
  var bookBtn = root.querySelector('.tfa-drive-book');
  if (bookBtn) {
    bookBtn.addEventListener('click', function () {
      var payload = { source: 'safe_to_drive' };
      if (activeHotspot) payload.hotspot_id = activeHotspot;
      trackEvent('tool_schedule_click', payload);
    });
  }
  document.addEventListener('pointerdown', function (e) {
    if (panel.hidden) return;
    if (!e.target || root.contains(e.target)) return;
    setOpen(false);
  });
  document.addEventListener('keydown', function (e) {
    if (panel.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      return;
    }
    if (e.key !== 'Tab') return;
    var list = focusable();
    if (!list.length) return;
    var first = list[0];
    var last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(function () {
      scheduled = false;
      place();
      if (!panel.hidden) {
        fitPanel();
        drawLeads();
      }
    });
  }
  function schedulePanel() {
    if (panel.hidden) return;
    requestAnimationFrame(function () {
      if (panel.hidden) return;
      fitPanel();
      drawLeads();
    });
  }
  function whenSearchHintClear(fn) {
    var hint = window.TFASearchHint;
    if (!hint || !hint.holding) {
      fn();
      return;
    }
    var done = false;
    function finish() {
      if (done) return;
      done = true;
      window.removeEventListener('tfa-search-hint-done', finish);
      fn();
    }
    window.addEventListener('tfa-search-hint-done', finish);
    setTimeout(finish, 16000);
  }
  function boot() {
    place();
    whenSearchHintClear(scheduleLaunchTip);
    window.addEventListener('resize', schedule);
    window.addEventListener('scroll', function () {
      schedulePanel();
    }, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () {
      place();
      if (!panel.hidden) drawLeads();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

  });

  /* pause off-screen CSS animations sitewide */
(function(){
  var STYLE_ID = "tfa-offscreen-anim-style";
  var SELECTOR = "#tfa-holiday, #glovebox, #dvi, .dvi-scan-stage, .dvi-home-scan, .hero-toolbox-dot, .tfa-cfc, #how, #contact .visit-bay, #tfa-toolbox .tb-stage, #tfa-toolbox .tb-chest, #tfa-due .wd-lift, #tfa-codes, #tfa-fluids, .wl-stage";
  function ensureStyle(){
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = ".tfa-offscreen,.tfa-offscreen *{animation-play-state:paused!important}";
    document.head.appendChild(style);
  }
  function setPaused(el, paused){
    if (!el) return;
    el.classList.toggle("tfa-offscreen", !!paused);
  }
  function boot(){
    ensureStyle();
    var nodes = Array.prototype.slice.call(document.querySelectorAll(SELECTOR));
    if (!nodes.length) return;
    var visible = typeof WeakMap === "function" ? new WeakMap() : null;
    function apply(el, inView){
      if (visible) visible.set(el, inView);
      setPaused(el, document.visibilityState === "hidden" || !inView);
    }
    function refresh(){
      nodes.forEach(function(el){
        var inView = visible ? visible.get(el) !== false : true;
        apply(el, inView);
      });
    }
    document.addEventListener("visibilitychange", refresh);
    if (!("IntersectionObserver" in window)) return;
    var observer = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        apply(entry.target, entry.isIntersecting);
      });
    }, { rootMargin: "100px", threshold: 0 });
    nodes.forEach(function(el){
      if (!el.getClientRects || !el.getClientRects().length) return;
      apply(el, true);
      observer.observe(el);
    });
  }
  onReady(boot);
})();

  /* tekmetric booking stub */
(function(){
  var SHOP='3cb3215a-6490-4fc7-a79a-b58e09e67d48';
  var BOOK='https://booking.tekmetric.com/?shop='+SHOP;
  var started=false,tries=0,waiting=null,opening=false,lastOpener=null;
  function bookingOpen(){
    var modal=document.getElementById('tekmetricBookingModal');
    if(!modal||modal.hidden)return false;
    var rect=modal.getBoundingClientRect();
    if(rect.width<40||rect.height<40)return false;
    var style=window.getComputedStyle?window.getComputedStyle(modal):null;
    if(!style)return modal.style.display!=='none';
    return style.display!=='none'&&style.visibility!=='hidden';
  }
  function syncBookingBanner(){
    var open=bookingOpen();
    document.documentElement.classList.toggle('tfa-booking-open', open);
  }
  function watchBookingBanner(){
    syncBookingBanner();
    if(window.__tfaBookingBannerWatch)return;
    window.__tfaBookingBannerWatch=true;
    var obs=new MutationObserver(function(records){
      for(var i=0;i<records.length;i++){
        var target=records[i].target;
        if(target&&target.classList&&target.classList.contains('path-car')) continue;
        syncBookingBanner();
        return;
      }
    });
    obs.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['style','class','hidden']});
    window.addEventListener('resize',syncBookingBanner);
  }
  function ready(){return !!document.getElementById('tekmetricBookingModal')&&typeof window.onShowBooking==='function'&&!window.onShowBooking.__tfaStub;}
  function hideLoading(){
    var el=document.getElementById('tfa-book-loading');
    if(el)el.hidden=true;
    opening=false;
  }
  function showLoading(){
    var el=document.getElementById('tfa-book-loading');
    if(!el){
      el=document.createElement('div');
      el.id='tfa-book-loading';
      el.className='tfa-book-loading';
      el.setAttribute('role','status');
      el.setAttribute('aria-live','polite');
      el.innerHTML='<p>Opening the scheduler…</p>';
      document.body.appendChild(el);
    }
    el.hidden=false;
  }
  function hideFallback(){
    var box=document.getElementById('tfa-book-fail');
    if(box)box.hidden=true;
  }
  function showFallback(){
    hideLoading();
    var box=document.getElementById('tfa-book-fail');
    if(!box){
      box=document.createElement('div');
      box.id='tfa-book-fail';
      box.className='tfa-book-fail';
      box.setAttribute('role','dialog');
      box.setAttribute('aria-modal','true');
      box.setAttribute('aria-labelledby','tfa-book-fail-title');
      box.innerHTML='<div class="tfa-book-fail-card"><h2 id="tfa-book-fail-title">Booking is temporarily unavailable</h2><p>The online scheduler did not load. You can still book on Tekmetric or call the shop.</p><div class="btns"><a class="btn btn-book" href="'+BOOK+'" target="_blank" rel="noopener">Book on Tekmetric</a><a class="btn btn-call" href="tel:+17198773191">Call TrueFix: (719) 877-3191</a></div><button type="button" class="tfa-book-fail-x">Close</button></div>';
      document.body.appendChild(box);
      box.querySelector('.tfa-book-fail-x').addEventListener('click',function(){
        hideFallback();
        if(lastOpener&&lastOpener.focus)lastOpener.focus();
      });
      box.addEventListener('click',function(e){if(e.target===box){hideFallback();if(lastOpener&&lastOpener.focus)lastOpener.focus();}});
    }
    box.hidden=false;
    var book=box.querySelector('a');
    if(book)book.focus();
  }
  function loadTek(){
    if(started)return;
    started=true;
    window.tekmetricBooking={shopId:SHOP,orgId:undefined};
    var s=document.createElement('script');
    s.src='https://booking.tekmetric.com/iframe/modal.js?time='+Date.now();
    s.async=true;
    s.onerror=function(){
      started=false;
      if(waiting){clearTimeout(waiting.timer);waiting=null;showFallback();}
    };
    document.body.appendChild(s);
  }
  function stub(shopId,orgId){
    lastOpener=document.activeElement;
    var failBox=document.getElementById('tfa-book-fail');
    if(opening||waiting||(failBox&&!failBox.hidden))return;
    var modal=document.getElementById('tekmetricBookingModal');
    if(modal&&modal.style.display&&modal.style.display!=='none')return;
    opening=true;
    showLoading();
    hideFallback();
    loadTek();
    var w={timer:0};
    waiting=w;
    tries=0;
    w.timer=setTimeout(function tick(){
      if(waiting!==w)return;
      if(ready()){
        waiting=null;
        hideLoading();
        window.onShowBooking(shopId,orgId);
        return;
      }
      tries++;
      if(tries>150){waiting=null;showFallback();return;}
      w.timer=setTimeout(tick,100);
    },0);
  }
  stub.__tfaStub=true;
  window.onShowBooking=stub;
  window.TFABooking={showFallback:showFallback,hideFallback:hideFallback};
  document.addEventListener('click',function(e){
    var t=e.target&&e.target.closest&&e.target.closest('[onclick*="onShowBooking"], .btn-book, .tfa-cel-book, .tfa-insider-book, .tfa-drive-book');
    if(!t)return;
    /* The fallback dialog's own Tekmetric link uses .btn-book. Let that
       direct booking link, and the Call option beside it, work normally. */
    if(t.closest&&t.closest('#tfa-book-fail'))return;
    if(typeof window.onShowBooking==='function')return;
    /* Direct Tekmetric links, including the brake cards, should still open
       the booking page when the scheduler function is unavailable. */
    if(t.tagName==='A'){
      var href=t.getAttribute('href')||'';
      if(href.indexOf('booking.tekmetric.com')!==-1)return;
      if(href&&href.charAt(0)!=='#'&&href.indexOf('javascript:')!==0&&href.indexOf('tel:')!==0)return;
    }
    e.preventDefault();
    e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    showFallback();
  },true);
  document.addEventListener('keydown',function(e){
    if(e.key!=='Escape')return;
    var fail=document.getElementById('tfa-book-fail');
    if(fail&&!fail.hidden){
      e.preventDefault();
      hideFallback();
      if(lastOpener&&lastOpener.focus)lastOpener.focus();
    }
    var loading=document.getElementById('tfa-book-loading');
    if(loading&&!loading.hidden){
      hideLoading();
      waiting=null;
    }
  });
  function later(){setTimeout(loadTek,3000);}
  if(document.readyState==='complete'){later();}else{window.addEventListener('load',later);}
  watchBookingBanner();
  (function fitHeaderActions(){
    var root=document.documentElement;
    function fitsOneRow(){
      var wrap=document.querySelector('.nav .wrap');
      var logo=document.querySelector('.nav-logo');
      var badge=document.querySelector('.nav .vet-badge');
      var hours=document.querySelector('.nav .sat-cel');
      var actions=document.querySelector('.nav-actions');
      var call=document.querySelector('.nav-actions .nav-call');
      var book=document.querySelector('.nav-actions .btn');
      if(!wrap||!logo||!badge||!hours||!actions||!call||!book)return true;
      var hoursBox=hours.getBoundingClientRect();
      var actionsBox=actions.getBoundingClientRect();
      var callBox=call.getBoundingClientRect();
      var bookBox=book.getBoundingClientRect();
      var bookClipped=book.scrollWidth>book.clientWidth+1||bookBox.right>window.innerWidth+1;
      var overlap=callBox.right>bookBox.left+0.5||hoursBox.right>actionsBox.left+0.5;
      return !bookClipped&&!overlap&&actionsBox.right<=window.innerWidth+0.5&&logo.getBoundingClientRect().width>24;
    }
    function menuClipLimit(){
      var links=document.querySelector('.nav-links');
      var search=document.querySelector('.nav .tfa-search-btn');
      if(!links)return 0;
      var right=links.getBoundingClientRect().right;
      if(search){
        var sr=search.getBoundingClientRect();
        if(sr.width>8)right=Math.min(right, sr.left-2);
      }
      return right;
    }
    function menuLabelClipped(){
      var links=document.querySelector('.nav-links');
      if(!links||window.innerWidth>900)return false;
      var limit=menuClipLimit();
      var left=links.getBoundingClientRect().left;
      var items=links.querySelectorAll(':scope > a, :scope > .nav-drop > .nav-drop-btn');
      for(var i=0;i<items.length;i++){
        var box=items[i].getBoundingClientRect();
        if(box.width<2||getComputedStyle(items[i]).display==='none')continue;
        if(box.left<limit-1&&box.right>limit+1)return true;
        if(box.left<left-1&&box.right>left+1)return true;
      }
      return false;
    }
    function menuTextEnlarged(){
      var sample=document.querySelector('.nav-links a, .nav-links .nav-drop-btn');
      if(!sample)return false;
      return (parseFloat(getComputedStyle(sample).fontSize)||14)>15.2;
    }
    function pricesFullyShown(){
      var links=document.querySelector('.nav-links');
      if(!links)return true;
      var prices=null;
      var items=links.querySelectorAll('a');
      for(var i=0;i<items.length;i++){
        if(/^\s*(prices|precios)\s*$/i.test(items[i].textContent||'')){prices=items[i];break;}
      }
      if(!prices)return true;
      var box=prices.getBoundingClientRect();
      var left=links.getBoundingClientRect().left;
      return box.left>=left-1 && box.right<=menuClipLimit()+1 && prices.scrollWidth<=prices.clientWidth+1;
    }
    function fitPhoneMenu(){
      if(window.innerWidth>900||!menuTextEnlarged())return;
      if(pricesFullyShown()&&!menuLabelClipped())return;
      root.classList.add('tfa-menu-tight');
      if(pricesFullyShown()&&!menuLabelClipped())return;
      root.classList.add('tfa-menu-wrap');
    }
    function syncNavHeight(){
      var nav=document.querySelector('.nav');
      if(nav&&window.innerWidth<=900)root.style.setProperty('--nav-h', Math.ceil(nav.getBoundingClientRect().height)+'px');
    }
    function desktopOverflow(){
      var nav=document.querySelector('.nav');
      var wrap=document.querySelector('.nav .wrap');
      if(!nav||!wrap)return false;
      var logo=document.querySelector('.nav-logo img');
      var logoH=logo?logo.getBoundingClientRect().height:56;
      if(nav.getBoundingClientRect().height>logoH+36)return true;
      var parts=wrap.querySelectorAll('.nav-logo, .nav-links, .vet-badge, .sat-cel, .nav-actions, .tfa-search-btn');
      for(var i=0;i<parts.length;i++){
        var box=parts[i].getBoundingClientRect();
        if(box.width<1||box.height<1)continue;
        if(box.right>window.innerWidth+1||box.left<-1)return true;
      }
      var links=wrap.querySelector('.nav-links');
      if(links){
        if(links.scrollWidth>links.clientWidth+1)return true;
        var linksBox=links.getBoundingClientRect();
        var badge=wrap.querySelector('.vet-badge');
        var badgeBox=badge?badge.getBoundingClientRect():null;
        var items=links.children;
        var firstTop=null;
        for(var j=0;j<items.length;j++){
          var ib=items[j].getBoundingClientRect();
          if(ib.width<1||getComputedStyle(items[j]).display==='none')continue;
          if(firstTop===null)firstTop=ib.top;
          else if(Math.abs(ib.top-firstTop)>8)return true;
          if(ib.right>linksBox.right+1||ib.left<linksBox.left-1)return true;
          if(badgeBox&&badgeBox.width>1&&ib.right>badgeBox.left+0.5&&ib.left<badgeBox.right-0.5&&ib.bottom>badgeBox.top+0.5&&ib.top<badgeBox.bottom-0.5)return true;
        }
      }
      return false;
    }
    var navOrder=null;
    var fitting=false;
    function rememberNavOrder(){
      var links=document.querySelector('.nav-links');
      if(!links||navOrder)return;
      navOrder=[].slice.call(links.children);
    }
    function restoreDesktopNav(){
      var links=document.querySelector('.nav-links');
      var more=document.querySelector('.nav-more, .nav-es-more');
      if(!links||!more)return;
      rememberNavOrder();
      for(var i=0;i<navOrder.length;i++){
        if(navOrder[i]!==more)links.insertBefore(navOrder[i], more);
      }
      more.classList.remove('is-on');
      var fallback=more.querySelectorAll('.nav-es-more-fallback');
      for(var f=0;f<fallback.length;f++)fallback[f].hidden=false;
    }
    function fitDesktopNav(){
      var links=document.querySelector('.nav-links');
      var more=document.querySelector('.nav-more, .nav-es-more');
      var menu=more?more.querySelector('.nav-mega'):null;
      if(!links||!more||!menu)return;
      restoreDesktopNav();
      if(window.innerWidth<=900)return;
      var fallback=menu.querySelectorAll('.nav-es-more-fallback');
      var guard=0;
      while(desktopOverflow()&&guard<navOrder.length){
        var candidate=null;
        var kids=links.children;
        for(var j=kids.length-1;j>=0;j--){
          if(kids[j]!==more){candidate=kids[j];break;}
        }
        if(!candidate)break;
        menu.appendChild(candidate);
        more.classList.add('is-on');
        for(var f=0;f<fallback.length;f++)fallback[f].hidden=true;
        guard+=1;
      }
    }
    function fit(){
      if(fitting)return;
      fitting=true;
      try{
        if(window.innerWidth>900){
          root.classList.remove('tfa-nav-actions-stack');
          root.style.removeProperty('--nav-h');
          fitDesktopNav();
          return;
        }
        restoreDesktopNav();
        root.classList.remove('tfa-nav-actions-stack');
        root.classList.remove('tfa-nav-tight');
        root.classList.remove('tfa-menu-tight');
        root.classList.remove('tfa-menu-wrap');
        if(!fitsOneRow())root.classList.add('tfa-nav-tight');
        if(!fitsOneRow())root.classList.add('tfa-nav-actions-stack');
        fitPhoneMenu();
        syncNavHeight();
      }finally{
        fitting=false;
      }
    }
    window.TFAFitNav=fit;
    fit();
    window.addEventListener('resize',fit);
    window.addEventListener('load',fit);
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
    if(window.ResizeObserver){
      var navEl=document.querySelector('.nav');
      var fitQueued=false;
      var scheduleFit=function(){
        if(fitQueued||fitting)return;
        fitQueued=true;
        requestAnimationFrame(function(){
          fitQueued=false;
          fit();
        });
      };
      if(navEl)new ResizeObserver(scheduleFit).observe(navEl);
    }
  })();
  ['pointerdown','touchstart','keydown'].forEach(function(ev){document.addEventListener(ev,function(e){var t=e.target;if(t&&t.closest&&t.closest('[onclick*="onShowBooking"]'))loadTek();},true);});
  if(/[?&]book(=|&|$)/.test(location.search)){if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',loadTek);}else{loadTek();}}
})();

})();
