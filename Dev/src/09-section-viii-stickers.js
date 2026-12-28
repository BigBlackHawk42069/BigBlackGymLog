    /**
     *  [SECTION VIII] THE GAINS (Sticker Engine)
     *  ========================================================================
     *  You may not get laid, but you'll have
     *  the sticker to prove it.
     */

    function loadStickerData() {
        const unlocked = runtime.demoMode ? 1 : DataController.getUnlockedCount() || 1;
        const it = [];
        for (let i = 1; i <= 50; i++) {
            const c = CUSTOM_STICKERS.find(s => s.id === i);
            if (c) it.push({
                type: 'image',
                ...c,
                unlocked: i <= unlocked
            });
            else it.push(null);
        }
        runtime.stickerData = it;
    }

    // Total numbered pages (the sponsor page at STICKER_SPONSOR_PAGE sits before these and is not
    // counted here).
    function stickerPageCount() {
        return Math.ceil(runtime.stickerData.length / 10);
    }

    // PAGE_TITLES stays plainly 0-indexed; only the sponsor page needs translating.
    function stickerPageTitle(p) {
        return p === STICKER_SPONSOR_PAGE ? STICKER_SPONSOR_TITLE : (PAGE_TITLES[p] || "");
    }

    // The single place page state is mutated — clamped to the real page range so no caller has to
    // carry its own bounds guard. Persisting to viewState here (rather than at each call site) is
    // what makes every control's page selection survive a panel close/reopen.
    function gotoStickerPage(p) {
        const t = Math.max(STICKER_SPONSOR_PAGE, Math.min(p, stickerPageCount() - 1));
        if (t === runtime.currentStickerPage) return;
        runtime.currentStickerPage = t;
        viewState.currentStickerPage = t;
        saveViewState();
        renderStickers();
    }

    // The sponsor dot always carries
    // pg-dot-sponsor (its gold treatment is pure CSS off that class, so it reads as gold from every
    // page, not just its own) and picks up 'active' by the same rule as the numbered dots.
    function renderStickerDots() {
        const dc = dom.stickerPagination;
        if (!dc) return;
        renderPageDots(dc, {
            first: STICKER_SPONSOR_PAGE,
            count: stickerPageCount() - STICKER_SPONSOR_PAGE,
            cur: runtime.currentStickerPage,
            go: gotoStickerPage,
            cls: i => i === STICKER_SPONSOR_PAGE ? ' pg-dot-sponsor' : ''
        });
    }

    function renderStickers() {
        Perf.start('renderStickers');
        refreshSwipeGates();
        if (!runtime.stickerData.length) loadStickerData();
        const isSponsor = runtime.currentStickerPage === STICKER_SPONSOR_PAGE;
        const sg = document.getElementById('bbgl-sponsor-grid');
        if (sg) sg.style.display = isSponsor ? 'grid' : 'none';
        if (dom.stickerGrid) dom.stickerGrid.style.display = isSponsor ? 'none' : '';
        const te = dom.stickerTitle;
        if (te) te.innerText = stickerPageTitle(runtime.currentStickerPage);
        const tp = stickerPageCount(),
            pb = dom.stickerPrev,
            nb = dom.stickerNext;
        if (pb) {
            pb.classList.toggle('disabled', runtime.currentStickerPage <= STICKER_SPONSOR_PAGE);
            // Gold when the step it would take lands on the sponsor page.
            pb.classList.toggle('is-sponsor', runtime.currentStickerPage === 0);
            // The gold arrow is laid out only now, so its light can be baked to its size.
            if (runtime.currentStickerPage === 0) ensureShine(`goldarrow:${SPONSOR_ARROW_NAME}`, 'goldarrow', SPONSOR_ARROW_NAME, SPONSOR_ARROW_SRC);
        }
        if (nb) nb.classList.toggle('disabled', runtime.currentStickerPage >= tp - 1);
        renderStickerDots();
        // Docked against the SVG icon toolbar, same as the achievements pagination footer — see
        // layoutToolbarPaginationPosition() (07-section-vi-ui.js). Doesn't depend on which sticker
        // page is showing, so this runs unconditionally ahead of every return below rather than
        // being duplicated at each one.
        retryToolbarPaginationLayout(() => document.getElementById('bbgl-top-panel').classList.contains('viewing-stickers'));
        if (isSponsor) {
            const comingSoon = document.getElementById('bbgl-coming-soon');
            if (comingSoon) comingSoon.style.display = 'none';
            Perf.end('renderStickers');
            return;
        }
        const start = runtime.currentStickerPage * 10,
            pi = runtime.stickerData.slice(start, start + 10);
        if (runtime.stickerSlots.length === 0) {
            Perf.end('renderStickers');
            return;
        }
        let comingSoonDiv = document.getElementById('bbgl-coming-soon');
        if (runtime.currentStickerPage >= 2) {
            for (let i = 0; i < 10; i++) runtime.stickerSlots[i].style.display = 'none';
            if (!comingSoonDiv) {
                const g = document.getElementById('bbgl-sticker-container') || dom.stickerContainer;
                if (g) {
                    const cs = document.createElement('div');
                    cs.id = 'bbgl-coming-soon';
                    cs.className = 'bbgl-coming-soon';
                    cs.innerHTML = 'Cumming<br>Soon...';
                    g.appendChild(cs);
                }
            } else comingSoonDiv.style.display = 'block';
        } else {
            if (comingSoonDiv) comingSoonDiv.style.display = 'none';
            for (let i = 0; i < 10; i++) {
                const sl = runtime.stickerSlots[i],
                    img = sl.querySelector('.sticker-img'),
                    it = pi[i];
                sl.style.display = '';
                if (it) {
                    sl.className = 'sticker-slot active-slot';
                    if (it.unlocked) {
                        sl.classList.add('has-item');
                        sl.classList.remove('locked');
                        sl.setAttribute('data-tooltip', `${it.name}`);
                        sl.onclick = () => openItemViewer(it);
                    } else {
                        sl.classList.add('has-item', 'locked');
                        sl.setAttribute('data-tooltip', TOOLTIPS.LOCKED);
                        sl.onclick = null;
                    }
                    if (img.src !== it.thumbUrl) img.src = it.thumbUrl;
                } else {
                    sl.className = 'sticker-slot';
                    sl.onclick = null;
                }
            }
        }
        Perf.end('renderStickers');
    }

    /**
     *  Brand-mark placement
     *  ------------------------------------------------------------------------
     *  The maker's mark (.lb-brand) is centred on the silhouette's pole of inaccessibility — the
     *  centre of the largest circle fitting entirely inside the opaque area — so it lands on the
     *  widest stretch of backing rather than the bounding-box centre (often a gap between limb and
     *  torso). Fixed size on purpose: scaling it per-sticker would stop it reading as branding.
     *
     *  Anchors are normalised to IMAGE space and cached per URL (pure image analysis); projecting
     *  into ELEMENT space depends on the live box (.layer-back masks with contain), so that half
     *  re-runs on every resize.
     */
    const _brandAnchors = new Map();

    // Two-pass chamfer distance transform over the alpha channel. Downscaled to MAX on
    // the longest edge first: the anchor only needs to be accurate to a few percent and
    // this keeps the whole pass in the low single-digit milliseconds.
    function _poleOfInaccessibility(img, MAX = 128) {
        const iw = img.naturalWidth, ih = img.naturalHeight;
        if (!iw || !ih) return null;
        const k = Math.min(1, MAX / Math.max(iw, ih)),
            w = Math.max(1, Math.round(iw * k)),
            h = Math.max(1, Math.round(ih * k)),
            cv = document.createElement('canvas');
        cv.width = w;
        cv.height = h;
        const g = cv.getContext('2d', { willReadFrequently: true });
        g.drawImage(img, 0, 0, w, h);
        const px = g.getImageData(0, 0, w, h).data,
            INF = 1e9,
            D = 1,
            DG = 1.414,
            d = new Float32Array(w * h);
        // Seed: opaque pixels start unknown, transparent ones are already distance 0.
        for (let i = 0; i < w * h; i++) d[i] = px[i * 4 + 3] > 128 ? INF : 0;
        // Anything outside the bitmap counts as background (the ternaries fall back to
        // 0), so a silhouette running off the edge is measured to that edge rather than
        // treated as continuing forever.
        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                const i = y * w + x;
                if (d[i] === 0) continue;
                let m = d[i];
                m = Math.min(m, (y > 0 ? d[i - w] : 0) + D);
                m = Math.min(m, (x > 0 ? d[i - 1] : 0) + D);
                m = Math.min(m, (y > 0 && x > 0 ? d[i - w - 1] : 0) + DG);
                m = Math.min(m, (y > 0 && x < w - 1 ? d[i - w + 1] : 0) + DG);
                d[i] = m;
            }
        }
        // Backward pass completes each distance, so the running max is only valid here.
        let best = -1, bi = -1;
        for (let y = h - 1; y >= 0; y--) {
            for (let x = w - 1; x >= 0; x--) {
                const i = y * w + x;
                if (d[i] === 0) continue;
                let m = d[i];
                m = Math.min(m, (y < h - 1 ? d[i + w] : 0) + D);
                m = Math.min(m, (x < w - 1 ? d[i + 1] : 0) + D);
                m = Math.min(m, (y < h - 1 && x < w - 1 ? d[i + w + 1] : 0) + DG);
                m = Math.min(m, (y < h - 1 && x > 0 ? d[i + w - 1] : 0) + DG);
                d[i] = m;
                if (m > best) { best = m; bi = i; }
            }
        }
        if (bi < 0 || best <= 0) return null;
        return {
            x: ((bi % w) + 0.5) / w,
            y: ((bi / w | 0) + 0.5) / h,
            ar: iw / ih
        };
    }

    // jsDelivr serves these PNGs with Access-Control-Allow-Origin:*, so an anonymous
    // crossOrigin request keeps the canvas untainted and getImageData() readable. If
    // that ever stops holding, the read throws, the anchor caches as null, and the mark
    // falls back to the centre of the box.
    function _loadBrandAnchor(url) {
        if (_brandAnchors.has(url)) return Promise.resolve(_brandAnchors.get(url));
        return new Promise(resolve => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
                let a = null;
                try { a = _poleOfInaccessibility(img); }
                catch (e) { Log.debug('[brand] anchor failed for ' + url, e); }
                _brandAnchors.set(url, a);
                resolve(a);
            };
            img.onerror = () => { _brandAnchors.set(url, null); resolve(null); };
            img.src = url;
        });
    }

    const VIEWER_WINDOW_HTML = `<div class="viewer-window"><div class="viewer-stage"><div class="viewer-pedestal"><div class="viewer-obj"><div class="layer-front"></div><div class="layer-back"><div class="lb-brand"><span class="lb-brand-sm">Fully</span><span class="lb-brand-lg">Bricked</span><span class="lb-brand-sm">Fitness<sup class="lb-brand-tm">™</sup></span><span class="lb-brand-tag">Authentic</span></div></div></div></div></div></div>`;

    // Turns a sticker inside root, which holds VIEWER_WINDOW_HTML. Each spinner keeps its own state, so
    // the Sticker Book and the Feature Guide can both run one. Holding the stage spins it faster. It
    // stops itself when root leaves the page.
    function createStickerSpinner(root) {
        const stage = root.querySelector('.viewer-stage'),
            ped = root.querySelector('.viewer-pedestal'),
            obj = root.querySelector('.viewer-obj'),
            front = root.querySelector('.layer-front'),
            back = root.querySelector('.layer-back');
        let rotation = 0,
            speed = 0.3,
            lastFrame = 0,
            loopId = null,
            url = null,
            anchor = null;

        // Projects the brand anchor from image space into element space. .layer-back's mask is
        // contain-fitted and centred, so the sprite occupies a letterboxed rect inside the element -
        // this reproduces that fit and expresses the result as the percentages the .lb-brand rule
        // consumes through --lb-x / --lb-y.
        const placeBrand = () => {
            if (!anchor) {
                back.style.removeProperty('--lb-x');
                back.style.removeProperty('--lb-y');
                return;
            }
            const W = back.clientWidth, H = back.clientHeight;
            if (!W || !H) return;
            let fw, fh;
            if (W / H > anchor.ar) { fh = H; fw = H * anchor.ar; }
            else { fw = W; fh = W / anchor.ar; }
            const ox = (W - fw) / 2, oy = (H - fh) / 2;
            back.style.setProperty('--lb-x', (((ox + anchor.x * fw) / W) * 100).toFixed(3) + '%');
            back.style.setProperty('--lb-y', (((oy + anchor.y * fh) / H) * 100).toFixed(3) + '%');
        };
        const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(placeBrand) : null;

        const frame = (ts) => {
            loopId = null;
            if (!root.isConnected) return stop();
            if (document.hidden) return;
            if (!lastFrame) lastFrame = ts;
            const el = ts - lastFrame;
            if (el > 17) {
                lastFrame = ts - (el % 17);
                rotation += speed;
                ped.style.transform = `rotateY(${rotation}deg) translateZ(0)`;
                const rad = (rotation * Math.PI) / 180;
                obj.style.setProperty('--sheen-pos', (rotation * 2.5) + '% 0%');
                obj.style.setProperty('--back-brightness', (0.7 + (Math.sin(rad) * 0.3)).toFixed(2));
                obj.style.setProperty('--sheen-opacity', Math.cos(rad) > -0.2 ? 1 : 0);
            }
            loopId = requestAnimationFrame(frame);
        };
        const run = () => {
            if (!document.hidden && loopId === null) loopId = requestAnimationFrame(frame);
        };
        const stop = () => {
            if (loopId !== null) cancelAnimationFrame(loopId);
            loopId = null;
            url = null;
            document.removeEventListener('visibilitychange', run);
            if (resize) resize.disconnect();
        };
        const show = (imageUrl) => {
            stop();
            url = imageUrl;
            obj.classList.add('is-image');
            obj.style.setProperty('--bg-mask', `url('${url}')`);
            front.style.backgroundImage = `url('${url}')`;
            back.style.webkitMaskImage = `url('${url}')`;
            back.style.maskImage = `url('${url}')`;
            anchor = null;
            placeBrand();
            _loadBrandAnchor(url).then(a => {
                // A different sticker may have been opened while the image was decoding.
                if (url !== imageUrl) return;
                anchor = a;
                placeBrand();
            });
            rotation = 0;
            speed = 0.3;
            if (resize) resize.observe(root);
            document.addEventListener('visibilitychange', run);
            run();
        };
        const fast = () => { speed = 3; },
            slow = () => { speed = 0.3; };
        stage.onmousedown = stage.ontouchstart = fast;
        stage.onmouseup = stage.onmouseleave = stage.ontouchend = stage.ontouchcancel = slow;
        return { root, show, stop };
    }

    // Puts a turning sticker in every [data-sticker-viewer] element, whose value is the image URL.
    function fillStickerDemos(root) {
        root.querySelectorAll('[data-sticker-viewer]').forEach(host => {
            host.innerHTML = VIEWER_WINDOW_HTML;
            createStickerSpinner(host).show(host.dataset.stickerViewer);
        });
    }

    function stopItemViewer() {
        runtime.currentOpenedItemId = null;
        if (runtime.viewerSpinner) runtime.viewerSpinner.stop();
    }

    function openItemViewer(it, sv = true) {
        Perf.wrap('openItemViewer', () => openItemViewerBody(it, sv));
    }

    function openItemViewerBody(it, sv = true) {
        if (runtime.currentOpenedItemId === it.id) return;
        if (sv) {
            viewState.activeItemId = it.id;
            saveViewState();
        }
        TooltipController.hide();
        const v = dom.itemViewer,
            bp = dom.bottomPanel;
        runtime.currentOpenedItemId = it.id;
        // Page mode keeps the calendar laid out under the viewer, which takes its height
        // (--bbgl-cal-h), so the page is the same height as the calendar's.
        if (dom.panel && dom.panel.classList.contains('bbgl-mode-page')) bp.style.visibility = 'hidden';
        else bp.style.setProperty('display', 'none', 'important');
        v.classList.add('active');
        v.style.setProperty('display', 'flex', 'important');
        dom.viName.innerText = it.name;
        if (!runtime.viewerSpinner || runtime.viewerSpinner.root !== v) runtime.viewerSpinner = createStickerSpinner(v);
        runtime.viewerSpinner.show(it.url);
    }

    function closeItemViewer(sv = true) {
        if (sv) {
            viewState.activeItemId = null;
            saveViewState();
        }
        stopItemViewer();
        const v = dom.itemViewer,
            bp = dom.bottomPanel;
        if (v) {
            v.classList.remove('active');
            v.style.setProperty('display', 'none', 'important');
        }
        // Clearing the inline value is enough: no stylesheet rule hides the bottom panel (see
        // restoreBottomPanel() in switchView()), so no computed-style read-back.
        if (bp) {
            bp.style.removeProperty('display');
            if (!(dom.topPanel && isFullPanelView(dom.topPanel))) bp.style.visibility = '';
        }
    }

    function setupStickerGrid() {
        const g = dom.stickerGrid;
        if (!g) return;
        runtime.stickerSlots = [];
        g.innerHTML = '';
        for (let i = 0; i < 10; i++) {
            const s = document.createElement('div'),
                m = document.createElement('img');
            s.className = 'sticker-slot';
            m.className = 'sticker-img';
            s.appendChild(m);
            g.appendChild(s);
            runtime.stickerSlots.push(s);
        }
        const container = dom.stickerContainer;
        if (container && !document.getElementById('bbgl-sponsor-grid')) {
            const sg = document.createElement('div');
            sg.id = 'bbgl-sponsor-grid';
            sg.style.display = 'none';
            // Inline, so the page-turn ghost (a clone) keeps them.
            sg.style.setProperty('--sp-cut', sponsorCrownMask(''));
            sg.style.setProperty('--sp-rim', sponsorCrownMask(` stroke='#000' stroke-width='${SPONSOR_RIM_W}' stroke-linejoin='round'`));
            // The label arcs sit in their own always-rendered SVG beside the grid: a textPath's path
            // inside the grid would be duplicated by the page-turn ghost and hidden with the original.
            container.insertAdjacentHTML('beforeend', SPONSOR_LABEL_DEFS);
            for (let i = 0; i < 3; i++) {
                const slot = document.createElement('div');
                slot.className = 'sticker-slot sticker-slot-sponsor active-slot locked';
                slot.innerHTML = `<span class="sponsor-rim"></span><span class="sponsor-cut-wrap"><span class="sponsor-cut"></span></span>${SPONSOR_LABEL_SVG}`;
                sg.appendChild(slot);
            }
            // #bbgl-sticker-pagination-bar is a sibling of #bbgl-sticker-container now (see its own
            // comment in 04-section-iii-styles.js for why), not a descendant of it — so there's no
            // longer an anchor to insert before within this container; the sponsor grid simply
            // appends alongside the sticker grid.
            container.appendChild(sg);
        }
        renderStickers();
    }
    // The sponsorship slots are the logo crown, peeled out like the other empty slots. The faction
    // stickers were gold-edged, so a thin even line of the gold foil print is left just past the cut.
    // Both masks share one padded viewBox so they line up. The logo is several pieces with closed gaps
    // between them (the band under the crown, a crescent under each inner point), so SPONSOR_CUT_FILL
    // fills those, making one silhouette; otherwise the foil would run through them. Its own path, in the
    // logo's units: overlapping subpaths of opposite winding in one path would cut holes.
    const SPONSOR_CUT_FILL = 'M111,175 C151,152 250,152 290,175 L294,190 C255,169 146,169 107,190 Z ' +
        'M133.6,113.4 Q143,117 157.5,110.2 Q164,106.5 167.6,102.4 L170.6,105 Q164,113.5 157.5,117 Q144,123.5 134,117.2 Z ' +
        'M270,113.4 Q260.6,117 246.1,110.2 Q239.6,106.5 236,102.4 L233,105 Q239.6,113.5 246.1,117 Q259.6,123.5 269.6,117.2 Z';
    const SPONSOR_RIM_W = 9;

    // The label's two lines, bent along the crown's arched base, in the masks' viewBox units (the
    // crown's y is scaled 1.15 there).
    const SPONSOR_LABEL_VB = '46 6 308 243';
    const SPONSOR_LABEL_DEFS = `<svg class="sponsor-label-defs" aria-hidden="true" focusable="false"><path id="bbgl-sp-arc1" d="M118,172 Q200,142 282,172"/><path id="bbgl-sp-arc2" d="M110,198 Q200,167 290,198"/></svg>`;
    const SPONSOR_LABEL_SVG = `<svg class="sponsor-sticker-label" viewBox="${SPONSOR_LABEL_VB}" preserveAspectRatio="xMidYMid meet" aria-label="Your Faction Sticker Here"><text><textPath href="#bbgl-sp-arc1" startOffset="50%">Your Faction</textPath></text><text><textPath href="#bbgl-sp-arc2" startOffset="50%">Sticker Here</textPath></text></svg>`;

    function sponsorCrownMask(extra) {
        const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${SPONSOR_LABEL_VB}'><g transform='scale(1,1.15)'><path d='${ICONS.LOGO_PATH}'${extra}/><path d='${SPONSOR_CUT_FILL}'${extra}/></g></svg>`;
        return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    }

    // The prev arrow's face when it leads to the sponsorship page (.is-sponsor picks it over the
    // glyph): embossed gold, the bevel two offset copies under the face, so it sits on the paper with no
    // shadow. It's lit like R5 gold's bar name, only bolder (SHINE.goldarrow baked by ensureShine(), plus
    // goldGlowHTML()'s halo), so the art is a standalone image the bake can read.
    const SPONSOR_ARROW_D = 'M15.4,3 L19.6,7.6 L11.8,17 L19.6,26.4 L15.4,31 L3.4,17 Z';
    const SPONSOR_ARROW_SRC = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="220" height="340" viewBox="0 0 22 34"><defs>
