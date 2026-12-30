// Edit mode for the feature guide draft. Active only with ?edit in the URL; autosaves to index.html via the harness.
(() => {
    if (!new URLSearchParams(location.search).has('edit')) return;

    const body = document.getElementById('fg-body');
    const TEXT = 'h2, h3, h4, p, li, figcaption';
    const BLOCK = 'section.main, .sub, .pinmap, .shot, .statcols, .notes, .pair, figure, ol, ul, p, li, h2, h3, h4';
    let knownMtime = 0, saveTimer = 0, saving = false, dirty = false, lastInput = 0;
    let undo = [], redo = [], burst = false, burstTimer = 0;

    // ---------- styles & chrome ----------
    const css = document.createElement('style');
    css.id = 'fge-style';
    css.textContent = `
body.fg-edit [contenteditable] { outline: 1px dashed transparent; border-radius: 2px; }
body.fg-edit [contenteditable]:hover { outline-color: rgba(255,255,255,.25); }
body.fg-edit [contenteditable]:focus { outline: 1px solid #6af; background: rgba(100,170,255,.06); }
body.fg-edit .fge-hl { box-shadow: 0 0 0 2px rgba(100,170,255,.55); border-radius: 3px; }
body.fg-edit .pin { cursor: grab; }
body.fg-edit .pin.fge-drag { cursor: grabbing; background: #246; }
body.fg-edit .colist li[data-n]::before, body.fg-edit .colist li[data-n] > img, body.fg-edit .notes figure[data-n] > img { cursor: grab; }
body.fge-sorting, body.fge-sorting * { cursor: grabbing !important; user-select: none; }
body.fg-edit .fge-src { opacity: .35; }
body.fg-edit .fge-swap { outline: 2px solid #6af; outline-offset: 2px; background: rgba(100,170,255,.18); }
#fge-line { position: fixed; z-index: 9998; background: #6af; border-radius: 2px; pointer-events: none; }
#fge-ghost { position: fixed; z-index: 9999; padding: 5px 9px; border-radius: 5px; background: #1b1b1b; border: 1px solid #6af; color: #ddd; font: 12px Arial, sans-serif; white-space: nowrap; pointer-events: none; }
#fge-bar { position: fixed; z-index: 9999; display: none; gap: 2px; padding: 3px; background: #1b1b1b; border: 1px solid #555; border-radius: 6px; box-shadow: 0 2px 10px rgba(0,0,0,.6); font: 12px Arial, sans-serif; }
#fge-bar button { background: #333; color: #ddd; border: 0; border-radius: 4px; padding: 3px 7px; cursor: pointer; font: inherit; }
#fge-bar button:hover { background: #4a6fa5; color: #fff; }
#fge-bar .fge-tag { color: #8ab; padding: 3px 6px; }
#fge-status { position: fixed; z-index: 9999; left: 10px; bottom: 10px; padding: 5px 10px; border-radius: 5px; background: #1b1b1b; border: 1px solid #555; color: #aaa; font: 12px Arial, sans-serif; }
#fge-status.err { color: #f77; border-color: #a44; }
#fge-help { position: fixed; z-index: 9999; right: 10px; bottom: 10px; max-width: 280px; padding: 8px 10px; border-radius: 5px; background: #1b1b1b; border: 1px solid #555; color: #999; font: 11px/1.5 Arial, sans-serif; }
#fge-help b { color: #ccc; }
`;
    document.head.appendChild(css);
    document.body.classList.add('fg-edit');

    const status = document.createElement('div');
    status.id = 'fge-status';
    status.textContent = 'Edit mode';
    document.body.appendChild(status);
    const setStatus = (t, err) => { status.textContent = t; status.classList.toggle('err', !!err); };

    const help = document.createElement('div');
    help.id = 'fge-help';
    help.innerHTML = '<b>Edit mode</b> · autosaves<br>Click text to edit · hover a block for tools<br>Drag markers · <b>Alt+click</b> an image to add a marker · <b>Shift+click</b> a marker to remove it<br>Drag a legend entry by its <b>number or picture</b>: drop between two to insert, on one to swap · <b>Esc</b> cancels<br><b>Ctrl+Z</b> / <b>Ctrl+Y</b> undo / redo · <a href="#" id="fge-hide" style="color:#8ab">hide</a>';
    document.body.appendChild(help);
    help.querySelector('#fge-hide').onclick = e => { e.preventDefault(); help.remove(); };

    const bar = document.createElement('div');
    bar.id = 'fge-bar';
    document.body.appendChild(bar);

    // ---------- text editing ----------
    function markEditable() {
        body.querySelectorAll(TEXT).forEach(el => {
            if (el.closest('.pinmap')) return;
            if (el.matches('li') && el.querySelector('p, ul, ol')) return;
            el.setAttribute('contenteditable', 'true');
            el.setAttribute('spellcheck', 'true');
        });
    }
    markEditable();

    body.addEventListener('beforeinput', () => { if (!burst) { snapshot(); burst = true; } });
    body.addEventListener('input', () => {
        lastInput = Date.now();
        clearTimeout(burstTimer);
        burstTimer = setTimeout(() => { burst = false; }, 900);
        markDirty();
    });
    body.addEventListener('paste', e => {
        if (!e.target.closest('[contenteditable]')) return;
        e.preventDefault();
        const t = (e.clipboardData.getData('text/plain') || '').replace(/\s*\n\s*/g, ' ');
        document.execCommand('insertText', false, t);
    });
    // Enter in a paragraph makes a new paragraph rather than a <div>/<br>.
    body.addEventListener('keydown', e => {
        const el = e.target.closest && e.target.closest('[contenteditable]');
        if (!el || e.key !== 'Enter' || e.shiftKey) return;
        e.preventDefault();
        if (!el.matches('p, li')) return;
        snapshot();
        const n = document.createElement(el.tagName);
        el.after(n);
        markEditable();
        n.focus();
        markDirty();
    });
    // Links scroll the guide normally; in edit mode only Ctrl+click follows them.
    document.addEventListener('click', e => {
        const a = e.target.closest('a');
        if (a && body.contains(a) && !e.ctrlKey) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);

    // ---------- undo ----------
    function snapshot() {
        undo.push(body.innerHTML);
        if (undo.length > 200) undo.shift();
        redo = [];
    }
    function restore(html) {
        const st = body.scrollTop;
        body.innerHTML = html;
        body.scrollTop = st;
        hideBar();
        markDirty();
    }
    document.addEventListener('keydown', e => {
        if (!(e.ctrlKey || e.metaKey)) return;
        const k = e.key.toLowerCase();
        if (k === 'z' && !e.shiftKey && undo.length) { e.preventDefault(); redo.push(body.innerHTML); restore(undo.pop()); }
        else if ((k === 'y' || (k === 'z' && e.shiftKey)) && redo.length) { e.preventDefault(); undo.push(body.innerHTML); restore(redo.pop()); }
        else if (k === 's') { e.preventDefault(); save(); }
    });

    // ---------- block toolbar ----------
    let cur = null;
    const label = el => el.matches('section.main') ? 'section' : el.matches('.sub') ? 'sub-section' : el.matches('.pinmap, .shot') ? 'image' : el.matches('.statcols') ? 'image row' : el.matches('ol, ul') ? 'list' : el.tagName.toLowerCase();
    function hideBar() { bar.style.display = 'none'; if (cur) cur.classList.remove('fge-hl'); cur = null; }
    function showBar(el) {
        if (cur === el) return;
        if (cur) cur.classList.remove('fge-hl');
        cur = el;
        el.classList.add('fge-hl');
        const isImg = el.matches('.pinmap, .shot') || el.matches('figure');
        const canAdd = el.matches('p, li, h3, h4, .sub, section.main, .pinmap, .shot, .statcols');
        bar.innerHTML = `<span class="fge-tag">${label(el)}</span>`
            + `<button data-a="up" title="Move up">↑</button><button data-a="down" title="Move down">↓</button>`
            + (canAdd ? `<button data-a="addp" title="Add a paragraph after">+ ¶</button>` : '')
            + (el.matches('li') ? `<button data-a="addli" title="Add an item after">+ item</button>` : '')
            + (isImg ? `<button data-a="img" title="Swap image">image</button>` : '')
            + `<button data-a="dup" title="Duplicate">copy</button><button data-a="del" title="Delete">✕</button>`
            + (el.parentElement && el.parentElement.closest(BLOCK) ? `<button data-a="parent" title="Select the block around this">⤴</button>` : '');
        bar.style.display = 'flex';
        place();
    }
    function place() {
        if (!cur) return;
        const r = cur.getBoundingClientRect(), b = bar.getBoundingClientRect();
        bar.style.left = Math.max(4, Math.min(innerWidth - b.width - 4, r.right - b.width)) + 'px';
        bar.style.top = Math.max(4, r.top - b.height - 2) + 'px';
    }
    body.addEventListener('scroll', place, { passive: true });
    body.addEventListener('mouseover', e => {
        if (pinDrag || sort) return;
        const el = e.target.closest(BLOCK);
        if (el && body.contains(el)) showBar(el);
    });
    bar.addEventListener('mousedown', e => e.preventDefault());
    bar.addEventListener('click', async e => {
        const a = e.target.dataset.a;
        if (!a || !cur) return;
        const el = cur;
        if (a === 'parent') { const p = el.parentElement.closest(BLOCK); cur = null; el.classList.remove('fge-hl'); if (p) showBar(p); return; }
        if (a === 'img') return swapImage(el);
        snapshot();
        if (a === 'up') { const p = el.previousElementSibling; if (p) p.before(el); }
        else if (a === 'down') { const n = el.nextElementSibling; if (n) n.after(el); }
        else if (a === 'dup') el.after(el.cloneNode(true));
        else if (a === 'del') { hideBar(); el.remove(); }
        else if (a === 'addp' || a === 'addli') {
            const n = document.createElement(a === 'addli' ? 'li' : 'p');
            n.textContent = a === 'addli' ? 'New item' : 'New paragraph.';
            if (el.matches('section.main, .sub')) el.appendChild(n); else el.after(n);
            markEditable();
            n.focus();
            document.getSelection().selectAllChildren(n);
        }
        el.classList.remove('fge-hl');
        cur = null;
        if (el.isConnected) showBar(el);
        markDirty();
    });
    async function swapImage(el) {
        const img = el.querySelector('img') || (el.matches('img') && el);
        if (!img) return;
        let list = [];
        try { list = await (await fetch('/guide/__imgs')).json(); } catch (_) {}
        const now = (img.getAttribute('src') || '').replace(/^imgs\//, '');
        const pick = prompt('Image file in imgs/ (current: ' + now + ')\n\n' + list.join('\n'), now);
        if (!pick || pick === now) return;
        snapshot();
        img.setAttribute('src', /^(\/|https?:)/.test(pick) ? pick : 'imgs/' + pick);
        markDirty();
    }

    // ---------- markers ----------
    let pinDrag = null;
    body.addEventListener('pointerdown', e => {
        const pin = e.target.closest('.pin');
        const map = e.target.closest('.pinmap');
        if (!map) return;
        if (pin && e.shiftKey) { e.preventDefault(); snapshot(); pin.remove(); renumber(map); markDirty(); return; }
        if (!pin && e.altKey && e.target.matches('img')) {
            e.preventDefault();
            snapshot();
            const r = map.getBoundingClientRect();
            const n = document.createElement('span');
            n.className = 'pin';
            n.style.left = ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%';
            n.style.top = ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%';
            map.appendChild(n);
            renumber(map);
            markDirty();
            return;
        }
        if (!pin) return;
        e.preventDefault();
        snapshot();
        pinDrag = { pin, map };
        pin.classList.add('fge-drag');
        pin.setPointerCapture(e.pointerId);
    });
    body.addEventListener('pointermove', e => {
        if (!pinDrag) return;
        const r = pinDrag.map.getBoundingClientRect();
        const x = Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100));
        const y = Math.max(0, Math.min(100, (e.clientY - r.top) / r.height * 100));
        pinDrag.pin.style.left = x.toFixed(1) + '%';
        pinDrag.pin.style.top = y.toFixed(1) + '%';
    });
    const endDrag = () => { if (!pinDrag) return; pinDrag.pin.classList.remove('fge-drag'); pinDrag = null; markDirty(); };
    body.addEventListener('pointerup', endDrag);
    body.addEventListener('pointercancel', endDrag);
    // Markers number themselves in page order; the list below is left alone so its order stays yours to set.
    function renumber(map) { map.querySelectorAll('.pin').forEach((p, i) => { p.textContent = i + 1; }); }

    // ---------- legend order ----------
    const ENTRY = '.comap .colist li[data-n], .comap .notes figure[data-n]';
    let sort = null;
    const entriesOf = list => [...list.children].filter(n => n.matches(ENTRY));
    // The number or the picture is the handle; the rest of an entry stays editable text.
    function sortHandle(e) {
        const el = e.button === 0 && e.target.closest(ENTRY);
        if (!el || !body.contains(el)) return null;
        if (e.target !== el) return e.target.parentElement === el && e.target.matches('img') ? el : null;
        if (el.matches('.pic, figure')) return el;
        const r = el.getBoundingClientRect();
        return e.clientX < r.left + 26 && e.clientY < r.top + 26 ? el : null;
    }
    function flowsAcross(list) {
        const s = getComputedStyle(list);
        return s.display === 'grid' ? s.gridTemplateColumns.split(' ').length > 1 : s.display === 'flex' && !s.flexDirection.startsWith('column');
    }
    // The middle half of an entry swaps; its outer quarters and the gaps around it insert.
    function dropAt(items, src, across, x, y) {
        let best = null;
        items.forEach((el, i) => {
            const r = el.getBoundingClientRect();
            const d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
            if (!best || d < best.d) best = { i, r, d };
        });
        if (!best || best.d > 60) return null;
        const { i, r, d } = best;
        const at = across ? (x - r.left) / r.width : (y - r.top) / r.height;
        if (!d && at > .25 && at < .75) return i === src ? null : { swap: true, i, to: i };
        const slot = at < .5 ? i : i + 1;
        if (slot === src || slot === src + 1) return null;
        return { swap: false, i, after: slot > i, to: slot > src ? slot - 1 : slot };
    }
    function reorder(items, src, drop) {
        const next = items.slice();
        if (drop.swap) { next[src] = items[drop.i]; next[drop.i] = items[src]; }
        else next.splice(drop.to, 0, next.splice(src, 1)[0]);
        return next;
    }
    // Entries trade places in the page, then take the list's numbers in order; the picture's labels follow their entry.
    function applyOrder(items, next) {
        const map = items[0].closest('.comap');
        const nums = items.map(n => n.dataset.n).sort((a, b) => a - b);
        const marks = next.map(n => [...map.querySelectorAll(`.shotmap [data-n="${n.dataset.n}"]`)]);
        const holes = items.map(n => { const h = document.createComment(''); n.replaceWith(h); return h; });
        next.forEach((n, i) => {
            holes[i].replaceWith(n);
            n.dataset.n = nums[i];
            marks[i].forEach(m => { m.dataset.n = nums[i]; if (m.matches('.mk')) m.textContent = nums[i]; });
        });
    }
    function showDrop(x, y) {
        const s = sort, d = s.drop, line = s.line;
        s.items.forEach((n, i) => n.classList.toggle('fge-swap', !!d && d.swap && d.i === i));
        line.style.display = d && !d.swap ? '' : 'none';
        if (d && !d.swap) {
            const r = s.items[d.i].getBoundingClientRect();
            const box = s.across ? [(d.after ? r.right + 3 : r.left - 6), r.top, 3, r.height] : [r.left, (d.after ? r.bottom + 2 : r.top - 5), r.width, 3];
            ['left', 'top', 'width', 'height'].forEach((k, i) => { line.style[k] = box[i] + 'px'; });
        }
        const to = d && s.nums[d.to];
        s.ghost.textContent = s.name + (!d ? '' : d.swap ? ` ⇄ swap with ${to}` : ` → becomes ${to}`);
        s.ghost.style.left = x + 14 + 'px';
        s.ghost.style.top = y + 14 + 'px';
    }
    function endSort(commit) {
        const s = sort;
        if (!s) return;
        sort = null;
        if (!s.ghost) return;
        s.ghost.remove();
        s.line.remove();
        document.body.classList.remove('fge-sorting');
        s.items.forEach(n => n.classList.remove('fge-src', 'fge-swap'));
        if (!commit || !s.drop) return;
        snapshot();
        applyOrder(s.items, reorder(s.items, s.src, s.drop));
        markDirty();
    }
    // Keeps the grab from placing the text cursor or starting the browser's own image drag.
    body.addEventListener('mousedown', e => { if (sortHandle(e)) e.preventDefault(); });
    body.addEventListener('dragstart', e => { if (e.target.closest && e.target.closest(ENTRY)) e.preventDefault(); });
    body.addEventListener('pointerdown', e => {
        const el = sortHandle(e);
        if (!el || sort) return;
        const items = entriesOf(el.parentElement);
        if (items.length < 2) return;
        sort = { el, items, src: items.indexOf(el), across: flowsAcross(el.parentElement), x: e.clientX, y: e.clientY, drop: null };
        el.setPointerCapture(e.pointerId);
    });
    body.addEventListener('pointermove', e => {
        const s = sort;
        if (!s) return;
        if (!s.ghost) {
            if (Math.hypot(e.clientX - s.x, e.clientY - s.y) < 5) return;
            hideBar();
            s.nums = s.items.map(n => n.dataset.n).sort((a, b) => a - b);
            const b = s.el.querySelector('b');
            s.name = (b || s.el).textContent.trim().slice(0, 40);
            s.line = document.createElement('div');
            s.line.id = 'fge-line';
            s.ghost = document.createElement('div');
            s.ghost.id = 'fge-ghost';
            document.body.append(s.line, s.ghost);
            document.body.classList.add('fge-sorting');
            s.el.classList.add('fge-src');
        }
        s.drop = dropAt(s.items, s.src, s.across, e.clientX, e.clientY);
        showDrop(e.clientX, e.clientY);
    });
    body.addEventListener('pointerup', () => endSort(true));
    body.addEventListener('pointercancel', () => endSort(false));
    document.addEventListener('keydown', e => { if (sort && e.key === 'Escape') { e.preventDefault(); endSort(false); } });

    // ---------- save ----------
    function markDirty() {
        dirty = true;
        setStatus('Unsaved…');
        clearTimeout(saveTimer);
        saveTimer = setTimeout(save, 1000);
    }
    function serialize() {
        const root = document.documentElement.cloneNode(true);
        root.querySelectorAll('#fge-style, #fge-bar, #fge-status, #fge-help, #fge-line, #fge-ghost').forEach(n => n.remove());
        root.querySelectorAll('[contenteditable]').forEach(n => { n.removeAttribute('contenteditable'); n.removeAttribute('spellcheck'); });
        root.querySelectorAll('.fge-hl, .fge-drag, .fge-src, .fge-swap').forEach(n => n.classList.remove('fge-hl', 'fge-drag', 'fge-src', 'fge-swap'));
        root.querySelectorAll('.comap.pick, .comap .hot').forEach(n => n.classList.remove('pick', 'hot'));
        root.querySelectorAll('[class=""]').forEach(n => n.removeAttribute('class'));
        root.querySelectorAll('img[loading]').forEach(n => n.removeAttribute('loading'));
        const b = root.querySelector('body');
        b.classList.remove('fg-edit', 'fge-sorting');
        if (!b.getAttribute('class')) b.removeAttribute('class');
        while (b.lastChild && b.lastChild.nodeType === 3 && !b.lastChild.nodeValue.trim()) b.lastChild.remove();
        b.appendChild(document.createTextNode(String.fromCharCode(10)));
        const chips = root.querySelector('#fg-chips');
        if (chips) chips.innerHTML = '';
        const first = root.querySelector('.fg-tab') && root.querySelector('.fg-tab').dataset.tab;
        root.querySelectorAll('.fg-tab').forEach(t => t.classList.toggle('on', t.dataset.tab === first));
        root.querySelectorAll('.fg-pane').forEach(p => p.classList.toggle('on', p.dataset.pane === first));
        const fb = root.querySelector('#fg-body');
        if (fb) fb.removeAttribute('style');
        return '<!DOCTYPE html>\n' + root.outerHTML + '\n';
    }
    async function save() {
        clearTimeout(saveTimer);
        if (!dirty) return;
        if (saving) { saveTimer = setTimeout(save, 400); return; }
        saving = true;
        dirty = false;
        setStatus('Saving…');
        try {
            const r = await fetch('/guide/__save', { method: 'POST', body: serialize() });
            if (!r.ok) throw new Error(await r.text());
            knownMtime = (await r.json()).mtime;
            setStatus(dirty ? 'Unsaved…' : 'Saved ' + new Date().toLocaleTimeString());
        } catch (err) {
            dirty = true;
            setStatus('Save failed: ' + err.message + ' (retrying)', true);
            saveTimer = setTimeout(save, 3000);
        }
        saving = false;
    }
    addEventListener('beforeunload', e => { if (dirty || saving) { save(); e.preventDefault(); e.returnValue = ''; } });

    // ---------- pick up outside changes ----------
    const keepView = () => {
        const tab = document.querySelector('.fg-tab.on');
        sessionStorage.setItem('fge-view', JSON.stringify({ tab: tab && tab.dataset.tab, y: body.scrollTop }));
    };
    (async () => {
        try { knownMtime = (await (await fetch('/guide/__version')).json()).mtime; } catch (_) {}
        const v = JSON.parse(sessionStorage.getItem('fge-view') || 'null');
        sessionStorage.removeItem('fge-view');
        if (v) {
            const t = v.tab && document.querySelector(`.fg-tab[data-tab="${v.tab}"]`);
            if (t && !t.classList.contains('on')) t.click();
            requestAnimationFrame(() => { body.style.scrollBehavior = 'auto'; body.scrollTop = v.y; body.style.scrollBehavior = ''; });
        }
        setInterval(async () => {
            if (dirty || saving || Date.now() - lastInput < 1500 || pinDrag || sort) return;
            try {
                const m = (await (await fetch('/guide/__version')).json()).mtime;
                if (knownMtime && m !== knownMtime) { keepView(); location.reload(); }
            } catch (_) {}
        }, 2000);
    })();
})();
