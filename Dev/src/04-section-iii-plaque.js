    /**
     *  [SECTION III] THE PHYSIQUE (Assets & Styles)
     *  ========================================================================
     *  The Big & Black Part of the script.
     */
    // ─── Progressive title plaque ───────────────────────────────────────────
    // The identity card's 11 looks, step 0-10 (titlePlaqueStage(), 03-section-ii-utils.js). Split out of
    // 04-section-iii-styles.js, which it loads just ahead of; both ship verbatim. Everything here is
    // scoped to .bbgl-title-card.is-progressive, which the card always carries.
    //
    // PLAQUE_STEPS is the whole ladder: each step lists only what changes from the one before. The board
    // (raw pine → pine → oak → walnut) and the cloth (canvas → felt → velvet) are images; the lettering
    // and the cloth's fold lighting over it are drawn here. The fold lighting is a generated SVG built the
    // first time a card at that step renders (ensurePlaqueArt), then baked to a bitmap.
    const PLAQUE_STEPS = (() => {
        const steps = [
            { fabric: 'canvas', board: 'pineRaw', letters: 'ink' },
            {},
            {},
            { board: 'pine' },
            {},
            { fabric: 'felt', board: 'oak', letters: 'cream' },
            {},
            { fabric: 'velvet', board: 'walnut' },
            { letters: 'gold' },
            { letterStroke: true },
            {}
        ];
        let prev = {};
        return steps.map(d => (prev = { ...prev, ...d }));
    })();
    // The valance runs on below the sign to y = 190 for the hanging cloth, so the ::before hangs that far
    // past the sign's 96-unit box and nothing rescales.
    const PLAQUE_VB_H = 186;
    const PLAQUE_VALANCE_INSET = `0 0 -${+((PLAQUE_VB_H / 96 - 1) * 100).toFixed(2)}% 0`;
    const PLAQUE_ART_ROOT = cdnize('https://raw.githubusercontent.com/BigBlackHawk42069/BigBlackGymLog/refs/heads/main/Assets/Achievements/web/');
    const PLAQUE_BOARD_ART = { pineRaw: 'board-pine-raw', pine: 'board-pine', oak: 'board-oak', walnut: 'board-walnut' };
    const PLAQUE_DRAPE_ART = { canvas: 'drape-canvas', felt: 'drape-felt', velvet: 'drape-velvet' };
    // One art file by name, at its own pin if it has one (ASSET_PINS, 02).
    const plaqueArtSrc = name => pinAsset(`${PLAQUE_ART_ROOT}${name}.webp`);
    const plaqueArtUrl = name => `url("${plaqueArtSrc(name)}")`;
    // The images are cropped to their visible pixels. The board fills the card; the drape spans x 6-234
    // and y 5-100.5 of the fold lighting's 240 × 96-per-face-height grid, as % of the face.
    const PLAQUE_BOARD_INSET = '0';
    const PLAQUE_DRAPE_INSET = '1.04% 2.5% -0.52%';
    // One selector per step, joined: `suffix` targets a part of the card ('' for the card itself).
    const plaqueEach = (stages, suffix) => stages.map(s => `.bbgl-title-card.is-progressive[data-sign-stage="${s}"]${suffix}`).join(',\n');
    // One rule per distinct body, so steps that look the same share it. `body(step)` returns the
    // declarations, or '' for none.
    const plaqueRules = (suffix, body) => {
        const groups = new Map();
        PLAQUE_STEPS.forEach((step, s) => {
            const b = body(step);
            if (!b) return;
            if (!groups.has(b)) groups.set(b, []);
            groups.get(b).push(s);
        });
        let css = '';
        groups.forEach((stages, b) => { css += `\n${plaqueEach(stages, suffix)} {\n${b}\n}\n`; });
        return css;
    };

    // Lettering, part of the cloth rather than lifted off it: no drop shadows, just a soft halo of the
    // letters' own colour bleeding into the fibres. Ink multiplies into the canvas; cream thread and gold
    // leaf go on through hard-light, so the cloth's tone carries into them. The face's fold lighting is a
    // layer above the text (::after), so folds run across the letters too. "The" (label) follows along.
    const PLAQUE_LETTERS = {
        ink: {
            words: 'color: rgba(40, 25, 12, .88);\n-webkit-text-fill-color: currentColor;\nmix-blend-mode: multiply;\ntext-shadow: 0 0 1px rgba(40, 25, 12, .35);',
            label: 'color: rgba(52, 32, 14, .85);\nmix-blend-mode: multiply;\ntext-shadow: 0 0 1px rgba(52, 32, 14, .3);'
        },
        cream: {
            words: 'color: #e6decc;\n-webkit-text-fill-color: currentColor;\nmix-blend-mode: hard-light;\ntext-shadow: 0 0 1px rgba(230, 222, 204, .4);',
            label: 'color: #e3d8c0;\nmix-blend-mode: hard-light;\ntext-shadow: 0 0 1px rgba(227, 216, 192, .35);'
        },
        gold: {
            words: 'background: linear-gradient(180deg, #fff4c4 0%, #f0c95e 45%, #b8862f 62%, #f3d27a 100%);\n-webkit-background-clip: text;\nbackground-clip: text;\ncolor: transparent;\n-webkit-text-fill-color: transparent;\nmix-blend-mode: hard-light;\ntext-shadow: none;\nfilter: drop-shadow(0 0 .4px rgba(240, 201, 94, .3));',
            label: 'color: #f6dc98;\nmix-blend-mode: hard-light;\ntext-shadow: 0 0 1px rgba(246, 220, 152, .3);'
        }
    };
    // The board image sits on the card's ::after, under the card's contents (the card is isolated).
    const TITLE_PLAQUE_CSS = `
.bbgl-title-card.is-progressive {
    background: none;
    border-color: transparent;
    box-shadow: none;
}

.bbgl-title-card.is-progressive::after {
    content: '';
    position: absolute;
    inset: ${PLAQUE_BOARD_INSET};
    z-index: -1;
    border: 0;
    border-radius: 0;
    box-shadow: none;
    background: center / 100% 100% no-repeat;
    -webkit-mask-image: none;
    mask-image: none;
    opacity: 1;
    pointer-events: none;
}

.bbgl-title-card.is-progressive .bbgl-title-card-sign-face::before {
    inset: ${PLAQUE_DRAPE_INSET};
    will-change: transform;
    background-position: center;
    background-size: 100% 100%;
    background-repeat: no-repeat;
}

.bbgl-title-card.is-progressive .bbgl-title-card-sign-face::after {
    content: '';
    position: absolute;
    inset: ${PLAQUE_VALANCE_INSET};
    pointer-events: none;
    background: var(--bbgl-plaque-light) center / 100% 100% no-repeat;
    mix-blend-mode: hard-light;
    opacity: .8;
}
` + plaqueRules('::after', step => `background-image: ${plaqueArtUrl(PLAQUE_BOARD_ART[step.board])};`) +
        plaqueRules(' .bbgl-title-card-sign-face::before', step => `background-image: ${plaqueArtUrl(PLAQUE_DRAPE_ART[step.fabric])};`) +
        plaqueRules(' .bbgl-title-card-sign-face .bbgl-title-word', step => PLAQUE_LETTERS[step.letters].words + (step.letterStroke ? '\n-webkit-text-stroke: .02em rgba(110, 72, 18, .55);' : '')) +
        plaqueRules(' .bbgl-title-card-title-label', step => PLAQUE_LETTERS[step.letters].label) +
        plaqueRules(' .bbgl-title-card-sign-face .bbgl-title-card-empty', step => PLAQUE_LETTERS[step.letters].label);

    // The card's rank emblem (achRankPlaqueHTML(), 06-section-v-logic.js): one image per atrophy tier
    // and band with its lettering baked in. The card also appears in the level bar's tooltip, outside
    // the panel, so these rules are scoped to both. The plaque is a size container; the label inside it
    // takes the emblem's own proportions (--rank-ar) at the largest size that fits, so overlays drawn
    // in the plate's units and masks of the emblem (--rank-emblem) land on the art.
    //
    // Light layers (.bbgl-rank-light) on the card plate and the bar name: a band in a box as wide as the
    // art, behind a matte of the surface that catches it (ensureRankMatte()). Only the band's transform
    // animates; card and bar share keyframes and the page clock.
    // R3 bronze: one warm stripe, skewed so its top leads on the way out (left to right). The travel (% of
    // the box) ends just as the bright core clears the far corner, so the ease-out happens on the metal and
    // the hold reads as the hold. Cycle: sweep out, hold, sweep back, rest (seconds).
    const BRONZE_SHEEN_BAND = 'linear-gradient(90deg, transparent 33%, rgba(255, 200, 128, .5) 42%, rgba(255, 244, 220, 1) 50%, rgba(255, 200, 128, .5) 58%, transparent 67%)';
    const BRONZE_SHEEN_TRAVEL = [-70, 70];
    const BRONZE_SHEEN_TIMING = { sweep: 5, hold: .8, rest: 5, get cycle() { return this.sweep * 2 + this.hold + this.rest; } };
    const bronzeSheenTransform = x => `translateX(${x}%) skewX(-28deg)`;
    // R4 silver: the art's brightness as a height map under a point light that drifts across and back, as
    // an SVG lighting filter (feSpecularLighting) would draw it. A live filter re-runs its lighting pass
    // whenever the light moves, so the lit art is baked instead (ensureShine()): `frames` snapshots per kind at
    // evenly spaced light positions, crossfaded by opacity (.bbgl-shine). Positions and units follow the
    // filter: light x as a share of the box width (from .5 - reach to .5 + reach), y at half height, z as a
    // share of sqrt((w² + h²) / 2); blur as a share of each side; surfaceScale and kernels per device pixel.
    // green: on the green faces and gems only (green bias g - max(r, b) from .05 to .11; grey metal stays
    // under ~.02), the filter's white light is cut by `white` and the colour is blended, by
    // gain * (N·H)^exp at most fully, toward a deep emerald: `color` times the pixel's own brightness
    // (relief * shade, capped at `cap`), so the facets keep their shading and the letters darken and
    // saturate against the lit silver instead of washing out to mint. N·H only spans ~.79 (far from the
    // light) to 1 (under it), so exp sets how local the glow is: 14 gives half strength about a quarter
    // of the width out and ~4% far away.
    // bloom (card only): a beam of light aimed at the lettering, a Gaussian `x` of the box width wide that
    // fills the plate from `top` to `bottom` (shares of the height in from each edge) and `side` in from
    // the left and right, fading out over `feather` past each, so it stays off the outer ring even when
    // the light turns around past the sides. `strength` at its centre, mostly kept off the
    // green (so the emeralds don't wash out to mint).
    // metal (card only): makes the light shine the metal instead of covering it. The highlight and the
    // bloom multiply the art's own colour by 1 + gain * (highlight + bloom), only `white` of the plain
    // white highlight is still added, and values above `knee` ease toward full (metalShoulder) rather
    // than clipping, so the brushed grain and colour stay visible under the light. The bloom's strength
    // is then a brightness gain, not added white.
    // ring (card only): the polished band around the shield, everything within `width` of the art's edge
    // (a share of the box width), fading out over `fade`, gets a second, sharper highlight in the lighting
    // colour, ks * (N·H)^exp scaled by the metal's own brightness, so it glints as the light goes by. Its
    // normals use the relief `steep` times steeper: at the shared surfaceScale nearly every pixel faces
    // straight up, so the highlight would only be a round spot following the light, not streaks along
    // the bevel. The ring is lit as if the light sat level with each pixel and its normals' vertical
    // tilt is dropped, so the glint depends only on sideways distance and sweeps the bottom of the
    // ring as brightly as the top.
    // sparkle: the brightest local peaks of the green facets (above the `quantile` of green brightness,
    // thinned to about one per `every` green pixels) each flash as a small white star when the light
    // passes them, a Gaussian in sideways distance of `width` (share of the box width; it has to be at
    // least the light's step between snapshots, ~.09 on the card, or most sparkles fall between them) with a random
    // offset of up to `jitter` and strength between amp/2 and amp, so they twinkle out of step. Star
    // size is `size` of the box width, at least 1px. twinkle (optional): while lit, each sparkle also pulses
    // by up to `depth` of its strength, `rate` radians per snapshot from a random phase, so it flickers
    // two or three times as the light passes instead of rising and falling once. A peak is the brightest pixel within `peak` px. A
    // kind's own `sparkle` overrides these: the bar name is baked at ~50px wide, where the card's peak
    // radius finds almost nothing and its window is narrower than the light's step (~.11 there).
    const SHINE = {
        dur: 9.5, exp: 10, surfaceScale: .055, blur: .003, color: [229 / 255, 1, 242 / 255],
        green: { gain: .9, exp: 14, white: .8, color: [10 / 255, 170 / 255, 90 / 255], shade: 1.9, cap: 1.25,
            sparkle: { quantile: .66, every: 85, width: .09, jitter: .05, amp: 1.4, size: .01, peak: 2 } },
        card: { frames: 20, reach: .6, z: .4, ks: .7, exp: 8, greenExp: 12, bloom: { strength: .12, x: .085, top: .2, bottom: .17, side: .13, feather: .05 }, metal: { gain: 1, white: .15, knee: .78 }, ring: { width: .036, fade: .016, ks: .8, exp: 48, steep: 8 } },
        // oversample 1: the bar name is baked at its exact device size. At 2x, Chrome had to halve it on every
        // draw and switches between rough and smooth scaling as layers animate, which shimmered on the thin
        // lettering at each crossfade (the plaque's strokes are thick enough to hide it).
        // exp/greenExp: a tighter spot on the bar name than the shared exp and green.exp. The broad falloff
        // lit the small letters unevenly from one snapshot to the next, which read as random flicker.
        text: { frames: 20, oversample: 1, reach: .76, z: .5, ks: 2, exp: 19, greenExp: 26, sparkle: { every: 25, width: .13, peak: 1, amp: 1.7, size: .03, twinkle: { depth: .7, rate: 2.4 } } }
    };

    // R5 gold, baked through the same snapshot pipeline as silver (goldFrames()): the plate tilts in the hand
    // under a fixed sun, which is the same as a directional light swinging across it, so every facet facing
    // one way lights together and the highlight rolls along curves and bevels instead of moving as a spot.
    // The light sweeps the diagonal from bottom right to top left fast, as if hunting for the sun's
    // reflection, overshoots, then comes back slower and more diffuse (`back`: band width and strength
    // factors), as if it knows where it is (goldSweepPath(), 04-section-iii-styles.js). The snapshots run
    // in that order, the outward pass then the return, the plate tilting with the band, `tilt` degrees
    // off straight-on at each end. Normals come from the art's
    // brightness as a height map (blurred by `blur` of the width, steepness `surfaceScale` at 500 px wide).
    // Light catches the metal rather than covering it: lit pixels multiply their own colour by
    // 1 + gain * (spec + rim) and add only `white` * spec² of cream at the peaks, eased toward full past
    // `knee`. spec = (N·H)^exp, a tight exp so only a thin band of facets faces the light at once, and
    // scaled down to `flat` on flat faces (which would otherwise all light together) so curves and bevels
    // carry it; rim lifts steep edges that face the light's side, so the light reads as
    // coming from behind. Rubies (red well above green and blue) multiply their red harder and deepen.
    // The light only falls inside a soft band (Gaussian, `band` of the diagonal's span), so it scans across the
    // plate while lighting it from behind. `ring`: the thin bevel around the silhouette (within `width` of
    // the edge, fading over `fade`) is mirror-polished, so the band's narrower core (`sharp` times
    // narrower) flashes it bright as it passes, a glint running along the edge.
    // Glints: the brightest metal peaks (top `quantile`, at least `sep` of the width apart, at most `glints`)
    // and every ruby each flash a star as the band's centre crosses them (Gaussian over `width` snapshots). Star size is `size` of the width.
    const GOLD_SHINE = {
        dur: 13.35, tilt: 52, back: { band: 1.8, gain: 1.15, margin: 1 }, ring: { width: .012, fade: .008, ks: 1.6, sharp: 3.5 }, axis: [-.8, -.6], blur: .004, surfaceScale: 5, knee: .8, ruby: { gain: 2.6, deep: .5, flare: .95, flareR: 1.7, flareWidth: 1.4, shimmers: 5, shimmerWidth: .5, shimmerJitter: 1.6, shimmerSize: .35, shimmer: [1, .9, .93] },
        glint: { quantile: .9, width: .9, color: [1, .95, .82], gem: [1, .78, .84] }
    };
    Object.assign(SHINE, {
        goldcard: { gold: true, frames: 29, exp: 30, gain: 1.7, flat: .45, band: .2, white: .35, rim: .5, glints: 6, sep: .12, size: .045, peak: 3 },
        goldtext: { gold: true, frames: 25, oversample: 1, exp: 24, gain: 1.8, flat: .5, band: .26, white: .45, rim: .4, glints: 3, sep: .25, size: .09, peak: 1 }
    });

    const RANK_EMBLEM_CSS = `
:is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-title-card-rank-plaque {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    max-width: 100%;
    margin: auto;
    container-type: size;
    pointer-events: auto;
    cursor: help;
    z-index: 1;
}

:is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-title-card-rank-plaque .bbgl-rank-notch-label {
    position: relative;
    display: block;
    width: 100cqw;
    height: 100cqh;
    flex-shrink: 0;
}

:is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-title-card-rank-plaque .bbgl-rank-emblem {
    position: absolute;
    inset: 0;
    z-index: 1;
    display: block;
    width: 100%;
    height: 100%;
    pointer-events: none;
    user-select: none;
}

.bbgl-title-card .bbgl-title-card-rank-label {
    display: none;
}

/* Light layers (see the BRONZE_ constants above): the box is masked by its matte, transparent until the
   matte is built; the band inside it moves by transform and composites normally. Used on the card plate
   and the bar name alike. */
:is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-rank-light {
    position: absolute;
    inset: 0;
    z-index: 2;
    overflow: hidden;
    pointer-events: none;
    -webkit-mask: var(--rank-matte, linear-gradient(transparent, transparent)) center / 100% 100% no-repeat;
    mask: var(--rank-matte, linear-gradient(transparent, transparent)) center / 100% 100% no-repeat;
}

:is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-rank-light::before {
    content: '';
    position: absolute;
    inset: 0;
    will-change: transform;
}

:is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-rank-light.is-bronze::before {
    background: ${BRONZE_SHEEN_BAND};
    transform: ${bronzeSheenTransform(BRONZE_SHEEN_TRAVEL[0])};
    animation: bbgl-bronze-sheen ${BRONZE_SHEEN_TIMING.cycle}s step-end var(--bbgl-titles-animation-delay, 0ms) infinite;
}

#bbgl-panel.bbgl-no-animations .bbgl-rank-light {
    display: none;
}

@media (prefers-reduced-motion: reduce) {
    :is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-rank-light {
        display: none;
    }
}

/* R4's baked light (SHINE above): one snapshot of the fully lit art per <i>, empty until ensureShine()
   fills them. Each crossfades in on its own opacity keyframes (bbgl-shine-{kind}-N, 04-section-iii-styles.js),
   so at most two are visible and only their opacity changes. The snapshots are opaque colour only; the
   stack is cut to the art's shape once, by its own image as a static mask (--shine-mask). Snapshots that
   carried the art's soft edges themselves doubled those edges mid-crossfade (two half-transparent layers
   read nearly opaque), which made small lettering pulse at every step. When filled, the set fades in over the
   plain art, which is hidden only after the fade (its visibility change is delayed to match), so nothing
   blinks out. Nodes created after the bake start in the final state, since transitions don't run on
   first style. */
:is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-shine {
    position: absolute;
    inset: 0;
    z-index: 2;
    pointer-events: none;
    opacity: 0;
    transition: opacity .4s ease-out;
    -webkit-mask: var(--shine-mask) center / 100% 100% no-repeat;
    mask: var(--shine-mask) center / 100% 100% no-repeat;
}

:is(#bbgl-panel, .bbgl-level-title-tooltip) [data-shine-host] :is(.bbgl-rank-emblem, .bbgl-rank-name-img) {
    transition: visibility 0s linear .4s;
}

/* Longhands only: the snapshot images come from lower-specificity rules (ensureShine()), which a
   background shorthand here would reset. */
:is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-shine > i {
    position: absolute;
    inset: 0;
    background-position: center;
    background-size: 100% 100%;
    background-repeat: no-repeat;
    opacity: 0;
}

/* The bar name's box lands on fractional pixels, so its snapshots are always resampled a little. Kept
   composited for good, the layers keep one resampling quality instead of Chrome switching between rough
   and smooth as each starts and stops animating. */
:is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-shine:is([data-shine^="text:"], [data-shine^="goldtext:"]) > i {
    will-change: opacity;
}

#bbgl-panel.bbgl-no-animations .bbgl-shine {
    display: none;
}

@media (prefers-reduced-motion: reduce) {
    :is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-shine {
        display: none;
    }
}

/* R2: the dome on the top bevel is a hood over a bulb. On reveal the bulb flickers on and lights what's
   below its lip: a hot slit under the hood, a white pool spreading down (weighted by the plate's own
   brightness squared, through two intersected luminance masks, so highlights in the metal catch far
   more than its midtones and the dark window barely lifts), and a second
   layer masked by the plate minus itself shifted down a few px, which favours up-facing edges. All of
   it is cut off above the slit (the hood stays unlit), and the flicker animates only the span's opacity.
   Positions are in the R2 art's units (500 x 267; slit x 156-348, y 37-39). */
:is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-title-card-rank-plaque .bbgl-rank-bulb-light {
    --bulb-glow: 242, 246, 252;
    position: absolute;
    inset: 0;
    z-index: 2;
    pointer-events: none;
    -webkit-mask: linear-gradient(transparent 13.4%, #000 14%);
    mask: linear-gradient(transparent 13.4%, #000 14%);
    background:
        radial-gradient(ellipse 19.6% 1.7% at 50.4% 14.3%, rgba(255, 255, 255, .95), rgba(var(--bulb-glow), .55) 55%, transparent),
        radial-gradient(ellipse 27% 8% at 50.4% 14%, rgba(var(--bulb-glow), .5), transparent 75%);
    will-change: opacity;
    animation: bbgl-rank-bulb-on 2.5s step-end 1 both;
    animation-delay: var(--bbgl-titles-animation-delay, 0ms);
}

@supports (mask-mode: luminance) {
    :is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-title-card-rank-plaque .bbgl-rank-bulb-light::before,
    :is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-title-card-rank-plaque .bbgl-rank-bulb-light::after {
        content: '';
        position: absolute;
        inset: 0;
    }

    :is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-title-card-rank-plaque .bbgl-rank-bulb-light::before {
        background: radial-gradient(ellipse 64% 150% at 50.4% 13%, rgba(var(--bulb-glow), 1), rgba(var(--bulb-glow), .95) 30%, rgba(var(--bulb-glow), .75) 60%, rgba(var(--bulb-glow), .4) 85%, transparent);
        mask:
            var(--rank-emblem) 0 0 / 100% 100% no-repeat luminance,
            var(--rank-emblem) 0 0 / 100% 100% no-repeat luminance;
        mask-composite: intersect, add;
    }

    :is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-title-card-rank-plaque .bbgl-rank-bulb-light::after {
        --bulb-edge: calc(min(100cqh, 100cqw / var(--rank-ar)) * .011);
        background: radial-gradient(ellipse 62% 155% at 50.4% 13%, rgba(255, 255, 255, 1), rgba(var(--bulb-glow), .85) 35%, rgba(var(--bulb-glow), .55) 65%, rgba(var(--bulb-glow), .25) 88%, transparent);
        mask:
            var(--rank-emblem) 0 0 / 100% 100% no-repeat luminance,
            var(--rank-emblem) 0 var(--bulb-edge) / 100% 100% no-repeat luminance;
        mask-composite: subtract, add;
    }
}

/* Same beats as the old lightbox's power-on, as the light's opacity. */
@keyframes bbgl-rank-bulb-on {
    0%, 30%, 33%, 40%, 45%, 64%, 74% { opacity: 0; }
    30.01%, 38%, 44% { opacity: .35; }
    53%, 72% { opacity: .7; }
    76%, 100% { opacity: 1; }
}

#bbgl-panel.bbgl-no-animations .bbgl-title-card-rank-plaque .bbgl-rank-bulb-light {
    animation: none;
}

@media (prefers-reduced-motion: reduce) {
    :is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-title-card-rank-plaque .bbgl-rank-bulb-light {
        animation: none;
    }
}

/* Fully Bricked's lamps: beams under the emblem, lamps over it, and the light they throw on it (masked
   to the emblem). Lamp heads, beams and spots share one 7s sweep; the right lamp runs half a cycle behind. */
:is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-title-card-rank-plaque .bbgl-rank-lamps,
:is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-title-card-rank-plaque .bbgl-rank-lamp-light {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
    pointer-events: none;
}

:is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-title-card-rank-plaque .bbgl-rank-lamps.is-back {
    left: 50%;
    top: 50%;
    width: min(100cqw, 100cqh * var(--rank-ar));
    height: min(100cqh, 100cqw / var(--rank-ar));
    transform: translate(-50%, -50%);
    z-index: 0;
    mix-blend-mode: screen;
    opacity: .55;
    filter: blur(1px);
}

:is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-title-card-rank-plaque .bbgl-rank-lamps.is-front {
    z-index: 4;
}

:is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-title-card-rank-plaque .bbgl-rank-lamp-light {
    z-index: 2;
    mix-blend-mode: screen;
    -webkit-mask: var(--rank-emblem) center / 100% 100% no-repeat;
    mask: var(--rank-emblem) center / 100% 100% no-repeat;
}

:is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-title-card-rank-plaque .bbgl-lamp-glow {
    filter: blur(1.2px);
}

.bbgl-lamp-sweep,
.bbgl-lamp-spot {
    transform-box: view-box;
    animation: bbgl-lamp-sweep 7s ease-in-out infinite alternate;
    animation-delay: var(--bbgl-titles-animation-delay, 0ms);
}

.bbgl-lamp-spot.is-left { animation-name: bbgl-lamp-spot-left; }
.bbgl-lamp-spot.is-right { animation-name: bbgl-lamp-spot-right; }

.bbgl-lamp-sweep.is-right,
.bbgl-lamp-spot.is-right {
    animation-delay: calc(var(--bbgl-titles-animation-delay, 0ms) - 3.5s);
}

@keyframes bbgl-lamp-sweep { from { transform: rotate(-11deg); } to { transform: rotate(11deg); } }
@keyframes bbgl-lamp-spot-left { from { transform: translate(-26px, -6px); } to { transform: translate(14px, 8px); } }
@keyframes bbgl-lamp-spot-right { from { transform: translate(-14px, 8px); } to { transform: translate(26px, -6px); } }

#bbgl-panel.bbgl-no-animations :is(.bbgl-lamp-sweep, .bbgl-lamp-spot) {
    animation: none;
}

@media (prefers-reduced-motion: reduce) {
    :is(.bbgl-lamp-sweep, .bbgl-lamp-spot) { animation: none; }
}

#bbgl-panel.bbgl-compact .bbgl-title-card-rank {
    width: calc(100% - 4px);
}
`;

    // The face's fold lighting for the layer over the lettering (hard-light, so flat cloth is untouched),
    // masked off the side drapes and rolls. Depends only on the fabric.
    const plaqueArtCSS = (() => {
        // fold: the height map's blur, light strength, noise wrinkle and its frequency.
        const FOLDS = {
            canvas: { blur: 3, scale: 3.2, wrinkle: .3, wf: '.04 .03' },
            felt: { blur: 3.6, scale: 2.6, wrinkle: .05, wf: '.05 .05' },
            velvet: { blur: 3, scale: 5, wrinkle: .12, wf: '.03 .03' }
        };
        const f1 = n => +n.toFixed(2);
        // Minimal escaping rather than encodeURIComponent (which roughly triples an SVG): single quotes
        // inside so the URL can be double-quoted, and only the characters a data URI can't carry raw.
        const svgUrl = body => `url("data:image/svg+xml,${`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 4 240 ${PLAQUE_VB_H}" preserveAspectRatio="none">${body}</svg>`.replace(/"/g, "'").replace(/%/g, '%25').replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E')}")`;
        // Mirrors a path across the valance's centre line.
        const mx = d => d.replace(/([MLCQHVZ])([^MLCQHVZ]*)/g, (m, c, args) => {
            const n = args.trim().split(/\s+/).filter(Boolean).map(Number);
            if (c === 'Z' || c === 'V') return c + args;
            if (c === 'H') return 'H' + n.map(x => f1(240 - x)).join(' ');
            return c + n.map((v, i) => i % 2 === 0 ? f1(240 - v) : v).join(' ');
        });
        // Ridges [path, width, opacity, fade] as strokes into a height map; fade ('end', 'ends') runs a
        // gradient along the stroke so the fold dies away.
        const ridges = (list, idBase) => {
            let defs = '', paths = '';
            list.forEach(([d, w, o = 1, fade], i) => {
                let stroke = '#000', op = o;
                if (fade) {
                    const n = d.match(/-?\d*\.?\d+/g).map(Number), id = `${idBase}${i}`;
                    const st = fade === 'end' ? [[0, o], [1, 0]] : fade === 'start' ? [[0, 0], [1, o]] : [[0, o], [.5, o * .2], [1, o]];
                    defs += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${n[0]}" y1="${n[1]}" x2="${n[n.length - 2]}" y2="${n[n.length - 1]}">${st.map(([off, a]) => `<stop offset="${off}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
                    stroke = `url(#${id})`; op = 1;
                }
                paths += `<path d="${d}" fill="none" stroke="${stroke}" stroke-opacity="${op}" stroke-width="${w}" stroke-linecap="round"/>`;
            });
            return { defs, paths };
        };
        const filterBox = 'x="0" y="0" width="240" height="106" filterUnits="userSpaceOnUse"';
        // Folds: ridge strokes plus a little noise become a height map, lit from the top left. Diffuse
        // light at 30° elevation lands flat cloth on exactly mid-grey, so hard-light only moves the slopes.
        const foldsFilter = fo => `<filter id="folds" ${filterBox} color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="${fo.blur}" result="r"/>` +
            `<feTurbulence type="fractalNoise" baseFrequency="${fo.wf}" numOctaves="3" seed="7" result="n"/><feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${fo.wrinkle} 0 0 0 0" result="na"/>` +
            `<feComposite in="r" in2="na" operator="arithmetic" k2="1" k3="1" result="h"/><feDiffuseLighting in="h" surfaceScale="${fo.scale}" diffuseConstant="1" lighting-color="#fff"><feDistantLight azimuth="235" elevation="30"/></feDiffuseLighting></filter>`;

        // Geometry, left side only; the right is mx() of it. It matches the drape images.
        const FACE = 'M17 5H223L210 78Q166 96 120 98Q74 96 30 78Z';
        const SIDE = 'M17 5C17 31 30 58 40 87C29 80.5 14.5 82.5 6 89.5C10 66 14 36 17 5Z';
        const KNOT = 'M6 89.5C14.5 82.5 29 80.5 40 87C44.5 91 35 97 19.5 100.5C13 97.5 7.4 94 6 89.5Z';
        const FACE_RIDGES = [['M18 7H222', 2.4, .7], ['M34 74Q120 108 206 74', 3, .55, 'ends'], ['M36 66Q120 94 204 66', 2.4, .35, 'ends']];
        const SIDE_FOLDS = [['M36 75Q29 40 22 8', 3, .9, 'end'], ['M40 77Q40 44 44 9', 2.6, .6, 'end'], ['M43 79Q56 48 72 10', 2.2, .4, 'end']];
        FACE_RIDGES.push(...SIDE_FOLDS, ...SIDE_FOLDS.map(([d, w, o, f]) => [mx(d), w, o, f]));

        const lightSVG = fabric => {
            const r = ridges(FACE_RIDGES, 'fr');
            const defs = r.defs + foldsFilter(FOLDS[fabric]) +
                `<mask id="face" maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="106"><path d="${FACE}" fill="#fff"/><path d="${SIDE}${mx(SIDE)}${KNOT}${mx(KNOT)}" fill="#000"/></mask>`;
            return svgUrl(`<defs>${defs}</defs><g mask="url(#face)"><g filter="url(#folds)"><path d="${FACE}" fill="#000" fill-opacity=".3"/>${r.paths}</g></g>`);
        };

        return s => `${plaqueEach([s], '')} { --bbgl-plaque-light: ${lightSVG(PLAQUE_STEPS[s].fabric)}; }\n`;
    })();
    // Adds a step's cloth art to its own style element the first time a card at that step renders.
    const plaqueArtBuilt = new Set();
    function ensurePlaqueArt(stage) {
        if (plaqueArtBuilt.has(stage) || !PLAQUE_STEPS[stage]) return;
        plaqueArtBuilt.add(stage);
        let style = document.getElementById('bbgl-plaque-art');
        if (!style) {
            style = document.createElement('style');
            style.id = 'bbgl-plaque-art';
            (document.head || document.documentElement).appendChild(style);
        }
        const css = plaqueArtCSS(stage);
        style.textContent += css;
        bakePlaqueArt(stage, css);
    }
    // Mattes for the light layers (.bbgl-rank-light), cut once per image on a canvas: alpha is how much a
    // pixel catches that light. Luminance masks can't do this (they can't keep light off R3's dark inset,
    // brightness ~.15, without dimming its bronze, ~.25 and up), and baking them makes each layer a plain
    // alpha mask. Inputs are sRGB 0-1 brightness (l) and green bias (q = g - max(r, b)), measured on the art:
    //   bronze: zero below .2, full by .3, then weighted toward the highlights.
    // Until a matte lands (or if the image can't be read) its layer's mask stays fully transparent; when it
    // lands, the light layers on screen restart from their first frame instead of appearing mid-sweep.
    const smooth = (e0, e1, v) => { const t = Math.min(1, Math.max(0, (v - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
    const RANK_MATTES = {
        bronze: (l) => smooth(.2, .3, l) * Math.min(1, .55 + l)
    };
    const rankMatteBuilt = new Set();
    function ensureRankMatte(name, kinds) {
        kinds = kinds.filter(k => !rankMatteBuilt.has(`${k}:${name}`));
        if (!kinds.length) return;
        kinds.forEach(k => rankMatteBuilt.add(`${k}:${name}`));
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = plaqueArtSrc(name);
        img.decode().then(() => {
            const c = document.createElement('canvas');
            c.width = img.naturalWidth;
            c.height = img.naturalHeight;
            const ctx = c.getContext('2d', { willReadFrequently: true });
            ctx.drawImage(img, 0, 0);
            const src = ctx.getImageData(0, 0, c.width, c.height).data;
            let css = '';
            for (const kind of kinds) {
                const out = ctx.createImageData(c.width, c.height);
                const px = out.data, f = RANK_MATTES[kind];
                for (let i = 0; i < src.length; i += 4) {
                    const r = src[i] / 255, g = src[i + 1] / 255, b = src[i + 2] / 255;
                    px[i] = px[i + 1] = px[i + 2] = 255;
                    px[i + 3] = src[i + 3] * f(.2126 * r + .7152 * g + .0722 * b, g - Math.max(r, b));
                }
                ctx.putImageData(out, 0, 0);
                css += `[data-matte="${kind}:${name}"] { --rank-matte: url("${c.toDataURL('image/webp', .9)}"); }\n`;
            }
            let style = document.getElementById('bbgl-rank-matte');
            if (!style) {
                style = document.createElement('style');
                style.id = 'bbgl-rank-matte';
                (document.head || document.documentElement).appendChild(style);
            }
            style.textContent += css;
            document.querySelectorAll('.bbgl-rank-light').forEach(el =>
                el.getAnimations({ subtree: true }).forEach(anim => { anim.currentTime = 0; }));
        }).catch(() => {});
    }
    // The light layers for a finish, as markup, with their mattes requested.
    const RANK_LIGHT_KINDS = { polished: ['bronze'] };
    function rankLightHTML(finish, name) {
        const kinds = RANK_LIGHT_KINDS[finish];
        if (!kinds) return '';
        ensureRankMatte(name, kinds);
        return kinds.map(k => `<span class="bbgl-rank-light is-${k}" data-matte="${k}:${name}"></span>`).join('');
    }

    // R4's baked light. shineHTML() gives the snapshot layers for one piece of art ('card' for the plate,
    // 'text' for the bar name); the element holding that art carries data-shine-host with the same key.
    // The bake waits for the layers to be laid out, then adds one rule set for the key: the snapshots fade
    // in over the plain art (.bbgl-shine's opacity transition) and the plain art is hidden once they're
    // in. Until then, or if the image can't be read, the plain art shows unlit; there's no live filter
    // to hand over from, so nothing pops or flickers at the switch.
    // Resolution: SHINE_OVERSAMPLE (or the kind's own oversample) times the device-pixel size (capped at the image's own width), so the
    // snapshots stay as sharp as the plain image when the browser scales them down. The filter's per-pixel
    // terms are kept at display scale: surfaceScale is multiplied by the oversampling (slopes per display
    // pixel stay the same) and the blur and light positions are already shares of the box.
    const SHINE_OVERSAMPLE = 2;
    const SHINE_PACE = { slice: 4, rest: 8 };
    // Per key: { kind, name, img, busy, deviceW (the box width the snapshots were baked for, in device
    // px) }. Rules per key are kept apart so a rebake replaces its own.
    const shineState = new Map(), shineRules = new Map();
    let shineResize = null;
    function shineHTML(kind, name) {
        const key = `${kind}:${name}`;
        ensureShine(key, kind, name);
        return `<span class="bbgl-shine" data-shine="${key}" style="--shine-mask:url('${plaqueArtSrc(name)}')">${'<i></i>'.repeat(SHINE[kind].frames)}</span>`;
    }
    const shineBox = key => [...document.querySelectorAll(`.bbgl-shine[data-shine="${key}"]`)]
        .map(el => ({ el, r: el.getBoundingClientRect() })).find(b => b.r.width > 0 && b.r.height > 0);
    // The box can change size after the bake (expanded/compact/page, window size), and snapshots that
    // no longer match it are rescaled on every draw, which shimmers on the lettering. Each baked box is
    // watched, and a size change of more than a device pixel rebakes it.
    function watchShine(key) {
        const b = shineBox(key);
        if (!b || typeof ResizeObserver !== 'function') return;
        shineResize = shineResize || new ResizeObserver(entries => {
            const keys = new Set(entries.map(e => e.target.dataset.shine));
            requestAnimationFrame(() => keys.forEach(recheckShine));
        });
        shineResize.observe(b.el);
    }
    function recheckShine(key) {
        const st = shineState.get(key), b = shineBox(key);
        if (!st || st.busy || !b) return;
        if (Math.abs(b.r.width * (window.devicePixelRatio || 1) - st.deviceW) > 1) bakeShine(key);
        else watchShine(key);
    }
    function ensureShine(key, kind, name) {
        if (shineState.has(key)) {
            // A re-render made new nodes: watch them once they're laid out.
            requestAnimationFrame(() => recheckShine(key));
            return;
        }
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = plaqueArtSrc(name);
        shineState.set(key, { kind, name, img, busy: true, deviceW: 0 });
        img.decode().then(() => bakeShine(key), () => shineState.delete(key));
    }
    // Blob URLs, unless the page's content security policy blocks blob: images (checked once by loading
    // one); then data URLs, as before.
    let shineBlobOK = null;
    async function shineURLs(blobs) {
        if (shineBlobOK === null) {
            const u = URL.createObjectURL(blobs[0]);
            shineBlobOK = await new Promise(res => {
                const im = new Image();
                im.onload = () => res(true);
                im.onerror = () => res(false);
                im.src = u;
            });
            URL.revokeObjectURL(u);
        }
        if (shineBlobOK) return blobs.map(b => URL.createObjectURL(b));
        return Promise.all(blobs.map(b => new Promise(res => {
            const fr = new FileReader();
            fr.onload = () => res(fr.result);
            fr.onerror = () => res(null);
            fr.readAsDataURL(b);
        })));
    }
    function bakeShine(key) {
        const st = shineState.get(key), { kind, img } = st;
        st.busy = true;
        const done = () => { st.busy = false; watchShine(key); };
        // Bakes only once the box has kept its size for two frames: the bar name is resized by
        // fitRankNames over several layout passes (most for tier 3, whose long names fit tightest), and a
        // bake taken mid-fit would be rescaled on every draw.
        let last = null;
        const sized = (attempts = 60) => {
            const b = shineBox(key), box = b && b.r;
            const dpr = window.devicePixelRatio || 1;
            if (box && last && Math.abs(box.width - last.width) * dpr < .5 && Math.abs(box.height - last.height) * dpr < .5) return bake(box);
            if (box) last = box;
            if (attempts > 0) requestAnimationFrame(() => sized(attempts - 1));
            else if (box) bake(box);
            else st.busy = false;
        };
        const bake = box => {
            const device = box.width * (window.devicePixelRatio || 1);
            const os = SHINE[kind].oversample ?? SHINE_OVERSAMPLE;
            const w = Math.max(2, Math.round(Math.min(640, Math.max(device, Math.min(img.naturalWidth, device * os)))));
            const h = Math.max(2, Math.round(w * box.height / box.width));
            const frames = (SHINE[kind].gold ? goldFrames : shineFrames)(img, w, h, SHINE[kind], w / Math.max(1, device));
            // Paced (SHINE_PACE): each slice runs the generator for at most `slice` ms of browser idle time,
            // then rests `rest` ms, so the bake uses about a third of one core instead of all of it. The
            // plain art shows meanwhile, so a slower bake costs nothing visible; it keeps the CPU from
            // spiking. The snapshots are then encoded as lossless PNG (lossy webp smeared the colour edges)
            // with toBlob, which the browser does off the main thread, and referenced as blob URLs (no
            // base64 copy in the stylesheet). A rebake revokes the set it replaces once the new rules are in.
            const later = () => setTimeout(() => typeof requestIdleCallback === 'function'
                ? requestIdleCallback(next, { timeout: 250 }) : next(), SHINE_PACE.rest);
            const next = deadline => {
                const t = performance.now();
                const budget = deadline && !deadline.didTimeout ? Math.min(SHINE_PACE.slice, Math.max(1, deadline.timeRemaining())) : SHINE_PACE.slice;
                const end = t + budget;
                let r;
                while (!(r = frames.next()).done) {
                    if (performance.now() > end) { later(); return; }
                }
                const c = document.createElement('canvas');
                c.width = w;
                c.height = h;
                const ctx = c.getContext('2d');
                Promise.all(r.value.map(data => {
                    ctx.putImageData(data, 0, 0);
                    return new Promise(res => c.toBlob(res, 'image/png'));
                })).then(blobs => blobs.every(Boolean) ? shineURLs(blobs) : blobs.map(() => null)).then(urls => {
                    if (urls.every(Boolean)) {
                        const old = st.urls;
                        st.deviceW = device;
                        st.urls = urls;
                        publish(urls);
                        if (old) requestAnimationFrame(() => requestAnimationFrame(() => old.forEach(u => u.startsWith('blob:') && URL.revokeObjectURL(u))));
                    } else {
                        urls.forEach(u => u && u.startsWith('blob:') && URL.revokeObjectURL(u));
                    }
                    done();
                });
            };
            next();
        };
        const publish = urls => {
            let style = document.getElementById('bbgl-rank-shine');
            if (!style) {
                style = document.createElement('style');
                style.id = 'bbgl-rank-shine';
                (document.head || document.documentElement).appendChild(style);
            }
            // Scoped like the base rules (an ID in the selector), or they'd lose to them.
            const scope = ':is(#bbgl-panel:not(.bbgl-no-animations), .bbgl-level-title-tooltip)';
            shineRules.set(key, `@media (prefers-reduced-motion: no-preference) {\n` +
                `${scope} .bbgl-shine[data-shine="${key}"] { opacity: 1; }\n` +
                `${scope} [data-shine-host="${key}"] :is(.bbgl-rank-emblem, .bbgl-rank-name-img) { visibility: hidden; }\n}\n` +
                urls.map((u, i) => `.bbgl-shine[data-shine="${key}"] > i:nth-child(${i + 1}) { background-image: url("${u}"); }`).join('\n') + '\n');
            style.textContent = [...shineRules.values()].join('');
        };
        sized();
    }
    // The filter, pixel by pixel (Filter Effects feSpecularLighting / feComposite), for each light position:
    // relief = the art's luminance; surface = relief blurred; normals from a Sobel of the surface times
    // surfaceScale; specular = ks * (N·H)^exp in the lighting colour, alpha = its max; reflection = specular
    // in relief; lit = art + reflection, clamped, cut to the art's alpha. Then SHINE.green on green pixels.
    // Every snapshot is built in one pass, row by row: the light only moves sideways, so a row's half-vectors
    // depend only on the pixel's offset from the light and come from one table per row (the surface height,
    // under .06 px against a light ~100 px up, is left out). Yields null after every band of rows, so the
    // caller can slice the work, and returns the snapshots as ImageData. `oversample` is bake pixels per
    // display device pixel.
    const bloomBand = (t, b) => {
        const e = Math.min((t - b.top) / b.feather, (1 - b.bottom - t) / b.feather) + .5;
        const c = Math.min(1, Math.max(0, e));
        return c * c * (3 - 2 * c);
    };
    // Above `knee`, values ease toward 1 instead of clipping, so bright metal keeps its grain under the
    // light. A rational curve (slope 1 at the knee, approaching 1) instead of an exp(): it runs three times
    // per pixel per snapshot, and exp() there was a large share of the bake.
    const metalShoulder = (v, knee) => {
        if (v <= knee) return v;
        const u = (v - knee) / (1 - knee);
        return knee + (1 - knee) * u / (1 + u);
    };
    // pow(x, e) for x in [0, 1] as a lookup table: the highlight, glow and ring terms are each a power of
    // a dot product, and Math.pow per pixel per snapshot dominated the bake. 8192 steps keep the steepest
    // (exp 48 near 1) within ~.6% per step, under one 8-bit level.
    const POW_STEPS = 8191;
    const powTable = e => Float32Array.from({ length: POW_STEPS + 1 }, (_, k) => Math.pow(k / POW_STEPS, e));
    // Runs fn once per row. Chrome only optimises a loop that runs once by switching mid-loop, which it
    // didn't do here: one-pass loops over every pixel ran at unoptimised speed (~.5µs a pixel, a 2ms
    // pass taking 110ms). Called per row, fn is hot after a few rows and runs optimised.
    const eachRow = (h, fn) => { for (let y = 0; y < h; y++) fn(y); };
    function* shineFrames(img, w, h, o, oversample = 1) {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, w, h);
        const src = ctx.getImageData(0, 0, w, h).data;
        const G = SHINE.green;
        const n = w * h, relief = new Float32Array(n), alpha = new Float32Array(n), green = new Float32Array(n);
        const R = new Float32Array(n), Gn = new Float32Array(n), B = new Float32Array(n);
        const gR = new Float32Array(n), gG = new Float32Array(n), gB = new Float32Array(n);
        eachRow(h, y => { for (let i = y * w, j = i * 4, e = i + w; i < e; i++, j += 4) {
            const r = src[j] / 255, g = src[j + 1] / 255, b = src[j + 2] / 255;
            R[i] = r; Gn[i] = g; B[i] = b;
            relief[i] = .2126 * r + .7152 * g + .0722 * b;
            alpha[i] = src[j + 3] / 255;
            const t = Math.min(1, Math.max(0, (g - Math.max(r, b) - .05) / .06));
            green[i] = t * t * (3 - 2 * t);
            if (green[i] > 0) {
                const sh = Math.min(G.cap, relief[i] * G.shade);
                gR[i] = G.color[0] * sh; gG[i] = G.color[1] * sh; gB[i] = G.color[2] * sh;
            }
        } });
        const surf = blurSeparable(relief, w, h, SHINE.blur * w, SHINE.blur * h);
        yield 'setup + blur';
        // Ring weight from each pixel's distance to the art's edge (two-pass 3-4 chamfer, in px).
        const RG = o.ring, ring = RG ? new Float32Array(n) : null;
        if (RG) {
            const dist = new Float32Array(n);
            eachRow(h, y => { for (let i = y * w, e = i + w; i < e; i++) dist[i] = alpha[i] < .5 ? 0 : 1e9; });
            eachRow(h, y => {
                for (let x = 0, i = y * w; x < w; x++, i++) {
                    if (!dist[i]) continue;
                    let d = dist[i];
                    if (x > 0) d = Math.min(d, dist[i - 1] + 3);
                    if (y > 0) {
                        d = Math.min(d, dist[i - w] + 3);
                        if (x > 0) d = Math.min(d, dist[i - w - 1] + 4);
                        if (x < w - 1) d = Math.min(d, dist[i - w + 1] + 4);
                    }
                    dist[i] = d;
                }
            });
            yield 'ring pass 1';
            const inner = RG.width * w, fade = Math.max(1, RG.fade * w);
            eachRow(h, yy => {
                const y = h - 1 - yy;
                for (let x = w - 1, i = y * w + w - 1; x >= 0; x--, i--) {
                    if (!dist[i]) {
                        if (alpha[i] > 0) ring[i] = 1;
                        continue;
                    }
                    let d = dist[i];
                    if (x < w - 1) d = Math.min(d, dist[i + 1] + 3);
                    if (y < h - 1) {
                        d = Math.min(d, dist[i + w] + 3);
                        if (x < w - 1) d = Math.min(d, dist[i + w + 1] + 4);
                        if (x > 0) d = Math.min(d, dist[i + w - 1] + 4);
                    }
                    dist[i] = d;
                    // This row is final once swept (rows below are done), so its weights are set here.
                    const t = Math.min(1, Math.max(0, (d / 3 - inner) / fade));
                    ring[i] = 1 - t * t * (3 - 2 * t);
                }
            });
        }
        yield 'ring';
        const nx = new Float32Array(n), ny = new Float32Array(n), nz = new Float32Array(n);
        const ss = SHINE.surfaceScale * oversample;
        eachRow(h, y => {
            const ym = (y > 0 ? y - 1 : 0) * w, y0 = y * w, yp = (y < h - 1 ? y + 1 : y) * w;
            for (let x = 0; x < w; x++) {
                const xm = x > 0 ? x - 1 : 0, xp = x < w - 1 ? x + 1 : x;
                const gx = surf[ym + xp] + 2 * surf[y0 + xp] + surf[yp + xp] - surf[ym + xm] - 2 * surf[y0 + xm] - surf[yp + xm];
                const gy = surf[yp + xm] + 2 * surf[yp + x] + surf[yp + xp] - surf[ym + xm] - 2 * surf[ym + x] - surf[ym + xp];
                const ax = -ss * .25 * gx, ay = -ss * .25 * gy, il = 1 / Math.sqrt(ax * ax + ay * ay + 1), i = y0 + x;
                nx[i] = ax * il; ny[i] = ay * il; nz[i] = il;
            }
        });
        yield 'normals';
        let rnx = null, rnz = null;
        if (RG) {
            rnx = new Float32Array(n); rnz = new Float32Array(n);
            eachRow(h, y => { for (let i = y * w, e = i + w; i < e; i++) {
                if (!ring[i]) continue;
                const ax = nx[i] / nz[i] * RG.steep, il = 1 / Math.sqrt(ax * ax + 1);
                rnx[i] = ax * il; rnz[i] = il;
            } });
        }
        const ex = o.exp ?? SHINE.exp, gex = o.greenExp ?? G.exp;
        yield 'ring normals';
        const PS = powTable(ex), PG = powTable(gex), PR = RG ? powTable(RG.exp) : null;
        const K = o.frames, [cr, cg, cb] = SHINE.color, ks = o.ks, lz = o.z * Math.sqrt((w * w + h * h) / 2), ly = h / 2;
        const lxs = [];
        for (let k = 0; k < K; k++) lxs.push(Math.round((.5 - o.reach + 2 * o.reach * k / (K - 1)) * w));
        const dxMin = lxs[0] - (w - 1), span = lxs[K - 1] - dxMin + 1;
        const HX = new Float32Array(span), HY = new Float32Array(span), HZ = new Float32Array(span);
        const BL = o.bloom, BX = BL ? new Float32Array(span) : null, MT = o.metal;
        if (BL) for (let d = 0; d < span; d++) { const t = (dxMin + d) / (BL.x * w); BX[d] = BL.strength * Math.exp(-.5 * t * t); }
        const BS = BL ? Float32Array.from({ length: w }, (_, x) => bloomBand(x / w, { top: BL.side, bottom: BL.side, feather: BL.feather })) : null;
        const LX = new Float32Array(span), LZ = new Float32Array(span);
        for (let d = 0; d < span; d++) {
            const dx = dxMin + d, il = 1 / Math.sqrt(dx * dx + lz * lz);
            const hx = dx * il, hz = lz * il + 1, ih = 1 / Math.sqrt(hx * hx + hz * hz);
            LX[d] = hx * ih; LZ[d] = hz * ih;
        }
        const outs = lxs.map(() => new Uint8ClampedArray(n * 4));
        // Yields after about every 3000 pixel-snapshots (~1ms), mid-row if needed, so the caller's slices
        // can stop close to their budget. The per-pixel loops here run in plain functions (shadeRow and
        // the arrow wrappers above), not in the generator body: Chrome optimised long loops inside the
        // generator poorly (a ~2ms chamfer pass measured 160ms there).
        let work = 0;
        for (let y = 0; y < h; y++) {
            const dy = ly - y, dyz = dy * dy + lz * lz, by = BL ? bloomBand(y / h, BL) : 0;
            for (let d = 0; d < span; d++) {
                const dx = dxMin + d, il = 1 / Math.sqrt(dx * dx + dyz);
                const hx = dx * il, hy = dy * il, hz = lz * il + 1, ih = 1 / Math.sqrt(hx * hx + hy * hy + hz * hz);
                HX[d] = hx * ih; HY[d] = hy * ih; HZ[d] = hz * ih;
            }
            for (let k = 0; k < K; k++) {
                shadeRow(y, k, by);
                if ((work += w) >= 3000) { work = 0; yield 'rows'; }
            }
        }
        function shadeRow(y, k, by) {
                const px = outs[k], off = lxs[k] - dxMin;
                for (let x = 0, i = y * w; x < w; x++, i++) {
                    const sa = alpha[i];
                    if (sa === 0) continue;
                    const d = off - x;
                    const nh = nx[i] * HX[d] + ny[i] * HY[d] + nz[i] * HZ[d];
                    const gw = green[i], rw = ring ? ring[i] : 0;
                    let spec = 0, glow = 0, sharp = 0;
                    if (nh > 0) {
                        const t = nh >= 1 ? POW_STEPS : nh * POW_STEPS + .5 | 0;
                        spec = ks * PS[t];
                        if (gw > 0) glow = Math.min(1, G.gain * gw * PG[t]);
                    }
                    const bloom = BL ? BX[d] * by * BS[x] * (1 - .7 * gw) : 0;
                    if (BL && !MT) sharp += bloom * (.5 + relief[i]);
                    if (rw > 0) {
                        const rh = rnx[i] * LX[d] + rnz[i] * LZ[d];
                        if (rh > 0) sharp += RG.ks * rw * PR[rh >= 1 ? POW_STEPS : rh * POW_STEPS + .5 | 0] * (.4 + relief[i]);
                    }
                    const keep = sa * (1 - glow), hue = sa * glow;
                    const rel = relief[i], white = rel * (1 - G.white * gw), j = i * 4;
                    let sr = spec * cr, sg = spec * cg, sb = spec * cb;
                    const hr = sharp * cr * sa, hg = sharp * cg * sa, hb = sharp * cb * sa;
                    if (sr > 1) sr = 1;
                    if (sg > 1) sg = 1;
                    if (sb > 1) sb = 1;
                    let la = sa + sg * white;
                    if (la > 1) la = 1;
                    const inv = 255 / la;
                    // metal: the highlight and bloom scale the art's own colour (mul) and only a little
                    // white is added, then a soft shoulder eases values toward full instead of clipping.
                    const mul = MT ? 1 + MT.gain * (spec * (1 - G.white * gw) + bloom) : 1, wk = MT ? MT.white : 1;
                    let v = R[i] * keep * mul + gR[i] * hue + sr * white * wk + hr;
                    if (MT) v = metalShoulder(v / la, MT.knee) * la;
                    if (v > la) v = la;
                    px[j] = v * inv + .5 | 0;
                    v = Gn[i] * keep * mul + gG[i] * hue + sg * white * wk + hg;
                    if (MT) v = metalShoulder(v / la, MT.knee) * la;
                    if (v > la) v = la;
                    px[j + 1] = v * inv + .5 | 0;
                    v = B[i] * keep * mul + gB[i] * hue + sb * white * wk + hb;
                    if (MT) v = metalShoulder(v / la, MT.knee) * la;
                    if (v > la) v = la;
                    px[j + 2] = v * inv + .5 | 0;
                    px[j + 3] = 255;
                }
        }
        const SP = { ...G.sparkle, ...o.sparkle }, seeds = [], pr = SP.peak;
        {
            const vals = [];
            eachRow(h, y => { for (let i = y * w, e = i + w; i < e; i++) if (green[i] > .5) vals.push(relief[i]); });
            vals.sort((a, b) => a - b);
            const floor = vals.length ? vals[Math.floor(vals.length * SP.quantile)] : 1;
            const keep = Math.max(1, Math.round(vals.length / SP.every));
            const cand = [];
            eachRow(h, y => { if (y < pr || y >= h - pr) return; for (let x = pr; x < w - pr; x++) {
                const i = y * w + x, r = relief[i];
                if (green[i] <= .5 || r < floor) continue;
                let peak = true;
                for (let v = -pr; v <= pr && peak; v++) for (let u = -pr; u <= pr; u++) {
                    if ((u || v) && relief[i + v * w + u] > r) { peak = false; break; }
                }
                if (peak) cand.push(i);
            } });
            // Deterministic shuffle (fixed-seed LCG), so a rebake picks the same sparkles.
            let st = 0x9e3779b9;
            const rnd = () => (st = (Math.imul(st, 1664525) + 1013904223) >>> 0) / 4294967296;
            for (let j = cand.length - 1; j > 0; j--) {
                const t = Math.floor(rnd() * (j + 1));
                [cand[j], cand[t]] = [cand[t], cand[j]];
            }
            for (const i of cand.slice(0, keep)) seeds.push({ x: i % w, y: (i / w) | 0, off: (rnd() * 2 - 1) * SP.jitter * w, amp: SP.amp * (.5 + .5 * rnd()), ph: SP.twinkle ? rnd() * 6.2832 : 0 });
        }
        yield 'sparkle seeds';
        const sr2 = Math.max(1, SP.size * w), sw = SP.width * w, reachPx = Math.ceil(sr2 * 3);
        for (let k = 0; k < K; k++) {
            if (k) yield 'sparkle';
            const px = outs[k];
            for (const sd of seeds) {
                const g = (lxs[k] - sd.x - sd.off) / sw, tw = SP.twinkle;
                const a = sd.amp * Math.exp(-g * g) * (tw ? 1 - tw.depth + tw.depth * (.5 + .5 * Math.cos(sd.ph + k * tw.rate)) : 1);
                if (a < .03) continue;
                // A soft dot with a thinner four-point cross.
                for (let v = -reachPx; v <= reachPx; v++) for (let u = -reachPx; u <= reachPx; u++) {
                    const x = sd.x + u, y = sd.y + v;
                    if (x < 0 || y < 0 || x >= w || y >= h) continue;
                    const i = y * w + x;
                    if (alpha[i] === 0) continue;
                    const rr = (u * u + v * v) / (sr2 * sr2);
                    let f = Math.exp(-rr * 2);
                    if (!u || !v) f = Math.max(f, Math.exp(-Math.abs(u + v) / sr2) * .7);
                    f *= a;
                    if (f < .004) continue;
                    const j = i * 4;
                    px[j] += (255 - px[j]) * Math.min(1, f);
                    px[j + 1] += (255 - px[j + 1]) * Math.min(1, f);
                    px[j + 2] += (255 - px[j + 2]) * Math.min(1, f);
                }
            }
        }
        yield* fillShineEdges(outs, alpha, w, h);
        return outs.map(px => new ImageData(px, w, h));
    }
    // The shape comes from the mask (--shine-mask), so each snapshot is opaque colour: just past the
    // art's edge it takes the colour of the nearest art pixel (a few px out), so scaling and the
    // mask's soft edge never blend in a dark rim.
    function* fillShineEdges(outs, alpha, w, h) {
        const n = w * h, near = new Int32Array(n).fill(-1);
        eachRow(h, y => { for (let i = y * w, e = i + w; i < e; i++) if (alpha[i] > 0) near[i] = i; });
        for (let pass = 0; pass < 3; pass++) {
            const prev = near.slice();
            eachRow(h, y => { for (let x = 0, i = y * w; x < w; x++, i++) {
                if (prev[i] >= 0) continue;
                const s = (x > 0 && prev[i - 1] >= 0) ? prev[i - 1] : (x < w - 1 && prev[i + 1] >= 0) ? prev[i + 1]
                    : (y > 0 && prev[i - w] >= 0) ? prev[i - w] : (y < h - 1 && prev[i + w] >= 0) ? prev[i + w] : -1;
                if (s >= 0) near[i] = s;
            } });
            yield 'edge fill';
        }
        eachRow(h, y => { for (let i = y * w, e = i + w; i < e; i++) {
            const s = near[i];
            if (s < 0 || s === i) continue;
            for (const px of outs) {
                px[i * 4] = px[s * 4]; px[i * 4 + 1] = px[s * 4 + 1]; px[i * 4 + 2] = px[s * 4 + 2]; px[i * 4 + 3] = 255;
            }
        } });
    }
    // R5 gold's snapshots (GOLD_SHINE, SHINE.goldcard / goldtext): snapshot k has the light at u from -1
    // (bottom right) to 1 (top left) along GOLD_SHINE.axis. Same slicing contract as shineFrames().
    function* goldFrames(img, w, h, o) {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, w, h);
        const src = ctx.getImageData(0, 0, w, h).data;
        const Gd = GOLD_SHINE, n = w * h;
        const R = new Float32Array(n), G = new Float32Array(n), B = new Float32Array(n);
        const relief = new Float32Array(n), alpha = new Float32Array(n), ruby = new Float32Array(n);
        eachRow(h, y => { for (let i = y * w, j = i * 4, e = i + w; i < e; i++, j += 4) {
            const r = src[j] / 255, g = src[j + 1] / 255, b = src[j + 2] / 255;
            R[i] = r; G[i] = g; B[i] = b;
            relief[i] = .2126 * r + .7152 * g + .0722 * b;
            alpha[i] = src[j + 3] / 255;
            ruby[i] = smooth(.06, .18, r - 1.9 * Math.max(g, b));
        } });
        const surf = blurSeparable(relief, w, h, Gd.blur * w, Gd.blur * w);
        yield 'setup + blur';
        const nx = new Float32Array(n), ny = new Float32Array(n), nz = new Float32Array(n);
        const ss = Gd.surfaceScale * w / 500;
        eachRow(h, y => {
            const ym = (y > 0 ? y - 1 : 0) * w, y0 = y * w, yp = (y < h - 1 ? y + 1 : y) * w;
            for (let x = 0; x < w; x++) {
                const xm = x > 0 ? x - 1 : 0, xp = x < w - 1 ? x + 1 : x;
                const gx = surf[ym + xp] + 2 * surf[y0 + xp] + surf[yp + xp] - surf[ym + xm] - 2 * surf[y0 + xm] - surf[yp + xm];
                const gy = surf[yp + xm] + 2 * surf[yp + x] + surf[yp + xp] - surf[ym + xm] - 2 * surf[ym + x] - surf[ym + xp];
                const ax = -ss * .25 * gx, ay = -ss * .25 * gy, il = 1 / Math.sqrt(ax * ax + ay * ay + 1), i = y0 + x;
                nx[i] = ax * il; ny[i] = ay * il; nz[i] = il;
            }
        });
        yield 'normals';
        const K = o.frames, T = Math.tan(Gd.tilt * Math.PI / 180), [axx, axy] = Gd.axis;
        // Per snapshot: the light's half-vector with the view (straight on), and its sideways direction.
        // Snapshot k sits at phase 2k / (K - 1): 0-1 the outward pass, 1-2 the return. pos is the band's
        // place along the pass (0 bottom right, 1 top left); the middle snapshot is past the far corner, so
        // the switch to the wider return band never shows.
        const phase = k => 2 * k / (K - 1), posAt = k => phase(k) <= 1 ? phase(k) : 2 - phase(k);
        const lights = [...Array(K).keys()].map(k => {
            const u = -1 + 2 * posAt(k), lx = axx * u * T, ly = axy * u * T;
            const il = 1 / Math.sqrt(lx * lx + ly * ly + 1);
            const hx = lx * il, hy = ly * il, hz = il + 1, ih = 1 / Math.sqrt(hx * hx + hy * hy + hz * hz);
            const sl = Math.hypot(lx, ly) || 1;
            return { hx: hx * ih, hy: hy * ih, hz: hz * ih, sx: lx / sl, sy: ly / sl, side: Math.abs(u) };
        });
        // The sweep: each pixel's place along the axis (0 at the bottom-right corner, 1 at the top left), and
        // per snapshot the band's centre, starting and ending a band-width past the corners so it enters and
        // leaves clean.
        const along = new Float32Array(n), ar = h / w;
        const corner = (x, y) => x * axx + y * ar * axy;
        const d0 = Math.min(corner(0, 0), corner(1, 0), corner(0, 1), corner(1, 1));
        const d1 = Math.max(corner(0, 0), corner(1, 0), corner(0, 1), corner(1, 1));
        eachRow(h, y => { for (let x = 0, i = y * w; x < w; x++, i++) along[i] = (corner(x / w, y / h) - d0) / (d1 - d0); });
        // Each pass starts and ends past the box's corners by its own band width times `margin`. The crown
        // never fills those corners, so the art is all but unlit at the turn without the band idling past
        // the emblem.
        const BK = Gd.back, wide = o.band * BK.band, mOut = o.band * 1.25, mBack = wide * BK.margin;
        const marginAt = k => phase(k) <= 1 ? mOut : mBack;
        const bandAt = k => -marginAt(k) + (1 + 2 * marginAt(k)) * posAt(k);
        const widthAt = k => phase(k) <= 1 ? o.band : wide, gainAt = k => phase(k) <= 1 ? 1 : BK.gain;
        // Bevel weight from each pixel's distance to the silhouette (two-pass 3-4 chamfer, in px / 3).
        const RG2 = Gd.ring, ring = new Float32Array(n);
        {
            const dist = new Float32Array(n);
            for (let i = 0; i < n; i++) dist[i] = alpha[i] < .5 ? 0 : 1e9;
            eachRow(h, y => { for (let x = 0, i = y * w; x < w; x++, i++) {
                if (!dist[i]) continue;
                let d = dist[i];
                if (x > 0) d = Math.min(d, dist[i - 1] + 3);
                if (y > 0) {
                    d = Math.min(d, dist[i - w] + 3);
                    if (x > 0) d = Math.min(d, dist[i - w - 1] + 4);
                    if (x < w - 1) d = Math.min(d, dist[i - w + 1] + 4);
                }
                dist[i] = d;
            } });
            const inner = RG2.width * w, fade = Math.max(1, RG2.fade * w);
            eachRow(h, yy => { const y = h - 1 - yy; for (let x = w - 1, i = y * w + w - 1; x >= 0; x--, i--) {
                if (!dist[i]) continue;
                let d = dist[i];
                if (x < w - 1) d = Math.min(d, dist[i + 1] + 3);
                if (y < h - 1) {
                    d = Math.min(d, dist[i + w] + 3);
                    if (x < w - 1) d = Math.min(d, dist[i + w + 1] + 4);
                    if (x > 0) d = Math.min(d, dist[i + w - 1] + 4);
                }
                dist[i] = d;
                ring[i] = 1 - smooth(0, 1, (d / 3 - inner) / fade);
            } });
        }
        yield 'ring';
        const PS = powTable(o.exp), RG = Gd.ruby, knee = Gd.knee;
        const outs = lights.map(() => new Uint8ClampedArray(n * 4));
        function shadeRow(y, k) {
            const L = lights[k], px = outs[k], bc = bandAt(k), ibw = 1 / widthAt(k), bg = gainAt(k), sh = RG2.sharp * RG2.sharp;
            for (let i = y * w, e = i + w; i < e; i++) {
                if (alpha[i] === 0) continue;
                const bd = (along[i] - bc) * ibw, band = bg * Math.exp(-bd * bd);
                const polish = ring[i] > 0 ? RG2.ks * ring[i] * bg * Math.exp(-bd * bd * sh) * (.4 + relief[i]) : 0;
                const nh = nx[i] * L.hx + ny[i] * L.hy + nz[i] * L.hz;
                const steep = 1 - nz[i];
                const curve = o.flat + (1 - o.flat) * smooth(.002, .03, steep);
                const spec = nh > 0 ? band * curve * PS[nh >= 1 ? POW_STEPS : nh * POW_STEPS + .5 | 0] : 0;
                const facing = nx[i] * L.sx + ny[i] * L.sy;
                const rim = facing > 0 ? band * o.rim * L.side * facing * Math.min(1, steep * 8) : 0;
                const rw = ruby[i];
                const m = 1 + o.gain * (spec + rim + polish), wh = (o.white * spec * spec + polish * .5) * (1 - rw);
                const mr = m + rw * RG.gain * spec, mgb = m * (1 - rw * RG.deep * spec);
                const j = i * 4;
                px[j] = metalShoulder(Math.min(2, R[i] * mr + wh), knee) * 255 + .5;
                px[j + 1] = metalShoulder(Math.min(2, G[i] * mgb + wh * .95), knee) * 255 + .5;
                px[j + 2] = metalShoulder(Math.min(2, B[i] * mgb + wh * .82), knee) * 255 + .5;
                px[j + 3] = 255;
            }
        }
        let work = 0;
        for (let y = 0; y < h; y++) for (let k = 0; k < K; k++) {
            shadeRow(y, k);
            if ((work += w) >= 3000) { work = 0; yield 'rows'; }
        }
        // Glint seeds: rubies (each connected ruby blob, star on its brightest pixel, plus shimmers) and metal peaks (local
        // maxima of brightness within `peak` px, in the top quantile), brightest first and spaced apart.
        // Each flashes around the snapshot where its normal faces the light best.
        const seeds = [], seen = new Uint8Array(n), stack = [], minGem = n * .0003;
        for (let p0 = 0; p0 < n; p0++) {
            if (ruby[p0] < .5 || alpha[p0] < .9 || seen[p0]) continue;
            let cnt = 0, best = -1, bi = p0;
            const blob = [];
            stack.push(p0);
            seen[p0] = 1;
            while (stack.length) {
                const p = stack.pop(), x = p % w;
                cnt++;
                blob.push(p);
                if (relief[p] > best) { best = relief[p]; bi = p; }
                for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) {
                    if (q >= 0 && q < n && ruby[q] >= .5 && !seen[q]) { seen[q] = 1; stack.push(q); }
                }
            }
            if (cnt < minGem) continue;
            const r = Math.sqrt(cnt) / 2;
            seeds.push({ i: bi, gem: true, r });
            // Shimmers: the gem's brightest facet spots (spaced apart), each a quick twinkle a little before
            // or after the main flash (deterministic jitter), so the stone sparkles as the light crosses it.
            blob.sort((a, b) => relief[b] - relief[a]);
            const picks = [], gap = Math.max(2, r * .45);
            for (const p of blob) {
                if (picks.length >= RG.shimmers) break;
                const x = p % w, y = (p / w) | 0;
                if (picks.some(q => Math.hypot(q % w - x, ((q / w) | 0) - y) < gap)) continue;
                picks.push(p);
            }
            picks.slice(1).forEach((p, j) => seeds.push({ i: p, shimmer: true, r, jit: (((j * 0.618034 + bi * 1e-4) % 1) * 2 - 1) * RG.shimmerJitter }));
        }
        yield 'gems';
        const vals = [];
        for (let i = 0; i < n; i++) if (alpha[i] > .9 && ruby[i] < .2) vals.push(relief[i]);
        vals.sort((a, b) => a - b);
        const floor = vals.length ? vals[Math.floor(vals.length * Gd.glint.quantile)] : 1, pr = o.peak, cand = [];
        eachRow(h, y => { if (y < pr || y >= h - pr) return; for (let x = pr; x < w - pr; x++) {
            const i = y * w + x, r = relief[i];
            if (r < floor || ruby[i] >= .2 || alpha[i] < .9) continue;
            let peak = true;
            for (let v = -pr; v <= pr && peak; v++) for (let u = -pr; u <= pr; u++) {
                if ((u || v) && relief[i + v * w + u] > r) { peak = false; break; }
            }
            if (peak) cand.push(i);
        } });
        cand.sort((a, b) => relief[b] - relief[a]);
        const sep = o.sep * w;
        let metal = 0;
        for (const i of cand) {
            if (metal >= o.glints) break;
            const x = i % w, y = (i / w) | 0;
            if (seeds.some(sd => Math.hypot(sd.i % w - x, ((sd.i / w) | 0) - y) < sep)) continue;
            seeds.push({ i, gem: false });
            metal++;
        }
        // Each glint flashes as the band's centre crosses it.
        // Once on the way out, and softer on the way back.
        for (const sd of seeds) {
            const po = (along[sd.i] + mOut) / (1 + 2 * mOut), pb = (along[sd.i] + mBack) / (1 + 2 * mBack);
            const j = sd.jit || 0;
            sd.ks = [[po * (K - 1) / 2 + j, 1], [(2 - pb) * (K - 1) / 2 - j, BK.gain]];
        }
        yield 'glint seeds';
        const size = Math.max(1, o.size * w);
        for (let k = 0; k < K; k++) {
            if (k) yield 'glints';
            const px = outs[k];
            for (const sd of seeds) {
                const amp = width => sd.ks.reduce((m, [kk, s]) => { const g = (k - kk) / width; return Math.max(m, s * Math.exp(-g * g)); }, 0);
                const cx = sd.i % w, cy = (sd.i / w) | 0;
                if (sd.gem) {
                    // The ruby flares hot red as the light comes through it, lingering a little past the star.
                    const af = amp(RG.flareWidth);
                    const fr = Math.ceil(sd.r * RG.flareR);
                    if (af >= .03) for (let v = -fr; v <= fr; v++) for (let u = -fr; u <= fr; u++) {
                        const x = cx + u, y = cy + v;
                        if (x < 0 || y < 0 || x >= w || y >= h) continue;
                        const i = y * w + x;
                        if (alpha[i] === 0 || ruby[i] < .3) continue;
                        const f = Math.min(1, af * ruby[i] * RG.flare * Math.exp(-(u * u + v * v) / (sd.r * sd.r * 1.3)));
                        const j = i * 4;
                        px[j] += (255 - px[j]) * f;
                        px[j + 1] += (60 - px[j + 1]) * f * .5;
                        px[j + 2] += (95 - px[j + 2]) * f * .6;
                    }
                }
                const a = amp(sd.shimmer ? RG.shimmerWidth : Gd.glint.width);
                if (a < .03) continue;
                const [tr, tg, tb] = sd.shimmer ? RG.shimmer : sd.gem ? Gd.glint.gem : Gd.glint.color;
                const sz = sd.shimmer ? Math.max(1.5, sd.r * RG.shimmerSize) : sd.gem ? Math.max(size * .8, sd.r * .9) : size, rc = Math.ceil(sz * 3);
                for (let v = -rc; v <= rc; v++) for (let u = -rc; u <= rc; u++) {
                    const x = cx + u, y = cy + v;
                    if (x < 0 || y < 0 || x >= w || y >= h) continue;
                    const i = y * w + x;
                    if (alpha[i] === 0) continue;
                    const rr = (u * u + v * v) / (sz * sz);
                    let f = Math.exp(-rr * 3);
                    if (!u || !v) f = Math.max(f, Math.exp(-Math.abs(u + v) / sz * 1.2) * .8);
                    else if (Math.abs(u) === Math.abs(v)) f = Math.max(f, Math.exp(-Math.abs(u) * 2.8 / sz) * .35);
                    f = Math.min(1, f * a);
                    if (f < .004) continue;
                    const j = i * 4;
                    px[j] += (tr * 255 - px[j]) * f;
                    px[j + 1] += (tg * 255 - px[j + 1]) * f;
                    px[j + 2] += (tb * 255 - px[j + 2]) * f;
                }
            }
        }
        yield* fillShineEdges(outs, alpha, w, h);
        return outs.map(px => new ImageData(px, w, h));
    }
    function blurSeparable(a, w, h, sx, sy) {
        const kernel = s => {
            const r = Math.max(1, Math.ceil(s * 3)), k = new Float32Array(2 * r + 1);
            let sum = 0;
            for (let d = -r; d <= r; d++) sum += (k[d + r] = Math.exp(-d * d / (2 * s * s)));
            return [k.map(v => v / sum), r];
        };
        const tmp = new Float32Array(a.length), out = new Float32Array(a.length);
        if (sx < .3) tmp.set(a);
        else {
            const [k, r] = kernel(sx);
            eachRow(h, y => { for (let x = 0; x < w; x++) {
                let acc = 0;
                for (let d = -r; d <= r; d++) { const xx = x + d; acc += k[d + r] * a[y * w + (xx < 0 ? 0 : xx >= w ? w - 1 : xx)]; }
                tmp[y * w + x] = acc;
            } });
        }
        if (sy < .3) out.set(tmp);
        else {
            const [k, r] = kernel(sy);
            eachRow(h, y => { for (let x = 0; x < w; x++) {
                let acc = 0;
                for (let d = -r; d <= r; d++) { const yy = y + d; acc += k[d + r] * tmp[(yy < 0 ? 0 : yy >= h ? h - 1 : yy) * w + x]; }
                out[y * w + x] = acc;
            } });
        }
        return out;
    }

    // Chrome re-rasterizes an SVG background, filters and all, whenever anything sharing its tile
    // repaints, which made any animation on the titles page expensive. So once the card is laid out,
    // each step's art is drawn to a canvas at the ::before's device-pixel size and swapped in as a
    // bitmap. The SVG shows until then, and stays if the card never gets a size.
    function bakePlaqueArt(stage, css, attempts = 30) {
        const face = document.querySelector(`.bbgl-title-card.is-progressive[data-sign-stage="${stage}"] .bbgl-title-card-sign-face`);
        const box = face && getComputedStyle(face, '::before');
        const w = box ? parseFloat(box.width) : 0, h = box ? parseFloat(box.height) : 0;
        if (!(w > 0 && h > 0)) {
            if (attempts > 0) requestAnimationFrame(() => bakePlaqueArt(stage, css, attempts - 1));
            return;
        }
        const dpr = window.devicePixelRatio || 1;
        const cw = Math.ceil(w * dpr), ch = Math.ceil(h * dpr);
        const urls = [...new Set(css.match(/url\("data:image\/svg\+xml,[^"]*"\)/g) || [])];
        Promise.all(urls.map(u => {
            const img = new Image();
            img.src = u.slice(5, -2);
            return img.decode().then(() => {
                const c = document.createElement('canvas');
                c.width = cw;
                c.height = ch;
                c.getContext('2d').drawImage(img, 0, 0, cw, ch);
                return [u, `url("${c.toDataURL()}")`];
            });
        })).then(pairs => {
            const style = document.getElementById('bbgl-plaque-art');
            if (!style) return;
            let baked = css;
            for (const [from, to] of pairs) baked = baked.split(from).join(to);
            style.textContent = style.textContent.replace(css, () => baked);
        }).catch(() => {});
    }