<linearGradient id="f" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#fff6c4"/><stop offset=".22" stop-color="#f7cd3c"/><stop offset=".46" stop-color="#b47a08"/><stop offset=".58" stop-color="#ffe682"/><stop offset=".8" stop-color="#c08a10"/><stop offset="1" stop-color="#8a5c00"/></linearGradient>
<linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b8"/><stop offset=".4" stop-color="#e2ad26"/><stop offset=".62" stop-color="#a06c04"/><stop offset="1" stop-color="#6a4300"/></linearGradient></defs>
<g stroke-width="1.4" stroke-linejoin="round"><path d="${SPONSOR_ARROW_D}" fill="#fff4c8" stroke="#fff4c8" transform="translate(-.5 -.6)"/>
<path d="${SPONSOR_ARROW_D}" fill="#5c3a00" stroke="#5c3a00" transform="translate(.5 .7)"/>
<path d="${SPONSOR_ARROW_D}" fill="url(#b)" stroke="url(#b)"/></g>
<path d="${SPONSOR_ARROW_D}" fill="url(#f)" transform="translate(11.8 17) scale(.8) translate(-11.8 -17)"/></svg>`);
    const SPONSOR_ARROW_NAME = 'sponsor-arrow';
    const sponsorArrowHTML = () => `<span class="snb-gold" aria-hidden="true" style="--rank-name:url('${SPONSOR_ARROW_SRC}')">` +
        `<img class="snb-art" src="${SPONSOR_ARROW_SRC}" alt="">` +
        shineHTML('goldarrow', SPONSOR_ARROW_NAME, SPONSOR_ARROW_SRC) + `</span>`;

