/* Floating folded cards: bob, lag behind scroll, lean toward the cursor, and can be dragged anywhere.
   A drag never counts as a click. The dropped spot is kept for this visitor (localStorage).
   Any element with [data-note] opens the in-page note. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  let mx = null, my = null, lastScroll = scrollY, kick = 0;
  addEventListener('scroll', () => { kick += (scrollY - lastScroll) * 0.35; lastScroll = scrollY; }, { passive: true });
  if (fine) addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; });
  document.documentElement.addEventListener('pointerleave', () => { mx = null; });

  const store = {
    get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };

  const cards = [...document.querySelectorAll('.fcard')].map((el, i) => {
    const c = { el, body: el.querySelector('.fcard-body'), y: 0, vy: 0, lean: { x: 0, y: 0, rx: 0, ry: 0 }, phase: i * 2.1, drag: null, pos: null };
    const key = 'fcard:' + el.dataset.key;
    el.draggable = false;

    // pos is stored as a fraction of the window, so a resize never loses the card off-screen
    c.place = (x, y) => {
      x = Math.max(4, Math.min(innerWidth - el.offsetWidth - 4, x));
      y = Math.max(4, Math.min(innerHeight - el.offsetHeight - 4, y));
      Object.assign(el.style, { left: x + 'px', top: y + 'px', right: 'auto', bottom: 'auto' });
      c.pos = { x: x / innerWidth, y: y / innerHeight };
    };
    const saved = store.get(key);
    if (saved) c.place(saved.x * innerWidth, saved.y * innerHeight);

    el.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      c.drag = { sx: e.clientX, sy: e.clientY, ox: el.offsetLeft, oy: el.offsetTop, moved: false };
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', e => {
      const d = c.drag;
      if (!d) return;
      const dx = e.clientX - d.sx, dy = e.clientY - d.sy;
      if (!d.moved && Math.hypot(dx, dy) < 6) return;   // small wobble is still a click
      d.moved = true;
      el.classList.add('dragging');
      c.place(d.ox + dx, d.oy + dy);
    });
    const end = () => {
      if (c.drag?.moved) { c.justDragged = true; store.set(key, c.pos); }
      c.drag = null;
      el.classList.remove('dragging');
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('click', e => { if (c.justDragged) { e.preventDefault(); c.justDragged = false; } }, true);
    return c;
  });
  addEventListener('resize', () => cards.forEach(c => c.pos && c.place(c.pos.x * innerWidth, c.pos.y * innerHeight)));

  function frame(t) {
    for (const c of cards) {
      c.vy += kick - c.y * 0.08; c.vy *= 0.82; c.y += c.vy;
      c.y = Math.max(-60, Math.min(60, c.y));
      const bob = Math.sin(t / 900 + c.phase) * 4;
      let tx = 0, ty = 0, trx = 0, try_ = 0;
      if (mx !== null && !c.drag) {
        const r = c.el.getBoundingClientRect(), dx = mx - (r.left + r.width / 2), dy = my - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy) || 1, k = Math.max(0, 1 - d / 700);
        tx = dx / d * 10 * k; ty = dy / d * 10 * k; try_ = dx / d * 22 * k; trx = -dy / d * 16 * k;
      }
      for (const [key, v] of [['x', tx], ['y', ty], ['rx', trx], ['ry', try_]]) c.lean[key] += (v - c.lean[key]) * 0.08;
      c.el.style.transform = `translate(${c.lean.x}px, ${-c.y + bob + c.lean.y}px)`;
      c.body.style.transform = `rotateX(${c.lean.rx}deg) rotateY(${c.lean.ry - 8}deg) rotateZ(${c.y * 0.08}deg)`;
    }
    kick = 0;
    requestAnimationFrame(frame);
  }
  if (!reduce) requestAnimationFrame(frame);

  // ---- The note (one copy, shared by every page) ----
  // Web3Forms access key: made at web3forms.com for smithasreddy13@gmail.com. It is public by design.
  // While it is empty, "send" opens the visitor's mail app with the note filled in.
  const WEB3FORMS_KEY = '';
  const EMAIL = 'smithasreddy13@gmail.com';

  document.body.insertAdjacentHTML('beforeend', `
<dialog class="note" aria-labelledby="note-h">
  <div class="paper">
    <button type="button" class="note-x" aria-label="Close">×</button>
    <form class="note-form">
      <h2 id="note-h">A note to Smitha</h2>
      <fieldset class="kinds"><legend class="meta" style="padding:0;margin-bottom:6px">this is about</legend>
        <label><input type="radio" name="kind" value="hello" checked><span>hello</span></label>
        <label><input type="radio" name="kind" value="coffee chat"><span>coffee chat</span></label>
        <label><input type="radio" name="kind" value="research"><span>research</span></label>
        <label><input type="radio" name="kind" value="opportunity"><span>opportunity</span></label>
      </fieldset>
      <textarea name="msg" required aria-label="Your note" placeholder="Hi Smitha, I read about your work on…"></textarea>
      <div class="from">
        <label>from<input name="from" autocomplete="name" placeholder="your name"></label>
        <label>reply to<input name="email" type="email" required autocomplete="email" placeholder="you@example.com"></label>
      </div>
      <input type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true" style="display:none">
      <div class="send-row"><span class="meta err" role="status">or write to <a href="mailto:${EMAIL}">${EMAIL}</a></span><button class="send">Fold and send</button></div>
    </form>
    <div class="done" hidden><p>Folded and sent.</p><span class="meta">I will write back soon.</span></div>
  </div>
</dialog>`);
  // The floating note steps away while "Say hello" or the footer is on screen: the same link is right there.
  const dlg = document.querySelector('dialog.note'), form = dlg.querySelector('form'), done = dlg.querySelector('.done');
  const status = form.querySelector('.err'), sendBtn = form.querySelector('.send');
  document.addEventListener('click', e => {
    const opener = e.target.closest('[data-note]');
    if (!opener || e.defaultPrevented) return;
    e.preventDefault();
    form.hidden = false; done.hidden = true;
    dlg.showModal();
  });
  dlg.querySelector('.note-x').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });   // click outside the paper

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const f = form.elements, kind = f.kind.value, name = f.from.value.trim() || 'someone';
    const subject = `[${kind}] a note from ${name}`;
    if (!WEB3FORMS_KEY) {
      location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(f.msg.value + '\n\n' + name + ' <' + f.email.value + '>')}`;
      return;
    }
    sendBtn.disabled = true; sendBtn.textContent = 'Sending…';
    try {
      const r = await fetch('https://api.web3forms.com/submit', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: WEB3FORMS_KEY, subject, from_name: name, email: f.email.value, kind, message: f.msg.value, botcheck: f.botcheck.checked }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.success) throw new Error(j.message || r.status);
      form.reset(); form.hidden = true; done.hidden = false;
    } catch {
      // the typed note stays in the form; the visitor can retry or use email
      status.innerHTML = `Could not send. Please write to <a href="mailto:${EMAIL}">${EMAIL}</a>`;
    } finally {
      sendBtn.disabled = false; sendBtn.textContent = 'Fold and send';
    }
  });
})();
