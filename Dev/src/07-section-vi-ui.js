    /**
     *  [SECTION VI] THE GYM EQUIPMENT (UI Layer)
     *  ========================================================================
     *  Whether you use it for a day or you use it for ten years:
     *  You should still get a Tetanus Booster!
     */

    function buildChartSVG(sl) {
        const stats = sl && sl.stats;
        const keys = STAT_KEYS;
        const colors = ['#4a6070', '#7a3d36', '#8a6530', '#486644'];
        const xs = [4, 9.5, 15, 20.5];
        const maxH = 14, minH = 2;
        const vals = keys.map(k => (stats && stats[k] ? stats[k].end : 0));
        const maxVal = Math.max(...vals);
        const hs = vals.map(v => maxVal > 0 ? Math.max((v / maxVal) * maxH, minH) : maxH * 0.25);
        const lines = keys.map((k, i) => {
            return `<line x1="${xs[i]}" y1="20" x2="${xs[i]}" y2="${(20 - hs[i]).toFixed(2)}" stroke="${colors[i]}" stroke-width="5" stroke-linecap="round"/>`;
        });
        const bgLines = keys.map((k, i) =>
            `<line x1="${xs[i]}" y1="20" x2="${xs[i]}" y2="${(20 - hs[i]).toFixed(2)}" stroke="#000" stroke-width="7" stroke-linecap="round"/>`
        );
        // Cropped to the outline's extent at full bar height, so the button box is exactly the icon.
        return `<svg viewBox="0.5 2.5 23.5 21" fill="none">${bgLines.join('')}${lines.join('')}</svg>`;
    }



    // Weekly capsule reservoir bar.
    // The bay IS the capsule — no floating object. Empty bays: dark recess + gray terminal plates
    // at each end. Filled bays: same structure, but the middle section between the terminals
    // fills with the colour + a thin gray border encasing just the glass window area.
    // slots: ['green'|'gold'|'diamond'|'silver'|null] x5. lit=true → bright colours (complete week).
    // animated=true → per-window inner radiance glow (CSS-animated sweep, see .bbgl-cap-sweep).
    const CAP_W = 500, CAP_H = 100, CAP_N = 5;
    const CAP_PAD_X = 18, CAP_PAD_RIGHT = 8, CAP_PAD_Y = 8, CAP_GAP = 7;
    const CAP_SLOT_W = (CAP_W - CAP_PAD_X - CAP_PAD_RIGHT - (CAP_N - 1) * CAP_GAP) / CAP_N;
    const CAP_SLOT_H = CAP_H - 2 * CAP_PAD_Y;
    const CAP_TERM_W = 7;
    const CAP_RAIL_H = 3, CAP_FILL_INSET = 2;

    // Metal stops the weekly bar and the level bar share, so both housings stay the same finish.
    const COLLAR_DEPTH_STOPS = '<stop offset="0" stop-color="#000" stop-opacity=".65"/><stop offset=".16" stop-color="#fff" stop-opacity=".35"/><stop offset=".32" stop-color="#fff" stop-opacity=".06"/><stop offset=".7" stop-color="#000" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".65"/>';
    const CAST_SHOULDER_STOPS = '<stop offset="0" stop-color="#383838"/><stop offset=".28" stop-color="#292929"/><stop offset=".7" stop-color="#1b1b1b"/><stop offset="1" stop-color="#0e0e0e"/>';

    // Level bar metal stops read the tier's --vm-* vars (VALVE_METAL in the styles section).
    const vmStops = (name, offsets) => offsets.map((o, i) => `<stop offset="${o}" style="stop-color:var(--vm-${name}-${i})"/>`).join('');
    const BAR_TERMINAL_STOPS = BAR_METAL_PALETTE.map(([offset, color]) => `<stop offset="${offset / 100}" stop-color="${color}"/>`).join('');

    function buildTubeBrackets(x, width, paint = 'bbc-term') {
        const l = x - 2, r = x + width + 2;
        return `<path d="M${l} 70L${x} 57H${x + width}L${r} 70Z M${l} 30L${x} 43H${x + width}L${r} 30Z" fill="#050806" fill-opacity=".78"/>
            <path d="M${l} 96V74L${x} 61H${x + width}L${r} 74V96Z M${l} 4V26L${x} 39H${x + width}L${r} 26V4Z" fill="url(#${paint})"/>
            <path d="M${l} 26L${x} 39H${x + width}L${r} 26L${x + width - 1} 35H${x + 1}Z" fill="#111711" fill-opacity=".75"/>
            <path d="M${l} 74L${x} 61H${x + width}L${r} 74L${x + width - 1} 65H${x + 1}Z" fill="#a6afa1" fill-opacity=".4"/>
            <path d="M${x + 1} 34H${x + width - 1} M${x + 1} 62H${x + width - 1}" fill="none" stroke="#b4bcb4" stroke-opacity=".4" stroke-width="1"/>`;
    }

    // Gradients/patterns are pure functions of the bar's fixed dimensions above, so they're
    // identical on every call regardless of slots/lit/animated. Built once here and embedded in
    // each bar's image document (buildCapsuleBar() memoizes per distinct bar state).
    const CAP_BAR_DEFS =
        `<defs>` +
        `<linearGradient id="bbc-joint-recess" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101211"/><stop offset=".18" stop-color="#252a26"/><stop offset=".45" stop-color="#151916"/><stop offset=".78" stop-color="#101310"/><stop offset="1" stop-color="#30362f"/></linearGradient>` +
        `<linearGradient id="bbc-joint-wall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".7"/><stop offset=".24" stop-color="#000" stop-opacity=".12"/><stop offset=".65" stop-color="#c1c9ba" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></linearGradient>` +
        `<filter id="bbc-end-bloom" x="-200%" y="-70%" width="500%" height="240%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="3 7" result="halo"/><feGaussianBlur in="SourceGraphic" stdDeviation="1 3" result="core"/><feMerge><feMergeNode in="halo"/><feMergeNode in="halo"/><feMergeNode in="core"/></feMerge></filter>` +
        `<linearGradient id="bbc-socket" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#080b08"/><stop offset=".5" stop-color="#111611"/><stop offset="1" stop-color="#070a07"/></linearGradient>` +
        `<linearGradient id="bbc-collar-depth" x1="0" y1="0" x2="1" y2="0">${COLLAR_DEPTH_STOPS}</linearGradient><linearGradient id="bbc-collar-rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#171a1c"/><stop offset=".2" stop-color="#81888b"/><stop offset=".3" stop-color="#e2e5e5"/><stop offset=".45" stop-color="#62696b"/><stop offset=".7" stop-color="#25292b"/><stop offset=".86" stop-color="#8a9192"/><stop offset="1" stop-color="#141719"/></linearGradient>` +
        `<linearGradient id="bbc-housing" x1="0" y1="0" x2="0" y2="1">` +
        `<stop offset="0" stop-color="#242424"/><stop offset=".22" stop-color="#333333"/><stop offset=".55" stop-color="#202020"/><stop offset="1" stop-color="#101010"/></linearGradient>` +
        `<radialGradient id="bbc-cast-bevel" cx=".3" cy=".15" r=".85"><stop offset="0" stop-color="#777777" stop-opacity=".38"/><stop offset=".55" stop-color="#555555" stop-opacity=".16"/><stop offset="1" stop-color="#333333" stop-opacity="0"/></radialGradient>` +
        `<linearGradient id="bbc-cast-shoulder" x1="0" y1="0" x2="0" y2="1">${CAST_SHOULDER_STOPS}</linearGradient>` +
        `<linearGradient id="bbc-term" x1="0" y1="${CAP_PAD_Y}" x2="0" y2="${CAP_PAD_Y + CAP_SLOT_H}" gradientUnits="userSpaceOnUse">` +
        BAR_TERMINAL_STOPS + `</linearGradient>` +
        `<linearGradient id="bbc-cyl" x1="0" y1="0" x2="0" y2="1">` + BAR_TERMINAL_STOPS + `</linearGradient>` +
        `<radialGradient id="bbc-rivet" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#d8d8d8"/><stop offset=".35" stop-color="#7a7a7a"/><stop offset=".8" stop-color="#2a2a2a"/><stop offset="1" stop-color="#111"/></radialGradient>` +
        `<linearGradient id="bbc-tube-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".48"/><stop offset=".12" stop-color="#fff" stop-opacity=".08"/><stop offset=".23" stop-color="#fff" stop-opacity=".58"/><stop offset=".3" stop-color="#fff" stop-opacity=".32"/><stop offset=".4" stop-color="#fff" stop-opacity=".04"/><stop offset=".58" stop-color="#000" stop-opacity=".08"/><stop offset=".76" stop-color="#000" stop-opacity=".22"/><stop offset=".9" stop-color="#fff" stop-opacity=".26"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>` +
        `<linearGradient id="bbc-glass-empty" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9dcd8" stop-opacity=".5"/><stop offset=".08" stop-color="#9fb4b0" stop-opacity=".2"/><stop offset=".22" stop-color="#000" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset=".86" stop-color="#9fb4b0" stop-opacity=".08"/><stop offset=".95" stop-color="#c9dcd8" stop-opacity=".26"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>` +
        // Depth layers, all in user space over the visible window (rows 34-66; the plates hide the
        // rest of the tube): the fill's own curvature, the glass's contact shadow where it enters the
        // collars, and a crisp top specular. bbc-glass-highlight above sits under the top plate.
        `<linearGradient id="bbc-fill-vol" gradientUnits="userSpaceOnUse" x1="0" y1="34" x2="0" y2="66"><stop offset="0" stop-color="#000" stop-opacity=".26"/><stop offset=".28" stop-color="#000" stop-opacity="0"/><stop offset=".58" stop-color="#000" stop-opacity="0"/><stop offset=".86" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></linearGradient>` +
        `<linearGradient id="bbc-end-occl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset=".07" stop-color="#000" stop-opacity=".12"/><stop offset=".16" stop-color="#000" stop-opacity="0"/><stop offset=".84" stop-color="#000" stop-opacity="0"/><stop offset=".93" stop-color="#000" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></linearGradient>` +
        `<linearGradient id="bbc-spec" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".1" stop-color="#fff" stop-opacity=".5"/><stop offset=".3" stop-color="#fff" stop-opacity=".9"/><stop offset=".55" stop-color="#fff" stop-opacity=".55"/><stop offset=".9" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
        `<linearGradient id="bbc-glass-highlight" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".15" stop-color="#fff" stop-opacity=".2"/><stop offset=".4" stop-color="#fff" stop-opacity=".52"/><stop offset=".7" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
        `<linearGradient id="bbc-gD" x1="0" y1="1" x2="1" y2="0">` +
        `<stop offset="0" stop-color="#004422"/><stop offset=".33" stop-color="#336611"/>` +
        `<stop offset=".66" stop-color="#006644"/><stop offset="1" stop-color="#2d5c00"/></linearGradient>` +
        `<linearGradient id="bbc-gL" x1="0" y1="1" x2="1" y2="0">` +
        `<stop offset="0" stop-color="#008844"/><stop offset=".33" stop-color="#66bb22"/>` +
        `<stop offset=".66" stop-color="#00cc88"/><stop offset="1" stop-color="#44aa00"/></linearGradient>` +
        `<linearGradient id="bbc-oD" x1="0" y1="1" x2="1" y2="0">` +
        `<stop offset="0" stop-color="#6e4a0c"/><stop offset=".33" stop-color="#946618"/>` +
        `<stop offset=".66" stop-color="#c9a14a"/><stop offset="1" stop-color="#5a3606"/></linearGradient>` +
        `<linearGradient id="bbc-oL" x1="0" y1="1" x2="1" y2="0">` +
        `<stop offset="0" stop-color="#f5b000"/><stop offset=".33" stop-color="#ffc832"/>` +
        `<stop offset=".66" stop-color="#ffe9b0"/><stop offset="1" stop-color="#c07400"/></linearGradient>` +
        `<linearGradient id="bbc-dD" x1="0" y1="1" x2="1" y2="0">` +
        `<stop offset=".08" stop-color="#a63ad0"/><stop offset=".32" stop-color="#3f74e8"/><stop offset=".5" stop-color="#3fb4d8"/>` +
        `<stop offset=".66" stop-color="#3fb87e"/><stop offset=".9" stop-color="#c84aa8"/></linearGradient>` +
        `<linearGradient id="bbc-dL" x1="0" y1="1" x2="1" y2="0">` +
        `<stop offset="0" stop-color="#e85cff"/><stop offset=".33" stop-color="#6aa8ff"/>` +
        `<stop offset=".66" stop-color="#4dffc0"/><stop offset="1" stop-color="#ff5cbf"/></linearGradient>` +
        `<filter id="bbc-tube-glow" x="-5%" y="-15%" width="110%" height="130%" color-interpolation-filters="sRGB">` +
        `<feGaussianBlur stdDeviation="1.2 3"/>` +
        `<feComponentTransfer result="blur"><feFuncA type="linear" slope=".85"/></feComponentTransfer>` +
        `<feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>` +
        `</filter>` +
        `<filter id="bbc-tube-glow-diamond" x="-8%" y="-25%" width="116%" height="150%" color-interpolation-filters="sRGB">` +
        `<feGaussianBlur stdDeviation="1.8 4"/>` +
        `<feComponentTransfer result="blur"><feFuncA type="linear" slope="1.3"/></feComponentTransfer>` +
        `<feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>` +
        `</filter>` +
        // Gold stands out over green: a wider, fuller glow.
        `<filter id="bbc-tube-glow-gold" x="-10%" y="-35%" width="120%" height="170%" color-interpolation-filters="sRGB">` +
        `<feGaussianBlur stdDeviation="2.8 6.5"/>` +
        `<feComponentTransfer result="blur"><feFuncA type="linear" slope="1.8"/></feComponentTransfer>` +
        `<feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>` +
        `</filter>` +
        // Gold's halo, drawn over the plates so it bleeds past the window's top and bottom as well as its ends.
        `<filter id="bbc-gold-halo" x="-40%" y="-250%" width="180%" height="600%" color-interpolation-filters="sRGB">` +
        `<feGaussianBlur stdDeviation="8 15"/>` +
        `<feComponentTransfer><feFuncA type="linear" slope="1.6"/></feComponentTransfer></filter>` +
        // Keeps the halo off the tube's own window (rows 34-66), so the fill keeps its colours under it.
        `<linearGradient id="bbc-gold-halo-band" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="100">` +
        `<stop offset=".3" stop-color="#fff"/><stop offset=".36" stop-color="#000"/><stop offset=".64" stop-color="#000"/><stop offset=".7" stop-color="#fff"/></linearGradient>` +
        `<mask id="bbc-gold-halo-mask" maskUnits="userSpaceOnUse" x="-1000" y="-100" width="5000" height="300"><rect x="-1000" y="-100" width="5000" height="300" fill="url(#bbc-gold-halo-band)"/></mask>` +
        // Archived tubes: the A0 steel level fill, drawn like the other tubes (same glass and highlight).
        `<linearGradient id="bbc-s" x1="0" y1="1" x2="1" y2="0">` +
        `<stop offset="0" stop-color="#4d565d"/><stop offset=".33" stop-color="#545d64"/>` +
        `<stop offset=".66" stop-color="#5a636b"/><stop offset="1" stop-color="#4f585f"/></linearGradient>` +
        `</defs>`;

    // Sweep overlay geometry (HTML, not SVG — see .bbgl-cap-sweep in CSS_STYLES for why). The
    // SVG uses viewBox="0 0 500 100" + preserveAspectRatio="none", so it stretches to exactly
    // fill its container; expressing each capsule's fill window as a PERCENTAGE of that same
    // container keeps an HTML overlay perfectly aligned with the SVG art across every panel
    // size/mode, with no JS resize tracking needed.
    //
    // Each capsule window plays TWO one-way local passes per cycle — a forward (L->R) one and a
    // backward (R->L) one — instead of one capsule-local back-and-forth. That's what actually
    // recreates "one band travels to the far end of the bar, then travels all the way back":
    // the forward pass is staggered left-to-right across all 5 capsules (CAP_WIN_DELAY_FWD_S,
    // small first, large last), then — only once every capsule has finished its forward pass —
    // the backward pass starts, staggered in REVERSE (CAP_WIN_DELAY_BWD_S: the rightmost capsule
    // goes first, the leftmost goes last), so the return trip visually starts at the right edge
    // and travels back to the left edge, mirroring the outbound trip.
    const CAP_WIN_LEFT_PCT = [];
    const CAP_WIN_DELAY_FWD_S = [];
    const CAP_WIN_DELAY_BWD_S = [];
    let CAP_WIN_WIDTH_PCT, CAP_WIN_TOP_PCT, CAP_WIN_HEIGHT_PCT;
    (() => {
        // All decoupled from the keyframes' own local-pass duration (CSS_STYLES .bbgl-cap-sweep,
        // 15% of the 4s cycle = 0.6s) on purpose. PASS_S here just needs to match that so a
        // capsule's own pass has time to fully play (fade in, hold bright, fade out) before the
        // cycle wraps; FORWARD_SPREAD_S/BACKWARD_SPREAD_S control how long each leg of the trip
        // takes, kept comfortably above the ~0.2s per-capsule step (so neighbors overlap into a
        // continuous wave, not disconnected blips) and small enough that the two legs plus their
        // passes still fit inside the cycle with idle time left over.
        const PASS_S = 0.6;
        const FORWARD_SPREAD_S = 1.2;
        const BACKWARD_SPREAD_S = 1.2;
        const PHASE1_END_S = FORWARD_SPREAD_S + PASS_S;
        for (let i = 0; i < CAP_N; i++) {
            const bx = CAP_PAD_X + i * (CAP_SLOT_W + CAP_GAP),
                gx = bx + CAP_TERM_W, gw = CAP_SLOT_W - 2 * CAP_TERM_W,
                winY = CAP_PAD_Y + CAP_RAIL_H, winH = CAP_SLOT_H - CAP_RAIL_H * 2,
                fy = winY + CAP_FILL_INSET, fh = winH - CAP_FILL_INSET * 2;
            CAP_WIN_LEFT_PCT.push(gx / CAP_W * 100);
            CAP_WIN_DELAY_FWD_S.push(gx / CAP_W * FORWARD_SPREAD_S);
            CAP_WIN_DELAY_BWD_S.push(PHASE1_END_S + (CAP_W - gx) / CAP_W * BACKWARD_SPREAD_S);
            CAP_WIN_WIDTH_PCT = gw / CAP_W * 100;
            CAP_WIN_TOP_PCT = fy / CAP_H * 100;
            CAP_WIN_HEIGHT_PCT = fh / CAP_H * 100;
        }
    })();

    // Output is a pure function of (slots, lit, animated) — memoize the built markup so
    // navigating months/re-rendering doesn't re-run the string-building loop for a bar shape
    // that's already been built.
    const _capBarCache = new Map();

    function buildCapsuleBar(slots, lit, animated) {
        const cacheKey = slots.join(',') + '|' + lit + '|' + animated;
        const cached = _capBarCache.get(cacheKey);
        if (cached) return cached;

        const W = CAP_W, H = CAP_H, n = CAP_N;
        const padX = CAP_PAD_X, padY = CAP_PAD_Y, gap = CAP_GAP;
        const slotW = CAP_SLOT_W, slotH = CAP_SLOT_H;
        const termW = CAP_TERM_W;

        const colorKey = { green: 'g', gold: 'o', diamond: 'd', silver: 's' };
        const f = (v) => v.toFixed(2);
        let out = `<rect width="16" height="100" fill="url(#bbc-housing)"/><rect x="494" width="6" height="100" rx="2" fill="url(#bbc-housing)"/><path d="M16 0H20V100H16Z M490 0H494V100H490Z" fill="url(#bbc-socket)"/>`;
        out += `<path d="M8 0H16L13 12H8Z M494 0H498L500 12H497Z" fill="url(#bbc-cast-bevel)"/>
            <path d="M8 91H14L16 100H8Z M496 91H500L498 100H494Z" fill="#171c17" fill-opacity=".4"/>
            <path d="M14 10H16L18 17V83L16 90H14Z M494 10H496V90H494L492 83V17Z" fill="url(#bbc-cast-shoulder)"/>
            <path d="M10 10H16V35H14V17H10Z M494 10H498V17H496V32H494Z" fill="url(#bbc-cast-bevel)"/>
            <path d="M16.6 15L17.8 19V81L16.6 85 M493.4 15L492.2 19V81L493.4 85" fill="none" stroke="#030603" stroke-opacity=".9" stroke-width="1.2"/>
            <path d="M15.4 18V82 M494.6 18V82" stroke="url(#bbc-cast-shoulder)" stroke-width=".8"/>`;
        // HTML overlay, not SVG: inline SVG doesn't reliably get its own GPU compositor layer for
        // transform/opacity animation, but a clipped HTML div does.
        let overlay = '';

        for (let i = 0; i < n; i++) {
            const bx = padX + i * (slotW + gap);
            const by = padY;

            out += `<path d="M${f(bx)} 75Q${f(bx + slotW / 2)} 95 ${f(bx + slotW)} 75V94H${f(bx)}Z" fill="#171a19"/><path d="M${f(bx + 3)} 78Q${f(bx + slotW / 2)} 93 ${f(bx + slotW - 3)} 78" fill="none" stroke="#535b55" stroke-width="2"/>`;

            const color = slots[i];
            if (i < n - 1) {
                out += `<rect x="${f(bx + slotW)}" y="4" width="${gap}" height="92" rx="1.5" ry="5" fill="url(#bbc-joint-recess)"/><rect x="${f(bx + slotW)}" y="4" width="${gap}" height="92" rx="1.5" ry="5" fill="url(#bbc-joint-wall)"/><path d="M${f(bx + slotW + .7)} 11Q${f(bx + slotW + gap / 2)} 5 ${f(bx + slotW + gap - .7)} 11 M${f(bx + slotW + .7)} 88Q${f(bx + slotW + gap / 2)} 94 ${f(bx + slotW + gap - .7)} 88" fill="none" stroke="#84917f" stroke-opacity=".24" stroke-width=".8"/>`;
                out += `<rect x="${f(bx + slotW - 1)}" y="${by + 19}" width="${gap + 2}" height="${slotH - 38}" rx="1" fill="url(#bbc-term)"/><path d="M${f(bx + slotW + gap / 2)} ${by + 21}v${slotH - 42}" stroke="#111" stroke-width="1.5"/>`;
                out += `<rect x="${f(bx + slotW)}" y="${by + 20}" width="${gap}" height="${slotH - 40}" rx=".8" fill="url(#bbc-collar-depth)"/>
                    <path d="M${f(bx + slotW + 1)} ${by + 22}v${slotH - 44} M${f(bx + slotW + gap - 1)} ${by + 22}v${slotH - 44}" stroke="url(#bbc-collar-rim)" stroke-width=".8"/>
                    <path d="M${f(bx + slotW + gap / 2 + .8)} ${by + 22}v${slotH - 44}" stroke="#cdd4d5" stroke-opacity=".3" stroke-width=".5"/>`;
            }

            if (!color) {
                out += `<rect x="${f(bx)}" y="5" width="${f(slotW)}" height="90" rx="3" ry="12" fill="url(#bbc-joint-recess)" stroke="#454a47" stroke-width="1"/>
                    <rect x="${f(bx + 3)}" y="12" width="${f(slotW - 6)}" height="76" rx="3" ry="14" fill="#090c0b"/>
                    <path d="M${f(bx + 4)} 29Q${f(bx + slotW / 2)} 13 ${f(bx + slotW - 4)} 29" fill="none" stroke="#000" stroke-opacity=".7" stroke-width="8"/>
                    <path d="M${f(bx + 5)} 79Q${f(bx + slotW / 2)} 96 ${f(bx + slotW - 5)} 79" fill="none" stroke="#707a73" stroke-opacity=".4" stroke-width="2"/>`;
                for (const sx of [bx + 3, bx + slotW - 7]) {
                    out += `<rect x="${f(sx)}" y="31" width="4" height="38" rx="1" ry="7" fill="url(#bbc-collar-rim)"/>
                        <rect x="${f(sx + .8)}" y="36" width="2.4" height="28" rx=".6" ry="5" fill="#020403"/>
                        <path d="M${f(sx + 1)} 61h2" stroke="#768079" stroke-opacity=".6" stroke-width="1.5"/>`;
                }
                continue;
            }

            const gx = bx + termW, gw = slotW - 2 * termW;
            const gy = by, gh = slotH;
            const railH = CAP_RAIL_H;
            const winY = gy + railH, winH = gh - railH * 2;
            const fillInset = CAP_FILL_INSET;
            const fy = winY + fillInset, fh = winH - fillInset * 2;

            const fid = colorKey[color];
            const fillId = fid === 's' ? 's' : (fid + (lit ? 'L' : 'D'));

            // Glow filter is safe to leave static — the sweep animation lives in the HTML overlay, not here.
            // 'glass' is a fitted tube with no fill; null (above) is a bare bay with no tube.
            // 'metal' closes the casing: the plates run straight across with no window, for archived
            // (pre-install) weeks.
            const closed = color === 'metal';
            if (closed) {
                // Nothing in the window; the full-height plate below covers it.
            } else if (color !== 'glass') {
                out += `<rect x="${f(gx - 1)}" y="${winY}" width="${f(gw + 2)}" height="${winH}" rx="3" ry="9" fill="#0b0e0c"/>`;
                if (lit && color !== 'silver') out += `<g filter="url(#bbc-tube-glow${color === 'gold' ? '-gold' : color === 'diamond' ? '-diamond' : ''})">`;
                out += `<rect x="${f(gx)}" y="${fy}" width="${f(gw)}" height="${fh}" rx="2" ry="7" fill="url(#bbc-${fillId})"/>`;
                if (lit && color !== 'silver') out += `</g>`;
                // The fill is itself a cylinder: darker at its top and bottom curve. Lighter when lit,
                // since glowing gas lights its own edges.
                out += `<rect x="${f(gx)}" y="${fy}" width="${f(gw)}" height="${fh}" rx="2" ry="7" fill="url(#bbc-fill-vol)" opacity="${lit && color !== 'silver' ? '.55' : '1'}"/>`;
                out += `<rect x="${f(gx)}" y="${fy}" width="${f(gw)}" height="${fh}" rx="2" ry="7" fill="url(#bbc-tube-glass)"/>`;
                out += `<rect x="${f(gx + 2)}" y="${f(fy + fh * .19)}" width="${f(gw - 4)}" height="${f(fh * .055)}" rx="1" fill="url(#bbc-glass-highlight)"/>`;
            } else {
                // Dark interior with light only on the curved walls and a back-wall reflection, so the
                // tube reads as a hollow cylinder rather than a tinted panel.
                out += `<rect x="${f(gx - 1)}" y="${winY}" width="${f(gw + 2)}" height="${winH}" rx="3" ry="9" fill="#050706"/>`;
                out += `<rect x="${f(gx)}" y="${fy}" width="${f(gw)}" height="${fh}" rx="2" ry="7" fill="url(#bbc-glass-empty)"/>`;
                out += `<rect x="${f(gx)}" y="${fy}" width="${f(gw)}" height="${fh}" rx="2" ry="7" fill="url(#bbc-tube-glass)" opacity=".4"/>`;
                out += `<rect x="${f(gx)}" y="${fy}" width="${f(gw)}" height="${fh}" rx="2" ry="7" fill="none" stroke="#c9dcd8" stroke-opacity=".38" stroke-width=".9"/>`;
                out += `<rect x="${f(gx + 2)}" y="${f(fy + fh * .17)}" width="${f(gw - 4)}" height="${f(fh * .06)}" rx="1" fill="url(#bbc-glass-highlight)"/>`;
                out += `<rect x="${f(gx + 4)}" y="${f(fy + fh * .79)}" width="${f(gw - 8)}" height="${f(fh * .035)}" rx="1" fill="url(#bbc-glass-highlight)" opacity=".5"/>`;
            }
            // Visible-window glass detail, shared by every tube: a crisp specular just under the top
            // plate, a faint caustic where light focuses through the lower wall with the wall's own
            // shadow beneath it, and contact shadow where the glass runs into the collars.
            const glow = lit && color !== 'silver' && color !== 'glass' && !closed;
            if (closed) {
                // Inset from the collars' height so it reads as a cylinder seated in them; its own
                // gradient spans just its height so the full metal shading still shows.
                out += `<rect x="${f(bx)}" y="19" width="${f(slotW)}" height="62" rx="1.5" ry="6" fill="url(#bbc-cyl)"/>`;
                // Industrial detail: a bolted seam running the cylinder's length, where its two halves
                // meet, with a row of rivets along it. The bar is stretched far wider than tall
                // (viewBox 500x100 into a ~15px track), so rivets are ellipses about 7x narrower than
                // tall to read round.
                const sx0 = bx + termW + 1, sx1 = bx + slotW - termW - 1;
                out += `<rect x="${f(sx0)}" y="46.5" width="${f(sx1 - sx0)}" height="7" fill="#000" opacity=".18"/>`;
                out += `<path d="M${f(sx0)} 49.3H${f(sx1)}" stroke="#050505" stroke-opacity=".9" stroke-width="1.6"/>`;
                out += `<path d="M${f(sx0)} 51.4H${f(sx1)}" stroke="#d6d6d6" stroke-opacity=".28" stroke-width=".9"/>`;
                out += `<path d="M${f(sx0)} 47.2H${f(sx1)}" stroke="#d6d6d6" stroke-opacity=".12" stroke-width=".6"/>`;
                const rivets = 4, step = (sx1 - sx0) / rivets;
                for (let k = 0; k < rivets; k++) {
                    const rx = sx0 + step * (k + .5);
                    out += `<ellipse cx="${f(rx + .2)}" cy="51.6" rx=".95" ry="5.2" fill="#000" opacity=".55"/>`;
                    out += `<ellipse cx="${f(rx)}" cy="50" rx=".85" ry="4.6" fill="url(#bbc-rivet)"/>`;
                }
            } else {
                out += `<rect x="${f(gx + 3)}" y="35.6" width="${f(gw - 6)}" height="1" rx=".5" fill="url(#bbc-spec)" opacity="${glow ? '.4' : '.32'}"/>`;
                out += `<rect x="${f(gx + 5)}" y="60.6" width="${f(gw - 10)}" height="1.6" rx=".8" fill="url(#bbc-glass-highlight)" opacity="${glow ? '.32' : color === 'glass' ? '.16' : '.2'}"/>`;
                out += `<rect x="${f(gx)}" y="63.4" width="${f(gw)}" height="2.6" fill="#000" opacity=".16"/>`;
                out += `<rect x="${f(gx)}" y="34" width="${f(gw)}" height="32" fill="url(#bbc-end-occl)" opacity="${glow ? '.45' : '1'}"/>`;
                out += `<path d="M${f(bx)} 27H${f(bx + slotW)}V34H${f(bx)}Z M${f(bx)} 66H${f(bx + slotW)}V73H${f(bx)}Z" fill="#050806" fill-opacity=".72"/>`;
                out += `<path d="M${f(bx)} 4H${f(bx + slotW)}V30H${f(bx)}Z M${f(bx)} 70H${f(bx + slotW)}V96H${f(bx)}Z" fill="url(#bbc-term)"/>`;
                out += `<path d="M${f(bx)} 25H${f(bx + slotW)}V30H${f(bx)}Z" fill="#101610" fill-opacity=".75"/><path d="M${f(bx)} 70H${f(bx + slotW)}V75H${f(bx)}Z" fill="#a6afa1" fill-opacity=".35"/>`;
                out += `<path d="M${f(bx + 1)} 24H${f(bx + slotW - 1)} M${f(bx + 1)} 71H${f(bx + slotW - 1)}" stroke="#b4bcb4" stroke-opacity=".4" stroke-width="1"/>`;
            }
            if (!closed) out += `<path d="M${f(bx + 1)} 6H${f(bx + slotW - 1)} M${f(bx + 1)} 94H${f(bx + slotW - 1)}" stroke="#080b09" stroke-opacity=".5" stroke-width="1"/>`;
            // Collars cover the glass ends.
            for (const [tx, innerX] of [[bx, gx - 1], [bx + slotW - termW, gx + gw]]) {
                out += `<rect x="${f(tx)}" y="${by}" width="${termW}" height="${slotH}" rx="1.5" ry="5" fill="url(#bbc-term)"/>`;
                const rimX = tx === bx ? tx + termW - 2 : tx;
                out += `<rect x="${f(tx)}" y="${by}" width="${termW}" height="${slotH}" rx="1.5" ry="5" fill="url(#bbc-collar-depth)"/>
                    <path d="M${f(tx + 1.4)} ${by + 5}v${slotH - 10} M${f(tx + 3.2)} ${by + 3}v${slotH - 6}" stroke="#080b0d" stroke-opacity=".5" stroke-width=".45"/>
                    <rect x="${f(rimX)}" y="${by + 3}" width="2" height="${slotH - 6}" rx=".6" ry="4" fill="url(#bbc-collar-rim)"/>
                    <path d="M${f(tx + .8)} ${by + 5}v${slotH * .23}" stroke="#edf2f3" stroke-opacity=".5" stroke-width=".55"/>`;
                if (!closed) out += `<rect x="${f(innerX)}" y="${by + 4}" width="1" height="${slotH - 8}" fill="#101310"/>`;
                out += `<path d="M${f(tx + 2)} ${by + 8}v${slotH - 16}" stroke="#b7bcb5" stroke-opacity=".28" stroke-width=".8"/>`;
            }
            if (glow) {
                const bloom = { green: '#a5ff52', gold: '#ffbe45', diamond: '#c6a4ff' }[color];
                if (color === 'gold') out += `<rect x="${f(gx + 2)}" y="38" width="${f(gw - 4)}" height="24" rx="3" ry="10" fill="${bloom}" opacity=".7" filter="url(#bbc-gold-halo)" mask="url(#bbc-gold-halo-mask)"/>`;
                out += `<rect x="${f(gx + 1)}" y="32" width="${f(gw - 2)}" height="36" rx="3" ry="10" fill="${bloom}" opacity="${color === 'diamond' ? '.52' : '.4'}" filter="url(#bbc-end-bloom)"/>`;
                for (const edge of [gx + .5, gx + gw - .5]) {
                    out += `<ellipse cx="${f(edge)}" cy="50" rx="3" ry="24" fill="${bloom}" opacity="1" filter="url(#bbc-end-bloom)"/>`;
                }
            }
            const clipX = bx + slotW * .35, clipW = slotW * .3;
            if (!closed) out += buildTubeBrackets(clipX, clipW);
            if (animated && glow) {
                // Keep the sweep behind the retaining brackets.
                const cl = f((clipX - 2 - gx) / gw * 100), cr = f((clipX + clipW + 2 - gx) / gw * 100);
                const ct = f((43 - fy) / fh * 100), cb = f((57 - fy) / fh * 100);
                const rt = f((34 - fy) / fh * 100), rb = f((66 - fy) / fh * 100);
                overlay += `<div class="bbgl-cap-win" style="left:${CAP_WIN_LEFT_PCT[i].toFixed(2)}%;width:${CAP_WIN_WIDTH_PCT.toFixed(2)}%;top:${CAP_WIN_TOP_PCT.toFixed(2)}%;height:${CAP_WIN_HEIGHT_PCT.toFixed(2)}%;clip-path:polygon(0 ${rt}%,${cl}% ${rt}%,${cl}% ${ct}%,${cr}% ${ct}%,${cr}% ${rt}%,100% ${rt}%,100% ${rb}%,${cr}% ${rb}%,${cr}% ${cb}%,${cl}% ${cb}%,${cl}% ${rb}%,0 ${rb}%)">` +
                    `<div class="bbgl-cap-sweep bbgl-cap-sweep-pass-fwd bbgl-cap-sweep-${color}" style="animation-delay:${CAP_WIN_DELAY_FWD_S[i].toFixed(3)}s"></div>` +
                    `<div class="bbgl-cap-sweep bbgl-cap-sweep-pass-bwd bbgl-cap-sweep-${color}" style="animation-delay:${CAP_WIN_DELAY_BWD_S[i].toFixed(3)}s"></div>` +
                    `</div>`;
            }
        }

        // Drawn as an image, not inline SVG: its bloom/glow filters then rasterize once per bar state
        // and every later paint (swipe, hover, re-render) reuses the decoded bitmap, where inline SVG
        // re-ran them on the CPU each time. Nothing outside styles its insides, and the image keeps
        // its gradient ids to itself instead of repeating them per bar across the document.
        const svgDoc = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">${CAP_BAR_DEFS}${out}</svg>`;
        const svg = `<img class="bbgl-cap-svg" src="data:image/svg+xml,${encodeURIComponent(svgDoc)}" alt="" draggable="false">`;
        const html = overlay ? svg + `<div class="bbgl-cap-overlay">${overlay}</div>` : svg;
        _capBarCache.set(cacheKey, html);
        return html;
    }

    function updateSummaryCharts() {
        const mBtn = document.getElementById('month-stats-btn');
        const yBtn = document.getElementById('year-stats-btn');
        if (!mBtn || !yBtn) return;
        const y = calendarState.year, m = calendarState.month;
        mBtn.innerHTML = buildChartSVG(DataController.getSlice('MONTH', CONSTANTS.MONTHS[m], y));
        yBtn.innerHTML = buildChartSVG(DataController.getSlice('YEAR', String(y)));
        const aBtn = document.getElementById('all-time-btn');
        if (aBtn) aBtn.innerHTML = buildChartSVG(DataController.getSlice('ALL', 'All-Time'));
        
        mBtn.setAttribute('data-tooltip-html', generateRichTooltip(DataController.getSlice('MONTH', CONSTANTS.MONTHS[m], y)));
        yBtn.setAttribute('data-tooltip-html', generateRichTooltip(DataController.getSlice('YEAR', String(y))));
        if (aBtn) aBtn.setAttribute('data-tooltip-html', generateRichTooltip(DataController.getSlice('ALL', 'All-Time')));

        const activeL = viewState.activeViewLabel;
        mBtn.classList.toggle('active', activeL === CONSTANTS.MONTHS[m]);
        yBtn.classList.toggle('active', activeL === String(y));
        if (aBtn) aBtn.classList.toggle('active', activeL === 'All-Time');
    }

    // One dot per page into host, pages numbered from first. Dots are only rebuilt when their number
    // changes, so the current one animates as it moves. cls(page) adds a class.
    function renderPageDots(host, { first = 0, count, cur, go, cls }) {
        if (host.childElementCount !== count) {
            host.replaceChildren(...Array.from({ length: count }, (_, k) => {
                const d = document.createElement('div');
                d.className = 'pg-dot' + (cls ? cls(first + k) : '');
                d.onclick = (e) => go(first + k, e);
                return d;
            }));
        }
        Array.from(host.children).forEach((d, k) => d.classList.toggle('active', first + k === cur));
    }

    // Library pages: 1 One-Time Gains + Gym Boosters, 2 Energy + Happy Boosters, 3 and 4 One-Time
    // Perks + 31-Day Buffs, split evenly across the two pages.
    // See computeBookData() for when a book counts as read.
    const LIBRARY_PAGE_COUNT = 4;

    // Same CRT switch-off/on as the Ledger pages (gotoLedgerPage()): the page swaps at the
    // blink, between the two halves. Returns whether a page change is happening, since with
    // animations on it lands after this returns (the swipe handler needs to know up front).
    function gotoLibraryPage(p) {
        if (runtime._libAnimating) return false;
        const next = Math.max(0, Math.min(LIBRARY_PAGE_COUNT - 1, p));
        if (next === (viewState.libraryPage || 0)) return false;
        const apply = () => {
            viewState.libraryPage = next;
            saveViewState();
            renderLibrary();
        };
        const c = dom.libraryContainer;
        if (!userConfig.animations || !c) {
            apply();
            return true;
        }
        runtime._libAnimating = true;
        c.classList.add('bbgl-crt-out');
        setTimeout(() => {
            c.classList.remove('bbgl-crt-out');
            // Left the Library mid-blink: switchView() has already reset it to its first page.
            if (!dom.topPanel || !dom.topPanel.classList.contains('viewing-library')) {
                runtime._libAnimating = false;
                return;
            }
            apply();
            c.classList.add('bbgl-crt-in');
            setTimeout(() => {
                c.classList.remove('bbgl-crt-in');
                runtime._libAnimating = false;
            }, 300);
        }, 280);
        return true;
    }

    function renderLibrary() {
        Perf.wrap('renderLibrary', renderLibraryBody);
    }

    function renderLibraryBody() {
        const c = dom.libraryContainer;
        if (!c) return;
        const bookData = DataController.getBookData();
        const info = id => bookData.books[id] || { state: 'unread' };
        // Unread books grey out; a readPeriod book still being read shows a marker; a finished readPeriod
        // book, or any other book once used, gets the ✓.
        const stateClass = id => ({ read: ' is-read', reading: ' is-reading', unread: ' is-unread' })[info(id).state];
        // "In progress" covers both a readPeriod book still being read and any other book whose 31 days
        // are still running; ✓ once it's done.
        const PROGRESS_MARK = '<span class="bbgl-lib-reading">In progress</span>',
            READ_MARK = '<span class="bbgl-lib-check" aria-label="Read">✓</span>';
        const inProgress = (meta, d) => d.state === 'reading' ||
            (d.state === 'read' && !meta.readPeriod && (d.start != null || d.end != null) && (d.end == null || d.end > nowTs));
        const marker = id => {
            const d = info(id);
            if (d.state === 'unread') return '';
            return inProgress(BOOK_META[id], d) ? PROGRESS_MARK : READ_MARK;
        };
        // Click-to-copy for any book that has been used, read or still being read (and a section header once any of its books has).
        // Each copyable element carries data-lib-copy, a key into runtime._libCopy; headers also
        // list the rows to flash. Text follows the achievements copies: header, blank line, then
        // "Name:" with its details indented beneath.
        const LIB_H = '👑Big Black Gym Log Library';
        const copyMap = {};
        runtime._libCopy = copyMap;
        const nowTs = Math.floor(Date.now() / 1000);
        const fmtDay = ts => Formatter.datePretty(Formatter.dateLogical(ts * 1000));
        const GROUP_TITLE = { stat: 'One-Time Gains', gym: 'Gym Boosters', energy: 'Energy Boosters', happy: 'Happy Boosters' };
        const groupOf = meta => GROUP_TITLE[meta.training] || (meta.readPeriod ? 'One-Time Perks' : '31-Day Buffs');
        const libWrap = (title, body) => LIB_H + '\n— ' + title + ' —\n\n' + body;
        // Books with no stats copy as one checklist line.
        const checkLine = (id, name) => {
            const d = info(id);
            const mark = d.state === 'unread' ? '❌' : inProgress(BOOK_META[id], d) ? '⏳' : '✅';
            return mark + ' ' + name;
        };
        // `sub`: the book Memories And Mammaries repeated, shown under its title.
        const copyBlock = (name, meta, d, sub) => {
            if (d.state === 'unread') return '❌ ' + name;
            const head = name + ':' + (sub ? '\n🔁 Repeated ' + sub : '');
            if (d.state === 'reading') return head + '\nStarted ' + (d.start != null ? fmtDay(d.start) : 'before log') + ' · In progress';
            let when = '', rows = [];
            if (meta.readPeriod) {
                if (d.end != null) when = 'Finished ' + fmtDay(d.end);
                if (meta.training === 'stat') rows = [[meta.stat, '+' + Formatter.number(d.gain || 0)]];
            } else {
                const from = d.start != null ? fmtDay(d.start) : 'Before log';
                const to = d.end == null || d.end > nowTs ? 'Current' : fmtDay(d.end);
                if (d.start != null || d.end != null) when = from + ' – ' + to;
                const stats = d.stats || {};
                // Gym-gains books follow each gain with the book's share of it.
                const fromBook = k => d.extra ? ' (+' + Formatter.number((d.extra[k]) || 0) + ' from book)' : '';
                if (meta.training === 'gym' && meta.stat) rows = [[meta.stat, '+' + Formatter.number(stats[meta.stat] || 0) + fromBook(meta.stat)]];
                else if (meta.training) {
                    rows = STAT_KEYS.filter(k => stats[k] != null).map(k => [k, '+' + Formatter.number(stats[k]) + fromBook(k)]);
                    rows.push(['total', '+' + Formatter.number(stats.tot || 0) + fromBook('tot')]);
                }
            }
            return head + (when ? '\n' + when : '') + (rows.length ? '\n' + clipStatLines(rows) : '');
        };
        // Memories And Mammaries repeating a book with no tracked data (an Other Books book) has no row of
        // its own; its checklist entry describes the book it repeated instead, and both get the gold tint.
        const memInfo = info(MEMORIES_BOOK);
        const memOther = memInfo.repeats != null && BOOK_META[memInfo.repeats] && !BOOK_META[memInfo.repeats].training ? memInfo.repeats : null;
        const bookDesc = id => id === MEMORIES_BOOK && memOther != null ? 'Repeated ' + BOOK_META[memOther].name : (BOOK_META[id].short || BOOK_META[id].effect);
        const isStatBook = id => BOOK_META[id].training && BOOK_META[id].training !== 'repeat';
        const bookBlock = id => isStatBook(id) ? copyBlock(BOOK_META[id].name, BOOK_META[id], info(id))
            : checkLine(id, BOOK_META[id].name) + (id === MEMORIES_BOOK && memOther != null ? '\n  🔁 Repeated ' + BOOK_META[memOther].name : '');
        // Unread stat books can't be clicked; checklist books always can (they copy as ❌).
        const isCopyable = id => !isStatBook(id) || info(id).state !== 'unread';
        const rowCopyAttrs = id => {
            if (!isCopyable(id)) return '';
            copyMap['b' + id] = libWrap(groupOf(BOOK_META[id]), bookBlock(id));
            return ` data-lib-copy="b${id}"`;
        };
        // Groups copy every book, unread ones as ❌; `extra` is a Memories row: [key, block].
        const headerCopyAttrs = (key, title, ids, extra) => {
            const blocks = ids.map(bookBlock);
            const flash = ids.filter(isCopyable).map(id => 'b' + id);
            if (extra) {
                blocks.push(extra[1]);
                flash.push(extra[0]);
            }
            const stat = ids.some(isStatBook);
            copyMap[key] = libWrap(title, blocks.join(stat ? '\n\n' : '\n'));
            return ` data-lib-copy="${key}" data-lib-flash="${flash.join(' ')}" data-tooltip="Click any book or this title to copy its data to your clipboard."`;
        };
        if (!runtime._libCopyWired) {
            runtime._libCopyWired = true;
            c.addEventListener('click', e => {
                const el = e.target.closest('[data-lib-copy]');
                if (!el || !runtime._libCopy) return;
                const txt = runtime._libCopy[el.getAttribute('data-lib-copy')];
                if (!txt) return;
                const flashKeys = (el.getAttribute('data-lib-flash') || '').split(' ').filter(Boolean);
                // A group title flashes on its spine along with its books.
                const targets = flashKeys.length ? [el, ...flashKeys.map(k => c.querySelector(`[data-lib-copy="${k}"]`)).filter(Boolean)] : [el];
                navigator.clipboard.writeText(txt).then(() => flashCopied(targets.length ? targets : el));
            });
        }
        const page = Math.max(0, Math.min(LIBRARY_PAGE_COUNT - 1, viewState.libraryPage || 0));
        refreshSwipeGates();
        const ind = document.getElementById('bbgl-lib-pagination');
        if (ind) renderPageDots(ind, { count: LIBRARY_PAGE_COUNT, cur: page, go: gotoLibraryPage });
        retryToolbarPaginationLayout(() => dom.topPanel && dom.topPanel.classList.contains('viewing-library'));
        // Page 3: every non-training book as a two-column checklist, filled top-to-bottom.
        const GROUPS = page === 0 ? [
            ['stat', 'One-Time Gains'],
            ['gym', 'Gym Boosters']
        ] : [
            ['energy', 'Energy Boosters'],
            ['happy', 'Happy Boosters']
        ];
        const STAT_NAME = { ...STAT_NAMES, tot: 'Total' };
        const STAT_ABBR = { str: 'Str', def: 'Def', spd: 'Spd', dex: 'Dex', tot: 'Tot' };
        // One number with its stat label beside it. Both label formats are emitted and CSS picks one:
        // full, or abbreviated (compact, or a page where any label didn't fit). The numbers follow the
        // page's number step (fitLibraryCells). `extra` (gym-gains books): the book's share of `gain`,
        // shown in parentheses beneath the cell.
        const cell = (key, gain, extra) => {
            const val = gain == null ? '—' : numHTML(gain, 'mid', '+');
            const extraHTML = gain != null && extra != null ?
                `<span class="bbgl-lib-extra">(${numHTML(extra, 'mid', '+')}<span class="x-word"> from book</span>)</span>` : '';
            return `<div class="bbgl-lib-cell s-${key}"><span class="bbgl-lib-val">${val}</span><span class="bbgl-lib-stat l-full">${STAT_NAME[key]}</span><span class="bbgl-lib-stat l-abbr">${STAT_ABBR[key]}</span>${extraHTML}</div>`;
        };
        // The book's data, from computeBookData(). Stat books: the jump in their stat at payout.
        // Single-stat gym books: the extra gains on their stat. Get Hard Or Go Home, energy and happy
        // books: a cell per stat trained in the window. `d` is the book's own data, or the Memories
        // row's data for the book it repeated.
        // Only stats with a recorded gain get a cell; a book with none returns '' and shows no data.
        const dataCell = (b, d) => {
            d = d || {};
            let html = '';
            const stats = d.stats || {};
            if (b.training === 'stat') {
                if (d.gain != null) html = `<div class="bbgl-lib-cells">${cell(b.stat, d.gain)}</div>`;
            } else if (b.training === 'gym' && b.stat) {
                if (stats[b.stat] != null) html = `<div class="bbgl-lib-cells">${cell(b.stat, stats[b.stat], d.extra && d.extra[b.stat])}</div>`;
            } else if (b.training === 'gym' || b.training === 'energy' || b.training === 'happy') {
                const keys = STAT_KEYS.filter(k => stats[k] != null);
                if (keys.length) html = `<div class="bbgl-lib-cells is-multi">${keys.map(k => cell(k, stats[k], d.extra && d.extra[k])).join('')}</div>`;
            }
            // No data yet: an invisible stand-in the same shape as the real data (with a from-book line
            // for gym-gains books), so the title sits where it would once the book has data and rows
            // stay aligned beside ones that do.
            if (!html) {
                const extra = b.training === 'gym' ? 0 : undefined;
                return `<div class="bbgl-lib-cells is-placeholder" aria-hidden="true">${cell(b.stat || 'str', 0, extra)}</div>`;
            }
            const note = d.uncertain ? 'This gain could not be measured precisely: a train around the payout is missing from the log.' :
                d.partial ? 'May be incomplete: part of this book\'s period is before your log.' : '';
            return note ? `<div class="bbgl-lib-data-inner is-approx" data-tooltip="${achEsc(note)}">${html}</div>` : html;
        };
        const memRow = bookData.memories;
        // The book's read date or active period, shown after its title. `range` forces the from–to
        // form (Memories' own row, which is always a 31-day period).
        // `fmt` formats each timestamp: fmtDay for the short date, fmtStamp for date + time.
        const dateLine = (b, d, range, fmt = fmtDay) => {
            if (!d || d.state === 'unread') return '';
            if (d.state === 'reading') return 'Started ' + (d.start != null ? fmt(d.start) : 'before log');
            if (b.readPeriod && !range) return d.end != null ? 'Finished ' + fmt(d.end) : '';
            if (d.start == null && d.end == null) return '';
            const from = d.start != null ? fmt(d.start) : 'Before log';
            const to = d.end == null || d.end > nowTs ? 'Current' : fmt(d.end);
            return from + ' – ' + to;
        };
        // Exact time the log recorded, in the player's chosen time zone (TCT or local). The zone is
        // added once at the end of the whole line, and the year only when it isn't this year, which
        // keeps a from–to range short enough to sit beside the title.
        const thisYear = new Date().getUTCFullYear();
        const fmtStamp = ts => {
            const d = new Date(ts * 1000),
                y = TimeManager.year(d);
            return `${CONSTANTS.MONTHS_SHORT[TimeManager.month(d)]} ${TimeManager.date(d)}${y !== thisYear ? ', ' + y : ''} ${achFmtTimeHM(ts)}`;
        };
        // Both date forms are emitted; compact shows the short date, expanded and page mode the
        // exact timestamp.
        const dateHTML = (b, d, range) => {
            const short = dateLine(b, d, range);
            if (!short) return '';
            let full = dateLine(b, d, range, fmtStamp);
            // The zone follows the last timestamp: "Sep 3 09:15 TCT – Current", or at the very end.
            if (/\d:\d/.test(full)) full = / – Current$/.test(full) ? full.replace(/ – Current$/, ' ' + achTimeZoneSuffix() + ' – Current') : full + ' ' + achTimeZoneSuffix();
            return `<span class="d-short">${short}</span><span class="d-full">${full}</span>`;
        };
        // Pages 3-4: the non-training books as a two-column checklist, filled top-to-bottom and split
        // across the two pages, One-Time Perks first then 31-Day Buffs, each getting its own labeled
        // group wherever it lands. Each entry has its date above its title, like the training rows.
        if (page >= 2) {
            // Memories And Mammaries lives here rather than on a training page: when it repeats a
            // training book, its effect gets its own row at the bottom of that book's page.
            // Order groups related effects together (stat/combat, crime, medical, business/travel,
            // personal) rather than raw book-ID order, so the flat checklist reads logically.
            const OTHER_BOOKS_ORDER = [
                748, 749, 750, 751,
                753, 754, 755, 756, 752, 763, 768, 777, 780, 764, 787,
                771, 778, 762, 775, 781,
                765, 769,
                767, 766, 773, 786, 772, 785
            ];
            const allOthers = OTHER_BOOKS_ORDER.filter(id => BOOK_META[id] && (!BOOK_META[id].training || BOOK_META[id].training === 'repeat'));
            const perks = allOthers.filter(id => BOOK_META[id].readPeriod);
            const buffs = allOthers.filter(id => !BOOK_META[id].readPeriod);
            const ordered = perks.concat(buffs);
            const half = Math.ceil(ordered.length / 2);
            const pageItems = page === 2 ? ordered.slice(0, half) : ordered.slice(half);
            const repeatCls = id => memOther == null ? '' : id === MEMORIES_BOOK ? ' is-repeat' : id === memOther ? ' is-repeated' : '';
            const itemDate = id => {
                const date = dateHTML(BOOK_META[id], info(id), id === MEMORIES_BOOK);
                return `<div class="bbgl-lib-stamp"><span class="bbgl-lib-date${date ? '' : ' is-placeholder'}"${date ? '' : ' aria-hidden="true"'}>${date || '&nbsp;'}</span>${marker(id)}</div>`;
            };
            const itemHTML = id => `<div class="bbgl-lib-item${stateClass(id)}${repeatCls(id)}"${rowCopyAttrs(id)}>${itemDate(id)}<div class="bbgl-lib-name">${achEsc(BOOK_META[id].name)}</div><div class="bbgl-lib-effect">${achEsc(bookDesc(id))}</div></div>`;
            const OTHER_GROUPS = [['perks', 'One-Time Perks', perks], ['buffs', '31-Day Buffs', buffs]];
            const html = OTHER_GROUPS.map(([key, label, ids]) => {
                const items = pageItems.filter(id => ids.includes(id));
                if (!items.length) return '';
                const rowsPerCol = Math.ceil(items.length / 2);
                return `<div class="bbgl-lib-section" style="--bbgl-lib-panel-rows:${rowsPerCol}"><div class="bbgl-lib-group"${headerCopyAttrs('g' + key + page, label, items)}><span class="bbgl-lib-group-label">${label}</span></div><div class="bbgl-lib-panel"><div class="bbgl-lib-grid" style="--bbgl-lib-rows:${rowsPerCol}">${items.map(itemHTML).join('')}</div></div></div>`;
            }).join('');
            c.innerHTML = `<div class="bbgl-lib-list">${html}</div>`;
            scheduleFitLibraryCells();
            return;
        }
        // One book, centred: its date, title and effect as one tight group, then its data.
        // The title text alone is centred; its ✓ / In progress marker hangs off its end (see .bbgl-lib-title).
        const bookHTML = (cls, id, attrs, type, name, mark, effect, data, date) =>
            `<div class="bbgl-lib-row${cls}"${attrs} data-type="${type}"><div class="bbgl-lib-stamp"><span class="bbgl-lib-date${date ? '' : ' is-placeholder'}"${date ? '' : ' aria-hidden="true"'}>${date || '&nbsp;'}</span>${mark}</div><div class="bbgl-lib-text"><div class="bbgl-lib-name"><span class="bbgl-lib-title"><span class="bbgl-lib-title-text">${name}</span></span></div><div class="bbgl-lib-effect">${effect}</div></div><div class="bbgl-lib-data">${data}</div></div>`;
        const row = id => {
            const b = BOOK_META[id];
            const repeated = memRow && memRow.repeats === id ? ' is-repeated' : '';
            return bookHTML(stateClass(id) + repeated, id, rowCopyAttrs(id), b.training, achEsc(b.name), marker(id), achEsc(b.short || b.effect), dataCell(b, info(id)), dateHTML(b, info(id)));
        };
        // Memories And Mammaries' own row, once read, when the book it repeated is a training book:
        // its title, with the repeated book's effect measured over Memories' own period. It goes at the
        // bottom of the section holding the book it repeated and takes that book's format throughout:
        // its data, its date style, its read state and marker, and its copy text. A repeated readPeriod
        // book (a stat book) is still "being read" until Memories' period ends, when it pays out.
        let memHTML = '',
            memType = null,
            memBlock = '';
        if (memRow && GROUPS.some(([type]) => type === BOOK_META[memRow.repeats].training)) {
            const mem = BOOK_META[MEMORIES_BOOK],
                rep = BOOK_META[memRow.repeats];
            const memD = Object.assign({}, memRow, { state: rep.readPeriod && memRow.end > nowTs ? 'reading' : 'read' });
            const memMark = inProgress(rep, memD) ? PROGRESS_MARK : READ_MARK;
            memBlock = copyBlock(mem.name, rep, memD, rep.name);
            copyMap.bMem = libWrap(groupOf(rep), memBlock);
            memHTML = bookHTML(` is-${memD.state} is-repeat`, MEMORIES_BOOK, ' data-lib-copy="bMem"', rep.training, achEsc(mem.name), memMark, 'Repeated ' + achEsc(rep.name), dataCell(rep, memD), dateHTML(rep, memD));
            memType = rep.training;
        }
        // One bordered section per group: the group label runs up a spine on its left, beside the group's
        // books. Single-stat books share a two-column grid that takes one row's share of the height per
        // grid row; every other book, and a Memories row, gets a full-width row. Each section is weighted
        // by its row count so every row on the page keeps an equal share of the height.
        const html = GROUPS.map(([type, label]) => {
            // Single-stat books follow the ledger's stat order (Str, Def, Spd, Dex), left to right then
            // top to bottom; item-id order puts Speed before Defense for the stat books.
            const statRank = id => BOOK_META[id].stat ? STAT_KEYS.indexOf(BOOK_META[id].stat) : STAT_KEYS.length;
            const ids = TRAINING_BOOKS.filter(id => BOOK_META[id].training === type).sort((x, y) => statRank(x) - statRank(y));
            if (!ids.length) return '';
            const paired = ids.filter(id => BOOK_META[id].stat),
                single = ids.filter(id => !BOOK_META[id].stat),
                pairRows = Math.ceil(paired.length / 2),
                mem = memType === type ? memHTML : '';
            const pairs = paired.length ? `<div class="bbgl-lib-pairs" style="--bbgl-lib-pair-rows:${pairRows}">${paired.map(id => row(id)).join('')}</div>` : '';
            return `<div class="bbgl-lib-section" style="--bbgl-lib-panel-rows:${pairRows + single.length + (mem ? 1 : 0)}"><div class="bbgl-lib-group" data-type="${type}"${headerCopyAttrs('g' + type, label, ids, mem ? ['bMem', memBlock] : null)}><span class="bbgl-lib-group-label">${label}</span></div><div class="bbgl-lib-panel">${pairs}${single.map(id => row(id)).join('')}${mem}</div></div>`;
        }).join('');
        c.innerHTML = `<div class="bbgl-lib-list">${html}</div>`;
        scheduleFitLibraryCells();
        if (!runtime._libFitObserver && window.ResizeObserver) {
            runtime._libFitObserver = new ResizeObserver(scheduleFitLibraryCells);
            runtime._libFitObserver.observe(c);
        }
    }

    // Several triggers can land in one frame (the render itself, ResizeObserver deliveries); they
    // share a single fit pass.
    function scheduleFitLibraryCells() {
        if (runtime._libFitRaf) return;
        runtime._libFitRaf = window.requestAnimationFrame(() => {
            runtime._libFitRaf = null;
            fitLibraryCells();
        });
    }

    // Multi-cell groups keep full numbers unless they don't fit their column with a little room to
    // spare; then they switch to abbreviated numbers and short labels.
    // Each step resets, then measures every element, then writes every result, so a step costs one
    // layout instead of one per element (the elements within a step don't affect each other's size).
    function fitLibraryCells() {
        Perf.wrap('fitLibraryCells', fitLibraryCellsBody);
    }

    function fitLibraryCellsBody() {
        const c = dom.libraryContainer;
        if (!c) return;
        // A group label that's longer than its spine is tall shrinks to fit.
        const labels = Array.from(c.querySelectorAll('.bbgl-lib-group-label'));
        labels.forEach(l => { l.style.fontSize = ''; });
        labels.map(l => {
            const room = l.parentElement.clientHeight, need = l.scrollHeight;
            return room > 0 && need > room ? (parseFloat(getComputedStyle(l).fontSize) * room / need).toFixed(2) + 'px' : null;
        }).forEach((fs, i) => { if (fs) labels[i].style.fontSize = fs; });
        // Other Books: an entry with a date reserves the height of its stamp's letters (~.75em, not the
        // whole line box) so its title and effect centre in the space under it.
        const items = Array.from(c.querySelectorAll('.bbgl-lib-item'));
        items.forEach(it => {
            it.classList.remove('is-stamp-offset');
            it.style.removeProperty('--bbgl-lib-date-h');
        });
        items.map(it => {
            const date = it.querySelector('.bbgl-lib-date');
            if (!date || date.classList.contains('is-placeholder') || !date.offsetWidth) return null;
            return (parseFloat(getComputedStyle(date).fontSize) * .75).toFixed(2) + 'px';
        }).forEach((h, i) => {
            if (h == null) return;
            items[i].classList.add('is-stamp-offset');
            items[i].style.setProperty('--bbgl-lib-date-h', h);
        });
        // Stat labels, decided for the whole page so every card matches: full labels beside their
        // numbers; if any card runs out of room, every label abbreviates; if a wide card still doesn't
        // fit, every wide card's labels stack under their numbers. A wide strip gives each stat an equal
        // share, so it fits only if its widest cell fits a share. Measured with the strips collapsed to
        // their natural widths (.is-measure), so the decision doesn't feed back on itself.
        const groups = Array.from(c.querySelectorAll('.bbgl-lib-cells.is-multi'));
        const singles = Array.from(c.querySelectorAll('.bbgl-lib-cells:not(.is-multi):not(.is-placeholder)'));
        c.classList.remove('is-abbr', 'is-stack');
        groups.forEach(g => g.classList.add('is-measure'));
        const SLACK = 8;
        const over = g => {
            const box = g.closest('.bbgl-lib-data');
            if (!box || !g.children.length) return false;
            let widest = 0;
            for (const cell of g.children) widest = Math.max(widest, cell.offsetWidth);
            return widest * g.children.length + SLACK > box.clientWidth;
        };
        const singleOver = g => {
            const box = g.closest('.bbgl-lib-data');
            return !!box && g.scrollWidth > box.clientWidth;
        };
        const compact = dom.panel && dom.panel.classList.contains('bbgl-compact');
        if (compact) setNumStep(c, 'tight');
        else {
            setNumStep(c, 'wide');
            if (groups.some(over) || singles.some(singleOver)) c.classList.add('is-abbr');
            if (groups.some(over)) c.classList.add('is-stack');
            fitNumStep(c, 'wide', () => !groups.some(over) && !singles.some(singleOver) && numsFit(c));
        }
        groups.forEach(g => g.classList.remove('is-measure'));
        fitLibraryPairCards(c);
    }

    // Expanded's two-across cards keep full-size type (CSS sizes them by height alone) while the
    // space beside their text shrinks; once that reaches PAD a side, the titles scale down, and the
    // stats (STAT_SHARE) and date (DATE_SHARE) ease down by a share of the titles' shrink so the card
    // stays balanced. One scale per kind for the whole page, so the cards stay matched.
    const LIB_PAIR_FIT = { PAD: 5, TITLE_MIN: .6, STAT_SHARE: .5, DATE_SHARE: .25 };
    function fitLibraryPairCards(c) {
        const rows = Array.from(c.querySelectorAll('.bbgl-lib-pairs > .bbgl-lib-row'));
        const parts = rows.map(r => ({
            r,
            title: r.querySelector('.bbgl-lib-title-text'),
            mark: r.querySelector('.bbgl-lib-name .bbgl-lib-check, .bbgl-lib-name .bbgl-lib-reading')
        }));
        c.style.removeProperty('--bbgl-lib-tk');
        c.style.removeProperty('--bbgl-lib-sk');
        c.style.removeProperty('--bbgl-lib-dk');
        if (!dom.panel || !dom.panel.classList.contains('bbgl-expanded') || dom.panel.classList.contains('bbgl-mode-page') || !rows.length) return;
        const { PAD, TITLE_MIN, STAT_SHARE, DATE_SHARE } = LIB_PAIR_FIT;
        // A title sits centred with its marker hanging off one side, so it needs the marker's width on both.
        let tk = 1;
        parts.forEach(p => {
            const room = p.r.clientWidth - 2 * PAD;
            if (!p.title || !(room > 0)) return;
            const markW = p.mark ? p.mark.getBoundingClientRect().width + (parseFloat(getComputedStyle(p.mark).marginLeft) || 0) : 0;
            const need = p.title.scrollWidth + 2 * markW;
            if (need > room) tk = Math.min(tk, room / need);
        });
        tk = Math.max(TITLE_MIN, tk);
        if (tk < .999) {
            c.style.setProperty('--bbgl-lib-tk', tk.toFixed(3));
            c.style.setProperty('--bbgl-lib-sk', (1 - (1 - tk) * STAT_SHARE).toFixed(3));
            c.style.setProperty('--bbgl-lib-dk', (1 - (1 - tk) * DATE_SHARE).toFixed(3));
        }
    }

    // Expanded's width varies while the top panel's height stays fixed, so a narrow panel has
    // spare height; page mode's steps give its stat pages more height than their sizes use. The
    // Ledger pages start from their largest sizes (the --bbgl-fit-k rules in CSS) and give ground
    // in order: four-column grids may drop to two, gaps tighten, and only then does the text scale
    // down, just enough that no label is cut off and nothing overflows. Spare height left after
    // that goes to row spacing on the stat pages. Page mode's main Ledger page keeps its own sizes.
    const LEDGER_FIT = {
        K_MIN: .7,
        K_MIN_PAGE: .6,
        CGAP: [3, 8],
        VGAP: [8, 15],
        PAD: 3,
        PAD_MAX: 9,
        PAD_MAX_PAGE: 12,
        // Extra room page 0 keeps beside its widest figure in expanded, so it steps down a little early.
        MAIN_SLACK: 6,
        // Extra room the numbers keep in expanded before the page drops a number step.
        NUM_SLACK: 8,
        LABEL_EARLY: 8,
        // Stat pages: the least gap between a grid section's title and its first stat label before
        // the title shrinks, and how far it may shrink.
        TITLE_GAP: 8,
        TITLE_MIN: .7
    };

    function scheduleLedgerFit() {
        if (!runtime._ledgerFitObserver && window.ResizeObserver && dom.topPanel) {
            runtime._ledgerFitObserver = new ResizeObserver(scheduleLedgerFit);
            runtime._ledgerFitObserver.observe(dom.topPanel);
            if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', scheduleLedgerFit);
        }
        if (runtime._ledgerFitRaf) return;
        runtime._ledgerFitRaf = window.requestAnimationFrame(() => {
            runtime._ledgerFitRaf = null;
            Perf.wrap('fitLedgerExpanded', fitLedgerExpanded);
        });
    }

    // One step for every number under root: if any reaches the step's start, they all abbreviate.
    function setNumStep(root, step) {
        if (!root) return;
        const els = root.querySelectorAll('.bbgl-num');
        const start = NUM_STEPS[step];
        let force = false;
        for (const el of els) {
            if (Math.abs(+el.dataset.n) >= start) { force = true; break; }
        }
        for (const el of els) {
            const t = (el.dataset.s || '') + Formatter.num(+el.dataset.n, step, +el.dataset.d || 0, force);
            if (el.textContent !== t) el.textContent = t;
        }
        root.dataset.numAbbr = force ? '1' : '';
    }

    // Every number inside its own cell. Cells centre their content and let it overflow both
    // sides, which a container's scrollWidth misses, so each number's box is checked directly.
    // Layout offsets, not client rects: the page-switch blink starts the new page at scale(0),
    // which collapses every rect and would make anything "fit".
    const NUM_CELL = '.bbgl-ach-stat-cell, .bbgl-ach-hh-cell, .ach-v-wrap, .bbgl-lib-cell, .l-top, .l-bot';
    function layoutLeft(el) {
        let x = 0;
        for (let e = el; e; e = e.offsetParent) x += e.offsetLeft;
        return x;
    }
    // slack: room each number keeps in total (half on each side) before it counts as clipped.
    function numsFit(root, slack = 0) {
        if (!root || !root.clientWidth) return true;
        const rl = layoutLeft(root), rr = rl + root.clientWidth, h = slack / 2;
        for (const el of root.querySelectorAll('.bbgl-num')) {
            if (!el.offsetWidth) continue;
            const cell = el.parentElement.closest(NUM_CELL) || el.parentElement;
            const cl = layoutLeft(cell), l = layoutLeft(el);
            if (l - h < Math.max(cl, rl) - .5 || l + el.offsetWidth + h > Math.min(cl + cell.offsetWidth, rr) + .5) return false;
        }
        return true;
    }

    // Tries start, then each smaller step, keeping the first where fits() holds (tight if none).
    function fitNumStep(root, start, fits) {
        const steps = NUM_STEP_ORDER.slice(NUM_STEP_ORDER.indexOf(start));
        for (const s of steps) {
            setNumStep(root, s);
            if (s === 'tight' || fits()) return s;
        }
        return 'tight';
    }

    // Largest value in [lo, hi] for which ok(v) holds, assuming ok is monotone (true below some
    // point). Returns lo when nothing passes.
    function fitSearch(lo, hi, ok, steps) {
        if (ok(hi)) return hi;
        let a = lo, b = hi;
        for (let i = 0; i < steps; i++) {
            const m = (a + b) / 2;
            if (ok(m)) a = m;
            else b = m;
        }
        return a;
    }

    // Main Ledger page, every mode: CSS cuts the box into four equal cells with the content centred.
    // In expanded the text scales down if the widest figure can't keep -pad either side in its cell.
    // Element widths are their text's own width (centred flex items, nowrap), whatever the cell width.
    function fitLedgerMain(lv, exp, page) {
        if (!lv) return;
        lv.style.removeProperty('--bbgl-lv-col');
        lv.classList.remove('bbgl-lv-short');
        if (!exp && !page) {
            setNumStep(lv, 'tight');
            setNumStep(dom.summaryLabel, 'tight');
            return;
        }
        if (!lv.clientWidth) return;
        const cs = getComputedStyle(lv);
        const room = lv.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        const pad = parseFloat(getComputedStyle(dom.topPanel).getPropertyValue('--bbgl-rail-pad')) || 6;
        const cap = Math.max(0, room / 4 - 2 * pad - (exp ? LEDGER_FIT.MAIN_SLACK : 0));
        const els = Array.from(lv.querySelectorAll('.l-top, .l-bot'));
        const cols = Array.from(lv.querySelectorAll('.stat-column'));
        const widest = () => els.reduce((m, el) => Math.max(m, el.offsetWidth, el.scrollWidth), 0);
        const fits = (k, slack = 0) => {
            if (exp) lv.style.setProperty('--bbgl-fit-k', k);
            return widest() <= cap - slack + .5 && cols.every(c => c.scrollHeight <= c.clientHeight + 1);
        };
        // The stat names go short (as in compact) whenever the page's numbers abbreviate, and a
        // little before: once the full names leave less than LABEL_EARLY of room.
        const step = fitNumStep(lv, page ? 'full' : 'wide', () => {
            lv.classList.remove('bbgl-lv-short');
            if (exp) lv.style.setProperty('--bbgl-fit-k', 1);
            if (lv.dataset.numAbbr === '1' || widest() > cap - LEDGER_FIT.LABEL_EARLY + .5) lv.classList.add('bbgl-lv-short');
            return fits(1, exp ? LEDGER_FIT.NUM_SLACK : 0);
        });
        setNumStep(dom.summaryLabel, step);
        if (exp) fits(fitSearch(LEDGER_FIT.K_MIN, 1, fits, 6));
    }

    function fitLedgerExpanded() {
        const p = dom.panel, tp = dom.topPanel;
        const lv = dom.ledgerView, ac = dom.ledgerStats;
        const page = !!(p && p.classList.contains('bbgl-mode-page'));
        const exp = !!(p && p.classList.contains('bbgl-expanded')) && !page;
        const on = (exp || page) && !!tp && !topPanelView(tp);
        const stats = on && tp.classList.contains('viewing-ledger-stats');
        const kMin = page ? LEDGER_FIT.K_MIN_PAGE : LEDGER_FIT.K_MIN;
        const main = !!(p && tp) && !topPanelView(tp) && !tp.classList.contains('viewing-ledger-stats');
        if (lv && !(exp && main)) lv.style.removeProperty('--bbgl-fit-k');
        if (ac && !stats) {
            ['--bbgl-fit-k', '--bbgl-fit-cgap', '--bbgl-fit-vgap', '--bbgl-ach-row-pad-v'].forEach(v => ac.style.removeProperty(v));
            ac.classList.remove('bbgl-fit-2col');
        }
        if (main) {
            fitLedgerMain(lv, exp, page);
            return;
        }
        if (ac && !exp && !page) setNumStep(ac, 'tight');
        if (!on) return;
        if (!ac || !ac.clientWidth) return;
        const set = (k, g, pad) => {
            ac.style.setProperty('--bbgl-fit-k', k);
            ac.style.setProperty('--bbgl-fit-cgap', (LEDGER_FIT.CGAP[0] + g * (LEDGER_FIT.CGAP[1] - LEDGER_FIT.CGAP[0])) + 'px');
            ac.style.setProperty('--bbgl-fit-vgap', (LEDGER_FIT.VGAP[0] + g * (LEDGER_FIT.VGAP[1] - LEDGER_FIT.VGAP[0])) + 'px');
            ac.style.setProperty('--bbgl-ach-row-pad-v', pad + 'px');
        };
        const wide = () => Array.from(ac.querySelectorAll('.ach-k')).every(el => el.scrollWidth <= el.clientWidth + .5) &&
            Array.from(ac.querySelectorAll('.bbgl-ach-cols, .bbgl-ach-col')).every(el => el.scrollWidth <= el.clientWidth + .5);
        // Measured against the children's own boxes: scrollHeight doesn't reliably count the
        // bottom padding, which is the gap this content must keep from the panel's bottom edge.
        // Layout offsets, not client rects: the panel's open animation and the page blink scale
        // the panel, which shrinks rects but not the computed padding.
        const tall = () => {
            const floor = ac.clientHeight - parseFloat(getComputedStyle(ac).paddingBottom || 0);
            let bottom = 0;
            for (const el of ac.children) {
                if (el.offsetHeight) bottom = Math.max(bottom, el.offsetTop + el.offsetHeight);
            }
            return bottom <= floor + .5;
        };
        const ok = (k, g, pad) => { set(k, g, pad); return wide() && tall(); };
        // Best text scale for the current column layout, and the widest gaps that allow it.
        const solve = () => {
            if (ok(1, 1, LEDGER_FIT.PAD)) return { k: 1, g: 1 };
            if (ok(1, 0, LEDGER_FIT.PAD)) return { k: 1, g: fitSearch(0, 1, g => ok(1, g, LEDGER_FIT.PAD), 4) };
            return { k: fitSearch(kMin, 1, k => ok(k, 0, LEDGER_FIT.PAD), 6), g: 0 };
        };
        ac.classList.remove('bbgl-fit-2col');
        fitNumStep(ac, 'mid', () => { set(1, 1, LEDGER_FIT.PAD); return wide() && numsFit(ac, exp ? LEDGER_FIT.NUM_SLACK : 0); });
        let best = solve();
        if (best.k < 1 && ac.querySelector('.bbgl-ach-cols:not([style*="grid-template-columns"])')) {
            ac.classList.add('bbgl-fit-2col');
            const two = solve();
            if (two.k > best.k + .01) best = two;
            else ac.classList.remove('bbgl-fit-2col');
        }
        const pad = fitSearch(LEDGER_FIT.PAD, page ? LEDGER_FIT.PAD_MAX_PAGE : LEDGER_FIT.PAD_MAX, v => ok(best.k, best.g, v), 5);
        set(best.k, best.g, pad);
        fitSectionTitles(ac);
    }

    // A grid section's title runs nowrap into the stat columns. Once it comes within TITLE_GAP of
    // the first stat label, the labels switch to their short names; only if it is still that close
    // does the title's type shrink, just enough to keep the gap.
    function fitSectionTitles(root) {
        const gapOf = x => layoutLeft(x.label) - (layoutLeft(x.title) + x.title.offsetWidth);
        root.querySelectorAll('.bbgl-ach-grid-header').forEach(h => {
            const x = { title: h.querySelector('.bbgl-ach-section-title'), label: h.querySelector('.ach-stat-header-txt') };
            if (!x.title || !x.label) return;
            h.classList.remove('is-short-labels');
            x.title.style.fontSize = '';
            if (!x.title.offsetWidth || gapOf(x) >= LEDGER_FIT.TITLE_GAP) return;
            h.classList.add('is-short-labels');
            const gap = gapOf(x), w = x.title.offsetWidth;
            if (gap >= LEDGER_FIT.TITLE_GAP) return;
            const k = Math.max(LEDGER_FIT.TITLE_MIN, (w + gap - LEDGER_FIT.TITLE_GAP) / w);
            x.title.style.fontSize = (parseFloat(getComputedStyle(x.title).fontSize) * k).toFixed(2) + 'px';
        });
    }

    function renderPanelContent() {
        // The Library covers the calendar; switchView() renders it once on the way out. Data
        // updates still refresh the Library itself.
        if (dom.topPanel && dom.topPanel.classList.contains('viewing-library')) {
            runtime._calendarStale = true;
            renderLibrary();
            return;
        }
        runtime._calendarStale = false;
        const s = getActiveHistory(),
            dm = DataController.getDateMap(),
            tk = Formatter.dateLogical();
        if ((s.today.startTotal > 0 || s.today.date) && !dm[tk]) dm[tk] = s.today;
        const c = dom.calContainer;
        if (!c) return;
        Perf.start('renderPanel');
        c.innerHTML = '';
        const y = calendarState.year,
            m = calendarState.month,
            yt = dom.yearTrigger;
        dom.monthTrigger.textContent = CONSTANTS.MONTHS[m];
        // On the header wrapper (holds both readers: .bbgl-header-bg, .bbgl-level-lens), not the panel
        // root, where an inherited var change restyles the entire panel.
        const hw = dom.headerBg ? dom.headerBg.parentElement : dom.panel;
        const headerImg = seasonalHeaderImg(m);
        const isSummer = headerImg === SEASONAL_HEADER_IMGS[6];
        setStyleVarIfChanged(hw, '--bbgl-header-img', `url('${headerImg}')`);
        setStyleVarIfChanged(hw, '--bbgl-header-crop-b', isSummer ? '8px' : '0px');
        setStyleVarIfChanged(hw, '--bbgl-header-pos-y', isSummer ? 'top' : 'bottom');
        yt.textContent = y;
        yt.classList.remove('disabled');
        let f = new Date(y, m, 1),
            start = f.getDay();
        if (start === -1) start = 6;
        if (userConfig.weekStartMode === 'mon') start = (start === 0) ? 6 : start - 1;
        const dim = new Date(y, m + 1, 0).getDate(),
            dipm = new Date(y, m, 0).getDate();
        let pm = m - 1,
            py = y;
        if (pm < 0) {
            pm = 11;
            py--;
        }
        let cells = [];
        for (let i = 0; i < start; i++) cells.push({
            y: py,
            m: pm,
            d: dipm - start + i + 1,
            g: true
        });
        for (let d = 1; d <= dim; d++) cells.push({
            y: y,
            m: m,
            d: d,
            g: false
        });
        let rem = 7 - (cells.length % 7);
        if (rem < 7 && rem > 0) {
            let nm = m + 1,
                ny = y;
            if (nm > 11) {
                nm = 0;
                ny++;
            }
            for (let i = 1; i <= rem; i++) cells.push({
                y: ny,
                m: nm,
                d: i,
                g: true
            });
        }
        c.style.setProperty('--total-rows', 6);
        c.style.setProperty('--bg-url', `url(${CAL_IMG_BASE}cal-grid-futr.webp)`);
        const todayStr = Formatter.dateLogical();
        // Per-render constants that renderCell() used to recompute for every one of the 42 cells:
        // dateLogical() allocates a Date and runs three TimeManager calls, getWarMarkers()'s memo
        // check costs a localStorage read plus a getActiveHistory() before it can even return the
        // cached map, and firstDate only ever needed the timeline's first entry. None of them can
        // change part-way through a synchronous render.
        const _tl = DataController.getTimeline();
        const cellCtx = {
            today: todayStr,
            warMarkers: getWarMarkers(),
            bookMarkers: getBookMarkers(),
            firstDate: _tl.length > 0 ? _tl[0].date : (s ? s.today.date : null)
        };
        Perf.start('renderPanel:cells');
        const frag = document.createDocumentFragment();
        let batch = [],
            ridx = 0;
        cells.forEach(function tickCalendarCell(z) {
            const ds = Formatter.dateISO(z.y, z.m, z.d),
                d = dm[ds] || null;
            batch.push({
                ...z,
                p: d
            });
            if (batch.length === 7) {
                const rd = document.createElement('div'),
                    last = batch[6],
                    weekEndStr = Formatter.dateISO(last.y, last.m, last.d),
                    isArch = weekEndStr < todayStr;
                rd.className = 'bbgl-row-slice' + (isArch ? ' bbgl-row-archived' : '');
                rd.style.setProperty('--row-idx', ridx);
                if (isArch) rd.style.setProperty('--bg-url', `url(${CAL_IMG_BASE}cal-grid-past.webp)`);
                let wdb = [];
                batch.forEach(function tickWeekCell(i, cIdx) {
                    renderCell(rd, i.y, i.m, i.d, i.g, ridx, cIdx, cellCtx);
                    wdb.push({
                        date: Formatter.dateISO(i.y, i.m, i.d),
                        data: i.p
                    });
                });
                // One .bbgl-week per row + its weekly bar, isolated (see .bbgl-week in CSS_STYLES) so
                // the bar's z-index and any hover layer stay inside this week.
                const wk = document.createElement('div');
                wk.className = 'bbgl-week';
                wk.appendChild(rd);
                injectWeeklyBar(wk, wdb);
                frag.appendChild(wk);
                batch = [];
                ridx++;
            }
        });
        c.appendChild(frag);
        Perf.end('renderPanel:cells');
        syncNoteTools();
        // Consume any pending persisted-selection restore (set by renderCell()/injectWeeklyBar()
        // above) now that the built cells/bars are actually attached to the live DOM — calling
        // openHistory() any earlier would leave updateCellSelection()'s querySelector unable to
        // find the target, since it'd still be sitting in the detached fragment at that point.
        if (runtime._pendingHistoryRestore) {
            const { sl, label } = runtime._pendingHistoryRestore;
            runtime._pendingHistoryRestore = null;
            openHistory(sl, label);
        }
        const tp = dom.topPanel;
        if (tp) {
            if (tp.classList.contains('viewing-graph')) GraphController.draw();
            else if (tp.classList.contains('viewing-stickers')) renderStickers();
            else if (tp.classList.contains('viewing-achievements')) {
                // Most calls here are a routine data tick (heartbeat, dev Level Up, today's exp
                // climbing) with nothing about the titles page actually different — those get the
                // cheap in-place rank-readout patch instead of achRefreshPageDom()'s full rebuild
                // (see renderRankReadoutLive()/achLiveInputsFingerprint() above). Anything that
                // really changes the page (new E, a title pick, the mode toggle, switching
                // sub-pages) already calls achRefreshPageDom()/renderAchievements() directly at its
                // own call site, which also means the fingerprint here is stale for it — falling
                // through to the real rebuild is the correct outcome, not just a safe fallback.
                const canPatchLive = runtime._achPage === 0 && runtime._achCache &&
                    achLiveInputsFingerprint() === runtime._achLiveFingerprint;
                if (!canPatchLive || !renderRankReadoutLive()) renderAchievements();
            } else if (tp.classList.contains('viewing-ledger-stats')) renderAchievements();
        }
        Perf.start('renderPanel:stats');
        if (!calendarState.selectedData) renderStats(DataController.getSlice('DAY', Formatter.dateLogical()), Formatter.dateLogical());
        else renderStats(calendarState.selectedData, calendarState.selectedLabel);
        Perf.end('renderPanel:stats');
        // Popups earned while the panel was closed have been waiting for it.
        seedRewardsSeen();
        flushRewards();
        Perf.end('renderPanel');
        // Always silent here: a real Train click's animated update is driven by the
        // bbgl:dataUpdated listener (10-section-ix-init.js), which calls updateLevelBar()
        // with the correct flag BEFORE calling this function — by the time we get here,
        // _isAnimatingLevel is already set if an animation is in flight, so this call's
        // own silent branch backs off instead of stomping it. Every other caller of
        // renderPanelContent() (panel open, settings changes, etc.) is not a live-training
        // moment and should just snap to the correct value.
        Perf.wrap('updateLevelBar', () => updateLevelBar(true));
        Perf.wrap('updateSummaryCharts', updateSummaryCharts);
    }

    // Ranked-war calendar markers. Buckets each stored war's start/end timestamp into the same
    // logical date the calendar grid uses, memoized on the raw localStorage string so it only
    // recomputes when the stored war data actually changes.
    // `raw` starts as a sentinel (false) that no localStorage value can equal — otherwise an
    // absent key (getItem -> null) would match an initial null and return the uninitialized map.
    let _warMarkerCache = { raw: false, cutoff: -1, map: {} };
    // Book post-its. A book window lands on at most two days: the day it was used and the day it
    // ended. Which start marker it gets follows `training` - the tracked books on the library's
    // first two pages; which end marker it gets follows `readPeriod`, since those pay a perk out on
    // completion while every other book's end is just its 31 days running out. Memories And
    // Mammaries takes the kind of the book it repeats, the same way its library row does. Ends in
    // the future (a buff still running) aren't events yet, so they don't get a post-it.
    // The library's first two pages are built from the `stat`/`gym`/`energy`/`happy` training
    // groups; `repeat` is not one of them, so Memories falls through to the Other Books pages. Same
    // test as the allOthers filter that renders them.
    const isTrainingBook = meta => !!meta.training && meta.training !== 'repeat';

    // Rebuilt only when the book data or day-start mode changes, or when a future end it held back
    // comes due (validUntil); every calendar render and month swipe otherwise reuses it.
    let _bookMarkerCache = null;

    function getBookMarkers() {
        const bookData = DataController.getBookData();
        const nowTs = Math.floor(Date.now() / 1000);
        const c = _bookMarkerCache;
        if (c && c.bookData === bookData && c.mode === userConfig.dayStartMode && nowTs < c.validUntil) return c.map;
        const books = (bookData || {}).books || {};
        const map = {};
        let validUntil = Infinity;
        const mark = (ts, key) => {
            if (ts == null) return;
            if (ts > nowTs) {
                validUntil = Math.min(validUntil, ts);
                return;
            }
            const ds = Formatter.dateLogical(ts * 1000);
            (map[ds] || (map[ds] = {}))[key] = true;
        };
        Object.keys(books).forEach(k => {
            const id = Number(k),
                d = books[id],
                meta = BOOK_META[id];
            if (!meta || !d || d.state === 'unread') return;
            // Memories And Mammaries has no effect of its own - it takes the one from the book read
            // before it - so it gets whichever post-its that book would have got, start and end
            // alike. Until the log says what it repeated, its own metadata stands, which lands it on
            // the perk side: `repeat` isn't one of the training groups the library's first two pages
            // are built from, so Memories is an Other Book there and should read as one here too.
            const eff = (id === MEMORIES_BOOK && d.repeats != null && BOOK_META[d.repeats]) || meta;
            mark(d.start, isTrainingBook(eff) ? 'trainStart' : 'perkStart');
            mark(d.end, eff.readPeriod ? 'perkReceived' : 'perkEnded');
        });
        _bookMarkerCache = { bookData, mode: userConfig.dayStartMode, validUntil, map };
        return map;
    }

    function getWarMarkers() {
        const raw = localStorage.getItem(KEYS.WARS_DATA);
        const meta = getActiveHistory().meta;
        const cutoff = meta && meta.logStartDate ? meta.logStartDate : 0;
        if (raw === _warMarkerCache.raw && cutoff === _warMarkerCache.cutoff) return _warMarkerCache.map || {};
        const factionHistory = getFactionHistory();
        const map = {};
        if (raw) {
            try {
                const wars = JSON.parse(raw);
                Object.values(wars).forEach(w => {
                    if (!w || !w.war || !w.war.end) return;
                    if (w.war.end < cutoff) return;
                    if (!wasInFactionDuringWar(factionHistory, w.factionId, w.war.end)) return;
                    if (w.war.start && w.war.start >= cutoff) {
                        const ds = Formatter.dateLogical(w.war.start * 1000);
                        (map[ds] = map[ds] || {}).warStart = true;
                    }
                    const ds = Formatter.dateLogical(w.war.end * 1000);
                    const entry = (map[ds] = map[ds] || {});
                    if (w.outcome === 'won') entry.warWon = true;
                    else if (w.outcome === 'lost') entry.warLost = true;
                    else entry.warEnd = true;
                });
            } catch (e) { /* malformed war data — no markers */ }
        }
        _warMarkerCache = { raw, cutoff, map };
        return map;
    }

    // `ctx` carries the per-render constants hoisted out of this function by renderPanelContent()
    // (see there) — single call site, so the extra parameter stays contained.
    // Event post-it stack geometry, in % of the day cell. These pair with .bbgl-event-post-it in
    // 04-section-iii-styles.js, which is 70% tall. POST_IT_TOP is where a lone post-it sits. Any
    // stack of two or more puts its first post-it at POST_IT_CEIL and its last at POST_IT_FLOOR,
    // with the rest spread evenly between; the count only changes the spacing. Both bound the TOPS:
    // POST_IT_FLOOR keeps the last post-it's bottom edge inside the cell (29 + 70 = 99).
    // POST_IT_TOP includes the cell's 2% --bbgl-cell-lift (a lone post-it used to sit at 15).
    const POST_IT_TOP = 13,
        POST_IT_CEIL = 7,
        POST_IT_FLOOR = 29;

    // Every calendar shine's gradient rides an inner band moved by transform (see .jewel-shine-band,
    // .sticker-shine-band), so it's drawn once and slid instead of repainted each frame.
    function addShineBand(shine, cls, gradient) {
        const band = document.createElement('div');
        band.className = cls;
        if (gradient) band.style.backgroundImage = gradient;
        shine.appendChild(band);
    }

    // Custom notes. Every note goes through the one editor: tapping the header note opens it on
    // today, dragging the note onto a day opens it on that day, and its month/day/year dropdowns
    // can move it anywhere. The clear button engages a mode where clicking a day with a note
    // removes it. One note per day; saving onto a day that has one replaces it.
    // NOTE_MAX_CHARS is only a backstop: the editor also refuses text that overflows the paper.
    const NOTE_MAX_CHARS = 35;

    function buildNotePaper(cls, text, fit = false) {
        const p = document.createElement('div'),
            t = document.createElement('div'),
            s = document.createElement('span');
        p.className = 'bbgl-note-paper ' + cls;
        t.className = 'bbgl-note-text';
        s.textContent = text;
        t.appendChild(s);
        p.appendChild(t);
        if (fit) applyNoteFit(s);
        return p;
    }

    // A note's lettering is as large as the paper allows: the biggest size at which it fits without
    // breaking a word, so it only shrinks as the note fills up. Below NOTE_FS_MIN words may break
    // and anything that still overflows doesn't fit. Sizes are in the paper's container units, so
    // one measurement on a hidden reference paper serves every paper size; it's cached per text.
    const NOTE_FS_MIN = 18,
        NOTE_FS_MAX = 60,
        // Shown slightly under the measured fit, so lettering doesn't clip while the paper grows.
        NOTE_FS_SHRINK = .9;
    const noteFitCache = new Map();
    let noteMeasurePaper = null;

    function noteFit(text) {
        const cached = noteFitCache.get(text);
        if (cached) return cached;
        if (!noteMeasurePaper || !noteMeasurePaper.isConnected) {
            noteMeasurePaper = buildNotePaper('bbgl-note-measure', '');
            document.body.appendChild(noteMeasurePaper);
        }
        const box = noteMeasurePaper.firstChild,
            span = box.firstChild;
        span.textContent = text;
        const fitsAt = (fs, anywhere) => {
            span.style.fontSize = fs + 'cqw';
            span.style.overflowWrap = anywhere ? 'anywhere' : 'normal';
            return span.scrollWidth <= box.clientWidth + .5 && span.offsetHeight <= box.clientHeight + .5;
        };
        let fit;
        if (fitsAt(NOTE_FS_MIN, false)) {
            let lo = NOTE_FS_MIN,
                hi = NOTE_FS_MAX;
            if (fitsAt(hi, false)) lo = hi;
            else for (let i = 0; i < 8; i++) {
                const mid = (lo + hi) / 2;
                if (fitsAt(mid, false)) lo = mid;
                else hi = mid;
            }
            fit = { size: Math.floor(lo * 10) / 10, anywhere: false, fits: true };
        } else fit = { size: NOTE_FS_MIN, anywhere: true, fits: fitsAt(NOTE_FS_MIN, true) };
        noteFitCache.set(text, fit);
        return fit;
    }

    function applyNoteFit(span) {
        const fit = noteFit(span.textContent);
        span.style.fontSize = (fit.size * NOTE_FS_SHRINK).toFixed(1) + 'cqw';
        span.style.overflowWrap = fit.anywhere ? 'anywhere' : 'normal';
        return fit;
    }

    // Measurements taken before Patrick Hand arrived used a fallback face; redo them with it.
    if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => {
        if (!noteFitCache.size) return;
        noteFitCache.clear();
        document.querySelectorAll('.bbgl-custom-note .bbgl-note-text > span, .bbgl-note-editor-preview .bbgl-note-text > span').forEach(applyNoteFit);
    });

    function buildNoteToolsHTML() {
        return `<div class="bbgl-note-tools"><div id="bbgl-note-btn" class="bbgl-note-paper bbgl-note-btn" role="button" data-tooltip="${TOOLTIPS.CUSTOM_NOTE}"><div class="bbgl-note-text"><span>Custom Note</span></div></div><div id="bbgl-note-clear-btn" class="bbgl-note-clear-btn" role="button" aria-label="Remove custom notes" data-tooltip="${TOOLTIPS.CLEAR_NOTES}">✕</div></div>`;
    }

    function monthHasNotes() {
        return !!(dom.calContainer && dom.calContainer.querySelector('.has-custom-note'));
    }

    function syncNoteTools() {
        const clearing = runtime._noteMode === 'clear',
            cb = dom.noteClearBtn;
        if (dom.panel) dom.panel.classList.toggle('bbgl-note-clearing', clearing);
        if (cb) {
            cb.classList.toggle('is-engaged', clearing);
            // Hidden when no day on the month shown (spill-over days included) carries a note.
            cb.classList.toggle('is-empty', !clearing && !monthHasNotes());
        }
    }

    function setNoteMode(mode) {
        runtime._noteMode = mode || null;
        syncNoteTools();
    }

    function releaseHeldNote(cell) {
        if (!cell.classList.contains('is-note-held')) return;
        cell.classList.remove('is-note-held');
        if (runtime._heldNoteDate === cell.dataset.date) runtime._heldNoteDate = null;
    }

    function noteCellAt(el) {
        const cell = el && el.closest ? el.closest('.bbgl-day-cell') : null;
        return cell && dom.calContainer && dom.calContainer.contains(cell) && !cell.classList.contains('empty') ? cell : null;
    }

    function closeNoteEditor() {
        const m = document.getElementById('bbgl-note-editor');
        if (m && m.parentNode) m.parentNode.removeChild(m);
    }

    // ds is the day the editor opens on; with none it opens on today.
    // A plain tap on the note button dates the note from the current selection: the day itself, a
    // week's first day, a month's first day, or today for a year, All-Time or no selection.
    function noteDefaultDate() {
        const l = calendarState.selectedLabel,
            sl = calendarState.selectedData;
        if (!l || !sl || l === 'All-Time' || /^\d{4}$/.test(l)) return null;
        if (/^\d{4}-\d{2}-\d{2}$/.test(l)) return l;
        const mi = CONSTANTS.MONTHS.indexOf(l);
        if (mi > -1) return Formatter.dateISO(calendarState.year, mi, 1);
        return sl.date ? getWeekKey(sl.date) : null;
    }

    function openNoteEditor(ds) {
        closeNoteEditor();
        const today = Formatter.dateLogical();
        let [selY, selM, selD] = (ds || today).split('-').map(Number);
        // Years run from the log's first day to next year, stretched to take in the opening day.
        const tl = DataController.getTimeline(),
            thisYear = Number(today.slice(0, 4)),
            firstYear = Math.min(tl.length ? Number(tl[0].date.slice(0, 4)) : thisYear, selY),
            lastYear = Math.max(thisYear + 1, selY);
        const yearOpts = [];
        for (let yy = firstYear; yy <= lastYear; yy++) yearOpts.push(`<option value="${yy}">${yy}</option>`);
        const monthOpts = CONSTANTS.MONTHS.map((mn, i) => `<option value="${i + 1}">${mn}</option>`).join('');
        const dateRow = `<div class="bbgl-note-editor-date"><select id="bbgl-note-month" class="bbgl-native-select">${monthOpts}</select><select id="bbgl-note-day" class="bbgl-native-select"></select><select id="bbgl-note-year" class="bbgl-native-select">${yearOpts.join('')}</select></div>`;
        const body = `<div class="bbgl-note-editor-preview-slot"></div><textarea id="bbgl-note-input" maxlength="${NOTE_MAX_CHARS}" placeholder="Write a note..." spellcheck="false"></textarea><div class="bbgl-note-editor-meta"><span class="bbgl-note-editor-msg"></span><span id="bbgl-note-count"></span></div>${dateRow}<div style="display:flex; gap:0; margin:0 0 2px;">${buildButton('bbgl-note-left-btn', 'CANCEL', '', 'flex:1; border-radius:4px 0 0 4px; margin:0;')}${buildButton('bbgl-note-save-btn', 'SAVE', 'purple', 'flex:1; border-radius:0 4px 4px 0; margin:0;')}</div>`;
        document.body.insertAdjacentHTML('beforeend', `<div class="bbgl-modal-overlay bbgl-note-editor" id="bbgl-note-editor"><div class="bbgl-modal-window"><div class="close-settings-btn bbgl-close-x" id="bbgl-note-close" title="Close">${ICONS.CLOSE}</div>${buildSection('Custom Note', body, 'margin-bottom:4px;')}</div></div>`);
        const modal = document.getElementById('bbgl-note-editor');
        if (!modal) return;
        const preview = buildNotePaper('bbgl-note-editor-preview', ''),
            box = preview.firstChild,
            span = box.firstChild,
            input = modal.querySelector('#bbgl-note-input'),
            count = modal.querySelector('#bbgl-note-count'),
            msg = modal.querySelector('.bbgl-note-editor-msg'),
            leftBtn = modal.querySelector('#bbgl-note-left-btn'),
            selMonth = modal.querySelector('#bbgl-note-month'),
            selDay = modal.querySelector('#bbgl-note-day'),
            selYear = modal.querySelector('#bbgl-note-year');
        modal.querySelector('.bbgl-note-editor-preview-slot').replaceWith(preview);
        const selectedDs = () => Formatter.dateISO(selY, selM - 1, selD);
        // `loaded` is what the selected day already held when the editor last read it. Until the
        // text is edited, changing the date swaps in that day's note; once edited, the text stays
        // and a note already on the new day is flagged as about to be replaced.
        let loaded = '',
            good = '',
            isFull = false;
        const showMsg = () => {
            const replacing = DataController.getCustomNote(selectedDs()) != null && input.value !== loaded;
            msg.textContent = isFull ? 'Note is full' : replacing ? "Replaces this day's note" : '';
            msg.classList.toggle('is-warn', isFull);
        };
        // The preview is the calendar note scaled up, so text that overflows it would overflow the
        // day cell too. Anything that doesn't fit is rolled back to the last text that did.
        const fits = () => applyNoteFit(span).fits;
        const refresh = () => {
            span.textContent = input.value;
            if (fits()) {
                good = input.value;
                isFull = input.value.length >= NOTE_MAX_CHARS;
            } else {
                const caret = Math.min(input.selectionStart, good.length);
                input.value = good;
                span.textContent = good;
                applyNoteFit(span);
                input.setSelectionRange(caret, caret);
                isFull = true;
            }
            count.textContent = `${input.value.length}/${NOTE_MAX_CHARS}`;
            showMsg();
        };
        const syncDate = (fromPicker) => {
            const dim = new Date(Date.UTC(selY, selM, 0)).getUTCDate();
            if (selD > dim) selD = dim;
            if (selDay.options.length !== dim) {
                let opts = '';
                for (let i = 1; i <= dim; i++) opts += `<option value="${i}">${i}</option>`;
                selDay.innerHTML = opts;
            }
            selMonth.value = String(selM);
            selDay.value = String(selD);
            selYear.value = String(selY);
            const existing = DataController.getCustomNote(selectedDs());
            if (!fromPicker || input.value === loaded) {
                loaded = existing != null ? existing : '';
                input.value = loaded;
            } else loaded = existing != null ? existing : '';
            const hasNote = existing != null;
            leftBtn.textContent = hasNote ? 'REMOVE' : 'CANCEL';
            leftBtn.classList.toggle('is-remove', hasNote);
            refresh();
        };
        const onPick = () => {
            const wasEdited = input.value !== loaded;
            selY = Number(selYear.value);
            selM = Number(selMonth.value);
            selD = Number(selDay.value);
            // Carry an edit across the switch: syncDate only keeps the text when it differs from loaded.
            if (wasEdited) loaded = null;
            syncDate(true);
        };
        selMonth.onchange = selDay.onchange = selYear.onchange = onPick;
        const close = () => closeNoteEditor();
        const save = () => {
            const target = selectedDs();
            if (!DataController.setCustomNote(target, input.value.trim())) {
                close();
                return;
            }
            runtime._heldNoteDate = target;
            close();
            renderPanelContent();
        };
        input.oninput = refresh;
        // Torn binds its own keys on the page; nothing typed here should reach them.
        modal.addEventListener('keydown', (e) => {
            e.stopPropagation();
            if (e.key === 'Escape') close();
            else if (e.key === 'Enter' && !e.shiftKey && e.target === input) {
                e.preventDefault();
                save();
            }
        });
        modal.querySelector('#bbgl-note-close').onclick = close;
        modal.onclick = (e) => { if (e.target === modal) close(); };
        modal.querySelector('#bbgl-note-save-btn').onclick = save;
        leftBtn.onclick = () => {
            if (leftBtn.classList.contains('is-remove')) {
                DataController.removeCustomNote(selectedDs());
                renderPanelContent();
            }
            close();
        };
        // Patrick Hand may still be loading on the first open; measure with the real face.
        const start = () => {
            syncDate(false);
            input.focus();
            input.setSelectionRange(input.value.length, input.value.length);
        };
        if (document.fonts && document.fonts.load) document.fonts.load("18px 'Patrick Hand'").then(start, start);
        else start();
    }

    function bindNoteTools(root) {
        const nb = root.querySelector('#bbgl-note-btn'),
            cb = root.querySelector('#bbgl-note-clear-btn'),
            cal = dom.calContainer;
        if (!nb || !cb || !cal) return;
        dom.noteBtn = nb;
        dom.noteClearBtn = cb;
        cb.onclick = (e) => {
            e.stopPropagation();
            setNoteMode(runtime._noteMode === 'clear' ? null : 'clear');
        };
        // Pointer events cover mouse and touch alike. A press that travels becomes a drag with a
        // ghost note under the pointer; one that doesn't is a tap that opens the editor on today.
        let drag = null;
        const endDrag = () => {
            if (!drag) return;
            if (drag.ghost) drag.ghost.remove();
            if (drag.target) drag.target.classList.remove('is-note-target');
            nb.classList.remove('is-dragging');
            drag = null;
        };
        nb.addEventListener('pointerdown', (e) => {
            if (e.button !== 0) return;
            e.preventDefault();
            endDrag();
            drag = { id: e.pointerId, x: e.clientX, y: e.clientY, ghost: null, target: null };
            try { nb.setPointerCapture(e.pointerId); } catch (err) { /* capture is best-effort */ }
        });
        nb.addEventListener('pointermove', (e) => {
            if (!drag || e.pointerId !== drag.id) return;
            if (!drag.ghost) {
                if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
                const size = nb.getBoundingClientRect().width;
                drag.ghost = buildNotePaper('bbgl-note-ghost', 'Custom Note');
                drag.ghost.style.width = drag.ghost.style.height = size + 'px';
                document.body.appendChild(drag.ghost);
                nb.classList.add('is-dragging');
                TooltipController.hide();
            }
            drag.ghost.style.left = e.clientX + 'px';
            drag.ghost.style.top = e.clientY + 'px';
            const cell = noteCellAt(document.elementFromPoint(e.clientX, e.clientY));
            if (cell !== drag.target) {
                if (drag.target) drag.target.classList.remove('is-note-target');
                if (cell) cell.classList.add('is-note-target');
                drag.target = cell;
            }
        });
        nb.addEventListener('pointerup', (e) => {
            if (!drag || e.pointerId !== drag.id) return;
            const wasDrag = !!drag.ghost,
                cell = drag.target;
            endDrag();
            if (wasDrag && !cell) return;
            setNoteMode(null);
            TooltipController.hide();
            openNoteEditor(wasDrag ? cell.dataset.date : noteDefaultDate());
        });
        nb.addEventListener('pointercancel', endDrag);
        syncNoteTools();
        // The calendar container and document outlive a rebuilt header, so these bind once.
        if (cal._bbglNotesBound) return;
        cal._bbglNotesBound = true;
        // Capture phase, so clearing mode gets the day click before the cell's own handler.
        cal.addEventListener('click', (e) => {
            if (runtime._noteMode !== 'clear') return;
            const cell = noteCellAt(e.target);
            if (!cell || !cell.classList.contains('has-custom-note')) return;
            e.stopPropagation();
            DataController.removeCustomNote(cell.dataset.date);
            const note = cell.querySelector('.bbgl-custom-note');
            if (note) note.remove();
            cell.classList.remove('has-custom-note', 'has-note-over-stack', 'is-note-held');
            cell.style.removeProperty('--pi-clear-offset');
            if (!monthHasNotes()) setNoteMode(null);
        }, true);
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && runtime._noteMode && !document.getElementById('bbgl-note-editor')) setNoteMode(null);
        });
    }

    function renderCell(cont, y, m, d, g, rIdx, cIdx, ctx) {
        const ds = Formatter.dateISO(y, m, d),
            sl = DataController.getSlice('DAY', ds),
            isFlipped = cont.classList.contains('bbgl-row-archived'),
            cell = document.createElement('div');
        cell.className = 'bbgl-day-cell' + (isFlipped ? ' is-archived' : '') + (g ? ' ghost-cell' : '');
        cell.dataset.date = ds;
        // .jewel-shine / .jewel-shine-over / .sticker-shine are opacity:0 at rest and only ever
        // shown via the .shimmer-active/.is-viewing CSS combinators (see CSS_STYLES), so eagerly
        // building them for every decorated cell cost a resting mix-blend-mode compositing layer
        // with nothing to show for it. buildShine lazily creates them (once, idempotent) the
        // first time this cell actually needs to show them; every path that can grant a cell
        // .shimmer-active/.is-viewing (this cell's own mouseenter, updateCellSelection, and the
        // touch-scrub tooltip handler in 10-section-ix-init.js) calls cell._buildShine. No
        // teardown is needed — month navigation rebuilds the whole grid via innerHTML anyway.
        let buildShine = null;
        // Hover effects wait for hover intent (bindHoverIntent, 03-section-ii-utils.js):
        // .is-hover-intent stands in for :hover in the cell's CSS (post-it peel, day-number
        // highlight), and the shine starts at the same moment — so a fast sweep across the grid
        // starts none of it.
        bindHoverIntent(cell, () => {
            cell.classList.add('is-hover-intent');
            if (userConfig.animations) {
                cell.classList.add('shimmer-active');
                if (buildShine) buildShine();
            }
        }, () => {
            cell.classList.remove('is-hover-intent');
            if (!cell.classList.contains('is-viewing')) cell.classList.remove('shimmer-active');
            releaseHeldNote(cell);
        });
        const isToday = (ds === ctx.today);
        if (isFlipped && sl.meta.tier > 0) {
            // The tier's grid is painted by .has-tier-bg::before (04-section-iii-styles.js), not the
            // cell's own background, so a tier can carry a filter without it reaching the stickers,
            // jewels and numbers inside the cell. This only says which grid and which slice of it.
            let tier = 'green', url = `url(${CAL_IMG_BASE}cal-grid-grn.jpg)`;
            if (sl.meta.tier === 2) { tier = 'gold'; url = `url(${CAL_IMG_BASE}cal-grid-gold.jpg)`; }
            else if (sl.meta.tier === 3) { tier = 'diamond'; url = `url(${CAL_IMG_BASE}cal-grid-dmnd.webp)`; }
            cell.classList.add('has-tier-bg', `tier-bg-${tier}`);
            cell.style.setProperty('--tier-bg', url);
            cell.style.setProperty('--tier-bg-pos', `${(cIdx * (100 / 6)).toFixed(4)}% ${(rIdx * (100 / 5)).toFixed(4)}%`);
        }
        if (!isFlipped && sl.meta.tier > 0) {
            const wrap = document.createElement('div'),
                img = document.createElement('img');
            let tType = 'green',
                url = `${CAL_IMG_BASE}rwrd-grn.webp`;
            if (sl.meta.tier === 2) {
                tType = 'gold';
                url = `${CAL_IMG_BASE}rwrd-gold2.webp`;
            } else if (sl.meta.tier === 3) {
                tType = 'diamond';
                url = `${CAL_IMG_BASE}rwrd-dmnd.webp`;
            }
            wrap.className = `jewel-wrapper jewel-type-${tType}`;
            img.className = 'jewel-asset';
            img.src = url;
            wrap.appendChild(img);
            cell.appendChild(wrap);
            cell.classList.add('is-plate');
            buildShine = () => {
                if (wrap.querySelector('.jewel-shine')) return;
                const sh = document.createElement('div');
                sh.className = 'jewel-shine';
                sh.style.maskImage = `url("${url}")`;
                sh.style.webkitMaskImage = `url("${url}")`;
                addShineBand(sh, 'jewel-shine-band');
                if (sl.meta.tier === 2) {
                    wrap.appendChild(sh);
                } else {
                    wrap.insertBefore(sh, img);
                    const so = document.createElement('div');
                    so.className = 'jewel-shine-over';
                    so.style.setProperty('--jewel-mask', `url("${url}")`);
                    addShineBand(so, 'jewel-shine-band');
                    wrap.appendChild(so);
                }
            };
        }
        const ns = document.createElement('span');
        ns.className = 'day-num';
        ns.innerText = d;
        cell.appendChild(ns);
        const stickerItem = isFlipped && sl.meta.tier > 0 ? DataController.getStickerMap().get(ds) : null;
        // An uncleared newly-awarded sticker gets its own post-it over the event stack. It clears when
        // the day is clicked rather than on hover, and holds the stack beneath it in place until then.
        const devNewNote = !!stickerItem && runtime.devMode && runtime._devNewNoteDate === ds;
        const hasNewNote = devNewNote || (!!stickerItem && !!DataController._cache.featuredDays &&
            DataController._cache.featuredDays.has(ds) && !DataController.isStickerCleared(stickerItem.id));
        let clearNewNote = null;
        const noteText = DataController.getCustomNote(ds),
            hasCustomNote = noteText != null;
        // Sits under a new-sticker note but over everything else, so it leaves first and the event
        // stack waits one step (--pi-clear-offset) behind it.
        // stackSlot: with exactly one event post-it the note takes the second slot of a two-post-it
        // stack; otherwise it sits centred in the lone post-it spot. overStack: event post-its lie
        // under it, so it peels on hover (as it does over a sticker, has-sticker); otherwise it stays.
        const appendCustomNote = (stackSlot = null, overStack = false) => {
            if (!hasCustomNote) return;
            const note = buildNotePaper('bbgl-custom-note', noteText, true);
            if (stackSlot != null) note.style.top = `calc(var(--pi-base) + ${stackSlot} * var(--pi-step))`;
            cell.appendChild(note);
            cell.classList.add('has-custom-note');
            if (overStack) cell.classList.add('has-note-over-stack');
            cell.style.setProperty('--pi-clear-offset', '0.4s');
            if (runtime._heldNoteDate === ds) cell.classList.add('is-note-held');
        };
        if (isFlipped) {
            const wm = ctx.warMarkers[ds];
            const eventImgs = [];
            if ((sl.lsdODs || 0) > 0) eventImgs.push(CAL_IMG_BASE + 'lsod.webp');
            if ((sl.xanaxODs || 0) > 0) eventImgs.push(CAL_IMG_BASE + 'xanx-od.webp');
            if ((sl.exODs || 0) > 0) eventImgs.push(CAL_IMG_BASE + 'x-od.webp');
            if (wm && wm.warStart) eventImgs.push(CAL_IMG_BASE + 'wr-strt.webp');
            if (wm && wm.warWon) eventImgs.push(CAL_IMG_BASE + 'wr-wn.webp');
            if (wm && wm.warLost) eventImgs.push(CAL_IMG_BASE + 'war-lst.webp');
            const bm = ctx.bookMarkers[ds];
            if (bm) {
                if (bm.trainStart) eventImgs.push(CAL_IMG_BASE + 'trnbk-strt.webp');
                if (bm.perkStart) eventImgs.push(CAL_IMG_BASE + 'prkbk-strt.webp');
                if (bm.perkEnded) eventImgs.push(CAL_IMG_BASE + 'bkprk-end.webp');
                if (bm.perkReceived) eventImgs.push(CAL_IMG_BASE + 'bkprk-rec.webp');
            }
            if (runtime.devMode && runtime._devPostItStackDate === ds) {
                ['lsod.webp', 'wr-strt.webp', 'trnbk-strt.webp'].forEach(f => {
                    if (!eventImgs.includes(CAL_IMG_BASE + f)) eventImgs.push(CAL_IMG_BASE + f);
                });
            }
            // A custom note counts as a slot in the stack, so the event post-its spread as if it were
            // one of them. With one event post-it it takes the second slot itself; with more it
            // stays centred over them.
            const nEvents = eventImgs.length,
                nSlots = nEvents + (hasCustomNote && nEvents ? 1 : 0),
                piStep = nSlots > 1 ? (POST_IT_FLOOR - POST_IT_CEIL) / (nSlots - 1) : 0,
                piBase = nSlots > 1 ? POST_IT_CEIL : POST_IT_TOP;
            cell.style.setProperty('--pi-base', piBase.toFixed(4) + '%');
            cell.style.setProperty('--pi-step', piStep.toFixed(4) + '%');
            eventImgs.forEach((url, i) => {
                const ep = document.createElement('div');
                ep.className = 'bbgl-event-post-it' + (eventImgs.length > 1 && i === eventImgs.length - 1 ? ' bbgl-event-post-it-top' : '');
                ep.style.backgroundImage = `url('${url}')`;
                ep.style.setProperty('--ei', i);
                ep.style.setProperty('--stack-total', eventImgs.length);
                cell.appendChild(ep);
            });
            appendCustomNote(nEvents === 1 ? 1 : null, nEvents > 0);
            if (hasNewNote) {
                // Always sits in the lone-post-it spot, centred over whatever stack is beneath it.
                const np = document.createElement('div');
                np.className = 'bbgl-event-post-it bbgl-new-sticker-note';
                np.style.backgroundImage = `url('${ASSETS.NEW_STICKER_FRAME}')`;
                np.style.setProperty('--pi-base', POST_IT_TOP + '%');
                np.style.setProperty('--pi-step', '0%');
                np.style.setProperty('--ei', 0);
                np.style.setProperty('--stack-total', 1);
                np.style.setProperty('--pi-clear-offset', '0s');
                cell.classList.add('has-new-note');
                cell.appendChild(np);
                clearNewNote = () => {
                    clearNewNote = null;
                    np.classList.add('is-cleared');
                    cell.style.setProperty('--pi-clear-offset', hasCustomNote ? '0.8s' : '0.4s');
                    cell.style.setProperty('--pi-note-offset', '0.4s');
                    cell.classList.remove('has-new-note');
                    if (devNewNote) runtime._devNewNoteDate = null;
                    else DataController.markStickerCleared(stickerItem.id);
                    setTimeout(() => np.remove(), 250);
                };
            }
        } else appendCustomNote();
        if (stickerItem) {
            const item = stickerItem;
            const uid = Math.floor(new Date(Date.UTC(y, m, d)).getTime() / 86400000);
            const sw = document.createElement('div'),
                si = document.createElement('img');
            sw.className = 'sticker-wrapper' + (sl.meta.tier === 3 ? ' sticker-tier-diamond' : '');
            sw.style.setProperty('--rot', `${(uid * 17) % 21 - 10}deg`);
            si.src = item.thumbUrl;
            si.className = 'cell-sticker-deco';
            sw.appendChild(si);
            cell.appendChild(sw);
            // Stands in for :has(.sticker-wrapper) in the post-it peel CSS: a plain class check is far
            // cheaper for the browser to re-evaluate on every hover change than a :has() lookup.
            cell.classList.add('has-sticker');
            buildShine = () => {
                if (sw.querySelector('.sticker-shine')) return;
                const ss = document.createElement('div');
                ss.className = 'sticker-shine';
                ss.style.webkitMaskImage = `url("${item.thumbUrl}")`;
                ss.style.maskImage = `url("${item.thumbUrl}")`;
                let grad = `linear-gradient(115deg,rgba(0,200,150,0.55) 0%,rgba(0,255,180,0.65) 20%,rgba(0,255,255,0.7) 35%,rgba(255,255,255,0.75) 50%,rgba(255,0,255,0.85) 65%,rgba(0,150,255,0.9) 80%,rgba(0,200,150,0.85) 100%)`;
                if (sl.meta.tier === 2) grad = `linear-gradient(115deg,rgba(184,134,11,0.7) 0%,rgba(212,175,55,0.85) 11%,rgba(255,255,240,1.0) 13%,rgba(212,175,55,0.8) 15%,rgba(0,255,255,0.7) 35%,rgba(255,0,255,0.85) 65%,rgba(0,150,255,0.9) 80%,rgba(184,134,11,0.85) 100%)`;
                else if (sl.meta.tier === 3) grad = `linear-gradient(115deg,rgba(0,255,255,0.85) 0%,rgba(200,100,255,0.85) 5%,rgba(255,0,255,0.85) 10%,rgba(0,150,255,0.85) 15%,rgba(0,255,255,0.75) 35%,rgba(255,0,255,0.85) 65%,rgba(0,150,255,0.9) 80%,rgba(0,255,255,0.85) 85%,rgba(200,100,255,0.85) 90%,rgba(255,0,255,0.85) 95%,rgba(0,150,255,0.85) 100%)`;
                addShineBand(ss, 'sticker-shine-band', grad);
                ss.style.mixBlendMode = "overlay";
                if (sl.meta.tier >= 2) ss.style.filter = "brightness(1.5)";
                sw.appendChild(ss);
            };
        }
        if (isToday) cell.id = `active-date-today`;
        cell._buildShine = buildShine;
        if ((calendarState.selectedLabel === ds) || (!calendarState.selectedLabel && isToday)) {
            cell.classList.add('is-viewing');
            if (buildShine) buildShine();
        }
        const isInteractive = !sl.meta.isGap || (ctx.firstDate && ds >= ctx.firstDate && ds <= ctx.today);
        if (isInteractive) {
            // Deferred until first hover/scrub. generateRichTooltip builds a ~1.5KB inline-styled
            // grid, and eagerly doing that for all 42 cells on every render produced ~60KB of
            // attribute markup to display one cell's worth at a time. The empty placeholder keeps
            // TooltipController.resolve()'s [data-tooltip-html] match intact; the thunk is
            // materialized and cached by TooltipController.htmlFor().
            cell.setAttribute('data-tooltip-html', '');
            cell._bbglTip = () => generateRichTooltip(sl);
        } else cell.setAttribute('data-tooltip', TOOLTIPS.CELL_DATE(ds));
        cell.onclick = () => {
            releaseHeldNote(cell);
            if (clearNewNote) clearNewNote();
            if (isToday) closeHistory();
            else if (isInteractive) openHistory(sl, ds);
        };
        cont.appendChild(cell);
        // Restoring a persisted selection here would call openHistory() -> updateCellSelection(),
        // which queries dom.calContainer for the matching element — but `cell` is still sitting in
        // an unattached fragment at this point (frag isn't appended to the live container until
        // renderPanelContent() finishes the whole month), so that query silently fails and the
        // element never gets marked .is-viewing even though calendarState.selectedLabel becomes
        // correct. Defer to a pending flag renderPanelContent() consumes only after attaching frag.
        if (isInteractive && viewState.activeViewLabel === ds && calendarState.selectedLabel !== ds) runtime._pendingHistoryRestore = { sl, label: ds };
    }

    function injectWeeklyBar(cont, batch) {
        const sl = DataController.getSlice('CUSTOM', batch.map(w => w.data).filter(d => d));
        sl.label = `Week ${getISOWeek(batch[0].date)}`;
        sl._weekStart = batch[0].date;
        sl._weekEnd = batch[batch.length - 1].date;
        if (sl._dailyList.length === 0) return;
        const { hjDaySet } = DataController.getHappyJumpData();
        const _wk = getWeekKey(sl._dailyList[0].date);
        const anchor = document.createElement('div');
        anchor.className = 'bbgl-weekly-anchor';
        const tr = document.createElement('div');
        tr.className = 'bbgl-weekly-track';
        tr.dataset.label = sl.label;
        tr.onclick = (e) => { e.stopPropagation(); openHistory(sl, sl.label); };
        if (calendarState.selectedLabel === sl.label) tr.classList.add('is-viewing');
        // One hover-intent binding on the anchor covers both the track and its handle tab (mouseenter/
        // mouseleave follow DOM containment, so crossing from one to the other doesn't leave the
        // anchor). .is-hover-intent on the track stands in for the old track:hover / handle:hover CSS:
        // sweeps, the handle growing, the glow — and replaces the tab's instant is-scrub-hovered.
        bindHoverIntent(anchor, () => tr.classList.add('is-hover-intent'), () => tr.classList.remove('is-hover-intent'));
        const installWeekKey = runtime.demoMode ? null : getInstallWeekKey();
        const devBars = runtime.devMode && runtime._devWeeklyBars;
        const addCenterTab = (slice) => {
            const tab = document.createElement('div');
            tab.className = 'bbgl-bar-handle';
            tab.dataset.pos = 'start';
            const tooltipHtml = generateRichTooltip(slice);
            tab.setAttribute('data-tooltip-html', tooltipHtml);
            tab.setAttribute('data-tooltip-anchor', '.bbgl-bar-handle');
            tr.setAttribute('data-tooltip-html', tooltipHtml);
            tr.setAttribute('data-tooltip-anchor', '.bbgl-bar-handle');
            tab.onclick = (e) => { e.stopPropagation(); openHistory(slice, slice.label); };
            tab.innerHTML = `<div class="bbgl-summary-inset">${buildChartSVG(slice)}</div>`;
            anchor.appendChild(tab);
        };
        // Dev preview (Calendar Preview's Weekly bars select): 'off' all diamond unlit, 'on' all lit,
        // 'mix' cycles 1-4 unlit diamonds then a full lit bar down the month's weeks.
        // 'all' shows every tube kind (empty, steel, green, gold, diamond): two weeks unlit, then two lit.
        if (devBars) {
            const weekNo = Math.floor(Formatter.parse(sl._dailyList[0].date).getTime() / (7 * 86400000));
            let slots, lit;
            if (devBars === 'all') {
                slots = ['glass', 'silver', 'green', 'gold', 'diamond'];
                lit = weekNo % 4 >= 2;
            } else {
                const n = devBars === 'mix' ? weekNo % 5 + 1 : 5;
                slots = Array.from({ length: 5 }, (_, i) => i < n ? 'diamond' : null);
                lit = devBars === 'on' || (devBars === 'mix' && n === 5);
            }
            if (lit) tr.classList.add('track-polished');
            tr.innerHTML = buildCapsuleBar(slots, lit, lit && userConfig.animations);
            anchor.appendChild(tr);
            addCenterTab(sl);
            cont.appendChild(anchor);
            return;
        }
        // Archived / pre-install weeks: five closed casings, no window (no real reward data).
        if (installWeekKey && _wk < installWeekKey) {
            tr.innerHTML = buildCapsuleBar(['metal', 'metal', 'metal', 'metal', 'metal'], false, false);
            anchor.appendChild(tr);
            addCenterTab(sl);
            cont.appendChild(anchor);
            // See the matching comment in renderCell() — this element is still in an unattached
            // fragment, so calling openHistory() here would silently fail to mark it .is-viewing.
            // Defer to the pending flag renderPanelContent() consumes after attaching frag.
            if (viewState.activeViewLabel === sl.label && calendarState.selectedLabel !== sl.label) runtime._pendingHistoryRestore = { sl, label: sl.label };
            return;
        }
        const { isCompleted } = computeWeekCompletion(sl._dailyList, hjDaySet);
        if (isCompleted) tr.classList.add('track-polished');
        // The whole week in day order, untrained days included. Slots left null are days still to come.
        const shown = computeWeekCapsules(batch.map(w => w.data || { date: w.date }), hjDaySet, Formatter.dateLogical());
        tr.innerHTML = buildCapsuleBar(shown, isCompleted,isCompleted && userConfig.animations);
        anchor.appendChild(tr);
        addCenterTab(sl);
        cont.appendChild(anchor);
        // Same fragment-timing issue as above — defer instead of calling openHistory() directly.
        if (viewState.activeViewLabel === sl.label && calendarState.selectedLabel !== sl.label) runtime._pendingHistoryRestore = { sl, label: sl.label };
    }

    // Today's live (not-yet-committed) training context — install-day sub-day filtering applied
    // so only entries at/after the precise install moment count on the exact install day (mirrors
    // buildProgressionCache()'s handling of past days, 06-section-v-logic.js). Returns zeros in
    // demo mode or if there's no today data yet. Shared by getLiveLevelExp() and
    // getLiveStatTitleE() so this filtering logic exists in exactly one place.
    function getTodayTrainingContext() {
        const h = getActiveHistory();
        if (runtime.demoMode || !h || !h.today) return { todayE: 0, todayEByStat: { str: 0, def: 0, spd: 0, dex: 0 }, hasTrainLog: false, isHJ: false };
        const today = Formatter.dateLogical();
        const installDateKey = getInstallDateKey();
        const rewardStartTs = (h.meta && h.meta.rewardStartDate) || null;
        let todaySeries = h.today.series || [];
        if (installDateKey && today === installDateKey && rewardStartTs) {
            todaySeries = todaySeries.filter(s => s.ts >= rewardStartTs);
        }
        const todayE = (todaySeries === h.today.series && h.today.eSpent) ? (h.today.eSpent.total || 0) : todaySeries.filter(s => s.type === 'gym').reduce((sum, s) => sum + (s.cost || 0), 0);
        // Per-stat split of the same filtered slice, for the stat-title ladders. Always summed
        // from the series rather than read off h.today.eSpent so it can't disagree with todayE
        // above on install day, where the sub-day filter applies to one and not the other.
        const todayEByStat = { str: 0, def: 0, spd: 0, dex: 0 };
        todaySeries.forEach(s => {
            if (s.type === 'gym' && todayEByStat[s.stat] !== undefined) todayEByStat[s.stat] += (s.cost || 0);
        });
        const hasTrainLog = todaySeries.some(s => s.type === 'gym');
        const { hjDaySet } = DataController.getHappyJumpData();
        const isHJ = (todaySeries === h.today.series) ? hjDaySet.has(today) : findHappyJumps(todaySeries).length > 0;
        return { todayE, todayEByStat, hasTrainLog, isHJ };
    }

    // career EXP + today's in-progress EXP — the live total both level bars display.
    function getLiveLevelExp() {
        const { todayE, hasTrainLog, isHJ } = getTodayTrainingContext();
        return DataController.getCareerLevelExp() + computeDailyLevelExp(todayE, hasTrainLog, isHJ);
    }

    // Per-stat cumulative E for the title ladders: the cached as-of-yesterday totals plus today's
    // not-yet-committed spend, without mutating the cache.
    function getLiveStatTitleE() {
        const cached = DataController.getStatTitleE();
        const { todayEByStat } = getTodayTrainingContext();
        const out = {};
        STAT_KEYS.forEach(k => {
            out[k] = (cached[k] || 0) + (todayEByStat[k] || 0);
        });
        return out;
    }

    // The slot selection the title renders from — manual pick if there is one, otherwise the
    // two best unlocked stats (resolveStatTitleSelection(), 03-section-ii-utils.js).
    function getLiveStatTitleSelection() {
        const eByStat = getLiveStatTitleE();
        // Dev-only preview override (11-section-x-devtools.js, stripped from release builds) —
        // bypasses both the stored pick and the unlocked-phase clamp, so any stat/phase pair can
        // be previewed without the training history that would really unlock it.
        if (runtime.devMode && runtime._devTitleOverride) {
            const o = runtime._devTitleOverride;
            return { primary: o.primary, secondary: o.secondary, placeholder: !!o.placeholder, phases: statTitlePhases(eByStat), mode: 'custom' };
        }
        return resolveStatTitleSelection(eByStat);
    }

    // The progressive title plaque's step (0-10) from the live unlock count. The dev widget's stage
    // override (11-section-x-devtools.js, stripped from release builds) takes precedence.
    function getLivePlaqueStage() {
        if (runtime.devMode && Number.isFinite(runtime._devPlaqueStage)) return runtime._devPlaqueStage;
        return titlePlaqueStage(statTitlePhases(getLiveStatTitleE()));
    }

    // Re-render everywhere the composed title appears after a slot change: the level-bar tooltips
    // and, if it's the page currently on screen, the titles page's own dashboard + star highlights.
    // Reuses the last known EXP total so this can't fight the level bar's running animation.
    function refreshStatTitleUI() {
        const total = (runtime._lastLevelExp !== undefined) ? runtime._lastLevelExp : getLiveLevelExp();
        getLevelBars().forEach(b => renderLevelBar(b, total));
        if (runtime._achPage === 0 && !renderTitlePickLive()) achRefreshPageDom();
    }

    // Patches a title pick (star click, the reset arrow, the dev title override) into the titles page
    // in place: the stars' highlight classes and the identity card's title text + reset arrow, which
    // is everything a pick changes. Replaces achRefreshPageDom()'s full innerHTML rebuild and
    // geometry pass on every click. Returns false (caller does the real rebuild) when the page isn't
    // built yet or anything besides the pick differs from the last real build — stat E, the
    // enhancements period toggle, or which stars are unlocked.
    function renderTitlePickLive() {
        const container = document.getElementById('bbgl-titles-container');
        const page = container && container.querySelector('.bbgl-titles-page');
        const label = page && page.querySelector('.bbgl-title-card-title-label');
        const value = page && page.querySelector('.bbgl-title-card-value');
        const prevFingerprint = runtime._achLiveFingerprint;
        if (!label || !value || !runtime._achCache || !prevFingerprint) return false;
        // Fingerprint is `E | selection | pending pick | period toggle` (achLiveInputsFingerprint()).
        // Only the two middle, pick-owned segments may have moved.
        const fingerprint = achLiveInputsFingerprint();
        const nonPick = fp => { const parts = fp.split('|'); return parts[0] + '|' + parts[3]; };
        if (nonPick(fingerprint) !== nonPick(prevFingerprint)) return false;

        const sel = getLiveStatTitleSelection();
        const pending = runtime._titlePick;
        const stars = Array.from(page.querySelectorAll('.bbgl-title-star'));
        // Same unlocked test achTitleStarHTML() builds with, checked before any write so a mismatch
        // can still fall back cleanly.
        const starPhase = star => parseInt(star.dataset.titlePhaseIdx, 10);
        if (stars.some(star => (starPhase(star) <= sel.phases[star.dataset.titleStat]) !== star.classList.contains('is-unlocked'))) return false;

        stars.forEach(star => {
            const role = achTitleStarRole(sel, pending, star.dataset.titleStat, starPhase(star));
            ['primary', 'secondary', 'both'].forEach(r => star.classList.toggle('is-' + r, role === r));
        });
        const { titleValue, labelExtra } = achTitleCardTitleParts(sel, pending);
        label.innerHTML = `The${labelExtra}`;
        value.innerHTML = titleValue;
        const sign = page.querySelector('.bbgl-title-card-sign[data-tooltip]');
        if (sign) sign.dataset.tooltip = achDrapeTooltipHTML();
        // Only the dev stage override can move this without new E (which fails the fingerprint
        // check above and rebuilds instead).
        const card = page.querySelector('.bbgl-title-card');
        const stage = getLivePlaqueStage();
        ensurePlaqueArt(stage);
        if (card && card.dataset.signStage !== String(stage)) card.dataset.signStage = String(stage);
        runtime._achLiveFingerprint = fingerprint;
        // A different title can wrap differently; everything unchanged writes nothing (setStyleVarIfChanged()).
        layoutTitlesPageGeometry();
        return true;
    }

    // Fingerprint of every titles-page input EXCEPT the live level/rank — stat E, the composed
    // title pick (committed or mid-pick), and the enhancements period toggle. achRefreshPageDom()
    // stamps this after every real rebuild (runtime._achLiveFingerprint); a routine data tick
    // (heartbeat, dev Level Up, today's exp climbing) that reproduces the SAME fingerprint has
    // nothing to show here but a level/rank change, so renderPanelContent() (below) can hand it to
    // renderRankReadoutLive() instead of paying for a full rebuild. Anything that actually changes
    // this — new E, a title pick, the mode toggle — still falls through to the real rebuild so
    // stat cards/title text can't go stale.
    function achLiveInputsFingerprint() {
        const eByStat = getLiveStatTitleE();
        const sel = getLiveStatTitleSelection();
        const pending = runtime._titlePick;
        return STAT_KEYS.map(k => Math.round(eByStat[k] || 0)).join(',') + '|' +
            sel.mode + ':' + (sel.primary ? sel.primary.stat + sel.primary.phase : '') + ':' + (sel.secondary ? sel.secondary.stat + sel.secondary.phase : '') + '|' +
            (pending ? pending.stat + pending.phase : '') + '|' +
            (viewState.achEnhPeriodMode ? 1 : 0);
    }

    // Single source for "what level/rank the live exp total currently resolves to", as a cheap
    // string key — lets renderRankReadoutLive()/achRefreshPageDom() tell whether the readout needs
    // touching at all before doing any DOM work, instead of two separate call sites each deriving
    // it (and risking drifting out of sync with each other).
    // runtime._rankDisplayExp holds this at the level the BAR is showing while a level-up or
    // atrophy sequence plays, so the rank readouts change with the bar rather than the moment the
    // exp lands (which is before the animation even starts). Null outside a sequence.
    function liveRankState() {
        const exp = Number.isFinite(runtime._rankDisplayExp) ? runtime._rankDisplayExp : getLiveLevelExp();
        const { atrophy, level } = calculateLevelProgress(exp);
        return { atrophy, level, key: atrophy + ':' + level };
    }

    // Repaints whatever rank readouts are on screen after runtime._rankDisplayExp moves. The level
    // bar and its tooltip are driven by the sequence itself; this is the titles page.
    function refreshRankDisplays() {
        const tp = dom.topPanel;
        if (!tp || !tp.classList.contains('viewing-achievements')) return;
        if (runtime._achPage !== 0 || !runtime._achCache || !renderRankReadoutLive()) renderAchievements();
    }

    // Patches the titles page's live rank readout — the ladder's sliding knob/plaques and the
    // identity card's current-rank badge — from the live level, in place, instead of
    // achRefreshPageDom()'s full innerHTML rebuild. That rebuild used to run on every routine data
    // tick just to move this readout, tearing the whole titles page down and rebuilding it; the
    // ladder would briefly repaint at its CSS fallback position (`top: var(--bbgl-t-rank-line-y,
    // 50%)`, 04-section-iii-styles.js) before layoutRankBarCenter() corrected it, which read as a
    // visible jump-then-settle in compact mode's tighter layout (its resting position sits much
    // further from that 50% fallback than expanded/page mode's does). Nothing else on the page
    // changes here, so nothing is torn down or recreated — the existing ResizeObserver just sees
    // whatever real size change (if any) the patch below causes. Returns false (caller should fall
    // back to the real rebuild) if the titles page isn't even in the DOM yet.
    function renderRankReadoutLive() {
        const { atrophy, level, key } = liveRankState();
        const container = document.getElementById('bbgl-titles-container');
        const page = container && container.querySelector('.bbgl-titles-page');
        if (!page) return false;
        // The overwhelming majority of ticks that reach here are a dataUpdated firing for some
        // reason that has nothing to do with the ladder at all (backfill progress, a settings
        // change, another silent sync) while sitting on the same level — bail before touching the
        // DOM at all rather than re-parsing the same notch/label HTML and re-measuring geometry
        // that's already correct.
        if (key === runtime._achLiveRankKey) return true;
        const track = page.querySelector(':scope > .bbgl-rank-track');
        const line = track && track.querySelector('.bbgl-rank-line');
        const knob = line && line.querySelector('.bbgl-rank-knob');
        const knobLv = knob && knob.querySelector('.bbgl-rank-knob-lv');
        const titles = line && line.querySelector('.bbgl-rank-titles');
        const card = page.querySelector('.bbgl-title-card');
        const cardRank = card && card.querySelector('.bbgl-title-card-rank');
        if (!track || !line || !knob || !knobLv || !titles || !card || !cardRank) return false;

        runtime._achLiveRankKey = key;
        const bricked = isFullyBricked(atrophy, level);
        const currentRank = achCurrentRankPlaqueData(atrophy, level);

        // Same shared-clock trick achRefreshPageDom() uses: keeps runtime._titlesPageAnimationStartedAt
        // running and restamps --bbgl-titles-animation-delay to the (more negative) elapsed time BEFORE
        // the titles below are replaced, so the freshly-created nodes resume the page's existing
        // animation timeline instead of restarting their reveal/shimmer from 0.
        //
        // Stamped only on the two subtrees replaced below, not the whole container: that restyled
        // every element on this heavy page and re-timed every running animation. The exception is a
        // bricked or card finish/material flip — those switch animations on for EXISTING nodes
        // outside the replaced subtrees (the line's own is-bricked styling, the card's finish rules),
        // which need the current clock too, so they still take the container-wide stamp. The two
        // subtrees are stamped either way: a value left on them by an earlier patch would otherwise
        // shadow the container's fresh one for the nodes created inside them.
        const crossesSubtrees = line.classList.contains('is-bricked') !== bricked ||
            card.dataset.rankFinish !== currentRank.finish ||
            card.dataset.rankMaterial !== currentRank.material;
        syncTitlesPageAnimationClock(container, crossesSubtrees ? [container, titles, cardRank] : [titles, cardRank]);

        track.style.cssText = rankBarProgressCSS(atrophy, level);
        line.classList.toggle('is-bricked', bricked);
        titles.innerHTML = achTitleLabelsHTML(atrophy, level);
        knobLv.textContent = level;
        // setAttribute, not the achEsc()'d HTML-string form achBuildPageTitles() uses — this is
        // going straight through the DOM API, not through an innerHTML parse, so no attribute
        // escaping is needed.
        knob.setAttribute('data-tooltip', currentRank.tip);
        card.dataset.rankFinish = currentRank.finish;
        card.dataset.rankMaterial = currentRank.material;
        cardRank.innerHTML = `<span class="bbgl-title-card-rank-label">Rank</span>${currentRank.html}`;
        replayRankBulbs(page);

        // Same synchronous re-measure achRefreshPageDom() runs right after its own DOM writes.
        // Nothing above destroys/recreates any of the elements observeTitleBlockFrames() is
        // watching, so this can't retrigger its ResizeObserver the way a full rebuild does — it
        // just accounts for any real size change (e.g. a longer rank name) the patch just caused.
        layoutTitlesPageGeometry();
        return true;
    }

    // Two-click title picking, which replaced the old Primary/Secondary/Both popover. Clicking an
    // unlocked star clears the current title and places that word first (the adjective); the next
    // click places the second (the noun) and commits the pair. Clicking the same star twice puts
    // that one word in both slots, which is what the popover's "Both" used to be.
    //
    // runtime._titlePick holds the half-finished pick and is deliberately ephemeral — never
    // persisted, and never cleared by a re-render, so a heartbeat rebuilding the page mid-pick
    // leaves the one-word preview standing.
    function handleTitleStarPick(star) {
        const stat = star.dataset.titleStat;
        const phase = parseInt(star.dataset.titlePhaseIdx, 10);
        if (!stat || !Number.isFinite(phase)) return;
        const pending = runtime._titlePick;
        if (!pending) {
            runtime._titlePick = { stat, phase };
        } else {
            // Pending word is the adjective (secondary), this one the noun (primary). Passing the
            // pending slot as `current` is what lets applyStatTitlePick() commit both at once.
            applyStatTitlePick({ primary: pending, secondary: pending }, stat, phase, 'primary');
            runtime._titlePick = null;
        }
        refreshStatTitleUI();
    }

    // Any exit from the titles page abandons a half-finished pick rather than leaving it to surprise
    // the player when they come back.
    function clearTitlePick() {
        if (!runtime._titlePick) return;
        runtime._titlePick = null;
    }

    // Writes for the titles-page geometry passes below only land when the value actually changed.
    // Even a same-value setProperty invalidates style for the element's whole subtree, makes the next offset*/client*
    // read force a full recalc + layout of this very heavy page, and can re-fire
    // titleFrameResizeObserver for a pass that had nothing to change.
    function setStyleVarIfChanged(el, name, value) {
        if (el.style.getPropertyValue(name) === value) return false;
        el.style.setProperty(name, value);
        return true;
    }

    // Sizes the titles page's measured pieces: the toolbar clearance, the identity card's title
    // width/height trim, each stat column's star size, and the level-bar tooltip's title size.
    // Reads are batched before writes. Called after the titles page DOM is (re)built
    // (achRefreshPageDom(), 06-section-v-logic.js) and on every resize (observeTitleBlockFrames()
    // below). Returns false if any stat block was still 0x0 (layout not settled yet) so the caller
    // can retry next frame instead of guessing a delay. (It used to also redraw a per-block SVG neon
    // frame; that frame was replaced by .bbgl-plate-neon and has been removed.)
    //
    // Uses offsetWidth/offsetHeight, NOT getBoundingClientRect(): this page runs a CRT-style scale
    // transform on navigation (bbgl-crt-out/-in), and getBoundingClientRect() reports the visually
    // squashed mid-transition size — which locked in a wrong shape that never self-corrected, since
    // a transform doesn't change the element's own box size. offset*/client* ignore transforms and
    // report the real layout size throughout.
    function layoutTitleBlockFrames() {
        Perf.start('titles:toolbar');
        const titlesContainer = document.getElementById('bbgl-titles-container');
        const toolbar = document.getElementById('bbgl-toolbar');
        if (titlesContainer && toolbar) {
            const icons = Array.from(toolbar.querySelectorAll('#bbgl-toolbar-icons > div'))
                .filter(el => el.offsetHeight > 0);
            if (icons.length) {
                const tallest = Math.max(...icons.map(el => el.offsetHeight));
                const topPad = Math.max(0, (toolbar.offsetHeight - tallest) / 2);
                // Keep the toolbar icons' top clearance.
                setStyleVarIfChanged(titlesContainer, '--bbgl-t-toolbar-bottom', `${toolbar.offsetTop + tallest + topPad}px`);
            }
        }
        Perf.end('titles:toolbar');
        // Star size and the board's inner layout are pure CSS (container queries on .bbgl-tb-emblems).
        Perf.start('titles:ready');
        // Not settled yet if any stat block still measures 0x0 — achRefreshPageDom()'s retry loop
        // keys off this to re-run the pass on the next frame.
        for (const block of document.querySelectorAll('.bbgl-tb-group')) {
            if (!(block.offsetWidth > 0) || !(block.offsetHeight > 0)) {
                Perf.end('titles:ready');
                return false;
            }
        }
        Perf.end('titles:ready');
        // Each stat label's width, so its tray's neon rim can leave a gap that size behind it.
        for (const label of document.querySelectorAll('#bbgl-titles-container .bbgl-tb-label')) {
            setStyleVarIfChanged(label.parentElement, '--bbgl-tb-label-w', `${label.offsetWidth}px`);
        }
        return true;
    }

    // Returns an element's untransformed layout top in ancestor-local coordinates. offsetTop is
    // intentional here: unlike getBoundingClientRect(), it is not squashed by the titles page's
    // CRT scaleY transition. null means the expected offset-parent chain was not established yet.
    function titleLayoutTopWithin(el, ancestor) {
        let top = 0;
        let node = el;
        while (node && node !== ancestor) {
            top += node.offsetTop;
            node = node.offsetParent;
        }
        return node === ancestor ? top : null;
    }

    // offsetTop ignores transforms, but the stat columns deliberately carry one local translateY.
    // Add every descendant transform's Y component back without reading the page's own CRT transform
    // (the walk stops before ancestor), so the result is the real resting geometry in every mode.
    function titleTranslateYWithin(el, ancestor) {
        let y = 0;
        for (let node = el; node && node !== ancestor; node = node.parentElement) {
            const transform = getComputedStyle(node).transform;
            if (!transform || transform === 'none') continue;
            try { y += new DOMMatrixReadOnly(transform).m42; } catch (_) { /* malformed/unsupported */ }
        }
        return y;
    }

    // Clearance held between the assembly and the floor of its available space. At the default
    // placement bias this is a last resort, only consumed when the space is too short to centre the
    // assembly in; at a bias of 1 it stops being an emergency measure and becomes the resting gap
    // itself — the "certain padding off the bottom" a bottom-anchored bar sits at. Overridable per
    // mode with --bbgl-t-rank-floor.
    const RANK_ASSEMBLY_FLOOR = 5;

    // How far above the groove's top the rank names' floor line sits (fitRankNames).
    const RANK_NAME_TICK_REF = 2;

    // Extra lift for the rank names off the ticks. Applied to both their floor and their ceiling,
    // so it moves them without changing their size.
    const RANK_NAME_RAISE = 3.5;

    // Reference bias (0-1, card-bottoms to page-bottom) used ONLY to measure the label-to-groove
    // spacing before the real placement happens — moving the groove to reposition the bar would
    // otherwise rescale the label gap along with it, since the gap is a fraction of that distance.
    const RANK_SPACING_REF_BIAS = 0.8;

    // Where the finished block comes to rest in that same 0-1 space, when a mode does not say.
    // 0.5 is a true midpoint, which is what every mode did before --bbgl-t-rank-bias existed.
    const RANK_PLACEMENT_BIAS = 0.5;

    // Where the rank labels (.bbgl-rank-title) sit in the gap between the cards and the groove,
    // measured UP from the groove (0 = flush with it, 1 = flush with the cards). Biased toward the
    // line rather than a true midpoint, so labels track the groove instead of floating away as
    // --bbgl-t-rank-h grows the gap.
    const TITLE_LABEL_BIAS = 0.42;

    // Rank names on the bar: neighbours' edges keep RANK_NAME_GAP between them, end titles keep
    // RANK_NAME_EDGE off the page's sides. Names are sized from the ticks up: the lowest descender rests
    // --bbgl-t-rank-name-floor above the ticks, and the height is the per-mode --bbgl-t-rank-name-max,
    // clamped so the tops stay --bbgl-t-rank-name-ceil below the cards above. The cards only clamp: as a
    // panel narrows they hand height back, and sizing off them made the names grow while it shrank.
    // Names stay centred on their milestones and share one height (fitRankNames). Neighbours keep
    // RANK_NAME_GAP, which closes to RANK_NAME_GAP_MIN (a slight overlap) before the names shrink.
    const RANK_NAME_GAP = 6;
    const RANK_NAME_GAP_MIN = 3;
    const RANK_NAME_EDGE = 2;
    const RANK_NAME_CEIL = 7;
    const RANK_NAME_FLOOR = 2;

    // Transform offset of el within ancestor, from both `transform` and the separate `translate`
    // property (the groove carries its visual drop in the latter), summed on the way up. The walk
    // stops before ancestor, so the panel's pop-open scale never enters it.
    function rankTranslateWithin(el, ancestor) {
        let x = 0, y = 0;
        for (let n = el; n && n !== ancestor; n = n.parentElement) {
            const cs = getComputedStyle(n);
            if (cs.transform && cs.transform !== 'none') {
                try { const m = new DOMMatrixReadOnly(cs.transform); x += m.m41; y += m.m42; } catch (_) { /* malformed */ }
            }
            if (cs.translate && cs.translate !== 'none') {
                const [tx = '0', ty = '0'] = cs.translate.split(' ');
                x += parseFloat(tx) || 0;
                y += parseFloat(ty) || 0;
            }
        }
        return { x, y };
    }

    // Layout-space box of el within ancestor (offsets plus rankTranslateWithin), never a screen box.
    function rankLayoutBox(el, ancestor) {
        let left = 0, top = 0;
        let node = el;
        while (node && node !== ancestor) {
            left += node.offsetLeft;
            top += node.offsetTop;
            node = node.offsetParent;
        }
        if (node !== ancestor) return null;
        const t = rankTranslateWithin(el, ancestor);
        return { left: left + t.x, top: top + t.y };
    }

    // One shared height (it.h) for the bar's names, in layout px from the groove's left end, with the
    // page's sides at lo and hi: the largest, up to maxH, at which every name keeps RANK_NAME_GAP from
    // its neighbours (gap). Names sit centred on their milestones, except that the end names slide inward
    // (it.x) as far as they must to stay inside the page. Names (ratio = width/height of the reference
    // box) scale with the height; lock glyphs keep their width (it.fixed).
    function fitRankNames(items, slotWidth, lo, hi, maxH, gap = RANK_NAME_GAP) {
        const n = items.length;
        if (!n || !(slotWidth > 0)) return;
        const width = (it, h) => it.ratio ? it.ratio * h : it.fixed;
        const place = h => items.map((it, i) => {
            let x = i * slotWidth;
            if (i === 0) x = Math.max(x, lo + width(it, h) / 2);
            if (i === n - 1) x = Math.min(x, hi - width(it, h) / 2);
            return x;
        });
        const fits = h => {
            const xs = place(h);
            for (let i = 1; i < n; i++) {
                if (xs[i] - xs[i - 1] < width(items[i - 1], h) / 2 + gap + width(items[i], h) / 2 - .01) return false;
            }
            return true;
        };
        let low = 0, high = Math.max(0, maxH);
        if (fits(high)) low = high;
        else for (let j = 0; j < 24 && high - low > .05; j++) { const mid = (low + high) / 2; if (fits(mid)) low = mid; else high = mid; }
        const xs = place(low);
        items.forEach((it, i) => { it.h = it.ratio ? low : 0; it.x = xs[i] - i * slotWidth; });
    }

    // Places the visible rank assembly (groove + readout) in the space below the stat cards, in
    // two passes: pass 1 freezes the
    // label-to-groove spacing at a fixed reference placement, pass 2 treats labels+groove as one
    // rigid block and places that block. Doing it in one pass (just moving the groove) would let
    // the label gap rescale with it. Clamped at both ends so a short space hugs the floor instead
    // of overflowing. Only the groove's local Y is written; the box itself stays in normal flow.
    //
    // WHERE pass 2 puts the block is --bbgl-t-rank-bias, on the same 0-1 card-bottoms-to-page-bottom
    // scale pass 1 already used. It matters because the space this solves in is not fixed: as a
    // panel narrows, the stat cards above shrink and hand their height back, which grows the region
    // from the top. Centring in a growing region means the bar climbs away from the page's bottom
    // edge and the freed height is split into dead air above and below it. A bias of 1 pins the
    // block to the floor instead, so that height stays in one piece at the top where the cards can
    // be given it back. Modes that want the old midpoint simply say nothing.
    function layoutRankBarCenter() {
        const page = document.querySelector('.bbgl-titles-page');
        const scale = page && page.querySelector('.bbgl-rank-scale');
        const line = scale && scale.querySelector('.bbgl-rank-line');
        if (!page || !scale || !line || !(page.clientHeight > 0)) return false;

        const scaleTop = titleLayoutTopWithin(scale, page);
        if (scaleTop === null || !(scale.offsetHeight > 0)) return false;

        const paddingBottom = parseFloat(getComputedStyle(page).paddingBottom) || 0;
        const availableTop = scaleTop;
        const availableBottom = page.clientHeight - paddingBottom;
        if (!(availableBottom > availableTop)) return false;

        const assemblyEls = [
            line,
            ...line.querySelectorAll('.bbgl-rank-knob')
        ].filter(el => el === line || el.offsetParent !== null);
        const assemblyBounds = assemblyEls.map(el => {
            const top = titleLayoutTopWithin(el, page);
            if (top === null || !(el.offsetHeight > 0)) return null;
            const visualTop = top + titleTranslateYWithin(el, page);
            return { top: visualTop, bottom: visualTop + el.offsetHeight };
        });
        if (assemblyBounds.some(v => v === null)) return false;

        const assemblyTop = Math.min(...assemblyBounds.map(v => v.top));
        const assemblyBottom = Math.max(...assemblyBounds.map(v => v.bottom));

        const lineTop = titleLayoutTopWithin(line, page);
        if (lineTop === null) return false;
        const lineCenter = lineTop + titleTranslateYWithin(line, page) + line.offsetHeight / 2;
        // One title slot's width, for the titles' hit columns (.bbgl-rank-title::before). The slot
        // grid spans the groove plus half a milestone gap each side, so a slot is exactly one gap:
        // the groove's width over (titles - 1). Read here with the other measurements, written last.
        const slotCount = line.querySelectorAll('.bbgl-rank-title-slot').length;
        const slotWidth = slotCount > 1 ? line.offsetWidth / (slotCount - 1) : 0;

        const floorValue = parseFloat(getComputedStyle(scale).getPropertyValue('--bbgl-t-rank-floor'));
        const assemblyFloor = Number.isFinite(floorValue) ? floorValue : RANK_ASSEMBLY_FLOOR;

        // ─── Pass 1: freeze the label-to-groove spacing ───────────────────────
        // Solve where the groove would sit at the reference bias, purely to read off labelGap.
        // Nothing here is written; only labelGap survives into the real placement below.
        const assemblyMid = (assemblyTop + assemblyBottom) / 2;
        const refTarget = availableTop + (availableBottom - availableTop) * RANK_SPACING_REF_BIAS;
        let refDrop = refTarget - assemblyMid;
        refDrop = Math.max(refDrop, availableTop - assemblyTop);
        refDrop = Math.min(refDrop, availableBottom - assemblyFloor - assemblyBottom);
        const labelGap = Math.max(0, (lineCenter + refDrop - availableTop) * TITLE_LABEL_BIAS);

        // Labels are absolutely positioned off the groove, so they add nothing to the assembly
        // bounds above and must be folded in explicitly, or centring would ignore the part of the
        // bar the eye sees first. Only their height is read — their position is what this function
        // solves for (offsetHeight doesn't depend on the --bbgl-t-titles-y written at the end).
        // Names size themselves into whatever room the placed bar leaves (fitRankNames, at the end), so
        // they're left out of the block; lock glyphs count as measured.
        const labelCenter = lineCenter - labelGap;
        const titleEls = Array.from(line.querySelectorAll('.bbgl-rank-title-slot > .bbgl-rank-title'))
            .filter(el => el.offsetParent !== null);
        const labelHeights = titleEls
            .filter(el => !el.querySelector('.bbgl-rank-name-art[data-fit]') && el.offsetHeight > 0)
            .map(el => el.offsetHeight);
        const blockTop = labelHeights.length
            ? Math.min(assemblyTop, labelCenter - Math.max(...labelHeights) / 2)
            : assemblyTop;
        const blockBottom = labelHeights.length
            ? Math.max(assemblyBottom, labelCenter + Math.max(...labelHeights) / 2)
            : assemblyBottom;

        // ─── Pass 2: place the rigid block ───────────────────────────────────
        // Labels and groove now move together, so this is a plain target match on the block, at the
        // same bias shape pass 1 used above. At the 0.5 default the target IS the midpoint, exactly
        // what this computed before the bias existed; at 1 the floor clamp below is what the result
        // lands on, which is precisely the bottom-anchored resting position.
        // Clamped against the block's edges, not the bare assembly's — labels reach the cards first.
        const biasValue = parseFloat(getComputedStyle(scale).getPropertyValue('--bbgl-t-rank-bias'));
        const placeBias = Number.isFinite(biasValue) ? biasValue : RANK_PLACEMENT_BIAS;
        let drop = availableTop + (availableBottom - availableTop) * placeBias - (blockTop + blockBottom) / 2;
        drop = Math.max(drop, availableTop - blockTop);
        drop = Math.min(drop, availableBottom - assemblyFloor - blockBottom);

        // Compact mode compresses the live marker slightly and spends the room on separation from
        // the cards above; CSS owns the amount, this just keeps the ceiling/floor clamps authoritative.
        const requestedNudge = parseFloat(getComputedStyle(scale).getPropertyValue('--bbgl-t-rank-nudge-y')) || 0;
        drop += requestedNudge;
        drop = Math.max(drop, availableTop - blockTop);
        drop = Math.min(drop, availableBottom - assemblyFloor - blockBottom);

        const localY = lineCenter - scaleTop + drop;
        const labelDrop = parseFloat(getComputedStyle(scale).getPropertyValue('--bbgl-t-rank-label-drop')) || 0;

        // Snap the groove to whole device pixels. localY is fractional, and the line then shifts
        // by its own -50% (half of a 1px bar) and --bbgl-rank-visual-drop, so its 1px edge usually
        // straddled two pixel rows and painted as a soft line twice as thick. Read where it really
        // landed on screen and nudge by the remainder, converted back to layout px in case an
        // ancestor is scaled. Sub-pixel only; the titles ride the line, so they keep their spacing.
        // Scale is read off the WIDTH: the groove can be thinner than 1px (compact), and
        // offsetHeight rounds that up to 1, which would skew a height-based ratio. The computed
        // width, not offsetWidth, for the same reason: offsetWidth rounds to whole px.
        // ─── Rank names (fitRankNames) ───────────────────────────────────────
        // All layout space (offsets plus transforms below the page), never screen boxes, so the
        // panel's pop-open scale and unloaded images can't skew it, and the result is exact on the
        // first pass. Everything on the groove moves by lineMove when it's placed below, and the
        // titles also by the change in --bbgl-t-titles-y. Each name's text box is anchored by its
        // bottom inside its title, and that bottom is its ink bottom, so at box height H its baseline is that
        // bottom less H * (low - base);
        // --rank-name-shift moves every baseline to the shared one (the one that rests the deepest
        // descender, at full height, just above the ticks), so names that had to shrink still sit on
        // that line. A lifted name sits lift * H above it.
        const lineMove = drop;
        const titlesYNow = parseFloat(scale.style.getPropertyValue('--bbgl-t-titles-y'));
        const titlesMove = (line.offsetHeight / 2 - labelGap + labelDrop) - (Number.isFinite(titlesYNow) ? titlesYNow : -20);
        const layoutTop = el => rankLayoutBox(el, page)?.top ?? null;
        const lineTopNow = layoutTop(line);
        // Names rest off a fixed line RANK_NAME_TICK_REF above the groove, not the drawn ticks, so
        // tick height and placement never resize the names.
        // --bbgl-t-rank-name-drop lowers the names (floor and ceiling together, so size is kept) where a
        // mode's shorter ticks would otherwise leave a wider gap under them.
        // The ticks' extra height and the text's own rise (--bbgl-t-tick-lift, --bbgl-t-text-rise on
        // .bbgl-rank-line) lift the names too, floor and ceiling together.
        const lineCS = getComputedStyle(line);
        const nameRaise = RANK_NAME_RAISE - (parseFloat(getComputedStyle(scale).getPropertyValue('--bbgl-t-rank-name-drop')) || 0)
            + (parseFloat(lineCS.getPropertyValue('--bbgl-t-tick-lift')) || 0)
            + (parseFloat(lineCS.getPropertyValue('--bbgl-t-text-rise')) || 0);
        const floorAt = lineTopNow - RANK_NAME_TICK_REF - nameRaise + lineMove;
        const scaleCS = getComputedStyle(scale);
        const cssPx = (name, fallback) => { const v = parseFloat(scaleCS.getPropertyValue(name)); return Number.isFinite(v) ? v : fallback; };
        const nameCeil = cssPx('--bbgl-t-rank-name-ceil', RANK_NAME_CEIL);
        const nameFloor = cssPx('--bbgl-t-rank-name-floor', RANK_NAME_FLOOR);
        const nameMax = cssPx('--bbgl-t-rank-name-max', Infinity);
        // --bbgl-t-rank-name-card-gap (a mode opts in): the ceiling is that far below the lowest star
        // cluster or plaque instead, so the names use whatever room the board leaves at any height.
        const cardGap = cssPx('--bbgl-t-rank-name-card-gap', NaN);
        // A grow-fit layout keeps the names inside the track, so the board's clearance above the
        // track is also their clearance.
        const growFit = parseFloat(scaleCS.getPropertyValue('--bbgl-t-rank-grow-fit')) > 0;
        let ceilAt = scaleTop + nameCeil - (growFit ? 0 : nameRaise);
        if (Number.isFinite(cardGap)) {
            const cardBottoms = Array.from(page.querySelectorAll('.bbgl-tb-group, .bbgl-tb-plaque'))
                .map(el => { const b = rankLayoutBox(el, page); return b && el.offsetHeight > 0 ? b.top + el.offsetHeight : null; })
                .filter(v => v !== null);
            if (cardBottoms.length) ceilAt = Math.max(...cardBottoms) + cardGap;
        }
        const restAt = floorAt - nameFloor;
        const lineLeft = rankLayoutBox(line, page)?.left ?? null;
        const names = titleEls.map(el => {
            const text = el.querySelector('.bbgl-rank-title-text');
            const art = el.querySelector('.bbgl-rank-name-art');
            const img = art && art.querySelector('.bbgl-rank-name-img');
            const textTop = text && layoutTop(text);
            // Metrics live on the slot (locked ones too) and on the art; locked slots have no art.
            const d = el.dataset.fit ? el.dataset : (art ? art.dataset : {});
            return {
                el, art, img,
                ratio: art ? parseFloat(d.fit) || 0 : 0,
                tierRatio: parseFloat(d.fit) || 0,
                base: parseFloat(d.base) || 1,
                low: parseFloat(d.low) || 1,
                lift: parseFloat(d.lift) || 0,
                top: parseFloat(d.top) || 0,
                sqMin: parseFloat(d.sqmin) || 1,
                sx: 1,
                fixed: text ? text.offsetWidth : 0,
                // A milestone title spans top: --bbgl-t-titles-y to bottom: 0 with its text anchored
                // to the bottom, so its text rides the groove and ignores the titles' move.
                bottom: textTop === null || !text ? null : textTop + text.offsetHeight + lineMove + (el.classList.contains('is-milestone') ? 0 : titlesMove),
                h: 0, x: 0
            };
        });
        // Sized as if the whole tier were unlocked (tierRatio, every slot's metrics), so names keep one
        // size and one baseline as ranks unlock: a lock glyph is far narrower than the name it hides,
        // and fitting the real row let the first names grow into that room.
        // Full height H: the deepest ink bottom (low - lift, as a share of H) rests at restAt, and the
        // highest ink top (top - lift) stays at or below ceilAt.
        const tierNames = names.filter(it => it.tierRatio);
        const deepest = tierNames.length ? Math.max(...tierNames.map(it => it.low - it.lift)) : 1;
        const topmost = tierNames.length ? Math.min(...tierNames.map(it => it.top - it.lift)) : 0;
        const fullH = Math.min(nameMax, (restAt - ceilAt) / Math.max(.01, deepest - topmost));
        const sharedBase = restAt - fullH * (deepest - (tierNames[0]?.base ?? 1));
        if (lineLeft !== null && fullH > 0) {
            // Squeezable names (data-sqmin) narrow first, in steps down to their limit, before any name
            // loses height.
            // Order of give as the row runs out of room: squeezable names (data-sqmin) narrow down to
            // their limit, then the gap closes from RANK_NAME_GAP to RANK_NAME_GAP_MIN, and only then
            // does the height drop.
            const minSq = Math.min(1, ...names.map(it => it.sqMin));
            const fitAt = (sq, gap, maxH = fullH) => {
                const g = names.map(it => ({ ratio: it.tierRatio * Math.max(sq, it.sqMin), fixed: it.fixed, h: 0, x: 0 }));
                fitRankNames(g, slotWidth, -lineLeft + RANK_NAME_EDGE, page.clientWidth - lineLeft - RANK_NAME_EDGE, maxH, gap);
                return g;
            };
            // --bbgl-t-rank-grow-fit (a layout opts in): the names take the largest size the width
            // allows (up to nameMax), and the page grows the track's row by --bbgl-tb-rank-grow until
            // they have the height for it, so the rest of the page sizes around the bar.
            if (growFit) {
                const widest = fitAt(minSq, RANK_NAME_GAP_MIN, Math.min(nameMax, 200)).find(x => x.ratio)?.h ?? 0;
                const short = widest * Math.max(.01, deepest - topmost) - (restAt - ceilAt);
                // Kept on the container, which outlives the page's rebuilds, so a rebuild starts at
                // the settled size.
                const host = page.parentElement;
                // Whole px, rounded up, and a 1px dead zone: rounding each pass to the nearest step
                // flipped the row between two sizes every frame.
                const grow = parseFloat(host.style.getPropertyValue('--bbgl-tb-rank-grow')) || 0;
                if (short > 0 || short < -1) {
                    const next = Math.max(0, Math.ceil(grow + short));
                    if (next !== grow) host.style.setProperty('--bbgl-tb-rank-grow', next + 'px');
                }
            }
            const full = g => (g.find(x => x.ratio)?.h ?? 0) >= fullH - .05;
            let ghost = null, sx = minSq;
            for (let sq = 1; sq > minSq - 1e-6 && !ghost; sq -= .02) {
                const g = fitAt(Math.max(sq, minSq), RANK_NAME_GAP);
                if (full(g)) { ghost = g; sx = Math.max(sq, minSq); }
            }
            for (let gap = RANK_NAME_GAP; gap >= RANK_NAME_GAP_MIN - 1e-6 && !ghost; gap -= .5) {
                const g = fitAt(minSq, gap);
                if (full(g)) ghost = g;
            }
            if (!ghost) ghost = fitAt(minSq, RANK_NAME_GAP_MIN);
            names.forEach(it => { it.sx = Math.max(sx, it.sqMin); });
            names.forEach((it, i) => { it.x = ghost[i].x; it.h = it.ratio ? ghost[i].h : 0; });
        }

        Perf.mark('titles:rank:readsDone');
        const dpr = window.devicePixelRatio || 1;
        // One whole device pixel in CSS px (never less than one). At a fractional scale such as
        // Windows' 125%/130% a 1px CSS line is 1.25-1.3 device px, which pixel snapping rounds to 1
        // or 2 depending on where each line lands — so identical ticks came out at two different
        // thicknesses. The groove reads this for its thickness (see .bbgl-rank-line).
        const hairChanged = setStyleVarIfChanged(scale, '--bbgl-t-hair', `${(Math.max(1, Math.round(dpr)) / dpr).toFixed(4)}px`);
        const prevY = parseFloat(scale.style.getPropertyValue('--bbgl-t-rank-line-y'));
        const snapOffAt = (top, lineScale) => (Math.round(top * dpr) / dpr - top) / (lineScale || 1);
        let finalY = localY;
        let lineHeight;
        if (!hairChanged && Number.isFinite(prevY)) {
            // Nothing that moves or resizes the groove has been written yet this pass, so its current
            // on-screen box is the layout the reads above already paid for. Predict where localY puts
            // it and snap in one write, instead of writing localY, forcing a second full layout just
            // to read it back, then writing the snapped value over it.
            const lineRect = line.getBoundingClientRect();
            const lineCssW = parseFloat(getComputedStyle(line).width);
            const lineScale = lineCssW > 0 ? lineRect.width / lineCssW : 1;
            const snapOff = snapOffAt(lineRect.top + (localY - prevY) * lineScale, lineScale);
            if (Math.abs(snapOff) > .001) finalY = localY + snapOff;
            lineHeight = line.offsetHeight;
        } else {
            // First pass (still on the 50% CSS fallback) or a DPR change resized the groove: nothing
            // to predict from, so place it and measure where it really landed.
            scale.style.setProperty('--bbgl-t-rank-line-y', `${localY.toFixed(3)}px`);
            const lineRect = line.getBoundingClientRect();
            const lineCssW = parseFloat(getComputedStyle(line).width);
            const lineScale = lineCssW > 0 ? lineRect.width / lineCssW : 1;
            const snapOff = snapOffAt(lineRect.top, lineScale);
            if (Math.abs(snapOff) > .001) finalY = localY + snapOff;
            lineHeight = line.offsetHeight;
        }
        setStyleVarIfChanged(scale, '--bbgl-t-rank-line-y', `${finalY.toFixed(3)}px`);

        // labelGap above the groove, frozen in pass 1 — expressed relative to the groove itself so
        // every later shift carries the labels along unchanged. Measured from .bbgl-rank-LINE's own
        // top edge (NOT the scale): .bbgl-rank-titles is inset:0 of the line, so that 1px box is its
        // containing block — anything scale-relative would pin to the groove regardless of the
        // value given. Negative because the labels sit entirely above the line.
        // Apply label tightening after centring so it cannot move the slider.
        const titlesY = lineHeight / 2 - labelGap + labelDrop;
        setStyleVarIfChanged(scale, '--bbgl-t-titles-y', `${titlesY.toFixed(3)}px`);
        setStyleVarIfChanged(scale, '--bbgl-t-title-slot-w', `${slotWidth.toFixed(3)}px`);
        if (lineLeft !== null && fullH > 0) {
            names.forEach(it => {
                // Names stay centred on their ticks; only an end name slides inward to stay on the page.
                setStyleVarIfChanged(it.el, '--rank-name-x', `${(it.art && it.ratio ? it.x : 0).toFixed(3)}px`);
                if (!it.art || it.bottom === null || !it.ratio) return;
                setStyleVarIfChanged(it.art, '--rank-name-fit-h', `${it.h.toFixed(3)}px`);
                setStyleVarIfChanged(it.art, '--rank-name-sx', `${it.sx.toFixed(3)}`);
                const target = sharedBase - it.lift * it.h;
                setStyleVarIfChanged(it.art, '--rank-name-shift', `${(target - (it.bottom - it.h * (it.low - it.base))).toFixed(3)}px`);
            });
        }
        return true;
    }


    // Fits the plaque title to its line spans, bends its letters onto the drape (PLAQUE_FIT,
    // PLAQUE_BEND, 04-section-iii-plaque.js), and bakes the title onto the face's overlay canvas against
    // the real drape image (bakePlaqueTitle()). Measured with the bend switched off (is-measuring), in
    // the face's own px. Skipped while the card isn't laid out.
    // A card rendered before it has a size (panel still opening, page hidden) is watched and laid
    // out once it gets one; otherwise nothing would retry, since cached fonts fire no loadingdone.
    const plaqueSizeWatch = typeof ResizeObserver === 'function' ? new ResizeObserver(entries => {
        entries.forEach(({ target }) => {
            if (!target.offsetWidth) return;
            plaqueSizeWatch.unobserve(target);
            const value = target.isConnected && target.querySelector('.bbgl-title-card-value');
            if (value) layoutPlaqueTitle(value);
        });
    }) : null;

    function layoutPlaqueTitle(value) {
        const face = value.closest('.bbgl-title-card-sign-face');
        const words = Array.from(value.querySelectorAll('.bbgl-title-word'));
        if (!face) return;
        if (!face.offsetWidth) {
            if (plaqueSizeWatch) plaqueSizeWatch.observe(face);
            return;
        }
        // kx and ky undo any scaling above the face, separately: the view switch's CRT blink passes
        // through scale(1, .005), so the width ratio alone would squash every letter's height. A
        // face caught almost collapsed is retried on the next frames.
        const fr = face.getBoundingClientRect();
        const kx = fr.width / face.offsetWidth, ky = fr.height / (face.offsetHeight || 1);
        if (!(kx > .05 && ky > .05)) {
            const tries = (value._plqRetry || 0) + 1;
            value._plqRetry = tries;
            if (tries <= 90) window.requestAnimationFrame(() => { if (value.isConnected) layoutPlaqueTitle(value); });
            return;
        }
        value._plqRetry = 0;
        const items = [];
        const addLabelEl = (el, textNodeOnly) => {
            if (!el) return '';
            let text = '', rect = null;
            if (textNodeOnly) {
                const tn = el.firstChild;
                if (!tn || tn.nodeType !== 3 || !tn.nodeValue.trim()) return '';
                text = tn.nodeValue.trim();
                const rng = document.createRange();
                rng.selectNodeContents(tn);
                rect = rng.getBoundingClientRect();
            } else {
                text = el.textContent.trim();
                if (!text) return '';
                rect = el.getBoundingClientRect();
            }
            if (!rect || !(rect.width > 0 && rect.height > 0)) return '';
            const cs = getComputedStyle(el);
            const txt = cs.textTransform === 'uppercase' ? text.toUpperCase() : text;
            items.push({
                text: txt, isLabel: true,
                cx: ((rect.left + rect.right) / 2 - fr.left) / kx,
                top: (rect.top - fr.top) / ky,
                bh: rect.height / ky,
                dx: 0, dy: 0, rot: 0, sx: 1, dim: 1, seed: 0,
                fontStyle: cs.fontStyle, fontWeight: cs.fontWeight,
                fontSize: parseFloat(cs.fontSize) || 12, fontFamily: cs.fontFamily
            });
            return txt;
        };

        const labelText = addLabelEl(face.querySelector('.bbgl-title-card-title-label'), true);
        if (!words.length) {
            const emptyText = addLabelEl(value.querySelector('.bbgl-title-card-empty'), false);
            bakePlaqueTitle(face, items, `${labelText}|${emptyText}`);
            return;
        }

        const short = value.classList.contains('is-short');
        const lines = short ? [words] : [words.slice(0, 1), words.slice(1)];
        const charsOf = line => line.flatMap(w => Array.from(w.children));
        value.classList.add('is-measuring');
        value.style.setProperty('--plq-fit', '1');
        const span = chs => chs.length ? (chs[chs.length - 1].getBoundingClientRect().right - chs[0].getBoundingClientRect().left) / kx : 0;
        let fit = 1;
        // --plq-size (compact) shrinks the spans with the lettering, so a title that fills them shrinks too.
        const sizeK = parseFloat(getComputedStyle(face).getPropertyValue('--plq-size')) || 1;
        lines.forEach((line, i) => {
            const w = span(charsOf(line));
            const max = face.offsetWidth * sizeK * (i === 0 ? PLAQUE_FIT.top : PLAQUE_FIT.bottom);
            if (w > max) fit = Math.min(fit, max / w);
        });
        value.style.setProperty('--plq-fit', fit.toFixed(4));
        const card = face.closest('[data-sign-stage]');
        const stepFabric = card && (PLAQUE_STEPS[parseInt(card.dataset.signStage, 10)] || {}).fabric;
        const B = { ...PLAQUE_BEND, ...PLAQUE_BEND_FABRIC[stepFabric] };
        const faceW = face.offsetWidth, faceMid = (fr.left + fr.right) / 2;
        let seed = 1;
        const keyParts = [labelText, fit.toFixed(4), short ? '1' : '0'];
        lines.forEach((line, i) => {
            const chs = charsOf(line);
            if (!chs.length) return;
            const rs = chs.map(c => c.getBoundingClientRect());
            const left = rs[0].left, right = rs[rs.length - 1].right;
            const mid = (left + right) / 2, half = Math.max(1, (right - left) / 2 / kx);
            const cs0 = getComputedStyle(chs[0]);
            const fs0 = parseFloat(cs0.fontSize) || 14;
            const upper = cs0.textTransform === 'uppercase';
            // sagByWidth: a word sags in proportion to how much of its line's span it fills, so a short word
            // isn't bent as hard as a long one across its few letters.
            const spanMax = face.offsetWidth * (i === 0 ? PLAQUE_FIT.top : PLAQUE_FIT.bottom);
            const widthK = B.sagByWidth ? Math.min(1, 2 * half / spanMax) : 1;
            // endLift (bottom line, em): extra curve that raises the ends instead of dropping the middle.
            const lift = (!short && i > 0 ? B.endLift || 0 : 0) * fs0 * widthK;
            const sag = (short ? B.sagShort : (i === 0 ? B.sagTop : B.sagBottom)) * fs0 * widthK + lift;
            // hem: the bottom line sits on one fixed curve across the face (plaqueHemDy()), so a short word takes
            // only its gentle middle and a long one runs out to where it rises.
            const onHem = B.hem && !short && i > 0;
            chs.forEach((c, j) => {
                const r = rs[j];
                const t = Math.max(-1, Math.min(1, ((r.left + r.right) / 2 - mid) / kx / half));
                const t2 = t * t;
                const dx = -B.wrap * t * t2 * half;
                const u = ((r.left + r.right) / 2 - faceMid) / kx / faceW;
                const dy = onHem ? plaqueHemDy(B.hem, u, faceW) : sag * (1 - t2) - lift;
                const rotRad = onHem ? Math.atan(plaqueHemSlope(B.hem, u)) : Math.atan2(-2 * sag * t, half);
                const sx = 1 - 3 * B.wrap * t2;
                const dim = 1 - B.dim * t2 * t2;
                c.style.cssText = `--dx:${dx.toFixed(2)}px;--dy:${dy.toFixed(2)}px;` +
                    `--rot:${(rotRad * 180 / Math.PI).toFixed(2)}deg;--sx:${sx.toFixed(3)};--dim:${dim.toFixed(3)}`;
                const rawCh = c.textContent;
                if (rawCh && rawCh.trim()) {
                    const txt = upper ? rawCh.toUpperCase() : rawCh;
                    items.push({
                        text: txt, isLabel: false,
                        cx: ((r.left + r.right) / 2 - fr.left) / kx,
                        top: (r.top - fr.top) / ky,
                        bh: r.height / ky,
                        dx, dy, rot: rotRad, sx, dim, seed: seed++,
                        fontStyle: cs0.fontStyle, fontWeight: cs0.fontWeight,
                        fontSize: fs0, fontFamily: cs0.fontFamily
                    });
                }
            });
            keyParts.push(chs.map(c => c.textContent).join(''));
        });
        value.classList.remove('is-measuring');
        bakePlaqueTitle(face, items, keyParts.join('|'));
    }

    // Plaque title: each letter its own span, one word per line (the placeholder keeps one line), then
    // fitted and bent by layoutPlaqueTitle(). Also run on the level card's copy (fillLevelCardTip()), and
    // again once web fonts finish loading, since the fit depends on the font's real widths.
    function markTitleWrappedWords(root = document) {
        if (!markTitleWrappedWords._fontHook && document.fonts && document.fonts.addEventListener) {
            markTitleWrappedWords._fontHook = true;
            const refit = () => {
                document.querySelectorAll('.bbgl-title-card-sign-face').forEach(f => { f._plqBakeKey = ''; });
                markTitleWrappedWords();
            };
            document.fonts.addEventListener('loadingdone', refit);
            // Fonts already in the cache on a reload may load without a loadingdone event.
            if (document.fonts.ready) document.fonts.ready.then(refit, () => {});
        }
        root.querySelectorAll('.bbgl-title-card-value').forEach(value => {
            const words = value.querySelectorAll('.bbgl-title-word');
            if (words.length) {
                words.forEach(w => {
                    if (!w.firstElementChild) w.innerHTML = Array.from(w.textContent).map(c => `<span class="bbgl-plq-ch">${c}</span>`).join('');
                });
                // The placeholder title (no title unlocked yet) keeps one line, sat a quarter of the way down
                // toward the second line; every real title puts each word on its own line.
                const short = value.textContent.trim() === `${STAT_TITLE_PLACEHOLDER.adj} ${STAT_TITLE_PLACEHOLDER.noun}`;
                value.classList.toggle('is-short', short);
                words.forEach((w, wi) => w.classList.toggle('is-wrapped', short || wi > 0));
            }
            layoutPlaqueTitle(value);
        });
    }

    // Shrinks the Titles page's neon name until it fits the board's width. Measured at full size
    // against that width; .94 leaves room for the script's last glyph, which sweeps
    // past its advance width. Never grows past 1.
    function fitTitleInfoName() {
        const name = document.querySelector('#bbgl-titles-container .bbgl-tb-top > .bbgl-titles-name');
        const card = name && name.parentElement;
        if (!name || !card) return;
        const cs = getComputedStyle(card);
        const room = card.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        const prev = name.style.getPropertyValue('--bbgl-tb-name-fit');
        name.style.setProperty('--bbgl-tb-name-fit', '1');
        const natural = name.scrollWidth;
        if (prev) name.style.setProperty('--bbgl-tb-name-fit', prev);
        else name.style.removeProperty('--bbgl-tb-name-fit');
        if (!(room > 0) || !(natural > 0)) return;
        setStyleVarIfChanged(name, '--bbgl-tb-name-fit', Math.min(1, room * .94 / natural).toFixed(3));
    }

    function layoutTitlesPageGeometry() {
        markTitleWrappedWords();
        fitTitleInfoName();
        const framesReady = Perf.wrap('titles:frames', layoutTitleBlockFrames);
        const rankReady = Perf.wrap('titles:rank', layoutRankBarCenter);
        return framesReady && rankReady;
    }

    // (Re)establishes the ResizeObserver watching the current title blocks and visible rank parts —
    // must be called fresh on every titles-page DOM rebuild, since achRefreshPageDom()'s innerHTML
    // swap destroys whatever this was previously observing. Watching the plaque labels themselves
    // lets a late font measurement recenter the complete assembly even though their absolute layout
    // does not change .bbgl-rank-scale's fixed border-box size. disconnect() at the top makes
    // repeated calls safe without the caller having to remember to tear down first.
    function observeTitleBlockFrames() {
        if (runtime.titleFrameResizeObserver) runtime.titleFrameResizeObserver.disconnect();
        // observe() always delivers one initial notification. It is deliberately NOT skipped even though
        // achRefreshPageDom() just ran a synchronous pass: a web font finishing (or that pass's own
        // --bbgl-t-star writes resizing a block) before the first delivery is only reported by it.
        // It stays cheap because setStyleVarIfChanged() makes a pass with nothing new write nothing,
        // so its layout reads hit an already-clean layout.
        // The pass runs in the callback itself: observer deliveries come after layout and before paint,
        // so the frame that shows a resize already shows its geometry (a requestAnimationFrame here
        // painted one or two frames of the old layout first). One delivery carries every entry, so
        // this is still one pass per batch, and a pass that changes nothing writes nothing.
        runtime.titleFrameResizeObserver = new ResizeObserver(() => layoutTitlesPageGeometry());
        document.querySelectorAll('.bbgl-titles-page, .bbgl-rank-scale, .bbgl-rank-notch-label, .bbgl-rank-knob, .bbgl-tb-top, .bbgl-tb-label')
            .forEach(el => runtime.titleFrameResizeObserver.observe(el));
    }

    // Shared toolbar-relative measurement for the pagination clusters that dock against the SVG
    // icon toolbar (#bbgl-sticker-pagination-bar, #bbgl-lib-pagination-bar). The icons no longer carry
    // hand-tuned individual coordinates that had to be reduced over one by one — they are a flex
    // row inside #bbgl-toolbar-icons, so that element's own box IS the answer to "how wide is the
    // toolbar", and #bbgl-toolbar's box is the answer to "where is its centreline".
    //
    // Both wrappers are pinned to 0,0 of their parent (#bbgl-toolbar to #bbgl-top-panel,
    // #bbgl-toolbar-icons to #bbgl-toolbar), which is what lets the reads below stay in
    // #bbgl-top-panel's coordinate space with no correction. Give either one a top/left offset of
    // its own and both docked clusters silently move with it.
    //
    // #bbgl-copy-btn is excluded even though it looks similar: it's right-anchored to the panel's
    // far edge in every mode, not part of the left cluster, and including it would inflate
    // "toolbar width" and defeat the horizontal threshold below. Being outside
    // #bbgl-toolbar-icons, it now falls out of this measurement by construction.
    //
    // Uses offset*, not getBoundingClientRect(), same convention as layoutTitleBlockFrames() above.
    // Returns null if nothing has measured to a real size yet — callers should retry next frame.
    function measureToolbarCenter() {
        const topPanel = document.getElementById('bbgl-top-panel');
        if (!topPanel) return null;
        const toolbar = document.getElementById('bbgl-toolbar');
        const iconRow = document.getElementById('bbgl-toolbar-icons');
        if (!toolbar || !iconRow) return null;
        const fullWidth = topPanel.offsetWidth;
        const toolbarWidth = iconRow.offsetLeft + iconRow.offsetWidth;
        const bandHeight = toolbar.offsetHeight;
        if (!(fullWidth > 0) || !(toolbarWidth > 0) || !(bandHeight > 0)) return null;
        // Horizontal placement rule: if the toolbar's occupied width is <=25% of the panel's own
        // width, centre dead in the middle of the panel's own full width, as if the icons weren't
        // there at all — centring within just the icons' own occupied width was tried first and
        // rejected, since it puts a docked cluster directly on top of the icons rather than near
        // them. Otherwise (toolbar >25%) centre within the remaining space to the right of it.
        const threshold = fullWidth * 0.25;
        const centerX = toolbarWidth <= threshold
            ? fullWidth / 2
            : toolbarWidth + (fullWidth - toolbarWidth) / 2;
        // Vertical placement: the band's own centreline. Every child of #bbgl-toolbar is centred
        // against it (auto block margins, 04-section-iii-styles.js), so this is the icon row's
        // centre by construction rather than something averaged back out of the icons.
        const centerY = bandHeight / 2;
        return { topPanel, centerX, centerY };
    }

    // Writes --bbgl-ach-dot-x/-y onto a pagination cluster, translated into ITS OWN containing
    // block's coordinate space rather than #bbgl-top-panel's. In practice dx/dy are always 0 today
    // (both clusters are direct children of #bbgl-top-panel), but the subtraction is kept generic
    // rather than assumed away — an earlier, more-nested version of the stickerbook bar needed it,
    // or its Y-position came out negative and the bar rendered off-screen.
    function writeToolbarPaginationVars(el, center) {
        const parent = el.offsetParent;
        const dx = (parent && parent !== center.topPanel) ? parent.offsetLeft : 0;
        const dy = (parent && parent !== center.topPanel) ? parent.offsetTop : 0;
        el.style.setProperty('--bbgl-ach-dot-x', `${center.centerX - dx}px`);
        el.style.setProperty('--bbgl-ach-dot-y', `${center.centerY - dy}px`);
    }

    // Centres whichever pagination cluster is currently relevant — the stickerbook's or the
    // Library's bar — against the SVG icon toolbar, off one shared measurement
    // (measureToolbarCenter() above). The Ledger's page rail is plain CSS and isn't handled here.
    //
    // Returns false if nothing relevant has measured to a real size yet — callers
    // (renderStickers()/renderLibrary()) retry next frame, needed for the very first paint
    // after display:none -> flex.
    function layoutToolbarPaginationPosition() {
        const topPanel = document.getElementById('bbgl-top-panel');
        if (!topPanel) return true;
        const stickerBar = topPanel.classList.contains('viewing-stickers') ? document.getElementById('bbgl-sticker-pagination-bar') : null;
        const libBar = topPanel.classList.contains('viewing-library') ? document.getElementById('bbgl-lib-pagination-bar') : null;
        if (!stickerBar && !libBar) return true;
        const center = measureToolbarCenter();
        if (!center) return false;
        if (stickerBar) writeToolbarPaginationVars(stickerBar, center);
        if (libBar) writeToolbarPaginationVars(libBar, center);
        return true;
    }

    // Single ResizeObserver on #bbgl-top-panel, set up once (not re-attached per DOM rebuild like
    // observeTitleBlockFrames() above) — the toolbar icons and both pagination clusters are never
    // destroyed/recreated the way the titles page is on achRefreshPageDom()'s innerHTML swap, so
    // one persistent observer is enough. #bbgl-top-panel's own box changes on every mode switch
    // that matters here (the expanded/compact toggle, page mode's responsive width), so this
    // alone covers all of them without needing to hook every individual toggle's call site.
    function observeToolbarPaginationPosition() {
        const topPanel = document.getElementById('bbgl-top-panel');
        if (!topPanel) return;
        if (runtime.toolbarPaginationResizeObserver) runtime.toolbarPaginationResizeObserver.disconnect();
        runtime.toolbarPaginationResizeObserver = new ResizeObserver(() => {
            window.requestAnimationFrame(layoutToolbarPaginationPosition);
        });
        runtime.toolbarPaginationResizeObserver.observe(topPanel);
    }

    // Eager call + retry-until-measured for layoutToolbarPaginationPosition() — shared by
    // achRefreshPageDom() (06-section-v-logic.js) and renderStickers()
    // (09-section-viii-stickers.js). The persistent ResizeObserver above (set up once, not here)
    // won't fire in time for the very first paint after a view's display:none -> flex, which would
    // otherwise flash the cluster at the wrong position for one frame. stillRelevant() lets a
    // retry loop notice the user has already navigated away and stop chasing a view that's no
    // longer active, same pattern layoutTitleBlockFrames()'s own retry loop uses.
    function retryToolbarPaginationLayout(stillRelevant) {
        if (layoutToolbarPaginationPosition()) return;
        let attemptsLeft = 30;
        const retry = () => {
            if (!stillRelevant()) return;
            attemptsLeft--;
            if (!layoutToolbarPaginationPosition() && attemptsLeft > 0) window.requestAnimationFrame(retry);
        };
        window.requestAnimationFrame(retry);
    }

    // Every level bar instance (panel + gym page), whichever are currently in the DOM.
    function getLevelBars() {
        return [
            ['bbgl-level-num', 'bbgl-level-fill', 'bbgl-level-container'],
            ['bbgl-gym-level-num', 'bbgl-gym-level-fill', 'bbgl-gym-level-container']
        ].map(([n, f, c]) => ({
            num: document.getElementById(n),
            fill: document.getElementById(f),
            container: document.getElementById(c)
        })).filter(b => b.num && b.fill && b.container);
    }

    function setLevelBarNumber(bar, level) {
        bar.num.textContent = 'Lv ' + level;
        bar.container.querySelectorAll('.bbgl-valve-digit').forEach(node => { node.textContent = level; });
        bar.container.dataset.level = level;
    }

    // Chrome doesn't re-lay out SVG text when its web font arrives, so a digit first drawn in the
    // fallback font keeps that font's centring until the text is rewritten.
    if (document.fonts && document.fonts.addEventListener) {
        document.fonts.addEventListener('loadingdone', () => {
            document.querySelectorAll('.bbgl-valve-digit').forEach(node => { node.textContent = node.textContent; });
        });
    }

    // EXP gained since this bar was built lights up (.bbgl-exp-gain in 04). The baseline is
    // the bar's first render, so it lasts until the bar is rebuilt: a page load, or the panel or gym
    // bar being recreated. A level-up lights the new level from 0; a tier change starts over.
    // Fully Bricked never grows, so it never lights.
    function levelGainFrom(fill, atrophy, level, pct) {
        const base = fill._gainBase;
        if (!base || base.atrophy !== atrophy) {
            fill._gainBase = { atrophy, level, pct };
            return null;
        }
        if (atrophy === 2 && level >= 100) return null;
        const from = base.level === level ? base.pct : 0;
        return from < pct - 0.05 ? from : null;
    }

    function setLevelGainFrom(fill, from) {
        if (from === null) fill.style.removeProperty('--bbgl-gain-from');
        else fill.style.setProperty('--bbgl-gain-from', from.toFixed(2));
    }

    function renderLevelBar(bar, expVal) {
        const { atrophy, level, expInLevel, expToNext } = calculateLevelProgress(expVal);
        prefetchLevelDocs(level);
        const pct = expToNext > 0 ? Math.min(100, (expInLevel / expToNext) * 100) : (level >= 100 ? 100 : 0);
        setLevelBarNumber(bar, level);
        bar.fill.style.width = ((pct / 100) * 90).toFixed(2) + '%';
        bar.fill.classList.toggle('level-full', pct >= 99.9);
        setLevelGainFrom(bar.fill, levelGainFrom(bar.fill, atrophy, level, pct));
        if (dom.panel) {
            dom.panel.dataset.atrophy = atrophy;
            dom.panel.dataset.level = level;
        }
        bar.container.dataset.atrophy = atrophy;
        bar.container.dataset.level = level;
        // Read when the level card opens, and refreshed live while it is open on this bar.
        bar.container._levelTip = [atrophy, level, pct];
        if (levelCard.bar === bar.container && levelCard.open) fillLevelCardTip();
    }

    // renderLevelBar() alone always animates the width change via the fill's CSS transition —
    // fine for the real click-triggered climb, wrong for anything that should just snap.
    function renderLevelBarInstant(bar, expVal) {
        bar.fill.style.transition = 'none';
        renderLevelBar(bar, expVal);
        void bar.fill.offsetWidth; // force reflow before re-enabling the CSS transition
        bar.fill.style.transition = '';
    }

    function updateLevelBar(silent) {
        const totalExp = getLiveLevelExp();

        if (runtime._lastLevelExp === undefined) {
            runtime._lastLevelExp = totalExp;
            // First look at the real total: baseline the reward store here, before anything can be
            // earned, so a fresh install doesn't celebrate everything the player already has.
            seedRewardsSeen();
            const bars = getLevelBars();
            bars.forEach(b => renderLevelBar(b, totalExp));
            return;
        }

        const bars = getLevelBars();
        if (!bars.length) return;

        if (totalExp !== runtime._lastLevelExp) {
            // Silent updates — anything that isn't a train click (heartbeat, RESYNC, backfill,
            // post-gym exit sync) — skip the animation queue and snap straight to the value. A
            // level-up sequence playing for exp earned earlier or elsewhere reads as a bug to
            // anyone watching. If a train click's animation is already in flight, leave it
            // running rather than stomping its state; it'll catch up on a later call.
            if (silent) {
                if (!runtime._isAnimatingLevel) {
                    runtime._lastLevelExp = totalExp;
                    bars.forEach(b => renderLevelBarInstant(b, totalExp));
                }
            } else {
                runtime._targetLevelExp = totalExp;
                if (!runtime._isAnimatingLevel) {
                    runLevelAnimationQueue();
                }
            }
        } else if (!runtime._isAnimatingLevel) {
            // Exp is unchanged but bars may be newly created (e.g. panel just opened for the
            // first time this session while training was happening). Only render bars that have
            // never been initialized (empty fill width) — already-correct bars cost nothing.
            bars.forEach(b => {
                if (!b.fill.style.width) renderLevelBar(b, runtime._lastLevelExp);
            });
        }

        const LEVEL_CHARGE_MS = 200;

        async function runLevelAnimationQueue() {
            runtime._isAnimatingLevel = true;
            // Pin the rank readouts to what the bar is showing until each step lands.
            runtime._rankDisplayExp = runtime._lastLevelExp;
            const BASE_SPEED_MS = 1000; // 1 second for a full 100% bar
            let forcedNextTier = null; // set right after an atrophy-crossing animation plays

            while (runtime._lastLevelExp < runtime._targetLevelExp) {
                const currentProg = forcedNextTier !== null
                    ? { atrophy: forcedNextTier, level: 0, expInLevel: 0, expToNext: computeLevelExpCost(0, forcedNextTier) }
                    : calculateLevelProgress(runtime._lastLevelExp);
                forcedNextTier = null;
                const targetProg = calculateLevelProgress(runtime._targetLevelExp);
                const currentRank = currentProg.atrophy * 1000 + currentProg.level;
                const targetRank = targetProg.atrophy * 1000 + targetProg.level;

                if (currentRank < targetRank && currentProg.level >= 100 && currentProg.atrophy < 2) {
                    // Already resting at a tier-complete Lv 100 (e.g. a dev/testing snap) with
                    // more exp still to apply — skip straight to the atrophy sequence instead of
                    // replaying a fill/flash for a "Lv 101" that doesn't exist.
                    await runAtrophyAnimation(currentProg.atrophy, bars);
                    forcedNextTier = currentProg.atrophy + 1;
                } else if (currentRank < targetRank) {
                    const expNeededToFill = currentProg.expToNext - currentProg.expInLevel;
                    const currentPct = parseFloat(bars[0].fill.style.width) || 0;
                    const durationMs = Math.max(150, ((100 - currentPct) / 100) * BASE_SPEED_MS);

                    bars.forEach(b => {
                        b.fill.style.transitionDuration = durationMs + 'ms';
                        b.fill.style.width = '90%';
                        b.fill.classList.add('level-full');
                        setLevelGainFrom(b.fill, levelGainFrom(b.fill, currentProg.atrophy, currentProg.level, 100));
                    });

                    await new Promise(r => setTimeout(r, durationMs + 50));
                    const nextLevel = currentProg.level + 1;
                    if (nextLevel >= 100 && currentProg.atrophy < 2) {
                        // Tier complete: no charge, flash or Lv 100. The full bar just sits there and
                        // the atrophy sequence takes over.
                        runtime._lastLevelExp += expNeededToFill;
                        await runAtrophyAnimation(currentProg.atrophy, bars);
                        forcedNextTier = currentProg.atrophy + 1;
                        continue;
                    }
                    if (nextLevel >= 100) {
                        // Last tier complete: the Fully Bricked sequence, and the charge stays lit.
                        runtime._lastLevelExp += expNeededToFill;
                        await runBrickedAnimation(bars);
                        continue;
                    }
                    // Full bar closes the circuit: the charge lights the fill from the right terminal
                    // back to the left (LEVEL_CHARGE_MS, matching .bbgl-exp-charge), then the flash.
                    bars.forEach(b => b.container.classList.add('bbgl-exp-charging'));
                    await new Promise(r => setTimeout(r, LEVEL_CHARGE_MS));
                    bars.forEach(b => b.container.classList.add('bbgl-level-up-flash'));

                    await new Promise(r => setTimeout(r, 200));
                    bars.forEach(b => { setLevelBarNumber(b, nextLevel); });
                    prefetchLevelDocs(nextLevel);
                    runtime._rankDisplayExp = runtime._lastLevelExp + expNeededToFill;
                    refreshRankDisplays();
                    const bandIdx = levelBandIndex(nextLevel);
                    if (bandIdx > levelBandIndex(currentProg.level)) {
                        emitReward({ kind: 'rank', id: `rank:${currentProg.atrophy}:${bandIdx}`, atrophy: currentProg.atrophy, band: bandIdx, label: atrophyBandTitle(currentProg.atrophy, nextLevel) });
                    }

                    await new Promise(r => setTimeout(r, 650));
                    bars.forEach(b => b.container.classList.remove('bbgl-level-up-flash', 'bbgl-exp-charging'));

                    runtime._lastLevelExp += expNeededToFill;

                    bars.forEach(b => {
                        b.fill.style.transition = 'none';
                        b.fill.style.width = '0%';
                        b.fill.classList.remove('level-full');
                        setLevelGainFrom(b.fill, 0);
                        void b.fill.offsetWidth; // force reflow
                        b.fill.style.transition = '';
                    });
                } else {
                    runtime._lastLevelExp = runtime._targetLevelExp;

                    const currentPct = parseFloat(bars[0].fill.style.width) || 0;
                    const { level, expInLevel, expToNext } = calculateLevelProgress(runtime._lastLevelExp);
                    const targetPct = expToNext > 0 ? Math.min(100, (expInLevel / expToNext) * 100) : (level >= 100 ? 100 : 0);
                    const durationMs = Math.max(150, (Math.abs(targetPct - currentPct) / 100) * BASE_SPEED_MS);

                    bars.forEach(b => {
                        b.fill.style.transitionDuration = durationMs + 'ms';
                        renderLevelBar(b, runtime._lastLevelExp);
                    });

                    await new Promise(r => setTimeout(r, durationMs + 50));
                }
            }

            bars.forEach(b => { b.fill.style.transitionDuration = ''; });
            runtime._lastLevelExp = runtime._targetLevelExp;
            runtime._isAnimatingLevel = false;
            runtime._rankDisplayExp = null;
            refreshRankDisplays();
            // Anything the sequence queued has been waiting for it to finish.
            flushRewards();
        }
    }

    // Bypasses runLevelAnimationQueue() entirely — its while-loop only advances when exp goes
    // up, so an exp DROP (e.g. real -> demo's 0) leaves the bar rendered stale, and an exp jump
    // (e.g. demo's 0 -> real) replays the level-up climb one tier at a time. Demo mode enter/exit
    // both need an instant jump to whichever value is now live, so call this instead of relying
    // on updateLevelBar()'s queue.
    function snapLevelBar() {
        const totalExp = getLiveLevelExp();
        runtime._lastLevelExp = totalExp;
        runtime._targetLevelExp = totalExp;
        runtime._isAnimatingLevel = false;
        runtime._rankDisplayExp = null;
        getLevelBars().forEach(b => {
            b.container.classList.remove('bbgl-level-up-flash', 'bbgl-exp-charging', 'bbgl-exp-final', 'bbgl-crown-hop', 'bbgl-crown-next', 'bbgl-crown-rise', 'bbgl-exp-stall', 'bbgl-atrophy-flicker', 'bbgl-flash-surge', 'bbgl-atrophy-glitch');
            renderLevelBarInstant(b, totalExp);
        });
    }

    // ─── Reward popups ──────────────────────────────────────────────────────
    // Two surfaces, one queue. The rare, run-defining moments (atrophy, Fully Bricked) open a
    // modal; a new rank or title is a toast in the panel's own corner. Plain level-ups don't pop up:
    // the level bar's own sequence is the celebration. Anything new only needs a REWARD_KINDS entry.
    //
    // Every event carries a stable id, and shown ids are remembered in viewState.rewardsSeen, so a
    // resync, backfill or reload can't replay a celebration. On first run the store is seeded from
    // whatever the player has already earned (seedRewardsSeen()), otherwise their first sync would
    // fire dozens of toasts for history.
    //
    // Copy here is placeholder — the real narrative goes in later.
    const REWARD_KINDS = {
        rank: { surface: 'toast', tone: 'rank', title: 'Rank Up', body: () => 'New rank unlocked!' },
        title: { surface: 'toast', tone: 'unlock', title: 'New Title', body: () => 'New title unlocked!' },
        atrophy: { surface: 'modal', tone: 'atrophy', story: true, title: a => a.to === 1 ? 'You are not Fully Bricked.' : 'You are still not Fully Bricked.', refuse: a => a.to === 1 ? { label: 'REJECT', reply: 'This may be hard to accept, but you have to.' } : { label: 'COMPLAIN', reply: "I'm really, really, really sorry." }, body: a => a.to === 1
            ? '<p class="lvl-verdict">You have suffered from <b class="lvl-bad">acute muscle atrophy</b> resulting in <b class="lvl-bad">severe shrinkage</b>.<span class="lvl-cost">Your level has been reset to <b>0</b>, and getting <b class="lvl-brick">Fully Bricked</b> just got harder.</span></p>'
            : `Tier ${a.from} complete. Everything resets — you start again at Lv 0, and the climb is longer this time.` },
        bricked: { surface: 'modal', tone: 'bricked', title: 'Fully Bricked', body: () => 'The last tier is finished. There is nothing left above this.' }
    };
    const TOAST_MS = 8000; // longer than a plain toast: these carry View/Close buttons
    const TOAST_MAX = 3;

    function rewardsSeenStore() {
        if (!viewState.rewardsSeen || typeof viewState.rewardsSeen !== 'object') viewState.rewardsSeen = {};
        return viewState.rewardsSeen;
    }

    // First run only: mark everything already earned as celebrated. Also called after a wipe, where
    // rewardsSeen comes back null.
    function seedRewardsSeen() {
        if (viewState.rewardsSeen && typeof viewState.rewardsSeen === 'object') return;
        const { atrophy, level } = calculateLevelProgress(getLiveLevelExp());
        const seen = {};
        for (let a = 0; a <= atrophy; a++) {
            if (a < atrophy) seen[`atrophy:${a + 1}`] = 1;
            LEVEL_TITLE_BANDS.forEach((band, i) => {
                if (a < atrophy || level >= (i === 0 ? -Infinity : LEVEL_TITLE_BANDS[i - 1].max + 1)) seen[`rank:${a}:${i}`] = 1;
            });
        }
        if (isFullyBricked(atrophy, level)) seen.bricked = 1;
        viewState.rewardsSeen = seen;
        saveViewState();
    }

    // The band a level falls in, as an index into LEVEL_TITLE_BANDS.
    function levelBandIndex(level) {
        const i = LEVEL_TITLE_BANDS.findIndex(b => level <= b.max);
        return i === -1 ? LEVEL_TITLE_BANDS.length - 1 : i;
    }

    // force: dev triggers replay a popup that's already been seen.
    function emitReward(evt, force) {
        if (!REWARD_KINDS[evt.kind]) return;
        if (!force) {
            if (userConfig.popups === false || runtime.demoMode) return;
            const seen = rewardsSeenStore();
            if (seen[evt.id]) return;
            seen[evt.id] = 1;
            saveViewState();
        }
        runtime._rewardQueue = runtime._rewardQueue || [];
        runtime._rewardQueue.push(evt);
        flushRewards();
    }

    // Held back while a level sequence is playing (a toast landing mid-flash reads as a bug), and
    // a toast also waits until there is a bar on screen to hang off — Torn's gym bar counts, so the
    // panel does not have to be open. The queue survives either way; renderPanelContent() and the
    // end of each sequence flush it.
    function flushRewards() {
        const queue = runtime._rewardQueue;
        if (!queue || !queue.length) return;
        if (runtime._isAnimatingLevel) return;
        if (document.getElementById('bbgl-reward-modal')) return;
        const evt = queue[0];
        if (REWARD_KINDS[evt.kind].surface === 'modal') {
            queue.shift();
            openRewardModal(evt);
            return;
        }
        if (!rewardToastHosts().length) return;
        queue.shift();
        showRewardToast(evt);
        if (queue.length) flushRewards();
    }

    // ── Toasts ──
    // The cards float beside the crown, in the gap over the bar, taking no layout space so nothing
    // around them moves. The host is the bar container itself on both surfaces (it carries
    // --bbgl-crown-w, which the card positions off, and sits in a width container for the clamps), so
    // one rule covers them. Every bar on screen gets the card, so an open panel over the gym page
    // shows both — same as the bars themselves.
    function rewardToastHosts() {
        const anchors = [];
        const gym = document.getElementById('bbgl-gym-level-container');
        if (gym && gym.offsetParent !== null) anchors.push(gym);
        const panelBar = dom.panel && dom.panel.style.display !== 'none' ? document.getElementById('bbgl-level-container') : null;
        if (panelBar) anchors.push(panelBar);
        return anchors.map(anchor => {
            let host = anchor.querySelector(':scope > .bbgl-toast-layer');
            if (!host) {
                host = document.createElement('div');
                host.className = 'bbgl-toast-layer';
                anchor.appendChild(host);
            }
            return host;
        });
    }

    // The one route to the titles/ranks page, shared by the reward toasts' View and the level card's
    // View. In page mode, or with the panel open (clicked on the panel or on the gym page under it),
    // it switches views in place. Otherwise it opens page mode in a new tab; the #gymlog-ranks hash
    // has that tab start on the titles page (checkViewRouting()), so this tab's shared view state
    // isn't changed to get it there.
    function openRanksPage() {
        const panel = document.getElementById('bbgl-panel');
        const inPlace = !!panel && (panel.classList.contains('bbgl-mode-page') || (!!panel.style.display && panel.style.display !== 'none'));
        if (!inPlace) {
            window.open('/calendar.php#gymlog-ranks', '_blank');
            return;
        }
        runtime._achPage = 0;
        switchView('achievements');
    }

    // A card shown on both bars is one notification, so dismissing either dismisses its twin.
    function dismissRewardGroup(group) {
        document.querySelectorAll(`.bbgl-toast[data-toast-group="${group}"]`).forEach(dismissRewardToast);
    }

    function dismissRewardToast(toast) {
        if (!toast || toast.dataset.leaving) return;
        toast.dataset.leaving = '1';
        if (toast._timer) clearTimeout(toast._timer);
        if (!userConfig.animations) { toast.remove(); return; }
        toast.classList.add('is-leaving');
        setTimeout(() => toast.remove(), 260);
    }

    function showRewardToast(evt) {
        const hosts = rewardToastHosts();
        if (!hosts.length) return;
        const kind = REWARD_KINDS[evt.kind];
        const group = 'g' + (runtime._toastSeq = (runtime._toastSeq || 0) + 1);
        hosts.forEach(host => {
            // Newest sits nearest the crown, so anything over the cap is the oldest at the far end.
            Array.from(host.children).slice(0, Math.max(0, host.children.length - (TOAST_MAX - 1))).forEach(dismissRewardToast);
            const toast = document.createElement('div');
            toast.className = `bbgl-toast bbgl-toast-${kind.tone}`;
            toast.dataset.toastGroup = group;
            toast.innerHTML = `<div class="bbgl-toast-body">${kind.body(evt)}</div>` +
                `<div class="bbgl-toast-actions">` +
                `<button type="button" class="bbgl-toast-btn bbgl-toast-view">View</button>` +
                `<button type="button" class="bbgl-toast-btn bbgl-toast-close">Close</button>` +
                `</div>`;
            toast.querySelector('.bbgl-toast-view').addEventListener('click', () => {
                dismissRewardGroup(group);
                openRanksPage();
            });
            toast.querySelector('.bbgl-toast-close').addEventListener('click', () => dismissRewardGroup(group));
            host.appendChild(toast);
            toast._timer = setTimeout(() => dismissRewardGroup(group), TOAST_MS);
        });
    }

    // ── Modal ──
    // The atrophy and Fully Bricked modal copy lives in UserDocs/levels/. All three docs are fetched
    // once the player reaches Lv 99, kept in localStorage so the modal opens at once (and offline)
    // when the tier ends, and refetched at most once a day after that so edited copy reaches them.
    // REWARD_KINDS' body is the fallback if they never arrived.
    const LEVEL_DOCS = ['atrophy-1', 'atrophy-2', 'completion'];
    const LEVEL_DOCS_REFRESH_MS = 24 * 60 * 60 * 1000;
    function loadLevelDocs() {
        try { return JSON.parse(localStorage.getItem(KEYS.LEVEL_DOCS)) || {}; } catch (e) { return {}; }
    }
    function prefetchLevelDocs(level) {
        if (level < 99 || runtime._levelDocsFetching) return;
        const store = loadLevelDocs();
        const docs = store.docs || {};
        const stale = !(Date.now() - (store.at || 0) < LEVEL_DOCS_REFRESH_MS);
        const want = stale ? LEVEL_DOCS : LEVEL_DOCS.filter(n => !docs[n]);
        if (!want.length) return;
        runtime._levelDocsFetching = true;
        return Promise.allSettled(want.map(n => {
            delete docCache[docsBase() + 'levels/' + n + '.html'];
            return fetchDoc('levels/' + n).then(html => { docs[n] = html; });
        })).then(results => {
            const ok = results.every(r => r.status === 'fulfilled');
            try { localStorage.setItem(KEYS.LEVEL_DOCS, JSON.stringify({ docs, at: ok ? Date.now() : (store.at || 0) })); } catch (e) {}
        }).finally(() => { runtime._levelDocsFetching = false; });
    }
    function levelDocFor(evt) {
        const name = evt.kind === 'bricked' ? 'completion' : evt.kind === 'atrophy' ? 'atrophy-' + evt.to : null;
        return name ? (loadLevelDocs().docs || {})[name] || null : null;
    }

    function buildRewardModalHTML(evt) {
        const kind = REWARD_KINDS[evt.kind];
        const body = `<div class="bbgl-reward-body">${levelDocFor(evt) || kind.body(evt)}</div>`;
        // Story modals have no X: ACCEPT is the only way out.
        const top = kind.story ? '' : `<div class="close-settings-btn bbgl-close-x" id="bbgl-reward-close" title="Close">${ICONS.CLOSE}</div>`;
        const actions = kind.story ? `<div class="bbgl-reward-actions">${buildButton('bbgl-reward-reject', kind.refuse(evt).label, '', 'border-radius:4px 0 0 4px;')}${buildButton('bbgl-reward-accept', 'ACCEPT', 'purple', 'border-radius:0 4px 4px 0;')}</div>` : '';
        const title = typeof kind.title === 'function' ? kind.title(evt) : kind.title;
        return `<div class="bbgl-modal-overlay" id="bbgl-reward-modal"><div class="bbgl-modal-window${kind.story ? ' bbgl-modal-story' : ''}">${top}${buildSection(title, body + actions, kind.story ? '' : 'margin-bottom:8px;')}</div></div>`;
    }

    function closeRewardModal() {
        const el = document.getElementById('bbgl-reward-modal');
        if (el) el.remove();
        // Whatever queued up behind it (a rank toast from the same climb) goes out now.
        flushRewards();
    }

    function openRewardModal(evt) {
        if (document.getElementById('bbgl-reward-modal')) return;
        document.body.insertAdjacentHTML('beforeend', buildRewardModalHTML(evt));
        const overlay = document.getElementById('bbgl-reward-modal');
        if (!overlay) return;
        if (REWARD_KINDS[evt.kind].story) {
            const story = overlay.querySelector('.lvl-story');
            if (story) story.classList.add('bbgl-modal-scrollbox');
            overlay.querySelector('#bbgl-reward-accept').addEventListener('click', closeRewardModal);
            overlay.querySelector('#bbgl-reward-reject').addEventListener('click', e => {
                e.currentTarget.disabled = true;
                const msg = overlay.querySelector('.lvl-verdict') || overlay.querySelector('.bbgl-reward-body');
                // Only the part above .lvl-cost is swapped, holding its height so the modal doesn't resize.
                const cost = msg.querySelector('.lvl-cost');
                const head = document.createElement('span');
                while (msg.firstChild && msg.firstChild !== cost) head.appendChild(msg.firstChild);
                msg.insertBefore(head, cost);
                head.style.display = 'block';
                const height = head.offsetHeight;
                head.textContent = REWARD_KINDS[evt.kind].refuse(evt).reply;
                head.style.cssText = `display:flex; align-items:center; justify-content:center; min-height:${height}px;`;
            });
            return;
        }
        overlay.querySelector('#bbgl-reward-close').addEventListener('click', closeRewardModal);
        overlay.addEventListener('click', e => { if (e.target === overlay) closeRewardModal(); });
    }

    // Shared timings for the atrophy and Fully Bricked sequences. Each matches its CSS animation
    // (.bbgl-crown-hop, .bbgl-crown-rise, .bbgl-flash-surge); the tier/level swaps under the surge
    // flash's peak (SURGE_SWAP_MS, while the bar is whited out).
    const CROWN_HOLD_MS = 250;
    const CROWN_HOP_MS = 650;
    const CROWN_RISE_MS = 900;
    const SURGE_MS = 900;
    const SURGE_SWAP_MS = 250;
    const waitMs = ms => new Promise(r => setTimeout(r, ms));

    // Opens both sequences: the full bar sits for a beat, the crown hops off and drops out of
    // sight behind the bar, and the next crown rises onto the old valve (.bbgl-crown-next). The
    // caller removes .bbgl-crown-next when the tier/level itself swaps.
    async function runCrownSwap(bars) {
        await waitMs(CROWN_HOLD_MS);
        bars.forEach(b => b.container.classList.add('bbgl-crown-hop'));
        await waitMs(CROWN_HOP_MS);
        bars.forEach(b => {
            b.container.classList.remove('bbgl-crown-hop');
            b.container.classList.add('bbgl-crown-next', 'bbgl-crown-rise');
        });
        await waitMs(CROWN_RISE_MS);
        bars.forEach(b => b.container.classList.remove('bbgl-crown-rise'));
    }

    // Plays the tier-completion gag at the end of Lv 99, where players expect Lv 100: the crown
    // swap, then the usual level-up charge stops about three quarters of the way, the light fails
    // like a broken tube, and a glitched surge flash covers the tier swap. Leaves level/bar reset
    // to the new tier's start level / 0% so the caller's fill loop can continue animating any
    // overflow exp on top of it.
    async function runAtrophyAnimation(fromAtrophy, bars) {
        const toAtrophy = fromAtrophy + 1;
        const swapTier = () => {
            bars.forEach(b => {
                b.container.classList.remove('bbgl-crown-next');
                b.container.dataset.atrophy = toAtrophy;
                b.container.dataset.level = 0;
                setLevelBarNumber(b, 0);
                b.fill.style.transition = 'none';
                b.fill.style.width = '0%';
                b.fill.classList.remove('level-full');
                b.fill._gainBase = null;
                setLevelGainFrom(b.fill, null);
                void b.fill.offsetWidth;
                b.fill.style.transition = '';
            });
            if (dom.panel) { dom.panel.dataset.atrophy = toAtrophy; dom.panel.dataset.level = 0; }
            runtime._rankDisplayExp = runtime._lastLevelExp;
            refreshRankDisplays();
        };
        const celebrate = () => emitReward({ kind: 'atrophy', id: `atrophy:${toAtrophy}`, from: fromAtrophy, to: toAtrophy });

        if (!userConfig.animations) { swapTier(); celebrate(); return; }

        const CHARGE_MS = 900; // the level-up charge, slowed for this (.bbgl-exp-stall)
        const FLICKER_MS = 700;

        await runCrownSwap(bars);

        // The usual level-up charge, slowed and stopped about three quarters of the way along.
        bars.forEach(b => b.container.classList.add('bbgl-exp-stall', 'bbgl-exp-charging'));
        await waitMs(CHARGE_MS);

        // The light starts failing like a broken tube the moment it gets there, then blows: the
        // surge flash, glitched, in a different colour.
        bars.forEach(b => b.container.classList.add('bbgl-atrophy-flicker'));
        await waitMs(FLICKER_MS);
        bars.forEach(b => {
            b.container.classList.remove('bbgl-atrophy-flicker');
            b.container.classList.add('bbgl-level-up-flash', 'bbgl-flash-surge', 'bbgl-atrophy-glitch');
        });
        await waitMs(SURGE_SWAP_MS);
        swapTier();
        await waitMs(SURGE_MS - SURGE_SWAP_MS);

        bars.forEach(b => b.container.classList.remove('bbgl-level-up-flash', 'bbgl-flash-surge', 'bbgl-atrophy-glitch', 'bbgl-exp-charging', 'bbgl-exp-stall'));
        celebrate();
    }

    // Lv 99 to 100 on the last tier, Fully Bricked: the same crown swap, but here the equipment
    // works. The usual charge runs the whole way in the final iridescent colours, then the surge
    // flash (as bright as the atrophy glitch's, in the bar's own colours) covers the valve changing
    // and the level reaching 100. The charge then stays lit for good ([data-level="100"]).
    async function runBrickedAnimation(bars) {
        const reachCap = () => {
            bars.forEach(b => {
                b.container.classList.remove('bbgl-crown-next');
                setLevelBarNumber(b, LEVEL_CAP);
            });
            if (dom.panel) dom.panel.dataset.level = LEVEL_CAP;
            runtime._rankDisplayExp = runtime._lastLevelExp;
            refreshRankDisplays();
        };
        const celebrate = () => emitReward({ kind: 'bricked', id: 'bricked' });

        if (!userConfig.animations) { reachCap(); celebrate(); return; }

        await runCrownSwap(bars);

        bars.forEach(b => b.container.classList.add('bbgl-exp-charging', 'bbgl-exp-final'));
        await waitMs(200); // LEVEL_CHARGE_MS, the normal charge
        bars.forEach(b => b.container.classList.add('bbgl-level-up-flash', 'bbgl-flash-surge'));
        await waitMs(SURGE_SWAP_MS);
        reachCap();
        await waitMs(SURGE_MS - SURGE_SWAP_MS);

        bars.forEach(b => b.container.classList.remove('bbgl-level-up-flash', 'bbgl-flash-surge', 'bbgl-exp-charging', 'bbgl-exp-final'));
        celebrate();
    }

    // The toolbar's clipboard in the label's own colour, beside each Ledger stat label.
    const COPY_GLYPH = ICONS.CLIPBOARD.replace(ASSETS.GRADIENT, '').replace('url(#bbgl_silver_grad)', 'currentColor');

    function renderStats(sl, rawLbl) {
        const c = dom.ledgerView;
        if (!c) return;
        if (!sl.stats) sl = DataController._hydrate(sl, [], rawLbl, 'DAY');
        const s = sl.stats,
            isP = sl.resolution !== 'DAY';
        const dEl = dom.dateLabel;
        if (dEl) {
            const isExp = dom.panel.classList.contains('bbgl-expanded') || dom.panel.classList.contains('bbgl-mode-page');
            let l;
            if (sl.resolution === 'WEEK') {
                const start = sl._weekStart || (sl._dailyList && sl._dailyList.length > 0 ? sl._dailyList[0].date : null) || sl.date;
                const end = sl._weekEnd || (sl._dailyList && sl._dailyList.length > 0 ? sl._dailyList[sl._dailyList.length - 1].date : null) || sl.date;
                l = `Week of ${Formatter.dateMonthDay(start)}<span class="view-exp"> - ${Formatter.dateMonthDay(end)}</span>`;
            } else {
                l = isExp ? Formatter.dateFull(sl.label) : Formatter.datePretty(sl.label);
                if (!l) l = sl.label;
                if (sl.resolution === 'MONTH') {
                    l = sl.label + ' ' + calendarState.year;
                } else if (isP && sl._dailyList.length > 0 && sl.resolution !== 'ALL') {
                    const endLabel = Formatter.dateMonthDay(sl._dailyList[sl._dailyList.length - 1].date);
                    l += `<span class="view-exp"> (${Formatter.dateMonthDay(sl._dailyList[0].date)} - ${endLabel})</span>`;
                }
            }
            dEl.innerHTML = l;
        }
        const sumEl = dom.summaryLabel;
        if (sumEl) sumEl.innerHTML = `Total E: ${numHTML(s.total.cost)} <span style="opacity:0.3; margin:0 6px">|</span> Total Gains: ${numHTML(s.total.gain)}`;
        runtime.currentStats = {
            sl,
            s
        };
        // Ledger energy-item counters. Two fixed counters (primary drug per config + Refill) always
        // show when the bar is visible; the avg parens and the dynamic per-item counters are
        // .view-exp / .bbgl-ic-dyn (expanded/page only). Each reads sl.items, which _hydrate
        // aggregates over the slice's period — so an item only appears in the buckets it was used in.
        if (dom.itemCounters) {
            const items = sl.items || {};
            const isDay = sl.resolution === 'DAY';
            const cnt = code => items[code] || 0;
            const shortOf = code => (ITEM_LOG_META[code] && ITEM_LOG_META[code].short) || `#${code}`;
            const drugCode = userConfig.drugTracker === 'lsd' ? 2230 : XANAX_LOG;
            const secondaryCode = userConfig.drugTracker === 'lsd' ? XANAX_LOG : 2230;
            const parts = [];

            // 1. Primary drug (always). Avg/day parens are week+ only, shown in every panel mode
            // (including compact); daily view shows just the count (a single-day avg changes daily
            // and is confusing).
            let drugSub = '';
            if (!isDay) {
                const days = DataController.periodCalendarDays(sl);
                const drugAvg = days > 0 ? cnt(drugCode) / days : 0;
                drugSub = sl.resolution === 'ALL' ? '' : `<span class="bbgl-ic-sub">(${drugAvg.toFixed(2)})</span>`;
            }
            const nameOf = (c) => {
                if (c === 2290) return 'Xanax';
                if (c === 2230) return 'LSD';
                if (c === 2040) return 'Cans';
                if (c === 2190) return 'FHC';
                if (c === 8981) return 'Eggs';
                return shortOf(c);
            };
            const isAll = sl.resolution === 'ALL';
            const drugTip = `<div style="text-align:center">${nameOf(drugCode)} Taken` + ((!isDay && !isAll) ? `<br><span class="tt-sub">(Avg/Day)</span>` : ``) + `</div>`;
            parts.push(`<span class="bbgl-ic" data-tooltip-html='${drugTip}'>${shortOf(drugCode)}: ${cnt(drugCode)}${drugSub}</span>`);

            // 2. Dynamic energy counters (expanded/page only via .bbgl-ic-dyn), only when used.
            // Order: Cans → FHC → secondary drug → Egg (most common to least common).
            [ECAN_LOG, 2190, secondaryCode, 8981].forEach(code => {
                const c = cnt(code);
                if (c <= 0) return;
                const sub = (code === ECAN_LOG && sl.resolution !== 'ALL') ? `<span class="bbgl-ic-sub">(+${Math.round(sl.ecanEnergy || 0)})</span>` : '';
                let dynTip = '';
                if (code === ECAN_LOG) {
                    dynTip = `<div style="text-align:center">Cans Used` + (!isAll ? `<br><span class="tt-sub">(Energy Gained)</span>` : ``) + `</div>`;
                } else {
                    dynTip = `<div style="text-align:center">${nameOf(code)} Used</div>`;
                }
                parts.push(`<span class="bbgl-ic bbgl-ic-dyn" data-tooltip-html='${dynTip}'>${shortOf(code)}: ${c}${sub}</span>`);
            });

            // 3. Refill (always, last): daily = used-today check; week+ = used/calendar-days ratio.
            const refills = cnt(4900);
            const refillVal = isDay ?
                (refills > 0 ? `<span class="bbgl-ic-yes">✓</span>` : `<span class="bbgl-ic-no">✗</span>`) :
                `${refills}`;
            const refillTip = `<div style="text-align:center">Refills Used</div>`;
            parts.push(`<span class="bbgl-ic" data-tooltip-html='${refillTip}'>Refill: ${refillVal}</span>`);

            dom.itemCounters.innerHTML = parts.join('');
        }
        const todayStr = Formatter.dateLogical();
        const slLastDate = sl._dailyList && sl._dailyList.length > 0 ? sl._dailyList[sl._dailyList.length - 1].date : sl.date;
        const isCurrentPeriod = sl.resolution === 'ALL' || slLastDate >= todayStr;
        const col = (lc, k, cl) => {
            const d = s[k],
                ft = STAT_NAMES[k];
            let rh = '',
                rt = '';
            const fmtR = (n) => Formatter.num(n, 'mid');
            const mkTip = (r1, r2, pct, sg) => `<div style='text-align:center;line-height:1.6'><div style='margin-bottom:0px'>Growth Rate</div><div style='font-size:0.85em;opacity:0.35;margin-bottom:3px'>(Gains/150E)</div><div>${fmtR(r1)} \u2192 ${fmtR(r2)}</div><div style='font-size:0.85em;color:#aaa'>${sg}${Formatter.pct(pct)}%</div></div>`;
            if (isP && k !== 'total') {
                let th = `<span style="opacity:0.3">--</span>`;
                if (userConfig.ratesEnabled && sl._dailyList.length > 0) {
                    const _fpd = new Date(sl._dailyList[0].date + 'T00:00:00Z');
                    _fpd.setUTCDate(_fpd.getUTCDate() - 1);
                    const r1 = DataController.getHistoricalRate(_fpd.toISOString().slice(0, 10), k),
                        r2 = DataController._hydrate(sl._dailyList[sl._dailyList.length - 1], [], '', 'DAY').stats[k].rate,
                        del = r2 - r1,
                        sg = del >= 0 ? '+' : '',
                        pct = r1 > 0 ? ((r2 - r1) / r1) * 100 : 0;
                    th = `<div class="rates-group" style="display:flex;flex-direction:column;align-items:center;line-height:1.1"><span>${numHTML(del, 'mid', sg)}</span><span class="view-exp rate-pct" style="font-size:0.8em;opacity:0.7;margin-top:2px;margin-bottom:-2px;">(${sg}${Formatter.pct(pct)}%)</span></div>`;
                    rt = mkTip(r1, r2, pct, sg);
                }
                rh = userConfig.ratesEnabled ? th : '';
            } else {
                if (userConfig.ratesEnabled && k !== 'total') {
                    const _pd = new Date(sl.date + 'T00:00:00Z');
                    _pd.setUTCDate(_pd.getUTCDate() - 1);
                    const r1 = DataController.getHistoricalRate(_pd.toISOString().slice(0, 10), k),
                        r2 = d.rate,
                        del = r2 - r1,
                        sg = del >= 0 ? '+' : '',
                        pct = r1 > 0 ? (del / r1) * 100 : 0;
                    rh = userConfig.ratesEnabled ? numHTML(d.rate) : '';
                    rt = mkTip(r1, r2, pct, sg);
                } else {
                    rh = userConfig.ratesEnabled ? numHTML(d.rate) : '';
                    rt = `Growth Rate (Gains / 150E)`;
                }
            }
            return `<div class="stat-column" data-copy-stat="${k}"><div class="col-header cell-stack"><div class="l-top c-label ${cl} bbgl-copy-label" data-tooltip="Click to copy ${ft} data" style="cursor:pointer"><span class="bbgl-copy-txt"><span class="view-std">${lc}</span><span class="view-exp">${ft}</span><span class="bbgl-copy-ico" aria-hidden="true">${COPY_GLYPH}</span></span></div><div class="l-bot" data-tooltip="${isP ? `Energy Used on ${ft}` : `Energy Used`}">${numHTML(d.cost)} E</div></div><div class="bbgl-spacer"></div><div class="col-data-block cell-stack c-gain"><div class="l-top" data-tooltip="${ft} Gained">+${numHTML(d.gain)}</div><div class="l-bot" data-tooltip="${rt}">${rh}</div></div><div class="bbgl-spacer"></div><div class="col-data-block cell-stack c-total"><div class="l-top" data-tooltip="${isCurrentPeriod ? 'Current' : 'Ending'} ${ft}">${numHTML(d.end)}</div><div class="l-bot" data-tooltip="Starting ${ft}">${numHTML(d.start)}</div></div></div>`;
        };
        c.innerHTML = ` ${col('STR', 'str', 't-str')} ${col('DEF', 'def', 't-def')} ${col('SPD', 'spd', 't-spd')} ${col('DEX', 'dex', 't-dex')} `;
        scheduleLedgerFit();
    }

    function generateRichTooltip(sl) {
        const f = n => Formatter.num(n, 'tight'),
            fg = (n) => (n > 0 ? '+' : '') + f(n),
            s = sl.stats;
        const MOS = CONSTANTS.MONTHS_SHORT;
        let lbl;
        if (sl.resolution === 'DAY') {
            const d = Formatter.parse(sl.date);
            lbl = `${MOS[d.getUTCMonth()]} ${d.getUTCDate()} • ${d.getUTCFullYear()}`;
        } else if (sl.resolution === 'WEEK') {
            if (sl._weekStart && sl._weekEnd) {
                const dS = Formatter.parse(sl._weekStart);
                lbl = `Week of ${MOS[dS.getUTCMonth()]} ${dS.getUTCDate()} • ${dS.getUTCFullYear()}`;
            } else {
                lbl = sl.label || Formatter.datePretty(sl.date);
            }
        } else if (sl.resolution === 'MONTH') {
            const mIdx = CONSTANTS.MONTHS.indexOf(sl.label);
            const year = sl._dailyList && sl._dailyList.length > 0 ? sl._dailyList[0].date.slice(0, 4) : (sl.date ? sl.date.slice(0, 4) : String(calendarState.year));
            lbl = `${mIdx >= 0 ? MOS[mIdx] : sl.label} • ${year}`;
        } else if (sl.resolution === 'YEAR') {
            const days = sl._dailyList ? sl._dailyList.filter(d => d.eSpent && d.eSpent.total > 0).length : 0;
            lbl = `${days} Day${days !== 1 ? 's' : ''} • ${sl.label}`;
        } else {
            lbl = Formatter.datePretty(sl.label || sl.date);
        }
        let h = `<div class="tt-header">${lbl}</div><div class="tt-energy" style="margin-bottom:6px; padding-bottom:4px; border-bottom:1px solid #555;">Energy: ${f(s.total.cost)}</div><div style="display:grid; grid-template-columns: 28px 1fr 1fr 1fr; column-gap:10px; row-gap:2px; font-family:'Arial', sans-serif; font-size:11px;">`;
        const hs = "color:#666; font-size:9px; text-align:right; margin-bottom:2px;";
        h += `<div style="grid-column:2; ${hs}">Start</div><div style="grid-column:3; ${hs}">Gain</div><div style="grid-column:4; ${hs}">End</div>`;
        const r = (n, c, o, t = false) => {
            const st = t ? "border-top:1px solid #444; padding-top:4px; margin-top:2px;" : "";
            return `<div style="color:${c}; font-weight:700; ${st}">${n}</div><div style="text-align:right; color:#888; ${st}">${f(o.start)}</div><div style="text-align:right; color:${CONSTANTS.COLORS.GAINS}; font-weight:700; ${st}">${fg(o.gain)}</div><div style="text-align:right; color:#fff; font-weight:700; ${st}">${f(o.end)}</div>`;
        };
        h += r('STR', CONSTANTS.COLORS.STR, s.str) + r('DEF', CONSTANTS.COLORS.DEF, s.def) + r('SPD', CONSTANTS.COLORS.SPD, s.spd) + r('DEX', CONSTANTS.COLORS.DEX, s.dex) + r('TOT', CONSTANTS.COLORS.TOT, s.total, true);
        return h + `</div>`;
    }

    function updateFooterTooltip() {
        const b = document.getElementById('bbgl-gym-tab');
        if (!b) return;
        const isP = document.body.classList.contains('bbgl-page-mode-active');
        const txt = isP ? 'Disabled while viewing the log in Page View' : 'Big Black Gym Log';
        if (b.getAttribute('data-tooltip') !== txt) b.setAttribute('data-tooltip', txt);
    }

    function handleDomMutation() {
        injectGymLevelBar();
        injectBestGymToggle();
        const loc = userConfig.buttonLocation,
            showFooter = loc === 'notes' || loc === 'both',
            showSidebar = loc === 'sidebar' || loc === 'both';
        if (loc === _lastButtonLocation) {
            const gtCached = dom.gymTab && dom.gymTab.isConnected ? dom.gymTab : null;
            const sbDCached = dom.sbDesktop && dom.sbDesktop.isConnected ? dom.sbDesktop : null;
            const sbMCached = dom.sbMobile && dom.sbMobile.isConnected ? dom.sbMobile : null;
            const footerOk = !showFooter || !!gtCached;
            const sidebarOk = !showSidebar || !!sbDCached;
            if (footerOk && sidebarOk) {
                if (!gtCached) dom.gymTab = null;
                if (!sbDCached) dom.sbDesktop = null;
                if (!sbMCached) dom.sbMobile = null;
                if (showFooter && gtCached && dom.notesBtn && dom.notesBtn.isConnected && gtCached.nextSibling !== dom.notesBtn) {
                    dom.notesBtn.parentNode.insertBefore(gtCached, dom.notesBtn);
                }
                if (showSidebar) {
                    syncSidebarState();
                    if (sbReleaseFallback(SB_MOBILE, dom.sbMobile)) dom.sbMobile = null;
                    if (sbReleaseFallback(SB_FLYOUT, dom.sbFlyout)) dom.sbFlyout = null;
                    if (sbReleaseFallback(SB_DESKTOP, dom.sbDesktop)) {
                        dom.sbDesktop = null;
                        injectSidebarButton(SB_DESKTOP, false);
                        dom.sbDesktop = document.getElementById(SB_DESKTOP.id);
                    }
                    if (!dom.sbMobile || !dom.sbMobile.isConnected) {
                        const mt = sbAnchorNode(SB_MOBILE);
                        if (mt) {
                            injectSidebarButton(SB_MOBILE, true);
                            dom.sbMobile = document.getElementById(SB_MOBILE.id);
                        }
                    }
                    if (!dom.sbFlyout || !dom.sbFlyout.isConnected) {
                        const ft = sbAnchorNode(SB_FLYOUT);
                        if (ft) {
                            injectSidebarButton(SB_FLYOUT, true);
                            dom.sbFlyout = document.getElementById(SB_FLYOUT.id);
                        }
                    }
                }
                return;
            }
        }
        Perf.start('handleDomMutation');
        const _prevNotesBtn = dom.notesBtn,
            _prevPeopBtn = dom.peopleBtn,
            _prevSettBtn = dom.settingsBtn,
            _prevChatRoot = dom.chatRoot;
        if (!dom.notesBtn || !dom.notesBtn.isConnected) dom.notesBtn = document.getElementById('notes_panel_button');
        if (!dom.peopleBtn || !dom.peopleBtn.isConnected) dom.peopleBtn = document.getElementById('people_panel_button');
        if (!dom.settingsBtn || !dom.settingsBtn.isConnected) dom.settingsBtn = document.getElementById('notes_settings_button');
        if (!dom.chatRoot || !dom.chatRoot.isConnected) dom.chatRoot = _bbglGetChatRoot();
        if (dom.notesBtn !== _prevNotesBtn || dom.peopleBtn !== _prevPeopBtn || dom.settingsBtn !== _prevSettBtn || dom.chatRoot !== _prevChatRoot) attachLayoutObservers();
        if (!dom.gymTab || !dom.gymTab.isConnected) dom.gymTab = document.getElementById('bbgl-gym-tab');
        const mb = dom.gymTab;
        if (!dom.sbDesktop || !dom.sbDesktop.isConnected) dom.sbDesktop = document.getElementById(SB_DESKTOP.id);
        if (!dom.sbMobile || !dom.sbMobile.isConnected) dom.sbMobile = document.getElementById(SB_MOBILE.id);
        if (!dom.sbFlyout || !dom.sbFlyout.isConnected) dom.sbFlyout = document.getElementById(SB_FLYOUT.id);
        if (showSidebar && (!dom.sbDesktop || !dom.sbMobile)) {
            if (!dom.sbDesktopTarget || !dom.sbDesktopTarget.isConnected) dom.sbDesktopTarget = sbAnchorNode(SB_DESKTOP);
            if (!dom.sbMobileTarget || !dom.sbMobileTarget.isConnected) dom.sbMobileTarget = sbAnchorNode(SB_MOBILE);
        }
        if (showSidebar && !dom.sbFlyout) {
            if (!dom.sbFlyoutTarget || !dom.sbFlyoutTarget.isConnected) dom.sbFlyoutTarget = sbAnchorNode(SB_FLYOUT);
        }
        const nb = dom.notesBtn;
        if (showFooter && nb && !mb) {
            injectFooterButton(nb);
            dom.gymTab = document.getElementById('bbgl-gym-tab');
        } else if (showFooter && nb && mb && mb.nextSibling !== nb) {
            nb.parentNode.insertBefore(mb, nb);
        } else if (!showFooter && mb) {
            mb.remove();
            dom.gymTab = null;
        }
        const dt = dom.sbDesktopTarget,
            mt = dom.sbMobileTarget,
            ft = dom.sbFlyoutTarget;
        if (showSidebar) {
            if (dt && !dom.sbDesktop) {
                injectSidebarButton(SB_DESKTOP, false);
                dom.sbDesktop = document.getElementById(SB_DESKTOP.id);
            }
            if (mt && !dom.sbMobile) {
                injectSidebarButton(SB_MOBILE, true);
                dom.sbMobile = document.getElementById(SB_MOBILE.id);
            }
            if (ft && !dom.sbFlyout) {
                injectSidebarButton(SB_FLYOUT, true);
                dom.sbFlyout = document.getElementById(SB_FLYOUT.id);
            }
        } else {
            const dEl = dom.sbDesktop,
                mEl = dom.sbMobile,
                fEl = dom.sbFlyout;
            if (dEl) {
                const sl = dEl.closest('.swiper-slide');
                sl ? sl.remove() : dEl.remove();
                dom.sbDesktop = null;
            }
            if (mEl) {
                const sl = mEl.closest('.swiper-slide');
                sl ? sl.remove() : mEl.remove();
                dom.sbMobile = null;
            }
            if (fEl) {
                fEl.remove();
                dom.sbFlyout = null;
            }
        }
        _lastButtonLocation = loc;
        if (showSidebar) syncSidebarState();
        Perf.end('handleDomMutation');
    }
    const SB_DESKTOP = {
            target: '#nav-gym[class*="area-desktop"]',
            fallback: '#nav-calendar[class*="area-desktop"]',
            container: 'area-desktop___vZLI8',
            link: 'desktopLink___SG2RU',
            row: 'area-row___iBD8N',
            id: 'nav-gym-log-desktop'
        },
        SB_MOBILE = {
            target: '#nav-gym[class*="area-mobile"]:not(#fly-out-panel *)',
            fallback: '#nav-calendar[class*="area-mobile"]:not(#fly-out-panel *)',
            container: 'area-mobile___sx8BQ',
            link: 'mobileLink___xTgRa sidebarMobileLink',
            row: 'area-row___iBD8N',
            slide: 'swiper-slide slide___se7hj',
            id: 'nav-gym-log-mobile'
        },
        SB_FLYOUT = {
            target: '#fly-out-panel [id="nav-gym"]',
            fallback: '#fly-out-panel [id="nav-calendar"]',
            container: 'area-mobile___AK1cR notList___jrp60',
            link: 'link___tg6eQ mobileLink___NbSV4',
            row: 'areaRow___Eheay',
            id: 'nav-gym-log-flyout'
        },
        GYM_LOG_ICON = `<svg xmlns="http://www.w3.org/2000/svg" stroke="transparent" stroke-width="0" width="18" height="18" viewBox="60 20 280 215"><defs><linearGradient id="bbgl_notif_purple_grad" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#d896e0"></stop><stop offset="100%" stop-color="#ab47bc"></stop></linearGradient></defs><g transform="scale(1, 1.15)"><path d="${ICONS.LOGO_PATH}"></path></g></svg>`;

    function syncSidebarState() {
        const a = window.location.hash.includes('gymlog'),
            ids = [SB_DESKTOP.id, SB_MOBILE.id, SB_FLYOUT.id];
        // Inert marker — Torn no longer lights its nav icons on the active page, so nothing styles
        // this any more. Kept because it anchors the add/strip symmetry below (the else-branch
        // clears every active___* class regardless of origin). The visible selected state now
        // comes purely from Torn's own class, learned just below.
        const BBGL_ACTIVE = 'active___bbgl';
        // Torn's native highlight is keyed on its own hashed active class (one hash per build).
        // Opportunistically learn it from any genuinely-active nav item and cache it, so it can be
        // reapplied on the gym-log page. If never seen this session (e.g. a direct load straight
        // onto the gym log), the entry just shows no selected state. Learned once and stopped —
        // this probe is the only unanchored selector on this path and syncSidebarState runs on
        // every DOM mutation — so a stale hash after a Torn rebuild only costs cosmetics until reload.
        if (!runtime._sidebarActiveCls) {
            const probe = document.querySelector('[id^="nav-"][class*="active___"]');
            if (probe && !ids.includes(probe.id)) {
                const real = Array.from(probe.classList).find(c => c.startsWith('active___') && c !== BBGL_ACTIVE);
                if (real) runtime._sidebarActiveCls = real;
            }
        }
        const realActive = runtime._sidebarActiveCls;
        if (a) {
            ids.forEach(id => {
                const c = document.getElementById(id);
                if (!c) return;
                if (!c.classList.contains(BBGL_ACTIVE)) c.classList.add(BBGL_ACTIVE);
                if (realActive && !c.classList.contains(realActive)) c.classList.add(realActive);
            });
            const strip = el => Array.from(el.classList).filter(cls => cls.startsWith('active___')).forEach(cls => el.classList.remove(cls));
            if (realActive) {
                // Same scope as the fallback below (nav entries and their descendants, never our
                // own), but driven off the class bucket instead of two attribute-substring scans:
                // selectors match right-to-left, so this starts from the handful of elements that
                // actually carry Torn's active class rather than enumerating every [id^="nav-"]
                // and re-scanning each one's subtree. Runs on every mutation batch while the gym
                // log page is open, so the difference compounds.
                const ownSel = ids.map(i => '#' + i).join(',');
                document.querySelectorAll(`[id^="nav-"].${realActive}, [id^="nav-"] .${realActive}`).forEach(el => {
                    if (el.closest(ownSel)) return;
                    strip(el);
                });
            } else {
                // Hash not learned yet (nothing has been active this session). One-time path.
                document.querySelectorAll('[id^="nav-"]').forEach(navEl => {
                    if (ids.includes(navEl.id)) return;
                    [navEl, ...navEl.querySelectorAll('[class*="active___"]')].forEach(strip);
                });
            }
        } else {
            ids.forEach(id => {
                const c = document.getElementById(id);
                if (c) Array.from(c.classList).filter(cls => cls.startsWith('active___')).forEach(cls => c.classList.remove(cls));
            });
        }
    }

    function getTopCeiling() {
        if (_topCeilingCache !== null && Date.now() - _topCeilingTs < 250) return _topCeilingCache;
        let ceiling = 50;
        if (window.innerWidth >= 1000 || window.scrollY > 10) {
            _topCeilingCache = ceiling;
            _topCeilingTs = Date.now();
            return ceiling;
        }
        const maxNavHeight = window.innerHeight * 0.4;
        for (const el of document.body.children) {
            if (el.id && el.id.startsWith('bbgl-')) continue;
            const style = window.getComputedStyle(el);
            if (style.position === 'fixed') {
                const rect = el.getBoundingClientRect();
                if (rect.top < 10 && rect.bottom > ceiling && (rect.bottom - rect.top) < maxNavHeight) ceiling = Math.ceil(rect.bottom);
            }
        }
        _topCeilingCache = ceiling;
        _topCeilingTs = Date.now();
        return ceiling;
    }

    // True if any node in the list is — or contains — one of Torn's open/visible window shells.
    // Hoisted out of the lifecycle observer's callback so it isn't reallocated every time
    // attachLayoutObservers() re-arms, and so the two node lists can be walked in place instead of
    // being spread into a throwaway array per mutation record.
    function _containsLayoutWindow(nodeList) {
        if (!nodeList || !nodeList.length) return false;
        for (const n of nodeList) {
            if (!n || n.nodeType !== 1) continue;
            const cn = n.className || '';
            if (typeof cn === 'string' && (cn.includes('visible___') || cn.includes('opened___'))) return true;
            // The subtree probe is the expensive half of this scan, and a node with no element
            // children cannot possibly contain a match.
            if (n.firstElementChild && n.querySelector('[class*="visible___"], [class*="opened___"]')) return true;
        }
        return false;
    }

    function _getLayoutWindows() {
        const out = new Set();
        document.querySelectorAll('[class*="visible___"], [class*="opened___"]').forEach(w => {
            if (!w || w.id === 'bbgl-panel') return;
            if (w.id === 'notes_panel_button' || w.id === 'people_panel_button' || w.id === 'notes_settings_button') return;
            if ((w.offsetWidth || 0) < 120 || (w.offsetHeight || 0) < 120) return;
            out.add(w);
        });
        return Array.from(out);
    }

    function _syncLayoutResizeTargets(precomputedWindows) {
        if (!runtime.layoutResizeObserver) return;
        const prev = runtime._layoutResizeTargets || (runtime._layoutResizeTargets = new Set());
        const next = new Set();
        (precomputedWindows || _getLayoutWindows()).forEach(w => {
            next.add(w);
            if (!prev.has(w)) runtime.layoutResizeObserver.observe(w);
        });
        prev.forEach(w => {
            if (!next.has(w)) {
                try {
                    runtime.layoutResizeObserver.unobserve(w);
                } catch (_) {}
                prev.delete(w);
            }
        });
        next.forEach(w => prev.add(w));
    }

    // Applies (or releases, with `offset` = '') the chat-window shove. Shared by the closed-panel
    // fast path and the full pass below so the release stays byte-identical to what the full pass
    // would have written.
    function _applyChatShove(shoveTargets, offset) {
        shoveTargets.forEach(t => {
            t.style.right = offset;
            const _tr = t.style.transition || '';
            if (!_tr.includes('right')) t.style.transition = _tr ? _tr + ', right 0.2s ease-out' : 'right 0.2s ease-out';
        });
    }

    function handleLayout() {
        const p = dom.panel,
            tb = dom.gymTab,
            isPanelOpen = p && p.style.display !== 'none';
        if (!p || p.classList.contains('bbgl-mode-page')) {
            if (tb) tb.classList.toggle('bbgl-tab-active', !!isPanelOpen);
            return;
        }
        // Closed panel: the only effects that actually have to land are the tab going inactive
        // and the chat shove being released — both idempotent, so do them once per close and let
        // every later layout event fast-path out instead of re-measuring a display:none panel.
        if (!isPanelOpen) {
            if (tb) tb.classList.remove('bbgl-tab-active');
            if (!runtime._layoutClosedReset) {
                runtime._layoutClosedReset = true;
                _applyChatShove(_bbglGetChatShoveTargets(), '');
            }
            return;
        }
        runtime._layoutClosedReset = false;
        const peopBtn = (dom.peopleBtn && dom.peopleBtn.isConnected) ? dom.peopleBtn : (dom.peopleBtn = document.getElementById('people_panel_button'));
        const settBtn = (dom.settingsBtn && dom.settingsBtn.isConnected) ? dom.settingsBtn : (dom.settingsBtn = document.getElementById('notes_settings_button'));
        const noteBtn = (dom.notesBtn && dom.notesBtn.isConnected) ? dom.notesBtn : (dom.notesBtn = document.getElementById('notes_panel_button'));
        if (!dom.chatRoot || !dom.chatRoot.isConnected) dom.chatRoot = _bbglGetChatRoot();
        const isOpen = (b) => b && b.className.includes('opened___');
        const peopOpen = isOpen(peopBtn),
            settOpen = isOpen(settBtn),
            notesOpen = isOpen(noteBtn);
        const innerW = window.innerWidth;
        const topCeiling = getTopCeiling();
        const visWins = _getLayoutWindows();
        _syncLayoutResizeTargets(visWins);
        let isNotesExpanded = false;
        let maxNonChatWidth = 0;
        const winInfo = [];
        const shoveTargets = _bbglGetChatShoveTargets();
        visWins.forEach(w => {
            const inChat = _bbglIsChatWindow(w, shoveTargets);
            const rect = w.getBoundingClientRect();
            const dist = innerW - rect.right;
            if (notesOpen && !inChat) maxNonChatWidth = Math.max(maxNonChatWidth, w.offsetWidth || 0);
            winInfo.push({
                w,
                rect,
                dist,
                inChat
            });
        });
        if (notesOpen) isNotesExpanded = maxNonChatWidth > 500 || (innerW <= 620 && maxNonChatWidth > innerW * 0.75);
        let off = LAYOUT.BASE_RIGHT;
        if (peopOpen) off += 303;
        if (settOpen) off += 303;
        if (notesOpen) off += isNotesExpanded ? 582 : 303;
        let pRight, pOpacity, pPointer;
        if (innerW - off < 40) {
            pRight = `${innerW + 50}px`;
            pOpacity = '0';
            pPointer = 'none';
        } else {
            const panelWidth = viewState.expanded ? 576 : 300;
            if (off <= LAYOUT.BASE_RIGHT) {
                const maxOff = innerW - panelWidth - 0;
                if (off > maxOff) off = Math.max(0, maxOff);
            }
            pRight = `${off}px`;
            pOpacity = '1';
            pPointer = 'auto';
        }
        const totalShift = viewState.expanded ? 581 : 305;
        // Guarded: classList.add() writes the attribute even when the class is already there, and the
        // tab sits inside #chatRoot, whose class changes re-run this function (attachLayoutObservers()).
        // Unguarded, that looped every frame the panel was open.
        if (tb && !tb.classList.contains('bbgl-tab-active')) tb.classList.add('bbgl-tab-active');
        p.style.setProperty('max-height', `calc(100vh - ${topCeiling}px)`, 'important');
        p.style.right = pRight;
        p.style.opacity = pOpacity;
        p.style.pointerEvents = pPointer;
        // Defensive: clears a stale transform the parent container might still carry.
        const _staleParent = (shoveTargets[0] && shoveTargets[0].parentElement) || null;
        if (_staleParent && _staleParent.style.transform) _staleParent.style.transform = '';
        _applyChatShove(shoveTargets, `${totalShift}px`);
        winInfo.forEach(({
            w,
            inChat
        }) => {
            if (!inChat) {
                w.style.transform = '';
                return;
            }
        });
    }

    // True when every record in a MutationObserver batch happened inside BBGL's own tooltip or panel.
    // The document.body-subtree observer (domObs in 10-section-ix-init.js, which also feeds watchLayoutLifecycle below)
    // exist to notice Torn rebuilding its page, but they also fired on the script's own churn — the
    // tooltip's content swap on every new hover target, shine elements built on first hover, calendar
    // and graph re-renders — and ran their checks again each time. A record's target is the node
    // whose children changed, so BBGL's own elements being added/removed by Torn (target = Torn's
    // parent) never count as "own" and still get handled.
    function _bbglMutationsAreOwn(muts) {
        for (const m of muts) {
            const t = m.target;
            const el = t && (t.nodeType === 1 ? t : t.parentElement);
            if (!el || !el.closest('#bbgl-tooltip, #bbgl-panel')) return false;
        }
        return true;
    }

    function _bbglGetChatRoot() {
        return document.getElementById('chatRoot');
    }

    // Walks up from each open window's message list because the message rows (`virtualItem___`)
    // also match [class*="item___"].
    function _bbglGetChatShoveTargets() {
        const targets = [];
        document.querySelectorAll('#chatRoot [class*="scrollWrapper___"]').forEach(sw => {
            const wrap = sw.closest('[class*="item___"]');
            if (wrap && !targets.includes(wrap)) targets.push(wrap);
        });
        return targets;
    }

    function _bbglIsChatWindow(w, shoveTargets) {
        if (!w) return false;
        if (shoveTargets && shoveTargets.some(t => t === w || t.contains(w) || w.contains(t))) return true;
        const cls = w.className || '';
        return typeof cls === 'string' && cls.toLowerCase().includes('chat');
    }

    function attachLayoutObservers() {
        _layoutObservers.forEach(o => {
            if (o.disconnect) o.disconnect();
        });
        _layoutObservers = [];
        const onLayoutChange = function onLayoutChange() {
            if (runtime.layoutRafId) return;
            runtime.layoutRafId = requestAnimationFrame(function onLayoutFrame() {
                runtime.layoutRafId = null;
                // handleLayout() already enumerates the visible windows and syncs the
                // ResizeObserver off that same list. Calling _syncLayoutResizeTargets() here too
                // meant every layout event ran _getLayoutWindows() twice, and that helper reads
                // offsetWidth/offsetHeight per candidate — a forced synchronous layout per pass.
                // Chat traffic alone fires this path constantly (watchChatRoot below observes
                // #chatRoot's whole subtree), so the duplicate was not cheap.
                handleLayout();
                // Settle pass: re-measures once windows that were still animating open when the
                // frame above measured them have finished (a mid-open Notes window read as
                // "expanded" and shoved the panel an extra ~280px). A full handleLayout(), not just
                // an observer resync — a window can settle without resizing, so the
                // ResizeObserver alone can't be relied on to fire. With the panel closed
                // handleLayout() fast-paths out, so don't schedule it.
                clearTimeout(runtime._layoutResyncTimer);
                runtime._layoutResyncTimer = null;
                const _p = dom.panel;
                if (_p && _p.style.display !== 'none' && !_p.classList.contains('bbgl-mode-page')) {
                    runtime._layoutResyncTimer = setTimeout(function() {
                        runtime._layoutResyncTimer = null;
                        handleLayout();
                    }, 350);
                }
            });
        };
        if (!runtime.layoutResizeObserver) {
            runtime.layoutResizeObserver = new ResizeObserver(onLayoutChange);
        }
        if (!runtime._layoutWinResizeArmed) {
            runtime._layoutWinResizeArmed = true;
            window.addEventListener('resize', onLayoutChange, {
                passive: true
            });
        }
        const watchClass = (el) => {
            if (!el) return;
            const o = new MutationObserver(onLayoutChange);
            o.observe(el, {
                attributes: true,
                attributeFilter: ['class']
            });
            _layoutObservers.push(o);
        };
        const watchChatRoot = (el) => {
            if (!el) return;
            const o = new MutationObserver(onLayoutChange);
            o.observe(el, {
                childList: true,
                subtree: true,
                attributes: true,
                attributeFilter: ['class']
            });
            _layoutObservers.push(o);
        };
        // Not an observer of its own: domObs (10-section-ix-init.js) already watches document.body's
        // whole subtree for the same records and hands each batch here, so the batch is delivered and
        // checked against BBGL's own churn once instead of twice. `isOwn` is that shared check.
        const watchLayoutLifecycle = () => {
            runtime._layoutLifecycle = (muts, isOwn) => {
                // Skips the scan entirely once a frame is already queued — Torn delivers chat traffic
                // in bursts, so re-scanning every record after the first was real wasted work.
                // Nothing is missed: the queued frame reads live DOM state when it runs, not a snapshot.
                if (runtime.layoutRafId) return;
                if (isOwn()) return;
                for (const m of muts) {
                    if (m.type !== 'childList') continue;
                    if (_containsLayoutWindow(m.addedNodes) || _containsLayoutWindow(m.removedNodes)) {
                        onLayoutChange();
                        return;
                    }
                }
            };
        };
        dom.notesBtn = document.getElementById('notes_panel_button');
        dom.peopleBtn = document.getElementById('people_panel_button');
        dom.settingsBtn = document.getElementById('notes_settings_button');
        dom.chatRoot = _bbglGetChatRoot();
        watchClass(dom.notesBtn);
        watchClass(dom.peopleBtn);
        watchClass(dom.settingsBtn);
        watchChatRoot(dom.chatRoot);
        watchLayoutLifecycle();
        onLayoutChange();
    }

    function syncChangelogNotif(active) {
        const ids = [SB_DESKTOP.id, SB_MOBILE.id, SB_FLYOUT.id];
        ids.forEach(id => {
            const c = document.getElementById(id);
            if (!c) return;
            if (active) c.classList.add('bbgl-sb-notif');
            else c.classList.remove('bbgl-sb-notif');
        });
    }

    function injectGymLevelBar() {
        const gymRoot = document.getElementById('gymroot');
        if (!gymRoot) return;
        if (document.getElementById('bbgl-gym-level-container')) return;
        const properties = gymRoot.querySelector('[class*="properties___"]');
        if (!properties) return;
        const gymContent = properties.closest('[class*="gymContent___"]');
        if (!gymContent) return;

        const template = document.createElement('template');
        template.innerHTML = buildLevelBarHTML(true);
        const container = template.content.firstElementChild;
        const num = container.querySelector('#bbgl-gym-level-num');
        const fill = container.querySelector('#bbgl-gym-level-fill');

        gymContent.insertAdjacentElement('beforebegin', container);

        DataController.buildProgressionCache();
        renderLevelBar({ num, fill, container }, getLiveLevelExp());
    }

    function injectFooterButton(notesBtnEl) {
        if (!notesBtnEl || !notesBtnEl.parentNode) return;
        if (document.getElementById('bbgl-gym-tab')) return;
        const b = document.createElement('button');
        b.id = 'bbgl-gym-tab';
        b.innerHTML = ICONS.LOGO;
        b.type = 'button';
        b.setAttribute('data-tooltip', 'Big Black Gym Log');
        notesBtnEl.parentNode.insertBefore(b, notesBtnEl);
        dom.gymTab = b;
        updateFooterTooltip();
    }

    function injectBestGymToggle() {
        // Sits right after Torn's gymContent, whose background is the visible box. If that isn't
        // rendered yet, the next mutation retries; if Torn swaps it, the row moves back below it.
        const gymRoot = document.getElementById('gymroot');
        const properties = gymRoot && gymRoot.querySelector('[class*="properties___"]');
        const host = properties && properties.closest('[class*="gymContent___"]');
        if (!host) return;
        const existing = document.getElementById('bbgl-bestgym');
        if (existing) {
            if (host.nextElementSibling !== existing) host.after(existing);
            dom.bestGym = existing;
            return;
        }
        const pill = document.createElement('div');
        pill.id = 'bbgl-bestgym';
        pill.className = 'bbgl-bestgym';
        pill.innerHTML = `<label class="bbgl-switch bbgl-switch-purple"><input type="checkbox" id="bbgl-bestgym-input"><span class="slider"></span></label><span class="bbgl-bestgym-tip" data-tooltip-html="${TOOLTIPS.BEST_GYM}"><svg class="bbgl-bestgym-logo" xmlns="http://www.w3.org/2000/svg" viewBox="60 20 280 215"><g transform="scale(1, 1.15)"><path fill="currentColor" d="${ICONS.LOGO_PATH}"></path></g></svg><span class="bbgl-bestgym-label">BB Best Gym<span class="bbgl-help-dot" aria-hidden="true">?</span></span></span>`;
        const cb = pill.querySelector('#bbgl-bestgym-input');
        cb.checked = !!userConfig.bestGym;
        cb.onchange = () => setBestGym(cb.checked);
        host.after(pill);
        dom.bestGym = pill;
    }

    // Where the Gym Log button goes: right after Torn's Gym button, or right before Calendar when Gym
    // isn't in the sidebar (hospital, jail, travelling).
    function sbAnchor(cfg) {
        const gym = document.querySelector(cfg.target);
        if (gym) return { node: gym, before: false };
        const cal = document.querySelector(cfg.fallback);
        return cal ? { node: cal, before: true } : null;
    }
    const sbAnchorNode = cfg => { const a = sbAnchor(cfg); return a ? a.node : null; };

    // A button pinned above Calendar moves back under Gym once Gym is in the sidebar again. Returns
    // true when it removed the button, so the caller re-injects it.
    function sbReleaseFallback(cfg, el) {
        if (!el || !el.isConnected || !document.querySelector(cfg.target)) return false;
        const slot = el.closest('.swiper-slide') || el;
        const prev = slot.previousElementSibling;
        const gymSlot = document.querySelector(cfg.target);
        const gymHost = gymSlot.closest('.swiper-slide') || gymSlot;
        if (prev === gymHost) return false;
        slot.remove();
        return true;
    }

    function injectSidebarButton(cfg, mob) {
        if (document.getElementById(cfg.id)) return;
        const c = document.createElement('div');
        c.className = cfg.container;
        c.id = cfg.id;
        const r = document.createElement('div');
        r.className = cfg.row;
        const l = document.createElement('a');
        l.href = '/calendar.php#gymlog';
        l.className = cfg.link;
        l.innerHTML = `<span class="svgIconWrap___AMIqR"><span class="defaultIcon___iiNis mobile___paLva">${GYM_LOG_ICON}</span></span>${mob ? '<span>Gym Log</span>' : '<span class="linkName___FoKha">Gym Log</span>'}`;
        const _isNewInstall = !localStorage.getItem('bbgl_initialized') && !localStorage.getItem(KEYS.SB_NOTIF);
        const _hasChangelogNotif = localStorage.getItem(KEYS.CHANGELOG_NOTIF) === '1';
        if (_isNewInstall || _hasChangelogNotif) c.classList.add('bbgl-sb-notif');
        l.addEventListener('click', (e) => {
            e.preventDefault();
            const hadNotif = c.classList.contains('bbgl-sb-notif');
            const _liveIsNewInstall = !localStorage.getItem('bbgl_initialized') && !localStorage.getItem(KEYS.SB_NOTIF);
            const _liveHasChangelogNotif = localStorage.getItem(KEYS.CHANGELOG_NOTIF) === '1';
            if (hadNotif) {
                if (_liveIsNewInstall) localStorage.setItem(KEYS.SB_NOTIF, '1');
                if (_liveHasChangelogNotif) syncChangelogNotif(false);
            }
            if (window.location.pathname !== '/calendar.php' || window.location.hash !== '#gymlog') {
                window.location.href = '/calendar.php#gymlog';
            } else {
                if (hadNotif && _liveHasChangelogNotif) {
                    localStorage.setItem(KEYS.CHANGELOG_VER, SCRIPT_VERSION);
                    localStorage.removeItem(KEYS.CHANGELOG_NOTIF);
                    setTimeout(() => openChangelogModal(), 400);
                }
            }
        });
        r.appendChild(l);
        c.appendChild(r);
        const anchor = sbAnchor(cfg);
        (anchor ? [anchor.node] : []).forEach(n => {
            const _liveContainer = Array.from(n.classList).filter(cl => !cl.startsWith('active___') && !cl.startsWith('attention___')).join(' ');
            if (_liveContainer) {
                const hasNotif = c.classList.contains('bbgl-sb-notif');
                c.className = _liveContainer;
                if (hasNotif) c.classList.add('bbgl-sb-notif');
            }
            const _liveRow = n.querySelector('[class*="area-row"], [class*="areaRow"]') || n.firstElementChild;
            if (_liveRow) r.className = _liveRow.className;
            const _scopedSiblings = n.parentNode ? Array.from(n.parentNode.children).filter(el => el !== n && el.id && el.id.startsWith('nav-') && el.id !== cfg.id && el.querySelector('a')) : [];
            const _siblingSelector = mob ? '[id^="nav-"][class*="area-mobile"]' : '[id^="nav-"][class*="area-desktop"]';
            const _allSiblings = _scopedSiblings.length ? _scopedSiblings : Array.from(document.querySelectorAll(_siblingSelector)).filter(el => el !== n && el.id !== cfg.id && el.querySelector('a'));
            const _inactiveSibling = _allSiblings.find(el => !Array.from(el.classList).some(cls => cls.startsWith('active___')));
            const _siblingSection = _inactiveSibling || _allSiblings[0];
            const _extractClass = (cn, prefixes) => (cn || '').split(/\s+/).filter(x => x && prefixes.some(p => x.startsWith(p))).join(' ');
            const _neutralLink = _siblingSection ? _siblingSection.querySelector('a') : null;
            if (_neutralLink) {
                l.className = _extractClass(_neutralLink.className, ['link___', 'desktopLink', 'mobileLink', 'sidebarMobileLink']);
                const _sw = _neutralLink.querySelector('[class*="svgIconWrap"]');
                const _di = _neutralLink.querySelector('[class*="defaultIcon"]');
                const _ln = _neutralLink.querySelector('[class*="linkName"]');
                const _liveSvgWrap = _sw ? _extractClass(_sw.className, ['svgIconWrap']) : 'svgIconWrap___AMIqR';
                const _liveDefIcon = _di ? _extractClass(_di.className, ['defaultIcon', 'mobile']) : 'defaultIcon___iiNis mobile___paLva';
                const _liveLinkName = _ln ? _extractClass(_ln.className, ['linkName']) : 'linkName___FoKha';
                l.innerHTML = `<span class="${_liveSvgWrap}"><span class="${_liveDefIcon}">${GYM_LOG_ICON}</span></span>${_ln ? `<span class="${_liveLinkName}">Gym Log</span>` : '<span>Gym Log</span>'}`;
            }
            const p = n.closest('.swiper-slide');
            if (p) {
                const s = document.createElement('div');
                s.className = cfg.slide || 'swiper-slide slide___se7hj';
                s.style.width = n.parentNode.style.width || '43.375px';
                s.appendChild(c);
                const _wr = n.parentNode.parentNode;
                if (_wr) {
                    _wr.insertBefore(s, anchor.before ? n.parentNode : n.parentNode.nextSibling);
                    _wr.classList.add('bbgl-swiper-wr');
                    if (_wr.parentNode) _wr.parentNode.classList.add('bbgl-swiper-cont');
                    if (!n.parentNode.style.width) {
                        let _woTimer = null;
                        const _wo = new MutationObserver(() => {
                            if (n.parentNode.style.width) {
                                s.style.width = n.parentNode.style.width;
                                _wo.disconnect();
                                if (_woTimer) {
                                    clearTimeout(_woTimer);
                                    _woTimer = null;
                                }
                            }
                        });
                        _wo.observe(n.parentNode, {
                            attributes: true,
                            attributeFilter: ['style']
                        });
                        _woTimer = setTimeout(() => {
                            _wo.disconnect();
                            _woTimer = null;
                        }, 5000);
                    }
                }
            } else {
                n.parentNode.insertBefore(c, anchor.before ? n : n.nextSibling);
            }
        });
        syncSidebarState();
    }

    // Short name the browser gives the local zone right now (EST/EDT, or GMT+2 where there's no
    // abbreviation), so it follows daylight saving.
    function localZoneShortName() {
        try {
            const part = new Intl.DateTimeFormat('en-US', { timeZoneName: 'short' }).formatToParts(new Date()).find(p => p.type === 'timeZoneName');
            return part ? part.value : '';
        } catch (e) {
            return '';
        }
    }

    function generateDayStartSelect(id, selectedVal = 'utc') {
        const zone = localZoneShortName();
        return `<select id="${id}" class="bbgl-native-select"><option value="utc"${selectedVal === 'utc' ? ' selected' : ''}>Torn Time (TCT)</option><option value="local"${selectedVal === 'local' ? ' selected' : ''}>Local Time${zone ? ` (${zone})` : ''}</option></select>`;
    }

    function buildSection(title, bodyHTML, bodyStyle = '', titleExtraHTML = '') {
        const style = bodyStyle ? ` style="${bodyStyle}"` : '';
        return `${buildSectionTitle(title, titleExtraHTML)}<div class="bbgl-settings-body"${style}>${bodyHTML}</div>`;
    }

    function buildSectionTitle(title, extraHTML = '') {
        return `<div class="bbgl-prefs-tab-title"><span>${title}</span>${extraHTML}</div>`;
    }

    // The tooltip sits on the whole row (label, padding and control), above its centre.
    function buildRow(label, controlHTML, tip = '', extraClass = '') {
        const tipAttr = tip ? ` data-tooltip-html="${tip}" data-tooltip-side="top-slide"` : '';
        return `<div class="bbgl-setting-row${extraClass ? ' ' + extraClass : ''}"${tipAttr}><span>${label}</span>${controlHTML}</div>`;
    }

    function buildToggle(id, label, tip = '', extraClass = '') {
        return buildRow(label, `<label class="bbgl-switch"><input type="checkbox" id="${id}"><span class="slider"></span></label>`, tip, extraClass);
    }

    const LOC_OPTIONS = [['notes', 'Chat Panel'], ['sidebar', 'Sidebar'], ['both', 'Both']];

    function buildLocSegments() {
        const opts = LOC_OPTIONS.map(([val, label]) => `<button type="button" class="bbgl-seg-opt" data-val="${val}">${label}</button>`).join('');
        return `<div id="set-loc-seg" class="bbgl-seg">${opts}</div>`;
    }

    function syncLocSegments() {
        const seg = document.getElementById('set-loc-seg');
        if (!seg) return;
        seg.querySelectorAll('.bbgl-seg-opt').forEach(b => b.classList.toggle('active', b.dataset.val === userConfig.buttonLocation));
    }

    function buildButton(id, label, modifier = '', extraStyle = '') {
        const cls = ['bbgl-btn', modifier ? `bbgl-btn-${modifier}` : ''].filter(Boolean).join(' ');
        const style = extraStyle ? ` style="${extraStyle}"` : '';
        return `<button id="${id}" class="${cls}"${style}>${label}</button>`;
    }

    // Single source of truth for "which corners are flat" in a vertical button stack (Settings
    // sections like Information/API Access). 'top' and 'bottom' round only their outer corners and
    // drop the border that would otherwise double up against the neighboring button; 'mid' is fully
    // flat on all corners. Pick the position by role, not by trial and error — that's what caused
    // buttons in the middle of a stack to render with stray rounded corners before.
    function stackBtnStyle(pos) {
        return {
            top: 'border-bottom-left-radius:0; border-bottom-right-radius:0; border-bottom:none;',
            mid: 'border-radius:0; border-bottom:none;',
            bottom: 'border-top-left-radius:0; border-top-right-radius:0;'
        }[pos];
    }

    function buildApiEntryField(prefix, extraStyle = '') {
        const style = extraStyle ? ` style="${extraStyle}"` : '';
        return `<div class="bbgl-api-container"${style}><div id="${prefix}-api-paste" class="bbgl-paste-icon" data-tooltip="${TOOLTIPS.PASTE_CLIPBOARD}">${ICONS.PASTE}</div><input id="${prefix}-api-key" type="text" name="bbgl_api_key" autocomplete="off" class="bbgl-native-input" placeholder="Enter Full or Custom API Key..."></div>`;
    }
    const TOOLTIPS = {
        LOC: "<b>Choose where you access your Gym Log</b><br><i>Places the Gym Log button natively in the chat panel, the sidebar, or both.</i>",
        DAY_START: "<b>Anchor your log to TCT or your local time</b><br><i>Syncs your progression rewards and data buckets to Torn's clock or your local timezone.</i>",
        WEEK_START: "<b>Change your preferred starting day for the week</b><br><i>Adjusts the calendar layout and weekly performance metrics.</i>",
        BEST_GYM: "<b>Always train at your best unlocked gym</b><br><i>Prevents you from training at a gym that isn't your best for that stat.</i>",
        BEST_GYM_SPEC: "<b>Allow switching to specialist gyms</b><br><i>When off, auto-switch only considers standard gyms.</i>",
        BEST_GYM_UNPURCHASED: "<b>Allow switching to unpurchased memberships</b><br><i>When off, auto-switch only considers memberships you've already purchased.</i>",
        PASTE_CLIPBOARD: "Paste from Clipboard",
        LOCKED: "Locked",
        LEDGER_VIEW: "Ledger",
        STATS_VIEW: "Records",
        STICKERBOOK: "Stickerbook",
        ACHIEVEMENTS: "Achievements",
        LIBRARY: "Library",
        CUSTOM_NOTE: "Tap to write a note, or drag it onto a day",
        CLEAR_NOTES: "Remove custom notes",
        COPY_SESSION: "Copy Session Data",
        DEMO_EXIT: "Exit Demo Mode",
        DEMO_EXIT_HTML: "Exit Demo Mode<i>Stats shown here are for previewing the functions of the script only — they do not reflect realistic Torn growth.</i>",
        REFRESH_COOLDOWN: (remaining) => `Please wait ${remaining}s before refreshing the log again`,
        CELL_DATE: (ds) => `Date: ${ds}`
    };

    // Small duplicate of the Refresh Log button, embedded in the "Data Management" title bar.
    // Idle label follows the panel mode (view-std/view-exp CSS swap); the syncing/done states are
    // identical text in every mode, so they skip that split.
    function buildResyncBtn() {
        const idle = `<span class="bbgl-rs-idle"><span class="view-std">RESYNC</span><span class="view-exp">RESYNC LOG</span></span>`,
            syncing = `<span class="bbgl-rs-sync" style="display:none;"><span class="view-std">...</span><span class="view-exp">Syncing...</span></span>`,
            done = `<span class="bbgl-rs-done" style="display:none;">Resynced!</span>`;
        return `<button id="resync-btn" class="bbgl-tab-title-btn">${idle}${syncing}${done}</button>`;
    }

    // The settings the Feature Guide also shows, each built once for both. Buttons take their style
    // from the stack they sit in.
    const SETTING_CONTROLS = {
        dayStart: () => buildRow('Log Timezone', generateDayStartSelect('set-day-start', userConfig.dayStartMode), TOOLTIPS.DAY_START),
        weekStart: () => buildRow('Week Start', `<select id="set-week-start" class="bbgl-native-select"><option value="sun">Sun – Sat</option><option value="mon">Mon – Sun</option></select>`, TOOLTIPS.WEEK_START),
        placement: () => buildRow('Gym Log Placement', buildLocSegments(), TOOLTIPS.LOC),
        bestGym: () => buildToggle('set-bestgym-toggle', 'BB Best Gym', TOOLTIPS.BEST_GYM, 'bbgl-bestgym-lead'),
        bestGymSpecialist: () => buildToggle('set-bestgym-spec-toggle', 'Specialty Gyms', TOOLTIPS.BEST_GYM_SPEC, 'bbgl-subgroup-row'),
        bestGymUnpurchased: () => buildToggle('set-bestgym-unpurch-toggle', 'Unpurchased Memberships', TOOLTIPS.BEST_GYM_UNPURCHASED, 'bbgl-subgroup-row bbgl-subgroup-row-last'),
        apiKey: () => buildApiEntryField('set'),
        createKey: style => buildButton('create-api-btn', 'CREATE API KEY', '', style),
        clearKey: style => buildButton('clear-api-btn', 'CLEAR API KEY', 'red', style),
        registerKey: style => buildButton('updt-settings-btn', 'REGISTER API KEY', 'green', style),
        dataTitle: () => buildSectionTitle('Data Management', buildResyncBtn()),
        exportLog: style => buildButton('export-btn', 'EXPORT LOG', '', style),
        importLog: style => buildButton('import-btn', 'IMPORT LOG', '', style),
        clearLog: style => buildButton('clear-btn', 'CLEAR LOG', 'red', style)
    };

    // Draws the real control into every [data-setting] element, for show only: it can't be used, shows
    // the default choice, and drops its ids so lookups still find the one in Settings.
    function fillSettingDemos(root) {
        const defaults = { dayStart: 'utc', weekStart: 'mon' };
        root.querySelectorAll('[data-setting]').forEach(el => {
            const key = el.dataset.setting;
            if (!SETTING_CONTROLS[key]) return;
            el.innerHTML = SETTING_CONTROLS[key]();
            el.classList.add('bbgl-setting-demo');
            el.inert = true;
            el.querySelectorAll('*').forEach(n => ['id', 'name', 'data-tooltip', 'data-tooltip-html', 'data-tooltip-side'].forEach(a => n.removeAttribute(a)));
            el.querySelectorAll('input[type="checkbox"]').forEach(i => { i.checked = true; });
            el.querySelectorAll('select').forEach(i => { i.value = defaults[key]; });
            el.querySelectorAll('.bbgl-seg-opt').forEach(b => b.classList.toggle('active', b.dataset.val === 'both'));
        });
    }

    function syncSiblingSelect(primaryId, siblingId, val) {
        if (!dom.panel) return;
        const sib = dom.panel.querySelector('#' + siblingId);
        if (sib && sib.value !== val) sib.value = val;
    }

    function onChangeLoc(val) {
        userConfig.buttonLocation = val;
        saveConfig();
        handleDomMutation();
        syncLocSegments();
    }

    function resetSelectionState() {
        calendarState.selectedData = null;
        calendarState.selectedLabel = null;
        viewState.activeViewLabel = null;
        runtime.stickerData = [];
    }

    function onChangeDayStart(val) {
        userConfig.dayStartMode = val;
        saveConfig();
        const s = getActiveHistory(),
            baseline = s.meta.baselineBreakdown || ZERO_BREAKDOWN,
            series = DataController.flattenAllSeries();
        if (series.length > 0) {
            const rebuilt = DataController._rebuildFromSeries(series, baseline);
            s.history = rebuilt.history;
            s.today = rebuilt.today;
            DataController.saveSmartHistory(s);
        } else DataController.invalidate();
        resetSelectionState();
        renderPanelContent();
        const tp = dom.topPanel;
        if (tp && tp.classList.contains('viewing-graph')) GraphController.draw();
        syncSiblingSelect('set-day-start', 'init-day-start', val);
        syncSiblingSelect('init-day-start', 'set-day-start', val);
    }

    function onChangeWeekStart(val) {
        userConfig.weekStartMode = val;
        saveConfig();
        DataController.invalidate();
        resetSelectionState();
        const wr = dom.panel && dom.panel.querySelector('.bbgl-week-row');
        if (wr) {
            const wd = userConfig.weekStartMode === 'mon' ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
            wr.innerHTML = wd.map(d => `<span>${d}</span>`).join('');
        }
        renderPanelContent();
        const tp = dom.topPanel;
        if (tp && tp.classList.contains('viewing-graph')) GraphController.draw();
        syncSiblingSelect('set-week-start', 'init-week-start', val);
        syncSiblingSelect('init-week-start', 'set-week-start', val);
    }
    const docCache = {};
    const docsBase = () => runtime._devDocsBase || BASE_DOCS_URL;
    function fetchDoc(name, base = docsBase()) {
        const file = base + name + '.html';
        if (docCache[file]) return Promise.resolve(docCache[file]);
        return new Promise((resolve, reject) => {
            GM_xmlhttpRequest({
                method: 'GET',
                // Dev builds cache-bust so a docs push shows up without waiting out raw GitHub's 5-minute cache.
                url: runtime._devDocsBase ? file + '?_=' + Date.now() : file,
                onload(res) {
                    if (res.status >= 200 && res.status < 300) {
                        docCache[file] = res.responseText;
                        resolve(res.responseText);
                    } else {
                        reject(new Error(`Doc fetch failed: ${res.status}`));
                    }
                },
                onerror() { reject(new Error('Doc fetch network error')); }
            });
        });
    }
    const DOC_LOADING_HTML = `<div style="padding:20px; text-align:center; color:#888;">Loading...</div>`;
    const DOC_ERROR_HTML   = `<div style="padding:20px; text-align:center; color:#888;">Could not load document. Check your connection.</div>`;

    // A pop-up with a title bar and a scrolling body, closed by its X or a click outside it. The body is
    // a UserDocs file. An element in a doc with data-bbgl-doc="<name>"
    // (e.g. privacy.html's link to privacy-tech) swaps that doc in without leaving the pop-up.
    async function openDocModal(id, title, { doc, bodyStyle = '' }) {
        const open = document.getElementById(id);
        if (open) open.remove();
        const box = `<div class="bbgl-modal-scrollbox" style="max-height:calc(68vh - 80px); min-height:300px;"><div class="bbgl-doc-body" style="${bodyStyle}">${DOC_LOADING_HTML}</div></div>`;
        document.body.insertAdjacentHTML('beforeend', `<div class="bbgl-modal-overlay" id="${id}"><div class="bbgl-modal-window"><div class="close-settings-btn bbgl-close-x" title="Close">${ICONS.CLOSE}</div>${buildSection(title, box, 'margin-bottom:8px;')}</div></div>`);
        const modal = document.getElementById(id);
        if (!modal) return;
        modal.querySelector('.bbgl-close-x').onclick = () => modal.remove();
        modal.onclick = (e) => {
            if (e.target === modal) modal.remove();
        };
        const body = modal.querySelector('.bbgl-doc-body');
        const show = async (name) => {
            body.innerHTML = DOC_LOADING_HTML;
            try {
                body.innerHTML = await fetchDoc(name);
            } catch (e) {
                body.innerHTML = DOC_ERROR_HTML;
            }
            body.querySelectorAll('[data-bbgl-doc]').forEach(link => {
                link.style.cursor = 'pointer';
                link.onclick = (e) => {
                    e.preventDefault();
                    const next = link.getAttribute('data-bbgl-doc');
                    if (next) show(next);
                };
            });
        };
        await show(doc);
    }

    function openPrivacyModal() {
        return openDocModal('bbgl-privacy-modal', 'Big Black Dicslosure', { doc: 'privacy' });
    }

    function openChangelogModal() {
        localStorage.setItem(KEYS.CHANGELOG_VER, SCRIPT_VERSION);
        localStorage.removeItem(KEYS.CHANGELOG_NOTIF);
        syncChangelogNotif(false);
        return openDocModal('bbgl-changelog-modal', 'Big Black Changelog', { doc: 'changelog', bodyStyle: 'font-family:Arial,sans-serif; font-size:12px; color:#ccc; line-height:1.7;' });
    }

    // ─── Feature Guide ──────────────────────────────────────────────────────
    // The page itself (text, styles, pictures) is Assets/Feature Guide/index.html, fetched like the
    // docs. Only its behaviour is here: code is never run from a download. The page's own preview
    // (script-parts.js beside it) lifts mountFeatureGuide and guideControlCSS from the dev build.
    // root: the shadow root in the script, the document in the preview. edit: the preview's edit mode,
    // where flippers stay unrolled and clicks edit the text. back() closes an expanded picture, if one is open.
    function mountFeatureGuide(root, { edit = false } = {}) {
        const body = root.getElementById('fg-body');
        const chipsEl = root.getElementById('fg-chips');
        let tab = 'tracking', spyOff = false;
        const pane = () => root.querySelector(`.fg-pane[data-pane="${tab}"]`);
        const top = el => el.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop;

        function buildChips() {
            chipsEl.innerHTML = '';
            pane().querySelectorAll('section.main[data-chip]').forEach((s, i) => {
                const c = document.createElement('div');
                c.className = 'fg-chip' + (i ? '' : ' on');
                c.textContent = s.dataset.chip;
                c.dataset.sec = s.id;
                c.onclick = () => goSection(s.id);
                chipsEl.appendChild(c);
            });
        }
        function setChip(id) {
            chipsEl.querySelectorAll('.fg-chip').forEach(c => {
                const on = c.dataset.sec === id;
                c.classList.toggle('on', on);
                if (on) c.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
            });
        }
        function goSection(id) {
            const s = root.getElementById(id);
            if (!s) return;
            // A link to one page of a card turns the card to it.
            if (s.parentElement && s.parentElement._showPage) s.parentElement._showPage(s);
            const main = s.closest('section.main');
            if (main) setChip(main.id);
            spyOff = true;
            body.scrollTo({ top: top(s) - 6, behavior: 'smooth' });
            clearTimeout(goSection.t);
            goSection.t = setTimeout(() => { spyOff = false; }, 700);
        }
        // A tab's pictures all load when it opens, so turning a card's page never waits for one. Lazy alone
        // would hold back the pages not showing yet.
        function loadPictures() {
            pane().querySelectorAll('img').forEach(i => { i.loading = 'eager'; });
        }
        function setTab(t, sec) {
            tab = t;
            root.querySelectorAll('.fg-tab').forEach(e => e.classList.toggle('on', e.dataset.tab === t));
            root.querySelectorAll('.fg-pane').forEach(e => e.classList.toggle('on', e.dataset.pane === t));
            body.style.scrollBehavior = 'auto';
            body.scrollTop = 0;
            body.style.scrollBehavior = '';
            buildChips();
            loadPictures();
            if (sec) requestAnimationFrame(() => goSection(sec));
        }
        body.addEventListener('scroll', () => {
            if (spyOff) return;
            const secs = [...pane().querySelectorAll('section.main[data-chip]')];
            const y = body.scrollTop + 60;
            let cur = secs[0];
            for (const s of secs) if (top(s) <= y) cur = s;
            if (body.scrollTop + body.clientHeight >= body.scrollHeight - 2) cur = secs[secs.length - 1];
            setChip(cur.id);
        }, { passive: true });
        root.querySelectorAll('.fg-tab').forEach(e => e.onclick = () => setTab(e.dataset.tab));
        root.addEventListener('click', e => {
            const a = e.target.closest('a[data-sec]');
            if (!a) return;
            e.preventDefault();
            // data-sec: the section to scroll to, or "top" for the start of the tab. data-page: the card page to turn to first.
            const { goto = tab, sec, page } = a.dataset;
            const turn = page && root.getElementById(page);
            if (turn && turn.parentElement._showPage) turn.parentElement._showPage(turn);
            if (sec === 'top') setTab(goto);
            else if (goto !== tab) setTab(goto, sec);
            else goSection(sec);
        });
        // Pointing at a label, or its entry in the list, singles out the pair. A click or tap keeps it lit until the next one
        // on it, one pair per picture. A finger held down only points, for as long as it stays.
        const kept = new WeakMap(); // picture and legend (.comap) -> the number kept lit
        let point = null, muted = null, press = null;
        const same = (a, b) => !!a && !!b && a.map === b.map && a.n === b.n;
        const pairAt = el => {
            const hit = el && el.closest('.comap [data-n]');
            return hit && { map: hit.closest('.comap'), n: hit.dataset.n };
        };
        const light = () => root.querySelectorAll('.comap').forEach(map => {
            const on = [kept.get(map), point && point.map === map ? point.n : undefined].filter(n => n !== undefined);
            map.classList.toggle('pick', on.length > 0);
            map.querySelectorAll('[data-n]').forEach(e => e.classList.toggle('hot', on.includes(e.dataset.n)));
        });
        root.addEventListener('pointerover', e => {
            const p = pairAt(e.target);
            // Just let go of: it stays unlit until the mouse has been elsewhere.
            if (muted && same(p, muted)) return;
            muted = null;
            if (same(p, point) || (!p && !point)) return;
            point = p;
            light();
        });
        root.addEventListener('pointerdown', e => { press = { x: e.clientX, y: e.clientY, at: e.timeStamp, touch: e.pointerType !== 'mouse' }; }, true);
        ['pointerup', 'pointercancel'].forEach(t => root.addEventListener(t, e => {
            if (e.pointerType === 'mouse' || !point) return;
            point = null;
            light();
        }));
        // The browser's own long-press menu would cut a hold short.
        root.addEventListener('contextmenu', e => { if (press && press.touch && pairAt(e.target) && !e.target.closest('a')) e.preventDefault(); });
        if (!edit) root.addEventListener('click', e => {
            if (!press || e.target.closest('a, button')) return;
            if (press.touch && e.timeStamp - press.at > 400) return;
            if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > 6) return;
            // The expanded picture captures the mouse for dragging, so its clicks land on the frame.
            const p = pairAt(e.target.closest('.zoom-pan') ? root.elementFromPoint(e.clientX, e.clientY) : e.target);
            if (!p) return;
            if (kept.get(p.map) === p.n) {
                kept.delete(p.map);
                point = null;
                muted = press.touch ? null : p;
            } else {
                kept.set(p.map, p.n);
                muted = null;
            }
            light();
        });
        // Flippers stay unrolled in edit mode, where every page has to be reachable and is saved as it stands.
        if (!edit) root.querySelectorAll('.flip').forEach(f => {
            if (f.children.length < 2) { f.classList.add('live', 'single'); f.firstElementChild.classList.add('on'); return; }
            const pages = [...f.children], rail = document.createElement('div'), dotBox = document.createElement('div'), count = document.createElement('button');
            const btn = (cls, label, go, html = '') => {
                const b = document.createElement('button');
                b.type = 'button';
                b.className = cls;
                b.title = label;
                b.setAttribute('aria-label', label);
                b.innerHTML = html;
                b.onclick = () => {
                    root.querySelectorAll('.flip-hint').forEach(e => e.classList.remove('flip-hint'));
                    go();
                };
                (cls === 'dot' ? dotBox : rail).append(b);
                return b;
            };
            let cur = 0;
            const side = document.createElement('div');
            const fit = () => {
                // The border's real width: on a scaled display 1px is drawn thinner, and assuming 1 puts the tab a pixel off.
                const bw = parseFloat(getComputedStyle(f).borderTopWidth);
                side.style.setProperty('--bw', bw + 'px');
                // The tab rides the card's whole height.
                side.style.height = f.getBoundingClientRect().height + 'px';
            };
            const show = i => {
                cur = Math.max(0, Math.min(pages.length - 1, i));
                pages.forEach((p, k) => p.classList.toggle('on', k === cur));
                dots.forEach((d, k) => d.classList.toggle('on', k === cur));
                count.innerHTML = `${cur + 1} of ${pages.length}<svg viewBox="0 0 10 10"><path d="M3 1l4 4-4 4"/></svg>`;
                count.title = cur === pages.length - 1 ? 'Back to the first page' : 'Next page';
                up.disabled = !cur;
                down.disabled = cur === pages.length - 1;
                fit();
            };
            const up = btn('arr', 'Previous', () => show(cur - 1), '<svg viewBox="0 0 16 16"><path d="M3 10.5 8 5.5l5 5"/></svg>');
            rail.append(dotBox);
            const dots = pages.map((p, k) => btn('dot', p.querySelector('h3').textContent, () => show(k)));
            const down = btn('arr', 'Next', () => show(cur + 1), '<svg viewBox="0 0 16 16"><path d="M3 5.5l5 5 5-5"/></svg>');
            rail.className = 'flip-rail flip-hint';
            dotBox.className = 'dots';
            count.className = 'flip-count';
            count.type = 'button';
            count.onclick = () => {
                root.querySelectorAll('.flip-hint').forEach(e => e.classList.remove('flip-hint'));
                show((cur + 1) % pages.length);
            };
            f.classList.add('live');
            f._showPage = p => show(pages.indexOf(p));
            side.className = 'flip-side';
            side.append(rail);
            f.append(side, count);
            show(0);
            // Pictures load late and the window resizes, both of which move the legend.
            const ro = new ResizeObserver(fit);
            f.querySelectorAll('.shotmap').forEach(m => ro.observe(m));
            ro.observe(f);
        });
        root.querySelectorAll('img').forEach(i => i.loading = 'lazy');
        buildChips();
        loadPictures();
        if (edit) return { back: () => false };

        // Pictures: an expand button (shown by the stylesheet at phone width) opening the picture at a
        // readable size over its legend.
        const icon = d => `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${d}"/></svg>`;
        const win = root.querySelector('.fg-window');
        let closeZoom = null;
        function open(map, btn) {
            const name = map.closest('.sub').querySelector('h3').textContent;
            const from0 = map.closest('.comap');
            const view = document.createElement('div');
            view.className = 'zoom';
            view.setAttribute('role', 'dialog');
            view.setAttribute('aria-label', name);
            view.innerHTML = `<div class="zoom-top"><span></span><button type="button" class="zoom-x" aria-label="Close">${icon('M2 2 14 14M14 2 2 14')}</button></div><div class="comap"><div class="zoom-pan"><div class="zoom-art"></div></div><div class="zoom-legend"></div></div>`;
            view.querySelector('.zoom-top span').textContent = name;
            const comap = view.querySelector('.comap'), art = view.querySelector('.zoom-art');
            comap.classList.toggle('week', from0.classList.contains('week'));
            from0.querySelectorAll('.shotmap:has(> img)').forEach(m => art.append(m.cloneNode(true)));
            const legend = from0.querySelector('.colist, .notes').cloneNode(true);
            view.querySelector('.zoom-legend').append(legend);
            view.querySelectorAll('.zoom-btn').forEach(e => e.remove());
            view.querySelectorAll('.hot').forEach(e => e.classList.remove('hot'));
            // Entries for a part that isn't shown here (the turning sticker) are left out.
            if (art.querySelector('.mk')) legend.querySelectorAll('[data-n]').forEach(e => { if (!art.querySelector(`.mk[data-n="${e.dataset.n}"]`)) e.remove(); });
            // Pointing at the picture brings the entry into view; a link leaves for its page.
            art.addEventListener('click', e => {
                const hit = e.target.closest('[data-n]');
                const entry = hit && legend.querySelector(`[data-n="${hit.dataset.n}"]`);
                if (entry) entry.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            });
            legend.addEventListener('click', e => { if (e.target.closest('a[data-sec]')) closeZoom(); });
            win.append(view);
            const list = view.querySelector('.zoom-legend');
            const fit = new ResizeObserver(() => {
                const pad = getComputedStyle(list);
                comap.classList.toggle('roomy', art.offsetHeight + legend.offsetHeight + parseFloat(pad.paddingTop) + parseFloat(pad.paddingBottom) + 1 <= comap.clientHeight);
            });
            [comap, art, legend].forEach(e => fit.observe(e));
            closeZoom = () => { fit.disconnect(); view.remove(); closeZoom = null; btn.focus({ preventScroll: true }); };
            const x = view.querySelector('.zoom-x');
            x.onclick = closeZoom;
            x.focus({ preventScroll: true });
            // Touch scrolls by itself; a mouse drags.
            const pan = view.querySelector('.zoom-pan');
            let from = null;
            pan.onpointerdown = e => {
                if (e.pointerType !== 'mouse' || e.button) return;
                from = { x: e.clientX + pan.scrollLeft, y: e.clientY + pan.scrollTop };
                pan.setPointerCapture(e.pointerId);
                pan.classList.add('drag');
            };
            pan.onpointermove = e => { if (from) pan.scrollTo(from.x - e.clientX, from.y - e.clientY); };
            pan.onpointerup = pan.onpointercancel = () => { from = null; pan.classList.remove('drag'); };
        }
        // The level bar has nothing to read up close.
        root.querySelectorAll('.shotmap:has(> img):not(:has(> img[src$="ach-level.webp"]))').forEach(map => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'zoom-btn';
            btn.setAttribute('aria-label', 'Expand picture');
            btn.innerHTML = icon('M10 2h4v4M14 2 9.5 6.5M6 14H2v-4M2 14l4.5-4.5');
            btn.onclick = () => open(map, btn);
            (map.closest('.side-art') || map).append(btn);
        });
        return { back: () => !!closeZoom && (closeZoom(), true) };
    }

    // The stylesheet's rules for the settings rows and the sticker viewer the guide shows. The guide
    // sits in a shadow root, which the script's own stylesheet can't reach.
    function guideControlCSS() {
        // The build packs the CSS into rows, so a row break and its fill can land inside a selector.
        const css = CSS_STYLES.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\s+/g, ' ');
        const cut = (from, to) => {
            const a = css.indexOf(from), b = css.indexOf(to, a + 1);
            return a < 0 || b < 0 ? '' : css.slice(a, b);
        };
        return cut('.bbgl-prefs-tab-title {', '.bbgl-settings-body .bbgl-btn-grid {') + cut('.viewer-window {', '#bbgl-panel.bbgl-mode-page #bbgl-item-viewer {');
    }

    async function openFeatureGuideModal() {
        const id = 'bbgl-feature-guide-modal';
        const open = document.getElementById(id);
        if (open) open.remove();
        const overlay = document.createElement('div');
        overlay.id = id;
        overlay.className = 'bbgl-modal-overlay';
        const host = document.createElement('div');
        host.style.cssText = 'position:absolute; inset:0;';
        overlay.append(host);
        document.body.append(overlay);
        // A shadow root, so neither Torn's styles nor the guide's reach each other.
        const root = host.attachShadow({ mode: 'open' });
        const base = document.createElement('style');
        base.textContent = `:host { all: initial; } .fg-root { display: flow-root; height: 100%; } .fg-note { padding: 40vh 20px 0; color: #aaa; font: 14px Arial, sans-serif; text-align: center; } .fg-out { position: absolute; top: 20px; right: 20px; width: 24px; height: 24px; color: #dc5050; cursor: pointer; } .fg-out svg { width: 100%; height: 100%; }`;
        const page = document.createElement('div');
        page.className = 'fg-root';
        const note = text => {
            page.innerHTML = `<div class="fg-note">${text}</div><div class="fg-out">${ICONS.CLOSE}</div>`;
            page.querySelector('.fg-out').onclick = () => close();
        };
        note('Loading...');
        root.append(base, page);

        // Only the red X closes the guide. Escape just closes an expanded picture.
        let guide = null;
        const close = () => {
            window.removeEventListener('keydown', onKey, true);
            overlay.remove();
        };
        const onKey = e => {
            if (!overlay.isConnected) return close();
            if (e.key !== 'Escape') return;
            e.stopImmediatePropagation();
            if (guide) guide.back();
        };
        window.addEventListener('keydown', onKey, true);

        try {
            const assets = docsBase().replace(/UserDocs\/$/, '');
            const dir = assets + 'Feature%20Guide/';
            const doc = new DOMParser().parseFromString(await fetchDoc('index', dir), 'text/html');
            if (!overlay.isConnected) return;
            const win = doc.querySelector('.fg-window');
            if (!win) throw new Error('Feature Guide page not recognised');
            setGuideHint(false);
            const at = u => u.startsWith('/Assets/') ? assets + u.slice(8) : /^imgs\//.test(u) ? dir + u : u;
            win.querySelectorAll('script').forEach(e => e.remove());
            win.querySelectorAll('img').forEach(i => {
                i.loading = 'lazy';
                i.setAttribute('src', at(i.getAttribute('src')));
            });
            win.querySelectorAll('[data-sticker-viewer]').forEach(e => { e.dataset.stickerViewer = at(e.dataset.stickerViewer); });
            const css = document.createElement('style');
            // The page's :root and body are the host and .fg-root here.
            css.textContent = guideControlCSS() + [...doc.querySelectorAll('style')].map(s => s.textContent).join('\n')
                .replace(/:root\b/g, ':host')
                .replace(/(^|[\s,}])body(?=[\s{:.])/g, '$1.fg-root')
                + '.fg-root { background: none; } .fg-body { overscroll-behavior: contain; }';
            root.insertBefore(css, page);
            page.replaceChildren(document.adoptNode(win));
            root.querySelector('.fg-x').onclick = close;
            fillSettingDemos(root);
            fillStickerDemos(root);
            guide = mountFeatureGuide(root);
        } catch (e) {
            Log.debug('[guide] ' + e.message);
            if (overlay.isConnected) note('Could not load the Feature Guide. Check your connection.');
        }
    }

    // ─── Messages from the Dev ──────────────────────────────────────────────
    // Fetching and the schedule are in 05 (checkMessages). A fixed welcome above an inbox of cards,
    // each opening its message.
    const MAIL_GLYPH = '✉︎';
    // Torn's compose link takes a recipient but ignores the subject, so prefillFeedbackSubject()
    // reads it back from the address on arrival.
    const FEEDBACK_SUBJECT = 'BBGL Feedback: ';
    const FEEDBACK_HASH = `#/p=compose&XID=3550896&subject=${encodeURIComponent(FEEDBACK_SUBJECT)}`;
    const MESSAGES_WELCOME_HTML = `<div class="bbgl-msg-welcome"><b>Welcome to the Fully Bricked Bulletin Board</b><p>News, announcements, and the occasional apology gets posted here.</p><p>Found a bug or have an idea? <a href="https://www.torn.com/messages.php${FEEDBACK_HASH}" target="_blank" rel="noopener noreferrer">Message me on Torn</a>.</p></div>`;

    const escMsgText = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

    function messageScriptVersion() {
        return (runtime.devMode && runtime._devMsgVersion) || SCRIPT_VERSION;
    }

    // Manifest entries that pass every rule, newest first. Anything malformed, with an unknown audience, scheduled for later or expired is left out.
    function getEligibleMessages(st = loadMessageState()) {
        const out = [];
        const man = st.manifest;
        const ver = messageScriptVersion();
        const firstSeen = (runtime.devMode && runtime._devMsgFirstSeen) || st.firstSeen;
        const now = Date.now();
        const list = man && Array.isArray(man.messages) ? man.messages : [];
        for (const m of list) {
            if (!m || typeof m.id !== 'string' || typeof m.file !== 'string' || !/^[\w.-]+\.html$/.test(m.file)) continue;
            const ts = Date.parse(m.published);
            if (!Number.isFinite(ts) || ts > now) continue;
            if (m.audience === 'existing') { if (!(firstSeen < ts)) continue; }
            else if (m.audience !== 'all') continue;
            if (m.minVersion && compareVersions(ver, m.minVersion) < 0) continue;
            if (m.maxVersion && compareVersions(ver, m.maxVersion) > 0) continue;
            if (m.expires) {
                const ex = Date.parse(m.expires);
                if (!Number.isFinite(ex) || ex <= now) continue;
            }
            out.push({ id: m.id, title: typeof m.title === 'string' ? m.title : '', file: m.file, ts });
        }
        out.sort((a, b) => b.ts - a.ts);
        return out;
    }

    function isScriptRetired(st = loadMessageState()) {
        const below = st.manifest && st.manifest.retireBelow;
        return typeof below === 'string' && compareVersions(messageScriptVersion(), below) < 0;
    }

    // Plain markup only: scripts, embeds, forms and styles are dropped, along with event handler
    // attributes and javascript: links. Links open in a new tab.
    function sanitizeMessageHTML(html) {
        const tpl = document.createElement('template');
        tpl.innerHTML = html;
        tpl.content.querySelectorAll('script, style, link, meta, iframe, frame, object, embed, form, input, button, textarea, select, base, svg, math').forEach(el => el.remove());
        tpl.content.querySelectorAll('*').forEach(el => {
            [...el.attributes].forEach(a => {
                const n = a.name.toLowerCase();
                if (n.startsWith('on') || n === 'srcdoc' || ((n === 'href' || n === 'src' || n === 'xlink:href' || n === 'action') && /^\s*(javascript|data|vbscript):/i.test(a.value))) el.removeAttribute(a.name);
            });
            if (el.tagName === 'A') {
                el.setAttribute('target', '_blank');
                el.setAttribute('rel', 'noopener noreferrer');
            }
        });
        return tpl.innerHTML;
    }

    function formatMessageDate(ts) {
        const d = new Date(ts);
        return `${CONSTANTS.MONTHS_SHORT[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
    }

    const isMessageUnread = (m, st) => !((st.read[m.id] || 0) >= m.ts);

    function hasUnreadMessage(st = loadMessageState()) {
        return getEligibleMessages(st).some(m => isMessageUnread(m, st));
    }

    // Badge, open window and retire screen, from the saved state. Runs on boot, after each check, on
    // other tabs' msg:update and whenever the panel or page header is rebuilt.
    function refreshMessageUI() {
        const st = loadMessageState();
        const unread = hasUnreadMessage(st);
        ['bbgl-msg-btn', 'bbgl-page-msg'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.classList.toggle('bbgl-msg-unread', unread);
        });
        refreshGuideHint();
        renderRetireOverlay(isScriptRetired(st));
        if (document.querySelector('#bbgl-msg-overlay .bbgl-msg-list')) renderMessagesList(st);
    }

    function renderRetireOverlay(show) {
        const existing = document.getElementById('bbgl-retire-overlay');
        if (!show) {
            if (existing) existing.remove();
            return;
        }
        const host = document.querySelector('#bbgl-content-wrapper');
        if (!host || existing) return;
        let url = 'https://github.com/BigBlackHawk42069/BigBlackGymLog';
        try { if (GM_info.script.downloadURL) url = GM_info.script.downloadURL; } catch (e) { /* repo page */ }
        const el = document.createElement('div');
        el.id = 'bbgl-retire-overlay';
        el.innerHTML = `<div class="bbgl-retire-title">Update Required</div><div class="bbgl-retire-text">This version of Big Black Gym Log is no longer supported. Update the script to keep using it. Your log is kept.</div><a class="bbgl-retire-btn" href="${escMsgText(url)}" target="_blank" rel="noopener noreferrer">Update</a>`;
        host.appendChild(el);
    }

    const messageDateHTML = m => `<span class="bbgl-msg-date">${formatMessageDate(m.ts)}</span>`;

    function buildMessageCardHTML(m, st) {
        return `<button type="button" class="bbgl-msg-card${isMessageUnread(m, st) ? ' is-unread' : ''}" data-msg-id="${escMsgText(m.id)}"><span class="bbgl-msg-dot"></span><span class="bbgl-msg-subject">${escMsgText(m.title || 'Message')}</span>${messageDateHTML(m)}</button>`;
    }

    // The window shows either the list or one open message; setMessagesView swaps between them.
    function setMessagesView(html, reading) {
        const win = document.querySelector('#bbgl-msg-overlay .bbgl-msg-window');
        if (!win) return null;
        win.classList.toggle('is-reading', reading);
        const view = win.querySelector('.bbgl-msg-view');
        view.innerHTML = html;
        view.scrollTop = 0;
        return view;
    }

    function renderMessagesList(st = loadMessageState()) {
        const cards = getEligibleMessages(st).map(m => buildMessageCardHTML(m, st)).join('');
        setMessagesView(`${MESSAGES_WELCOME_HTML}<div class="bbgl-msg-list"><div class="bbgl-msg-list-head">Inbox</div>${cards || '<div class="bbgl-msg-empty">No messages right now.</div>'}</div>`, false);
    }

    // Counts as read once its text is showing, so a failed download keeps the dot.
    async function openMessage(id) {
        const m = getEligibleMessages().find(x => x.id === id);
        if (!m) return renderMessagesList();
        const view = setMessagesView(`<article class="bbgl-msg-item"><div class="bbgl-msg-title">${escMsgText(m.title || 'Message')}</div>${messageDateHTML(m)}<div class="bbgl-msg-body">${DOC_LOADING_HTML}</div><div class="bbgl-msg-sign">&ndash; <a href="https://www.torn.com/profiles.php?XID=3550896" target="_blank" rel="noopener noreferrer">BigBlackHawk</a></div></article>`, true);
        if (!view) return;
        const body = view.querySelector('.bbgl-msg-body');
        try {
            const html = await fetchDoc(MESSAGES.DIR + m.file.replace(/\.html$/, ''));
            if (!body.isConnected) return;
            body.innerHTML = sanitizeMessageHTML(html);
        } catch (e) {
            body.innerHTML = DOC_ERROR_HTML;
            return;
        }
        markMessageRead(m);
    }

    function markMessageRead(m) {
        const st = loadMessageState();
        if (!isMessageUnread(m, st)) return;
        st.read[m.id] = m.ts;
        saveMessageState(st);
        _syncChannel.postMessage({ type: 'msg:update', from: _TAB_ID });
        refreshMessageUI();
    }

    function closeMessages() {
        const el = document.getElementById('bbgl-msg-overlay');
        if (el) el.remove();
    }

    // Covers the panel below its header (the content wrapper), so the header's mail button and
    // gear stay reachable.
    function openMessages() {
        const host = document.querySelector('#bbgl-content-wrapper');
        if (!host) return;
        closeMessages();
        const el = document.createElement('div');
        el.id = 'bbgl-msg-overlay';
        el.innerHTML = `<div class="bbgl-msg-window"><div class="close-settings-btn bbgl-close-x" id="bbgl-msg-close" title="Close">${ICONS.CLOSE}</div><div class="bbgl-prefs-tab-title bbgl-msg-head"><button type="button" class="bbgl-msg-back" title="Back to messages">&lsaquo;</button><span>Messages from the Dev</span></div><div class="bbgl-msg-view"></div></div>`;
        // Clicks stay inside: the floating panel's header and content handlers would otherwise act on them.
        el.addEventListener('click', e => {
            e.stopPropagation();
            if (e.target === el || e.target.closest('#bbgl-msg-close')) return closeMessages();
            const card = e.target.closest('.bbgl-msg-card');
            if (card) openMessage(card.dataset.msgId);
            else if (e.target.closest('.bbgl-msg-back')) renderMessagesList();
        });
        host.appendChild(el);
        renderMessagesList();
    }

    function toggleMessages(e) {
        if (e) e.stopPropagation();
        if (document.getElementById('bbgl-msg-overlay')) closeMessages();
        else openMessages();
    }

    // Fills the subject after the welcome's feedback link opened Torn's compose page. Only an empty
    // box is touched, and nothing is ever sent.
    function prefillFeedbackSubject() {
        if (location.pathname !== '/messages.php' || location.hash !== FEEDBACK_HASH) return;
        let tries = 0;
        const timer = setInterval(() => {
            const box = document.querySelector('.content-wrapper input[name="subject"]');
            if (!box && ++tries < 60) return;
            clearInterval(timer);
            if (!box || box.value) return;
            box.value = FEEDBACK_SUBJECT;
            box.dispatchEvent(new Event('input', { bubbles: true }));
            box.dispatchEvent(new Event('change', { bubbles: true }));
            box.focus();
            box.setSelectionRange(box.value.length, box.value.length);
        }, 250);
    }

    // ─── Feature Guide hint ──────────────────────────────────────────────────
    // Dots on the gear and the Feature Guide button for a new install. Turned on by Initialize Log
    // unless already settled, and off for good by opening the guide or importing a log.
    function setGuideHint(on) {
        if (on && localStorage.getItem(KEYS.GUIDE_HINT) !== null) return;
        localStorage.setItem(KEYS.GUIDE_HINT, on ? '1' : '0');
        _syncChannel.postMessage({ type: 'msg:update', from: _TAB_ID });
        refreshGuideHint();
    }

    function refreshGuideHint() {
        const on = localStorage.getItem(KEYS.GUIDE_HINT) === '1';
        ['bbgl-settings-btn', 'bbgl-page-settings', 'feature-guide-btn'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.classList.toggle('bbgl-guide-hint', on);
        });
    }

    // ─── Backfill overlay and notices ────────────────────────────────────────
    // Overlay copy for the working state and the two paused states (lastError.kind). Controlled by
    // renderBackfillOverlay (10).
    // The × (End Backfill) sits in the overlay's corner, outside the centered copy.
    function buildBackfillOverlayHTML(st) {
        return `<a href="#" class="bbgl-scan-stop" title="End backfill">${ICONS.CLOSE}</a><div class="bbgl-scan-inner">${buildBackfillOverlayInner(st)}</div>`;
    }

    const SCAN_PAUSE_SVG = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
    const SCAN_PLAY_SVG = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.87l10.5-6.5a1 1 0 0 0 0-1.74L9.5 4.63A1 1 0 0 0 8 5.5z"/></svg>';

    // Settings mask text. Settings sections masked in Demo and/or during the backfill carry
    // data-bf-mask; renderBackfillSettings (10) picks the text for whichever applies.
    const DEMO_MASK_TEXT = 'Not available in demo mode';
    const BACKFILL_MASK_TEXT = 'Unavailable while your log is backfilling';

    function backfillCountText(n) {
        return `${(n || 0).toLocaleString('en-US')} log entries collected`;
    }

    // A link to the Gym Log's own Settings (not Torn's API page), opened in whichever mode the
    // script is showing. Wired by bindGymLogSettingsLinks (10).
    const GYM_LOG_SETTINGS_LINK = `<a href="#" class="bbgl-gl-settings-link">Gym Log's Settings</a>`;

    // Every overlay state reads the same way: lead copy, an italic note, then the Demo prompt.
    function buildBackfillOverlayInner(st) {
        const userPaused = !!(st && st.paused);
        const err = !userPaused && st && st.lastError;
        // Big status icon (spinner, or the pause symbol when paused for any reason), with the
        // clickable pause/play symbol beside it. Error pauses resume on their own, so no toggle.
        const icon = (userPaused || err) ? `<span class="bbgl-scan-pause-icon">${SCAN_PAUSE_SVG}</span>` : '<div class="bbgl-scan-spinner"></div>';
        const toggle = userPaused
            ? `<a href="#" class="bbgl-scan-toggle" data-act="resume" title="Resume">${SCAN_PLAY_SVG}</a>`
            : (err ? '' : `<a href="#" class="bbgl-scan-toggle" data-act="pause" title="Pause">${SCAN_PAUSE_SVG}</a>`);
        const head = `<div class="bbgl-scan-iconrow">${icon}${toggle}</div><div class="bbgl-scan-count" id="bbgl-scan-count">${backfillCountText(runtime.bfInboxCount)}</div><div class="bbgl-scan-title">BIG BLACK BACKFILL</div>`;
        const tail = `<div class="bbgl-scan-cta">Want to explore the script's features while you wait? Try Demo mode.</div>${buildButton('bbgl-scan-demo-btn', 'DEMO', 'purple')}`;
        const lead = html => `<div class="bbgl-scan-lead">${html}</div>`;
        const note = html => `<div class="bbgl-scan-note">${html}</div>`;
        if (userPaused) {
            return head + `<div class="bbgl-scan-reason">Paused: click the play button to continue backfilling your log.</div>` +
                note('The backfill stays paused in every tab, even after changing pages, until you resume it.') + tail;
        }
        if (err && err.kind === 'key') {
            return head + `<div class="bbgl-scan-reason">Paused: there's a problem with your API key.</div>` +
                lead(`Make sure your key is enabled and has the correct permissions, or create a new custom key from the ${GYM_LOG_SETTINGS_LINK} with <b>Create API Key</b>.`) +
                note('The backfill resumes automatically once the key works.') + tail;
        }
        if (err) {
            return head + `<div class="bbgl-scan-reason">Paused: couldn't reach Torn's servers.</div>` +
                lead('It will try again automatically on your next page load.') +
                note('Everything collected so far is saved.') + tail;
        }
        return head +
            lead("Your training history is being pulled from Torn's servers. This usually takes a few minutes.") +
            lead('You may keep playing as usual.') +
            note('The backfill runs in the background as long as Torn is open in your browser. If you close the browser during the process, it will simply resume when you return to Torn.') + tail;
    }

    // Plain-language reason for a connection error code from the scan (classifyScanError, 05).
    function backfillErrorReason(code) {
        if (code === 'net') return 'Check your connection.';
        if (typeof code === 'string' && code.startsWith('http')) return `Torn returned an unexpected error (HTTP ${code.slice(4)}).`;
        if (code === 'unstorable') return "Torn sent log data the script couldn't read.";
        return TORN_KEY_ERROR_MAP[code] || `Torn returned error code ${code}.`;
    }

    const BACKFILL_NOTICE_BUTTONS = {
        close: ['CLOSE', ''],
        view: ['VIEW LOG', 'purple'],
        retry: ['TRY AGAIN', ''],
        settings: ['SETTINGS', 'purple'],
        end: ['END BACKFILL', 'red']
    };

    // ctx: { date, time, dayWord } for the cap notice, { reason } for the connection error.
    const BACKFILL_NOTICES = {
        complete: {
            title: 'YOUR LOG IS COMPLETE',
            body: () => `<p>Your Gym Log now contains your full training history.</p><p>Start training and earning rewards now!</p>`,
            buttons: ['close', 'view']
        },
        cap: {
            title: 'YOUR LOG IS PARTLY BUILT',
            body: (st, ctx) => `<p>You have a very large log! Torn limits how much data can be read from their server each day, so your log has been built to <b>${ctx.date}</b> for now.</p><p>The rest will continue automatically after <b>${ctx.time}</b> ${ctx.dayWord}.</p><p>Start training and earning rewards now!</p><p class="bbgl-notice-aside">(You will be notified when your log is completed.)</p>`,
            buttons: ['close', 'view']
        },
        errorConnection: {
            title: 'BACKFILL PAUSED',
            body: (st, ctx) => `<p>Big Black Gym Log couldn't reach Torn. ${ctx.reason} It will try again automatically on your next page load.</p>`,
            buttons: ['retry', 'close']
        },
        errorKey: {
            title: 'BACKFILL PAUSED',
            body: () => `<p>There's a problem with the API key being used. Make sure it's enabled and has the correct permissions, or create a new custom key from the ${GYM_LOG_SETTINGS_LINK} with <b>Create API Key</b>.</p>`,
            buttons: ['close', 'settings']
        },
        stopConfirm: {
            title: 'END BACKFILL?',
            body: (st, ctx) => `<p>This stops building your log where it is, so it will only go back to <b>${ctx.date}</b>.</p><p>You can continue the backfill later from the Gym Log's Settings.</p>`,
            buttons: ['close', 'end']
        }
    };

    function closeBackfillNotice() {
        const el = document.getElementById('bbgl-notice-modal');
        if (el) el.remove();
    }

    // handlers: { close, end } run on top of closing the modal; close also covers the × and the
    // backdrop (the Stop pop-up resumes the scan however it's dismissed).
    function openBackfillNotice(kind, st, ctx = {}, handlers = {}) {
        const n = BACKFILL_NOTICES[kind];
        if (!n || document.getElementById('bbgl-notice-modal')) return;
        const btns = n.buttons.map((b, i, all) => {
            const [label, mod] = BACKFILL_NOTICE_BUTTONS[b];
            const radius = all.length === 1 ? '' : (i === 0 ? 'border-radius:4px 0 0 4px;' : 'border-radius:0 4px 4px 0;');
            return buildButton(`bbgl-notice-${b}`, label, mod, radius);
        }).join('');
        const body = `<div class="bbgl-notice-body">${n.body(st, ctx)}</div><div class="bbgl-notice-actions">${btns}</div>`;
        document.body.insertAdjacentHTML('beforeend', `<div class="bbgl-modal-overlay" id="bbgl-notice-modal"><div class="bbgl-modal-window bbgl-modal-narrow"><div class="close-settings-btn bbgl-close-x" id="bbgl-notice-x" title="Close">${ICONS.CLOSE}</div>${buildSection(n.title, body, 'margin-bottom:8px;')}</div></div>`);
        const modal = document.getElementById('bbgl-notice-modal');
        if (!modal) return;
        const dismiss = () => {
            closeBackfillNotice();
            if (handlers.close) handlers.close();
        };
        modal.querySelector('#bbgl-notice-x').onclick = dismiss;
        modal.onclick = e => { if (e.target === modal) dismiss(); };
        const on = (b, fn) => {
            const el = modal.querySelector(`#bbgl-notice-${b}`);
            if (el) el.onclick = function() {
                this.blur();
                closeBackfillNotice();
                if (fn) fn();
            };
        };
        on('close', handlers.close);
        on('end', handlers.end);
        on('view', () => {
            // The real log, not the demo one; already on the Gym Log page, leaving Demo is enough.
            if (runtime.demoMode) exitDemo('ledger');
            if (!window.location.hash.includes('gymlog')) window.location.href = '/calendar.php#gymlog';
        });
        on('retry', () => retryBackfillNow());
        on('settings', () => openGymLogSettings());
        bindGymLogSettingsLinks(modal, closeBackfillNotice);
    }

    function refreshInitLock() {
        if (!dom.panel) return;
        const isInit = !!localStorage.getItem('bbgl_initialized');
        const lock = !isInit && !runtime.demoMode;
        dom.panel.classList.toggle('bbgl-init-locked', lock);
        const pc = document.getElementById('bbgl-page-container');
        if (pc) pc.classList.toggle('bbgl-init-locked', lock);
    }

    // The demo and backfill masks share hosts, so renderBackfillSettings (10) applies both.
    function refreshDemoMasks() {
        if (!dom.settingsView) return;
        renderBackfillSettings();
        const sdemo = dom.settingsView.querySelector('#settings-demo-btn');
        if (sdemo) sdemo.innerText = runtime.demoMode ? 'EXIT DEMO' : 'DEMO';
    }

    function enterDemo(source) {
        if (source === 'settings' || source === 'welcome') {
            runtime.realReturnView = runtime.returnView;
        }
        localStorage.setItem(KEYS.DEMO, '1');
        runtime.demoMode = true;
        runtime.demoHistory = null;
        runtime.stickerData = [];
        _historyCache = null;
        DataController.invalidate();
        calendarState.selectedData = null;
        calendarState.selectedLabel = Formatter.dateLogical();
        viewState.activeViewLabel = null;
        const deb = dom.panel ? dom.panel.querySelector('#bbgl-demo-exit') : null;
        if (deb) deb.style.display = 'flex';
        const debBtn = dom.panel ? dom.panel.querySelector('#bbgl-demo-exit-btn') : null;
        if (debBtn) debBtn.style.display = 'flex';
        const pdeb = document.getElementById('bbgl-page-demo-exit');
        if (pdeb) pdeb.style.display = 'flex';
        refreshInitLock();
        refreshDemoMasks();
        snapLevelBar();
        switchView('ledger');
        // switchView does nothing when already on the log (the overlay's DEMO button), so the
        // overlay is hidden here directly.
        renderBackfillOverlay();
    }

    function enterDemoFromSettings() {
        enterDemo('settings');
    }

    function buildWelcomeIntroSection() {
        const body = `<div id="bbgl-welcome-intro-text">${DOC_LOADING_HTML}</div>${buildButton('init-privacy-btn', 'PRIVACY DISCLOSURE', '', `margin:0 10px; width: calc(100% - 20px); display:block; ${stackBtnStyle('top')}`)}${buildButton('init-guide-btn', 'FEATURE GUIDE', '', `margin:0 10px; width: calc(100% - 20px); display:block; ${stackBtnStyle('mid')}`)}${buildButton('init-demo-btn', 'DEMO', 'purple', `margin:0 10px 8px 10px; width: calc(100% - 20px); display:block; ${stackBtnStyle('bottom')}`)}<div class="bbgl-author-title"><span class="bbgl-author-by">Developed By</span><a class="bbgl-author-link" href="https://www.torn.com/profiles.php?XID=3550896" target="_blank" rel="noopener noreferrer"><u>BigBlackHawk</u></a></div>`;
        // Its own card with no title bar, so the welcome text gets the room; the doc styles the text.
        return `<div class="bbgl-welcome-card">${body}</div>`;
    }

    function buildWelcomeInitSection() {
        const inputHTML = buildApiEntryField('init', 'margin:8px 10px;');
        const createBtn = buildButton('init-create-api-btn', 'CREATE API KEY', '', 'margin:0 10px 8px 10px; width: calc(100% - 20px); display:block;');
        const rows = buildRow('Log Timezone', generateDayStartSelect('init-day-start', userConfig.dayStartMode), TOOLTIPS.DAY_START) + buildRow('Week Start', `<select id="init-week-start" class="bbgl-native-select"><option value="sun">Sun &ndash; Sat</option><option value="mon">Mon &ndash; Sun</option></select>`, TOOLTIPS.WEEK_START);
        const startBtn = buildButton('init-start-btn', 'INITIALIZE LOG', 'purple', 'margin:8px 10px; width: calc(100% - 20px); display:block;');
        const body = `${inputHTML}${createBtn}${rows}${startBtn}`;
        return buildSection('Initialization Settings', body, 'margin-bottom:5px;');
    }

    function buildWelcomeReturningSection() {
        const note = `<div id="bbgl-welcome-returning-text">${DOC_LOADING_HTML}</div>`;
        const inputHTML = buildApiEntryField('returning', 'margin:8px 10px;');
        const importBtn = buildButton('init-returning-import-btn', 'IMPORT LOG', '', 'margin:0 10px 8px 10px; width: calc(100% - 20px); display:block;');
        const hiddenFile = `<input type="file" id="init-import-file" accept=".json,application/json" style="display:none">`;
        return buildSection('Returning User', note + inputHTML + importBtn + hiddenFile, 'margin-bottom:5px; padding:4px 0;');
    }

    async function populateWelcomeContent(wv) {
        let introHTML = DOC_ERROR_HTML, returningHTML = DOC_ERROR_HTML;
        try {
            const raw = await fetchDoc('welcome');
            const parts = raw.split('<!--RETURNING-->');
            introHTML     = parts[0] || DOC_ERROR_HTML;
            returningHTML = parts[1] || DOC_ERROR_HTML;
        } catch (e) {}
        const introEl     = wv.querySelector('#bbgl-welcome-intro-text');
        const returningEl = wv.querySelector('#bbgl-welcome-returning-text');
        if (introEl)     introEl.innerHTML = introHTML;
        if (returningEl) returningEl.innerHTML = returningHTML;
    }

    function getWelcomeHTML() {
        const isInit = !!localStorage.getItem('bbgl_initialized') || runtime.demoMode;
        const closeBtn = isInit ? `<div class="close-settings-btn bbgl-close-x" title="Close">${ICONS.CLOSE}</div>` : '';
        return `${closeBtn}<div class="bbgl-settings-scroll-area">${buildWelcomeReturningSection()}${buildWelcomeIntroSection()}${buildWelcomeInitSection()}</div>`;
    }

    function buildSettingsGeneralSection() {
        const c = SETTING_CONTROLS;
        const logRows = c.dayStart() + c.weekStart() + c.placement();
        const bestGymGroup = c.bestGym() + c.bestGymSpecialist() + c.bestGymUnpurchased();
        // Outside the backfill mask so it always works.
        const guideBtn = buildButton('feature-guide-btn', '<span>FEATURE GUIDE</span>', 'purple', 'margin: 8px 10px; width: calc(100% - 20px); display: block;');
        return buildSection('General Settings', `<div class="bbgl-mask-host" data-bf-mask="format">${logRows}</div>${bestGymGroup}${guideBtn}`);
    }

    function buildSettingsApiSection() {
        const inputHTML = SETTING_CONTROLS.apiKey();
        const topBtn = SETTING_CONTROLS.createKey(`margin: 0 10px 0 10px; width: calc(100% - 20px); display: block; ${stackBtnStyle('top')}`);
        // .bbgl-btn-grid's default :first-of-type/:last-of-type rules round the *top* corners of the
        // pair (right for a row sitting at the top of its stack, e.g. Data Management's Export/Import).
        // This row sits at the *bottom* of the API Access stack, below Create, so the rounding needs
        // to flip to the bottom-outer corners instead — hence the explicit overrides here.
        const stack = `<div class="bbgl-btn-grid" style="margin: 0 10px 8px 10px;">` +
            SETTING_CONTROLS.clearKey('border-radius: 0 0 0 5px;') +
            SETTING_CONTROLS.registerKey('border-radius: 0 0 5px 0;') +
            `</div>`;
        return buildSection('API Access', `<div class="bbgl-mask-host bbgl-demo-maskable" data-bf-mask="api" data-mask-text="${DEMO_MASK_TEXT}">${inputHTML}${topBtn}${stack}</div>`, 'margin-bottom: 5px;');
    }

    function buildSettingsDataSection() {
        // Refresh Log is hidden in favor of the Resync button in this section's title bar,
        // but kept in the DOM/code rather than deleted — see buildResyncBtn. With it hidden, Export/
        // Import becomes the visual top of this stack, so its outer corners pick up the rounding
        // Refresh Log used to own.
        const refreshBtn = buildButton('refresh-log-btn', 'REFRESH LOG', '', 'display: none;');
        const grid = `<div class="bbgl-btn-grid" style="margin: 8px 10px 0 10px;">${SETTING_CONTROLS.exportLog('border-radius: 5px 0 0 0; border-bottom: none;')}${SETTING_CONTROLS.importLog('border-radius: 0 5px 0 0; border-bottom: none;')}<input type="file" id="import-file" accept=".json,application/json" style="display:none"></div>`;
        const inner = refreshBtn + grid + SETTING_CONTROLS.clearLog('margin: 0 10px 8px 10px; width: calc(100% - 20px); display: block; border-top-left-radius: 0; border-top-right-radius: 0;') + buildButton('resume-bf-btn', 'RESUME BACKFILL', 'purple', 'margin: 0 10px 8px 10px; width: calc(100% - 20px); display: none; border-top-left-radius: 0; border-top-right-radius: 0;');
        return buildSection('Data Management', `<div class="bbgl-mask-host bbgl-demo-maskable" data-bf-mask="data" data-mask-text="${DEMO_MASK_TEXT}">${inner}</div>`, '', buildResyncBtn());
    }

    function buildSettingsInfoSection() {
        const authorCredit = `<div class="bbgl-settings-author-credit">By <a class="bbgl-author-link" href="https://www.torn.com/profiles.php?XID=3550896" target="_blank" rel="noopener noreferrer">BigBlackHawk</a></div>`;
        const stack = `<div style="margin: 8px 10px 0 10px; display: flex; flex-direction: column;">` +
            buildButton('settings-changelog-btn', 'CHANGELOG', '', `width: 100%; ${stackBtnStyle('top')}`) +
            buildButton('settings-privacy-btn', 'PRIVACY DISCLOSURE', '', `width: 100%; ${stackBtnStyle('mid')}`) +
            `</div>`;
        const demoBtn = buildButton('settings-demo-btn', runtime.demoMode ? 'EXIT DEMO' : 'DEMO', 'purple', `margin: 0 10px 8px 10px; width: calc(100% - 20px); display: block; ${stackBtnStyle('bottom')}`);
        return buildSection('Information', authorCredit + `<div class="bbgl-mask-host bbgl-demo-maskable" data-mask-text="${DEMO_MASK_TEXT}">${stack}</div>${demoBtn}`, 'padding: 4px 0;');
    }

    function getSettingsHTML() {
        return `<div class="close-settings-btn" title="Close Settings">${ICONS.CHECK}</div><div class="bbgl-settings-scroll-area">${buildSettingsGeneralSection()}${buildSettingsDataSection()}${buildSettingsApiSection()}${buildSettingsInfoSection()}</div>`;
    }

    let levelTrackSvgSerial = 0;

    function buildLevelTrackSVG() {
        const gradientPrefix = `bbgl-level-${++levelTrackSvgSerial}-`;
        const defs = `<defs><linearGradient id="lvl-tube-metal" x1="0" y1="0" x2="0" y2="1">${vmStops('collar', [0, .22, .42, .5, .6, .8, 1])}</linearGradient><linearGradient id="lvl-tube-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".32"/><stop offset=".23" stop-color="#fff" stop-opacity=".07"/><stop offset=".4" stop-color="#fff" stop-opacity=".04"/><stop offset=".6" stop-color="#000" stop-opacity=".06"/><stop offset=".8" stop-color="#000" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity=".36"/></linearGradient><radialGradient id="lvl-glass-reflection" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#dce7df" stop-opacity=".34"/><stop offset=".45" stop-color="#c1d4c7" stop-opacity=".12"/><stop offset="1" stop-color="#c1d4c7" stop-opacity="0"/></radialGradient></defs>`;
        const housingDefs = `<defs><linearGradient id="lvl-collar-depth" x1="0" y1="0" x2="1" y2="0">${COLLAR_DEPTH_STOPS}</linearGradient><linearGradient id="lvl-collar-depth-r" x1="1" y1="0" x2="0" y2="0">${COLLAR_DEPTH_STOPS}</linearGradient><linearGradient id="lvl-collar-rim" x1="0" y1="0" x2="0" y2="1">${vmStops('collarRim', [0, .2, .3, .45, .7, .86, 1])}</linearGradient><linearGradient id="lvl-smoked-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05090c" stop-opacity=".3"/><stop offset=".16" stop-color="#effaff" stop-opacity=".48"/><stop offset=".3" stop-color="#d9edf5" stop-opacity=".12"/><stop offset=".48" stop-color="#101820" stop-opacity=".08"/><stop offset=".78" stop-color="#080e14" stop-opacity=".2"/><stop offset="1" stop-color="#dceff7" stop-opacity=".3"/></linearGradient><linearGradient id="lvl-rim-reflection" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#effaff" stop-opacity=".15"/><stop offset=".18" stop-color="#fff" stop-opacity=".8"/><stop offset=".56" stop-color="#e7f6ff" stop-opacity=".5"/><stop offset="1" stop-color="#e7f6ff" stop-opacity=".12"/></linearGradient><linearGradient id="lvl-housing" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#242424"/><stop offset=".22" stop-color="#333333"/><stop offset=".55" stop-color="#202020"/><stop offset="1" stop-color="#101010"/></linearGradient><linearGradient id="lvl-shoulder" x1="0" y1="0" x2="0" y2="1">${CAST_SHOULDER_STOPS}</linearGradient></defs>`;
        const body = `<rect x="25" y="27.05" width="450" height="45.9" rx="2" ry="10.2" fill="url(#lvl-tube-glass)"/>
                <g class="bbgl-calendar-glass">
                    <path d="M27 77.2H473" stroke="#000" stroke-opacity=".3" stroke-width="4.25"/>
                    <rect x="25" y="27.05" width="450" height="45.9" rx="2" ry="10.2" fill="url(#lvl-smoked-glass)"/>
                    <path d="M27 30.45H473" stroke="url(#lvl-rim-reflection)" stroke-width="4.25"/>
                    <path d="M27 70.4H473" stroke="#e3f3fa" stroke-opacity=".4" stroke-width="2.55"/>
                    <path d="M65 38.1H285" stroke="url(#lvl-rim-reflection)" stroke-width="2.55"/>
                </g>
                <rect x="72" y="28.75" width="338" height="20.4" fill="url(#lvl-glass-reflection)"/><ellipse cx="28" cy="45.75" rx="2" ry="13.6" fill="url(#lvl-glass-reflection)"/><ellipse cx="472" cy="45.75" rx="2" ry="13.6" fill="url(#lvl-glass-reflection)"/>
                <rect x="18" y="17" width="7" height="66" rx="1.5" ry="5" fill="url(#lvl-tube-metal)"/><rect x="475" y="17" width="7" height="66" rx="1.5" ry="5" fill="url(#lvl-tube-metal)"/>
                <rect x="18" y="17" width="7" height="66" rx="1.5" ry="5" fill="url(#lvl-collar-depth)"/><rect x="475" y="17" width="7" height="66" rx="1.5" ry="5" fill="url(#lvl-collar-depth-r)"/>
                <path d="M19.4 22V78 M21.2 20V80 M478.8 20V80 M480.6 22V78" stroke="#080b0d" stroke-opacity=".5" stroke-width=".45"/>
                <rect x="23" y="20" width="2" height="60" rx=".6" ry="4" fill="url(#lvl-collar-rim)"/><rect x="475" y="20" width="2" height="60" rx=".6" ry="4" fill="url(#lvl-collar-rim)"/>
                <path d="M25.5 25V75 M474.5 25V75" stroke="#050708" stroke-opacity=".8" stroke-width=".8"/>
                <path d="M18.8 22V37 M481.2 22V37" stroke="#edf2f3" stroke-opacity=".5" stroke-width=".55"/>
                <path d="M25 21V79 M475 21V79" stroke="#101310" stroke-width="1"/><path d="M20 24V76 M480 24V76" stroke="#b7bcb5" stroke-opacity=".28" stroke-width=".8"/>
                <rect y="10" width="16" height="80" fill="url(#lvl-housing)"/><rect x="484" y="10" width="16" height="80" fill="url(#lvl-housing)"/>
                <path d="M16 21H20V79H16Z M480 21H484V79H480Z" fill="#080c08"/>
                <path d="M16 23L18 19V81L16 77Z M484 23L482 19V81L484 77Z" fill="url(#lvl-collar-rim)"/>
                <path d="M16.2 24V76 M483.8 24V76" stroke="#050708" stroke-width=".7"/>
                <path d="M17.2 25V75 M482.8 25V75" stroke="#dce2e3" stroke-opacity=".45" stroke-width=".5"/>
                <path d="M16.5 43H18 M16.5 59H18 M482 43H483.5 M482 59H483.5" stroke="#080a0c" stroke-opacity=".75" stroke-width="2"/>
                <path d="M14 10H16L18 17V83L16 90H14Z M484 10H486V90H484L482 83V17Z" fill="url(#lvl-shoulder)"/>`;

        return `<svg class="bbgl-level-svg" viewBox="0 0 500 100" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" style="position:absolute;inset:0;width:100%;height:100%;z-index:5;display:block;pointer-events:none">${defs}${housingDefs}${body}</svg>`.replaceAll('lvl-', gradientPrefix);
    }

    // ─── Level card ─────────────────────────────────────────────────────────
    // Hovering a level bar's valve only peeks the card tucked behind it (.bbgl-exp-card): it lifts a
    // little and lights up (.bbgl-exp-peek). A click or tap opens it into the level tooltip until the
    // next click, a press elsewhere or Escape. It rises until it just clears the crown, grows into
    // the tooltip's box, then the tooltip fills in. The rise runs twice in step: the in-bar card (layered behind the valve and
    // crown) and a fixed copy (.bbgl-level-card-shell) clipped to above the crown's top, so the part
    // that has cleared the crown can't be cut off by the panel's scroll box. Once clear, the copy
    // alone grows into the tooltip.
    const LEVEL_CARD_GAP = 2;
    const LEVEL_CARD_LEAVE_MS = 120;
    // want: the bar whose card should be up (null = down). Clicks only ever set this; syncLevelCard()
    // drives the card toward it, picking up again after any animation in flight.
    const levelCard = {
        bar: null, open: false, busy: false, want: null, pinned: false, peekBar: null, leaveTimer: null,
        clip: null, shell: null, tip: null, geo: null, anims: [], cardAnim: null
    };

    function syncLevelCard() {
        // The open tooltip takes presses so they don't land underneath; while it drops it lets them through.
        if (levelCard.tip) levelCard.tip.style.pointerEvents = levelCard.pinned ? 'auto' : 'none';
        if (levelCard.busy) return;
        const want = levelCard.want && levelCard.want.isConnected ? levelCard.want : null;
        if (want && levelCard.open && levelCard.bar !== want) closeLevelCard(true);
        if (want && !levelCard.open) openLevelCard(want);
        else if (!want && levelCard.open) closeLevelCard();
    }

    function setLevelCardWant(bar) {
        levelCard.want = bar;
        syncLevelCard();
    }

    function levelCardEls() {
        if (levelCard.tip) return;
        levelCard.clip = document.createElement('div');
        levelCard.clip.className = 'bbgl-level-card-clip';
        levelCard.shell = document.createElement('div');
        levelCard.shell.className = 'bbgl-level-card-shell';
        levelCard.clip.appendChild(levelCard.shell);
        levelCard.tip = document.createElement('div');
        levelCard.tip.className = 'bbgl-level-card-tip';
        levelCard.tip.addEventListener('click', e => {
            const btn = e.target.closest('.bbgl-level-card-btn');
            if (!btn) return;
            TooltipController.hide();
            if (btn.classList.contains('bbgl-level-card-view')) {
                closeLevelCard(true);
                openRanksPage();
            } else {
                levelCard.pinned = false;
                setLevelCardWant(null);
            }
        });
        document.body.append(levelCard.clip, levelCard.tip);
    }

    const LEVEL_CARD_BTNS = `<div class="bbgl-level-card-btns">` +
        `<button type="button" class="bbgl-level-card-btn bbgl-level-card-view" data-tooltip="View full page" aria-label="View full page">${ICONS.DOUBLE_CHEVRON}</button>` +
        `<button type="button" class="bbgl-level-card-btn" data-tooltip="Close" aria-label="Close">${ICONS.CLOSE}</button></div>`;

    function fillLevelCardTip() {
        const args = levelCard.bar && levelCard.bar._levelTip;
        if (!args) return;
        levelCard.tip.innerHTML = achLevelBarTooltipHTML(...args);
        levelCard.tip.firstElementChild.insertAdjacentHTML('beforeend', LEVEL_CARD_BTNS);
        markTitleWrappedWords(levelCard.tip);
    }

    // Everything in viewport px. The crown's art spans the middle 70% of its square (the flag's
    // ::before), so its top is 15% down the square.
    function measureLevelCard(bar) {
        const card = bar.querySelector('.bbgl-exp-card'),
            flag = bar.querySelector('.bbgl-exp-flag'),
            valve = bar.querySelector('.bbgl-level-valve');
        const cr = card.getBoundingClientRect(),
            fr = flag.getBoundingClientRect(),
            vr = valve.getBoundingClientRect(),
            crown = getComputedStyle(flag, '::before');
        const crownW = parseFloat(crown.height) || 0;
        const crownTop = fr.bottom - (parseFloat(crown.bottom) || 0) - crownW * .85;
        const raisedTop = crownTop - LEVEL_CARD_GAP - cr.height;
        const tip = levelCard.tip;
        tip.style.visibility = 'hidden';
        tip.style.display = 'block';
        const tw = tip.offsetWidth, th = tip.offsetHeight;
        const cx = vr.left + vr.width / 2;
        return {
            crownTop,
            dy: raisedTop - cr.top,
            dormant: { left: cr.left, top: cr.top, width: cr.width, height: cr.height },
            raised: { left: cr.left, top: raisedTop, width: cr.width, height: cr.height },
            open: {
                left: Math.max(5, Math.min(cx - tw / 2, window.innerWidth - tw - 5)),
                top: Math.max(5, crownTop - LEVEL_CARD_GAP - th),
                width: tw,
                height: th
            }
        };
    }

    const levelCardPx = r => ({ left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    const LEVEL_CARD_SMALL = { borderRadius: '4px', borderColor: 'rgba(145, 115, 176, .6)' };
    const LEVEL_CARD_FULL = { borderRadius: '6px', borderColor: 'rgba(145, 115, 176, .32)' };

    // The in-bar card moves by its bottom margin, not a transform: a transform lifts it onto its own
    // compositor layer for the run, which drags the valve above it onto one too and re-rasterises the
    // valve's hairline collar ridges, so they flash. The rise starts from wherever the hover peek has
    // it, and the drop lands wherever the CSS margin is by then (peeked if the pointer is still on
    // the valve), so the fixed copy is sent to the same spot rather than back to where it started.
    function levelCardRise(card, g, ms, easing) {
        const from = parseFloat(getComputedStyle(card).marginBottom) || 0;
        g.lift = from - g.dy;
        levelCard.cardAnim = card.animate([{ marginBottom: `${from}px` }, { marginBottom: `${g.lift}px` }], { duration: ms, easing, fill: 'forwards' });
        levelCard.anims.push(levelCard.cardAnim);
        return levelCard.cardAnim.finished.catch(() => {});
    }

    function levelCardDrop(card, shell, g, ms, easing) {
        // With the transition off, dropping the rise's held end can't start one, so this reads the
        // CSS margin itself.
        if (levelCard.cardAnim) levelCard.cardAnim.cancel();
        card.style.transition = 'none';
        const to = parseFloat(getComputedStyle(card).marginBottom) || 0;
        card.style.transition = '';
        const landed = { ...g.raised, top: g.raised.top + g.lift - to };
        return Promise.all([
            levelCardAnimate(card, [{ marginBottom: `${g.lift}px` }, { marginBottom: `${to}px` }], ms, easing),
            levelCardAnimate(shell, [levelCardPx(g.raised), levelCardPx(landed)], ms, easing)
        ]);
    }

    function levelCardAnimate(el, frames, ms, easing) {
        const a = el.animate(frames, { duration: ms, easing, fill: 'forwards' });
        levelCard.anims.push(a);
        return a.finished.catch(() => {});
    }

    async function openLevelCard(bar) {
        levelCardEls();
        TooltipController.hide();
        levelCard.busy = true;
        levelCard.bar = bar;
        fillLevelCardTip();
        const g = levelCard.geo = measureLevelCard(bar);
        const { clip, shell, tip } = levelCard;
        const card = bar.querySelector('.bbgl-exp-card');
        Object.assign(tip.style, levelCardPx(g.open), { opacity: 0, visibility: '' });
        Object.assign(shell.style, levelCardPx(g.dormant), LEVEL_CARD_SMALL, { display: 'block' });
        clip.style.height = Math.max(0, g.crownTop) + 'px';
        clip.style.display = 'block';
        levelCard.open = true;
        document.addEventListener('pointerdown', levelCardOutside, true);
        document.addEventListener('keydown', levelCardKey, true);
        window.addEventListener('scroll', levelCardSnap, { capture: true, passive: true });
        window.addEventListener('resize', levelCardSnap, { passive: true });
        const k = userConfig.animations ? 1 : 0;
        const rise = 'cubic-bezier(.4, 0, .6, 1)';
        await Promise.all([
            levelCardRise(card, g, 140 * k, rise),
            levelCardAnimate(shell, [levelCardPx(g.dormant), levelCardPx(g.raised)], 140 * k, rise)
        ]);
        if (levelCard.bar !== bar) return;
        card.classList.add('is-lifted');
        clip.style.height = '100%';
        await levelCardAnimate(shell, [
            { ...levelCardPx(g.raised), ...LEVEL_CARD_SMALL },
            { ...levelCardPx(g.open), ...LEVEL_CARD_FULL }
        ], 260 * k, 'cubic-bezier(.2, .8, .3, 1)');
        if (levelCard.bar !== bar) return;
        await levelCardAnimate(tip, [{ opacity: 0 }, { opacity: 1 }], 140 * k, 'linear');
        if (levelCard.bar !== bar) return;
        shell.style.display = 'none';
        levelCard.busy = false;
        syncLevelCard();
    }

    // instant: no animation, for anything that moves the bar out from under the card (scroll,
    // resize, the panel closing).
    async function closeLevelCard(instant = false) {
        if (!levelCard.open) return;
        const bar = levelCard.bar, g = levelCard.geo;
        const { clip, shell, tip } = levelCard;
        const card = bar && bar.querySelector('.bbgl-exp-card');
        const finish = () => {
            levelCard.anims.forEach(a => a.cancel());
            levelCard.anims = [];
            levelCard.cardAnim = null;
            if (card) card.classList.remove('is-lifted');
            tip.style.display = 'none';
            shell.style.display = 'none';
            clip.style.display = 'none';
            levelCard.open = false;
            levelCard.busy = false;
            levelCard.bar = null;
            if (instant) {
                levelCard.want = null;
                levelCard.pinned = false;
            }
            document.removeEventListener('pointerdown', levelCardOutside, true);
            document.removeEventListener('keydown', levelCardKey, true);
            window.removeEventListener('scroll', levelCardSnap, true);
            window.removeEventListener('resize', levelCardSnap);
        };
        if (instant || !card || !card.isConnected) return finish();
        if (!userConfig.animations) {
            finish();
            return syncLevelCard();
        }
        levelCard.busy = true;
        const rise = 'cubic-bezier(.4, 0, .6, 1)';
        await levelCardAnimate(tip, [{ opacity: 1 }, { opacity: 0 }], 110, 'linear');
        if (levelCard.bar !== bar) return;
        shell.style.display = 'block';
        await levelCardAnimate(shell, [
            { ...levelCardPx(g.open), ...LEVEL_CARD_FULL },
            { ...levelCardPx(g.raised), ...LEVEL_CARD_SMALL }
        ], 220, 'cubic-bezier(.2, .8, .3, 1)');
        if (levelCard.bar !== bar) return;
        clip.style.height = Math.max(0, g.crownTop) + 'px';
        card.classList.remove('is-lifted');
        await levelCardDrop(card, shell, g, 140, rise);
        if (levelCard.bar !== bar) return;
        finish();
        syncLevelCard();
    }

    // An open card drops on a press anywhere, the card itself included. Its corner buttons and the
    // valve are left to their own click handlers: dropping on the press would stop the tooltip taking
    // the pointer before the click lands.
    function levelCardOutside(e) {
        if (!levelCard.pinned) return;
        if (e.target.closest && e.target.closest('.bbgl-exp-hit, .bbgl-level-card-btn')) return;
        levelCard.pinned = false;
        setLevelCardWant(null);
    }

    function levelCardKey(e) {
        if (e.key !== 'Escape') return;
        levelCard.pinned = false;
        setLevelCardWant(null);
    }

    function levelCardSnap() {
        closeLevelCard(true);
    }

    function setLevelCardPeek(bar) {
        if (levelCard.peekBar === bar) return;
        if (levelCard.peekBar) levelCard.peekBar.classList.remove('bbgl-exp-peek');
        levelCard.peekBar = bar;
        if (bar) bar.classList.add('bbgl-exp-peek');
    }

    // Hover (mouse and pen only; touch goes straight to the click below) peeks the card while the
    // pointer is on the valve's hit area. The short grace only covers pointer jitter at its edge.
    document.addEventListener('pointerover', e => {
        if (e.pointerType === 'touch') return;
        const hit = e.target.closest && e.target.closest('.bbgl-exp-hit');
        const bar = hit ? hit.closest('.bbgl-exp-bar') : null;
        clearTimeout(levelCard.leaveTimer);
        if (bar) setLevelCardPeek(bar);
        else if (levelCard.peekBar) levelCard.leaveTimer = setTimeout(() => setLevelCardPeek(null), LEVEL_CARD_LEAVE_MS);
    }, true);

    // Capture phase, so the tap doesn't also reach the panel's own click handling under the bar.
    // Opens the card, or drops it again if it's already open.
    document.addEventListener('click', e => {
        const hit = e.target.closest && e.target.closest('.bbgl-exp-hit');
        if (!hit) return;
        e.stopPropagation();
        const bar = hit.closest('.bbgl-exp-bar');
        if (levelCard.pinned && levelCard.want === bar) {
            levelCard.pinned = false;
            setLevelCardWant(null);
        } else {
            levelCard.pinned = true;
            setLevelCardWant(bar);
        }
    }, true);

    function buildLevelBarHTML(gym = false) {
        const prefix = gym ? 'bbgl-gym-level' : 'bbgl-level';
        return `<div id="${prefix}-container" class="bbgl-exp-bar"><div id="${prefix}-flag-clip" class="bbgl-exp-flag"><span id="${prefix}-num">Lv 1</span></div><div id="${prefix}-track" class="bbgl-exp-track"><div class="bbgl-exp-halo"><i></i></div><div id="${prefix}-fill"><div class="bbgl-exp-gain"></div><div class="bbgl-exp-charge"></div></div>${buildLevelValveSVG(prefix)}<div class="bbgl-exp-housing is-l"></div><div class="bbgl-exp-housing is-r"></div>${buildLevelTrackSVG()}<div class="bbgl-exp-glow"></div></div><div class="bbgl-exp-card-cut" aria-hidden="true"><div class="bbgl-exp-card"></div></div><div class="bbgl-exp-hit" aria-hidden="true"></div></div>`;
    }

    function buildLevelValveSVG(prefix) {
        const id = `${prefix}-valve-${++levelTrackSvgSerial}`;
        const bolts = [[20, 12], [80, 12], [20, 26], [80, 26]].map(([x, y]) => `<circle cx="${x}" cy="${y + .35}" r="2.05" fill="#050809"/><circle cx="${x}" cy="${y}" r="1.85" fill="url(#${id}-bevel)"/><circle cx="${x}" cy="${y - .15}" r="1.3" fill="url(#${id}-bolt)"/><path d="M${x - .6} ${y + .45}l1.2-1.2" stroke="#080d0e" stroke-width=".65"/><path d="M${x - 1.1} ${y - .3}q.2-.8 1-.85" fill="none" stroke="#ecedda" stroke-opacity=".65" stroke-width=".35"/>`).join('');
        const sockets = ['', 'translate(100 0) scale(-1 1)'].map(transform => `<g transform="${transform}">
            <path d="M24 6L18 7.6H14V28.5C18 29.5 20 31 24 32L22 27V11Z" fill="url(#${id}-shoulder)"/>
            <path d="M23 7L18 8.5H14 M14.5 27.5C18 28.5 20 30 23 31" fill="none" stroke="url(#${id}-bevel)" stroke-width=".8"/>
            <ellipse cx="14" cy="19" rx="2.8" ry="9.9" fill="url(#${id}-shoulder)"/>
            <path d="M11.2 11.5V10.2Q11.2 7.6 14 7.6H18L24 6L22.5 7.7L18 9.7H14.5V11.5Z" fill="url(#${id}-shoulder)"/>
            <path d="M11.8 10.5V10.2Q11.8 8.3 14 8.3H18L23 6.5" fill="none" stroke="#b8c3b9" stroke-opacity=".55" stroke-width=".55"/>
            <path d="M14.5 11.1V10H18" fill="none" stroke="#080e10" stroke-width=".6"/>
        </g>`).join('');
        // The tube's coupling plugs into each socket: it's drawn over the socket, cut at x 12.4, and
        // the lip (dark metal filled back from its curve, then the rim line) sits over its end.
        const lips = ['', 'translate(100 0) scale(-1 1)'].map(transform => `<g transform="${transform}">
            <path d="M12.4 8.3A1.2 10.7 0 0 0 12.4 29.7H15.5V8.3Z" fill="url(#${id}-shoulder)"/>
            <path d="M12.4 8.3A1.2 10.7 0 0 0 12.4 29.7" fill="none" stroke="url(#${id}-shoulder)" stroke-width="1.1"/>
            <path d="M12.4 9A.96 10 0 0 0 12.4 29" fill="none" stroke="#030708" stroke-opacity=".55" stroke-width=".35"/>
        </g>`).join('');
        return `<svg class="bbgl-level-valve" viewBox="0 4 100 30" preserveAspectRatio="none" aria-hidden="true">
            <defs>
                <linearGradient id="${id}-steel" x2="0" y2="1">${vmStops('steel', [0, .08, .19, .44, .66, .86, .94, 1])}</linearGradient>
                <linearGradient id="${id}-fitting" x2="0" y2="1">${vmStops('fitting', [0, .22, .34, .48, .73, .9, 1])}</linearGradient>
                <linearGradient id="${id}-shoulder" x1="0" y1="0" x2="0" y2="1">${vmStops('shoulder', [0, .17, .3, .43, .64, .85, 1])}</linearGradient>
                <radialGradient id="${id}-bolt" cx=".3" cy=".2" r=".8">${vmStops('bolt', [0, .3, .6, 1])}</radialGradient>
                <linearGradient id="${id}-glass" x2="0" y2="1"><stop stop-color="#02090e" stop-opacity=".7"/><stop offset=".18" stop-color="#d8f1fa" stop-opacity=".26"/><stop offset=".42" stop-color="#b6d9e8" stop-opacity=".07"/><stop offset=".7" stop-color="#07151f" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></linearGradient>
                <linearGradient id="${id}-bevel" x1=".15" y1="0" x2=".8" y2="1">${vmStops('bevel', [0, .2, .43, .7, .9, 1])}</linearGradient>
                <radialGradient id="${id}-reflection" cx=".3" cy="0" r=".8"><stop stop-color="#f2efdc" stop-opacity=".4"/><stop offset=".4" stop-color="#c8dce1" stop-opacity=".12"/><stop offset="1" stop-color="#b8d3df" stop-opacity="0"/></radialGradient>
                <radialGradient id="${id}-edge" r=".65"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset=".85" stop-color="#020607" stop-opacity=".25"/><stop offset="1" stop-color="#020607" stop-opacity=".8"/></radialGradient>
                <linearGradient id="${id}-glint"><stop stop-color="#fbf5d8" stop-opacity="0"/><stop offset=".25" stop-color="#fbf5d8" stop-opacity=".75"/><stop offset=".6" stop-color="#d9edf2" stop-opacity=".2"/><stop offset="1" stop-color="#d9edf2" stop-opacity="0"/></linearGradient>
                <pattern id="${id}-grain" width="5" height="3" patternUnits="userSpaceOnUse"><path d="M0 .5H3M2 2H5" stroke="#d7ddcf" stroke-opacity=".1" stroke-width=".3"/><path d="M1 1H5" stroke="#000" stroke-opacity=".2" stroke-width=".35"/></pattern>
                <clipPath id="${id}-ends"><rect width="12.4" height="38"/><rect x="87.6" width="12.4" height="38"/></clipPath>
                <clipPath id="${id}-window"><rect x="24" y="8" width="52" height="22" rx="6"/></clipPath>
            </defs>
            <path d="M24 5H76L87 12V26L76 33H24L13 26V12Z M30 8H70Q76 8 76 14V24Q76 30 70 30H30Q24 30 24 24V14Q24 8 30 8Z" fill="url(#${id}-steel)" fill-rule="evenodd" stroke="#090e11" stroke-width="1"/>
            <path d="M24 5H76L87 12V26L76 33H24L13 26V12Z M30 8H70Q76 8 76 14V24Q76 30 70 30H30Q24 30 24 24V14Q24 8 30 8Z" fill="url(#${id}-grain)" fill-rule="evenodd" stroke="none"/>
            <path d="M15 12L24 6H76L85 12 M17 27L24 32H76L83 27" fill="none" stroke="#b7c4cb" stroke-opacity=".4" stroke-width=".7"/>
            ${sockets}
            <g clip-path="url(#${id}-ends)">
                <g fill="url(#${id}-fitting)" stroke="#10171b" stroke-width=".8">
                    <path d="M7 9H14L18 13V25L14 29H7L5 26V12Z M86 9H93L95 12V26L93 29H86L82 25V13Z"/>
                </g>
                <path d="M8 11V27M11 11V27M89 11V27M92 11V27" stroke="#0b1216" stroke-opacity=".7" stroke-width=".8"/>
                <path d="M6 14H15M85 14H94" stroke="#d6e0e4" stroke-opacity=".5" stroke-width=".7"/>
            </g>
            ${lips}
            <rect x="22.6" y="6.6" width="54.8" height="24.8" rx="7.4" fill="none" stroke="url(#${id}-bevel)" stroke-width="1.8"/>
            <rect x="23.7" y="7.7" width="52.6" height="22.6" rx="6.3" fill="none" stroke="#030708" stroke-width="1.3"/>
            <rect x="24" y="8" width="52" height="22" rx="6" fill="url(#${id}-glass)" stroke="#8a9ba4" stroke-opacity=".65" stroke-width=".7"/>
            <text class="bbgl-valve-digit" x="50" y="24.5" text-anchor="middle" font-family="&apos;Chakra Petch&apos;, &apos;Roboto Mono&apos;, Arial, sans-serif" font-size="17" font-weight="600" fill="#edf4f7" stroke="#071015" stroke-width="1.3" paint-order="stroke">1</text>
            <g clip-path="url(#${id}-window)" pointer-events="none">
                <rect x="24" y="8" width="52" height="22" fill="url(#${id}-edge)"/>
                <path d="M24 8H76V13C58 10 43 17 24 14Z" fill="url(#${id}-reflection)"/>
                <path d="M29 9H36L47 30H42Z" fill="#e4eef0" opacity=".045"/>
                <path d="M25 17V14Q25 9 31 9H69" fill="none" stroke="url(#${id}-glint)" stroke-width="1.15"/>
                <path d="M31 28.8H69Q74.8 28.8 74.8 23" fill="none" stroke="url(#${id}-glint)" stroke-width=".8" opacity=".65"/>
                <path d="M26 22V15Q26 10.5 31 10.5H69" fill="none" stroke="#03080a" stroke-opacity=".5" stroke-width="1"/>
            </g>
            <path d="M25 5.8H75M27 32H73" stroke="url(#${id}-glint)" stroke-width=".65"/>
            ${bolts}
            <path d="M34 5V4H66V5" fill="#313b41" stroke="#9aa7ae" stroke-width=".7"/>
        </svg>`;
    }

    function getDashboardHTML() {
        const weekDays = userConfig.weekStartMode === 'mon' ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const weekRowHTML = weekDays.map(d => `<span>${d}</span>`).join('');
        return `<div class="bbgl-header" id="bbgl-header-bar"><div class="bbgl-header-left">${ICONS.LOGO}<span class="bbgl-header-text"><span class="bbgl-short-title">Big Black Log</span><span class="bbgl-long-title">Big Black Gym Log</span></span></div><div class="bbgl-header-right"><span id="bbgl-demo-exit-btn" class="close-settings-btn bbgl-close-purple" style="display:${runtime.demoMode ? 'flex' : 'none'};" data-tooltip-html="${TOOLTIPS.DEMO_EXIT_HTML}"><span class="bbgl-demo-x-label">Demo</span>${ICONS.CLOSE}</span><span id="bbgl-msg-btn" class="bbgl-custom-icon" title="Messages">${MAIL_GLYPH}</span><span id="bbgl-settings-btn" class="bbgl-custom-icon">⚙</span><span id="bbgl-close-btn" class="bbgl-native-icon">${ICONS.MINIMIZE}</span><span id="bbgl-pop-btn" class="bbgl-native-icon">${viewState.expanded ? ICONS.COMPRESS : ICONS.POPOUT}</span></div></div><div id="bbgl-content-wrapper"><div id="bbgl-top-panel"><div id="bbgl-toolbar"><div id="bbgl-toolbar-icons"><div id="bbgl-ledger-toggle" data-tooltip="${TOOLTIPS.LEDGER_VIEW}">${ICONS.LEDGER}</div><div id="bbgl-stats-toggle" data-tooltip="${TOOLTIPS.STATS_VIEW}">${ICONS.STATS}</div><div id="bbgl-library-toggle" data-tooltip="${TOOLTIPS.LIBRARY}">${ICONS.LIBRARY}</div><div id="bbgl-achievements-toggle" data-tooltip="${TOOLTIPS.ACHIEVEMENTS}">${ICONS.ACHIEVEMENTS}</div><div id="bbgl-sticker-toggle" data-tooltip="${TOOLTIPS.STICKERBOOK}">${ICONS.STICKERBOOK}</div><div class="g-hud-sep"></div><div class="g-toggles g-mode"><div class="g-pill active" data-type="mode" data-val="values">Gains</div><div class="g-pill" data-type="mode" data-val="rates">Rates</div></div></div><div id="bbgl-item-counters"></div><div id="bbgl-copy-btn" class="copy-hist-btn" data-tooltip="${TOOLTIPS.COPY_SESSION}">${ICONS.CLIPBOARD}</div><div class="g-toggles g-stat"><div class="g-pill p-str active" data-type="stat" data-val="str">STR</div><div class="g-pill p-def" data-type="stat" data-val="def">DEF</div><div class="g-pill p-spd active" data-type="stat" data-val="spd">SPD</div><div class="g-pill p-dex" data-type="stat" data-val="dex">DEX</div><div class="g-pill p-tot" data-type="stat" data-val="total">TOT</div></div></div><div id="bbgl-sticker-title"></div><div class="ui-floating-label" id="bbgl-date-label">LOADING...</div><div class="ui-floating-summary" id="bbgl-summary-label"></div><div id="bbgl-ledger"><div id="bbgl-ledger-view" class="ledger-content"></div><div id="bbgl-ledger-stats" class="ledger-content"></div><div id="bbgl-ledger-rail"><button type="button" class="bbgl-ach-nav bbgl-ach-prev" aria-label="Previous ledger page">${ICONS.CHEVRON}</button><div id="bbgl-ledger-rail-dots" class="bbgl-dots bbgl-dots-v"></div><button type="button" class="bbgl-ach-nav bbgl-ach-next" aria-label="Next ledger page">${ICONS.CHEVRON}</button></div></div><div id="bbgl-graph-container"><svg id="bbgl-graph-svg"></svg></div><div id="bbgl-titles-container"></div><div id="bbgl-library-container"></div><div id="bbgl-lib-pagination-bar"><button type="button" id="lib-mini-prev-btn" class="bbgl-ach-nav bbgl-ach-prev" aria-label="Previous library page">${ICONS.CHEVRON}</button><div id="bbgl-lib-pagination" class="bbgl-dots"></div><button type="button" id="lib-mini-next-btn" class="bbgl-ach-nav bbgl-ach-next" aria-label="Next library page">${ICONS.CHEVRON}</button></div><div id="bbgl-ach-bg"></div><div id="bbgl-sticker-bg"></div><div id="bbgl-sticker-container"><div id="sticker-prev-btn" class="sticker-nav-btn"><span class="snb-glyph">❮</span>${sponsorArrowHTML()}</div><div id="sticker-next-btn" class="sticker-nav-btn">❯</div><div id="bbgl-sticker-grid"></div></div><div id="bbgl-sticker-pagination-bar"><button type="button" id="sticker-mini-prev-btn" class="bbgl-ach-nav bbgl-ach-prev" aria-label="Previous sticker page">${ICONS.CHEVRON}</button><div id="bbgl-sticker-pagination" class="bbgl-dots"></div><button type="button" id="sticker-mini-next-btn" class="bbgl-ach-nav bbgl-ach-next" aria-label="Next sticker page">${ICONS.CHEVRON}</button></div><div class="glass-overlay"></div></div><div id="bbgl-bottom-panel"><div id="bbgl-demo-exit" style="display: ${runtime.demoMode ? 'flex' : 'none'};" data-tooltip="${TOOLTIPS.DEMO_EXIT}" data-tooltip-html="${TOOLTIPS.DEMO_EXIT_HTML}">DEMO MODE</div><div class="bbgl-header-wrapper"><div id="bbgl-header-bg" class="bbgl-header-bg"></div><div class="bbgl-month-header"><div class="title-group"><div class="title-stack"><div class="header-row"><div class="stats-btn" id="all-time-btn">${buildChartSVG(null)}</div><div class="header-trigger" id="all-time-trigger">All Time</div></div><div class="header-row"><div class="stats-btn" id="year-stats-btn">${buildChartSVG(null)}</div><div class="header-trigger" id="year-trigger"></div><div id="bbgl-year-dropdown" class="bbgl-dropdown-menu"></div></div><div class="header-row header-row--month"><div class="stats-btn" id="month-stats-btn">${buildChartSVG(null)}</div><div class="header-trigger" id="month-trigger"></div><div id="bbgl-month-dropdown" class="bbgl-dropdown-menu"></div></div></div></div><div class="bbgl-month-nav">${buildNoteToolsHTML()}<button class="arrow-btn" id="prev-month-btn">❮</button><button class="arrow-btn" id="next-month-btn">❯</button></div></div><div class="bbgl-level-lens" aria-hidden="true"></div>${buildLevelBarHTML()}</div><div class="bbgl-grid-container"><div class="bbgl-week-row">${weekRowHTML}</div><div class="calendar-wrapper" id="swipe-area"><div id="bbgl-cal-container" class="bbgl-cal-container"></div></div></div></div><div id="bbgl-item-viewer">${VIEWER_WINDOW_HTML}<div class="viewer-info-overlay"><div class="vi-name" id="vi-name-target">Item Name</div></div></div><div id="bbgl-settings-view">${getSettingsHTML()}</div><div id="bbgl-welcome-view"></div></div>`;
    }

    /**
     *  [SECTION VII] THE MIRRORS (Graph & Ledger Engine)
     *  ========================================================================
     *  When you're done showing everyone your new tank top,
     *  take the time to reflect.
     */
