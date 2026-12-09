    /**
     *  [SECTION III] THE PHYSIQUE (Assets & Styles)
     *  ========================================================================
     *  The Big & Black Part of the script.
     */
    // ─── Progressive title plaque ───────────────────────────────────────────
    // The identity card's 41 looks, step 0-40: one step per unlocked title (titlePlaqueStage(),
    // 03-section-ii-utils.js). Split out of 04-section-iii-styles.js, which it loads just ahead of; both
    // ship verbatim. Everything here is scoped to .bbgl-title-card.is-progressive, which the card always carries.
    //
    // PLAQUE_STEPS is the whole ladder, indexed by step: each entry lists only what changes from the one
    // before ({} = no change). Keys: board (PLAQUE_BOARD_ART), fabric (PLAQUE_DRAPE_ART), letters
    // (PLAQUE_LETTERS), letterStroke, paint (PLAQUE_PAINT, the lettering's handwork; null = clean), letterFx (PLAQUE_LETTER_FX),
    // boardDirt and clothDirt (0-1, PLAQUE_GRIME), clothShade (0-1, darkens the cloth art under its trim), grime (the cloth's dirt kind, default 'cloth'), fray
    // (plaqueFray(): true = ragged cut edges and loose threads, 'frizz' = hem frizz only, 'hem' = stitched
    // hem, 'folded' = turned-under stitched hem, 'rolled' = rolled royal purple velvet hem (the felt's curl colour), 'rolled-sewn' = the same with a matching saddle stitch above it, 'rolled-silver' = both in reflective silver), rivets (along the cloth's top), piping (reflective cord along the top edge; 'neon' lights it), fringe (navy bullion fringe on the hem, plaqueTrim), curlHem (a rolled 'velvet' navy hem on the curls only, painted like the folded hem), wash (CSS filter on the cloth), corners (PLAQUE_CORNERS caps on
    // the board), flair (small accents around the lettering; felt: 'feltDash', 'feltStars', 'feltWings', 'feltNeon'), underglow (purple light under the hem). Board keys (board, boardDirt, corners, casing, inlay) only ever upgrade; each new fabric resets the cloth keys to a plain baseline and works up again. The board and cloth are images; the lettering and the cloth's fold
    // lighting over it are drawn here. The fold lighting is a generated SVG built the first time a card at
    // that step renders (ensurePlaqueArt), then baked to a bitmap. Steps that resolve to the same look
    // share their CSS rules.
    const PLAQUE_STEPS = (() => {
        const steps = [
            /*  0 */ { fabric: 'sheet', board: 'pineRaw', letters: 'marker', paint: 'sloppy', boardDirt: 1, clothDirt: 1 },
            /*  1 */ { paint: null, boardDirt: .66, clothDirt: .66 },
            /*  2 */ { boardDirt: .33, clothDirt: .33 },
            /*  3 */ { boardDirt: 0, clothDirt: 0 },
            /*  4 */ { fabric: 'canvas', letters: 'stencil', paint: 'stamped', fray: true, clothDirt: .75, grime: 'dust' },
            /*  5 */ { fray: 'frizz', clothDirt: 0 },
            /*  6 */ { fray: false, paint: 'pressed', wash: 'sepia(.3) saturate(1.35) brightness(1.07) contrast(.96)' },
            /*  7 */ { fray: 'hem', rivets: 'plain' },
            /*  8 */ { board: 'pine' },
            /*  9 */ { fray: 'folded', leather: 'tan', rivets: 'polished' },
            /* 10 */ { flair: true, corners: 'rusty' },
            /* 11 */ { rivets: 'grommets', leather: 'dark' },
            /* 12 */ { fabric: 'twill', letters: 'screen', paint: null, fray: false, rivets: false, leather: null, flair: false, wash: null, corners: 'polished' },
            /* 13 */ { fray: 'hem' },
            /* 14 */ { fray: 'hems', lining: [26, 36, 68] },
            /* 15 */ { rivets: 'rosettes', corners: 'riveted' },
            /* 16 */ { board: 'oak' },
            /* 17 */ { flair: 'stars' },
            /* 18 */ { rivets: 'garland' },
            /* 19 */ { fringe: true, curlHem: 'velvet' },
            /* 20 */ { casing: true, fabric: 'felt', letters: 'varsity', paint: null, flair: false, fringe: false, curlHem: null, fray: false, rivets: false, wash: null, lining: null, leather: null, clothDirt: 0, grime: null },
            /* 21 */ { fray: 'rolled' },
            /* 22 */ { fray: 'rolled-sewn', rivets: 'rhinestones' },
            /* 23 */ { corners: 'filigree', inlay: 'tube' },
            /* 24 */ { piping: true, rivets: 'star', clothShade: .28, letterFx: 'varsity2' },
            /* 25 */ { board: 'walnut' },
            /* 26 */ { piping: 'neon', inlay: 'neon', rivets: 'starPlum', corners: 'filigreePlum', flair: 'feltNeon', underglow: true },
            /* 27 */ {},
            /* 28 */ { fabric: 'velvet', letters: 'gold', piping: false, clothShade: 0, letterFx: null, flair: false, underglow: false },
            /* 29 */ {},
            /* 30 */ {},
            /* 31 */ {},
            /* 32 */ {},
            /* 33 */ {},
            /* 34 */ {},
            /* 35 */ {},
            /* 36 */ {},
            /* 37 */ {},
            /* 38 */ {},
            /* 39 */ {},
            /* 40 */ {}
        ];
        let prev = {};
        return steps.map(d => (prev = { ...prev, ...d }));
    })();
    // The valance runs on below the sign to y = 190 for the hanging cloth, so the ::before hangs that far
    // past the sign's 96-unit box and nothing rescales.
    const PLAQUE_VB_H = 186;    const PLAQUE_VALANCE_INSET = `0 0 -${+((PLAQUE_VB_H / 96 - 1) * 100).toFixed(2)}% 0`;
    const PLAQUE_ART_ROOT = cdnize('https://raw.githubusercontent.com/BigBlackHawk42069/BigBlackGymLog/refs/heads/assets/Assets/Achievements/web/');
    const PLAQUE_BOARD_ART = { pineRaw: 'board-pine-raw', pine: 'board-pine', oak: 'board-oak', walnut: 'board-walnut' };
    const PLAQUE_DRAPE_ART = { sheet: 'drape-sheet', canvas: 'drape-canvas', twill: 'drape-twill', felt: 'drape-felt', velvet: 'drape-velvet' };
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

    // Lettering, part of the cloth rather than lifted off it. Paint and ink multiply into the pale cloths;
    // felt and gold thread sit on top of the dark ones. The face's fold lighting is a layer above the text
    // (::after), so folds run across the letters too. One baseline per drape, a hard jump each time:
    // house paint on the bedsheet, stamped wood type on the burlap, sewn-on rounded sign lettering (Audiowide) on the felt,
    // gold-thread blackletter on the velvet (Pirata One, its one weight thinned by a velvet-coloured outline painted over the letter edges). Fonts are in the Google Fonts link
    // (04-section-iii-styles.js). font-size evens out the fonts' widths. No gradient fills clipped to text: per-letter
    // transforms and filters make Chrome drop clipped letters.
    const PLAQUE_LETTERS = {
        marker: {
            words: "font-family: 'Rock Salt', 'Segoe Print', cursive;\nfont-weight: 400;\nfont-size: .74em;\nposition: relative;\ntop: -2cqh;\ntext-transform: none;\nletter-spacing: 0;\ncolor: rgba(22, 20, 19, .9);\n-webkit-text-fill-color: currentColor;\nmix-blend-mode: multiply;\ntext-shadow: 0 0 1px rgba(22, 20, 19, .5);",
            label: "font-family: 'Rock Salt', 'Segoe Print', cursive;\nfont-style: normal;\ncolor: rgba(36, 32, 30, .8);\nmix-blend-mode: multiply;\ntext-shadow: 0 0 1px rgba(36, 32, 30, .3);"
        },
        stencil: {
            words: "font-family: 'Rye', 'Rockwell', serif;\nfont-weight: 400;\nfont-size: .8em;\ntext-transform: uppercase;\nletter-spacing: .02em;\ncolor: rgba(52, 24, 14, .88);\n-webkit-text-fill-color: currentColor;\nmix-blend-mode: multiply;\ntext-shadow: 0 0 1.5px rgba(52, 24, 14, .45);",
            label: "font-family: 'Rye', 'Rockwell', serif;\nfont-style: normal;\ncolor: rgba(60, 30, 16, .8);\nmix-blend-mode: multiply;\ntext-shadow: 0 0 1px rgba(60, 30, 16, .35);"
        },
        screen: {
            words: "font-family: 'Fjalla One', 'Arial Narrow', sans-serif;\nfont-weight: 400;\nfont-size: 1.04em;\nposition: relative;\ntop: 3cqh;\ntext-transform: uppercase;\nletter-spacing: .05em;\ncolor: rgba(24, 34, 62, .92);\n-webkit-text-fill-color: currentColor;\nmix-blend-mode: multiply;\ntext-shadow: none;",
            label: "font-family: 'Fjalla One', 'Arial Narrow', sans-serif;\nfont-style: normal;\nposition: relative;\ntop: 3cqh;\ntext-transform: uppercase;\nletter-spacing: .06em;\ncolor: rgba(24, 34, 62, .85);\nmix-blend-mode: multiply;\ntext-shadow: none;"
        },
        varsity: {
            words: "font-family: 'Audiowide', 'Arial Black', sans-serif;\nfont-weight: 400;\nfont-size: .92em;\nline-height: 26.7cqh;\nposition: relative;\ntop: -.9cqh;\ntext-transform: none;\nletter-spacing: .01em;\ncolor: #dacce2;\n-webkit-text-fill-color: currentColor;\nmix-blend-mode: normal;\n-webkit-text-stroke: .055em #310047;\npaint-order: stroke fill;\ntext-shadow: 0 1px 1px rgba(0, 0, 0, .75);",            label: "font-family: 'Audiowide', 'Arial Black', sans-serif;\nfont-style: normal;\ncolor: #dacce2;\nmix-blend-mode: normal;\ntext-shadow: 0 1px 1px rgba(0, 0, 0, .7);"
        },
        gold: {
            words: "font-family: 'Pirata One', 'Old English Text MT', Georgia, serif;\nfont-weight: 400;\nfont-size: 1.15em;\nline-height: 25.5cqh;\nposition: relative;\ntop: -2.5cqh;\ntext-transform: none;\nletter-spacing: .02em;\ncolor: #f0e7b7;\n-webkit-text-fill-color: currentColor;\nmix-blend-mode: normal;\ntext-shadow: 0 -.5px 0 #fff2bf, 0 .5px 0 #8a5f1c, 0 1.5px 1px rgba(30, 6, 34, .9);",
            label: "font-family: 'Pirata One', 'Old English Text MT', Georgia, serif;\nfont-style: normal;\nfont-size: calc(17cqh * var(--plq-size, 1));\ncolor: #f0e7b7;\nmix-blend-mode: normal;\ntext-shadow: 0 1px 1px rgba(30, 6, 34, .8);"
        }
    };
    // Fitting and the bend, both done per title by layoutPlaqueTitle() (07-section-vi-ui.js).
    // Fit: each line's widest allowed span, as a share of the sign face's width. The drape draws in
    // toward its hem, so the bottom line gets less room than the top; a one-line title uses the top's.
    // The title takes the largest size (up to its CSS size) at which every line fits its span.
    // Bend: letters are placed from where they actually sit on the line (t, -1 to 1 across it), as if
    // printed on cloth wrapped round a gentle cylinder and sagging like the hem: x' = x - wrap * t³
    // (edges drawn in, each letter narrowed by the slope, 1 - 3 * wrap * t²), y = sag * (1 - t²) in em
    // (the bottom line sags more), each letter turned to the curve's slope and darkened toward the ends.
    const PLAQUE_FIT = { top: .74, bottom: .62 };
    // The plaque lettering's scale in the compact panel and page mode's narrower steps (--plq-size).
    const PLAQUE_COMPACT_SIZE = .92;
    const PLAQUE_BEND = { sagTop: .05, sagBottom: .11, sagShort: .08, wrap: .07, dim: .32 };
    // Per-fabric changes to PLAQUE_BEND. sagByWidth scales each word's sag by how much of its line it fills; endLift bends the bottom line's ends up.
    // hem: the bottom line follows one curve across the face instead, the same for every title, in face widths: it drops
    // `drop` at the face's middle and rises by `curve` × u² at u face widths from it (fitted to how Jackrabbit bent
    // at sagBottom .22, endLift .08). The bottom row's flair carries on along it.
    const PLAQUE_BEND_FABRIC = { felt: { sagByWidth: true, hem: { drop: .019, curve: .35 } } };
    const plaqueHemDy = (hem, u, w) => (hem.drop - hem.curve * u * u) * w;
    const plaqueHemSlope = (hem, u) => -2 * hem.curve * u;
    // "The" and the title are one stack anchored to the top of the drape, so every title starts at the
    // same place; "The" sits as close to the title as the title's own lines sit to each other.
    const PLAQUE_BEND_CSS = `
.bbgl-title-card.is-progressive .bbgl-title-card-sign-face {
    justify-content: flex-start;
    gap: 0;
}

/* --plq-size scales the whole lettering, and PLAQUE_FIT's spans with it (layoutPlaqueTitle()): compact's face is
   narrower for its height, so the same cqh lettering reaches further out over the curls there. */
#bbgl-panel.bbgl-compact .bbgl-title-card.is-progressive {
    --plq-size: ${PLAQUE_COMPACT_SIZE};
}

/* Page mode's two narrower steps (bbgl-page under 784px, 04-section-iii-styles.js) shape the face the same way. */
@container bbgl-page (max-width: 783px) {
    #bbgl-panel.bbgl-mode-page .bbgl-title-card.is-progressive {
        --plq-size: ${PLAQUE_COMPACT_SIZE};
    }
}

#bbgl-panel.bbgl-compact .bbgl-title-card.is-progressive .bbgl-title-card-value:not(.is-short) .bbgl-title-word + .bbgl-title-word {
    margin-top: -1px;
}

.bbgl-title-card.is-progressive .bbgl-title-card-sign-face .bbgl-title-card-title-label {
    font-size: calc(13cqh * var(--plq-size, 1));
    line-height: 1;
}

.bbgl-title-card.is-progressive .bbgl-title-card-value {
    margin-top: 1cqh;
}

.bbgl-title-card.is-progressive .bbgl-title-card-value:not(.is-short) .bbgl-title-word {
    display: block;
}

/* One line gets 1.2× the size; the padding keeps its middle where the 28.5cqh line sat 7.125cqh down.
   --plq-fit (layoutPlaqueTitle()) scales the title down to fit its line spans. */
.bbgl-title-card.is-progressive .bbgl-title-card-value.is-short .bbgl-titles-title {
    font-size: calc(37.2cqh * var(--plq-fit, 1) * var(--plq-size, 1));
    padding-top: 4.275cqh;
}

.bbgl-title-card.is-progressive .bbgl-title-card-value.is-short .bbgl-title-word {
    line-height: 34.2cqh;
}

.bbgl-title-card.is-progressive .bbgl-title-card-value .bbgl-lvl-title.bbgl-titles-title {
    font-size: calc(31cqh * var(--plq-fit, 1) * var(--plq-size, 1));
    line-height: .92;
}

/* nowrap: the letters are separate inline-blocks, so a wide word would break between them before
   layoutPlaqueTitle() measures it and shrinks the title to fit. */
.bbgl-title-card.is-progressive .bbgl-title-card-value .bbgl-title-word {
    line-height: 28.5cqh;
    white-space: nowrap;
}

.bbgl-title-card.is-progressive .bbgl-title-card-value .bbgl-title-word.is-wrapped {
    top: 0;
}

.bbgl-title-card.is-progressive .bbgl-plq-ch {
    display: inline-block;
    transform: translate(var(--dx, 0px), var(--dy, 0px)) rotate(var(--rot, 0deg)) scaleX(var(--sx, 1));
    filter: brightness(var(--dim, 1));
}

.bbgl-title-card.is-progressive .bbgl-title-card-value.is-measuring .bbgl-plq-ch {
    transform: none;
}

.bbgl-title-card.is-progressive .bbgl-plq-canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 1;
}

/* The underglow sits on the card, not in the sign: over the board (::after, -1) but under the rank emblem (3)
   and the sign (4), so the drape covers its top and the emblem stands in front of it. plaqueUnderglow() sets its
   box to the sign face's, 160% tall. */
.bbgl-title-card.is-progressive > .bbgl-plq-glow {
    position: absolute;
    pointer-events: none;
    z-index: 2;
}

.bbgl-title-card.is-progressive .bbgl-title-card-sign-face.has-baked-title::after {
    opacity: 0;
}

.bbgl-title-card.is-progressive .bbgl-title-card-sign-face.has-baked-title .bbgl-title-card-value {
    opacity: 0;
    pointer-events: none;
}

.bbgl-title-card.is-progressive .bbgl-title-card-sign-face.has-baked-title .bbgl-title-card-title-label {
    color: transparent;
    -webkit-text-fill-color: transparent;
    text-shadow: none;
}

.bbgl-title-card.is-progressive .bbgl-title-card-title-label .bbgl-title-reset {
    z-index: 2;
}
`;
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
` + PLAQUE_BEND_CSS + plaqueRules('::after', step => `background-image: ${plaqueArtUrl(PLAQUE_BOARD_ART[step.board])};`) +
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
        goldtext: { gold: true, glow: true, frames: 25, oversample: 1, exp: 24, gain: 1.8, flat: .5, band: .26, white: .45, rim: .4, glints: 3, sep: .25, size: .09, peak: 1 },
        // The sticker book's gold arrow (sponsorArrowHTML(), 09): goldtext's light made bolder, so the pass
        // lights the whole arrow. A wider band, flat faces lit nearly as much as the bevels, a broader and
        // whiter highlight, bigger glints. Its glow is
        // baked with the frames (halo, shineBloom()), so it comes only from where the light is. flare: a star
        // on the arrow's point after each pass and glitter along its edge during it (flareCSS()).
        goldarrow: { gold: true, flare: { star: 1.2, tipIn: .1, starDelay: .1, glitter: 9, glitterSize: .3, edge: .05, every: .55, tail: .8 }, halo: { pad: .75, blur: [[.06, .8], [.22, 1.8]], gain: 11, color: [255, 216, 120] }, frames: 25, oversample: 1, exp: 14, gain: 2.6, flat: .75, band: .36, white: 1.1, rim: .8, glints: 3, sep: .3, size: .17, peak: 1 }
    });

    // Fully Bricked. Nothing is crossfaded: each lamp's light is one baked image of the whole emblem fully
    // lit from that lamp's side (diamondLit()), shown only through a small soft spot window that moves with
    // the lamp. The window and the image inside it move in opposite directions by transform alone, so the
    // lit image stays registered to the art while the spot travels, and the browser only composites.
    // Lamp heads, beams and the spot windows all run on keyframes sampled from one route (diamondSpot()), so
    // they stay in step at any speed.
    // Route, in the plate's 160 x 94 units: the left lamp's spot keeps to the top 35%, the right lamp's to the
    // bottom 65%. Each sweeps straight across once per cycle at height cy (ay bobs it, twice per cycle; 0 keeps it
    // level), to `over` units past the emblem's edge at that height (diamondHalfWidth()), so the spot leaves the art
    // entirely at each end (nothing shows on the board: the lit image is transparent there). R is the spot radius, big enough that
    // each straight sweep covers its whole half.
    // Text: the bar's lettering is the emblem's own lettering scaled, which sits at `text` (x, y, w, h in plate
    // units, matched from the two images), so it gets the same spot windows on the same route, mapped into its
    // box, and the same lighting and colour (the hue's place term is in plate units), so it mirrors the emblem.
    // Shading (diamondLit()): normals from the art's brightness; metal = bright pixels. The light lives in the metal
    // (gain, from its facets) and lifts the brick less (brickGain). Under the light the
    // art's saturation rises by `pop` (on metal; a little on the brick), its colour is multiplied by
    // 1 + gain * light, where light is that pixel's diffuse term, partly in an iridescent pastel tint (tint on
    // metal, brickTint on the brick) whose hue follows the facet's tilt and place, and the metal adds a
    // white glow (`glow` over the lit side, `white` * spec at facets facing the lamp) and the brick a fainter one (`brickWhite`); eased toward full past `knee`. Sparks: the brightest local
    // peaks (top `quantile`, at most `sparks`, star size `size` of the width), shown through a tighter window
    // inside each spot (.bbgl-dia-sp, `sparkCore`/`sparkEdge` of its radius), so each star flashes once as the
    // spot's centre crosses it, on every pass. The two sets also twinkle in turn every `twinkle` seconds.
    const DIAMOND = {
        dur: 16, samples: 120, R: 45, sparkCore: .3, sparkEdge: .65, twinkle: 1.5,
        lamps: { left: [28, 85], right: [132, 85] }, lampScale: 1.75,
        // The light bar under the lamps, in plate units: x0-x1, centre height y, thickness h. It crosses the
        // emblem's bottom point, where the art is clipped by the image edge, so the cut is hidden.
        bar: { x0: 7, x1: 153, y: 92.4, h: 3.2 },
        route: { left: { cy: 16.5, ay: 0, over: 9, snap: .5, phase: [0, 0] }, right: { cy: 62.5, ay: 0, over: 9, snap: .5, phase: [Math.PI / 2, 0] } },
        text: { x: 33.92, y: 17.27, w: 96, h: 39.69 },
        shade: { blur: .004, surfaceScale: 4, knee: .9, pastel: .5, hue0: .55, hueN: 1.5, quantile: .93, bloomR: .02 },
        card: { lights: [[-.5, .45], [.5, .45]], z: .75, exp: 22, gain: .85, brickGain: .3, brickWhite: .085, pop: 2.4, tint: .5, shift: .65, minChroma: .16, pink: { sat: .22, dim: .1 }, brickTint: .15, white: .3, glow: .11, glowFrom: .65, bloom: .75, sparks: 48, peak: 6, size: .03, gemOnly: true }
    };
    DIAMOND.textShade = { ...DIAMOND.card, sparks: 20, peak: 2, size: .06, gemOnly: false };
    // R5 gold's bar name glow (goldGlowCSS()): blur in px, and the band's solid core and fade in band widths.
    const GOLD_GLOW = { blur: 3.5, opacity: .8, core: .5, fade: 1.4, samples: 160 };
    const diamondHalfWidth = y => y < 28 ? 62 + 16 * Math.max(0, y - 4) / 24 : Math.max(4, 78 * (92 - y) / 64);
    function diamondSpot(side, t) {
        const r = DIAMOND.route[side], th = 2 * Math.PI * t / DIAMOND.dur + r.phase[0];
        const y = r.cy + r.ay * Math.sin(2 * th + r.phase[1]);
        // snap: how far the swing is blended from a sine toward a constant-speed back-and-forth, so it lingers
        // less at each end before turning.
        const sn = Math.sin(th), u = (1 - r.snap) * sn + r.snap * Math.asin(sn) * 2 / Math.PI;
        return [80 + u * (diamondHalfWidth(y) + r.over), y];
    }
    // Geometry, animations and keyframes for every Fully Bricked layer, sampled from the route.
    function diamondCSS() {
        const D = DIAMOND, R = D.R, S = D.samples, T = D.text, P = ':is(#bbgl-panel, .bbgl-level-title-tooltip)';
        const f = v => +v.toFixed(3), k = D.lampScale;
        const anim = (sel, name) => `${P} ${sel} { animation: ${name} ${D.dur}s linear var(--bbgl-titles-animation-delay, 0ms) infinite; }\n`;
        // The spot window and its lit image for a box showing the plate region [bx, by, bw, bh]: the window sits
        // at the plate centre, 2R across, and its image covers the box.
        const box = (cls, [bx, by, bw, bh]) => `${P} .bbgl-dia${cls} .bbgl-dia-win { left: ${f((80 - R - bx) / bw * 100)}%; top: ${f((47 - R - by) / bh * 100)}%; width: ${f(2 * R / bw * 100)}%; height: ${f(2 * R / bh * 100)}%; }
${P} .bbgl-dia${cls} .bbgl-dia-win .bbgl-dia-lit { left: ${f((bx - 80 + R) / (2 * R) * 100)}%; top: ${f((by - 47 + R) / (2 * R) * 100)}%; width: ${f(bw / (2 * R) * 100)}%; height: ${f(bh / (2 * R) * 100)}%; }
`;
        let css = `
${P} .bbgl-dia, ${P} .bbgl-dia-lamps, ${P} .bbgl-dia-beams, ${P} .bbgl-dia-lamps > svg {
    position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none;
}
${P} .bbgl-dia { z-index: 2; opacity: 0; transition: opacity .5s ease-out; }
${P} .bbgl-dia-beams { z-index: 0; }
${P} .bbgl-dia-lamps { z-index: 4; }
${P} .bbgl-dia-win {
    position: absolute;
    -webkit-mask: radial-gradient(closest-side, #000 0, #000 42%, rgba(0, 0, 0, .45) 72%, transparent);
    mask: radial-gradient(closest-side, #000 0, #000 42%, rgba(0, 0, 0, .45) 72%, transparent);
    will-change: transform;
}
${P} .bbgl-dia-lit { position: absolute; display: block; background: var(--dia-l) center / 100% 100% no-repeat; will-change: transform; }
${P} .bbgl-dia-win.is-right .bbgl-dia-lit { background-image: var(--dia-r); }
${P} .bbgl-dia-lit > b { position: absolute; inset: 0; background: var(--dia-gl) center / 100% 100% no-repeat; }
${P} .bbgl-dia-win.is-right > .bbgl-dia-lit > b { background-image: var(--dia-gr); }
${P} .bbgl-dia-sp {
    position: absolute; inset: 0;
    -webkit-mask: radial-gradient(closest-side, #000 0, #000 ${D.sparkCore * 100}%, transparent ${D.sparkEdge * 100}%);
    mask: radial-gradient(closest-side, #000 0, #000 ${D.sparkCore * 100}%, transparent ${D.sparkEdge * 100}%);
}
${P} .bbgl-dia-win .bbgl-dia-sp > .bbgl-dia-lit { background-image: none; }
${P} .bbgl-dia-lit > i {
    position: absolute; inset: 0; background: var(--dia-a) center / 100% 100% no-repeat; opacity: 0; will-change: opacity;
    animation: bbgl-dia-twinkle ${D.twinkle}s ease-in-out var(--bbgl-titles-animation-delay, 0ms) infinite;
}
${P} .bbgl-dia-lit > i.is-b { background-image: var(--dia-b); animation-delay: calc(var(--bbgl-titles-animation-delay, 0ms) - ${D.twinkle / 2}s); }
@keyframes bbgl-dia-twinkle { 0%, 100% { opacity: .35; } 50% { opacity: 1; } }
${P} .bbgl-dia.is-glow { z-index: -1; }
${P} .bbgl-dia-lit > s, ${P} .bbgl-dia-lit > s > u { position: absolute; inset: 0; display: block; }
${P} .bbgl-dia-lit > s { filter: blur(4.5px); }
${P} .bbgl-dia-lit > s > u { -webkit-mask: var(--rank-name) center / 100% 100% no-repeat; mask: var(--rank-name) center / 100% 100% no-repeat; }
${P} .bbgl-dia-lit > s.is-white { opacity: .5; }
${P} .bbgl-dia-lit > s.is-white > u { background: linear-gradient(105deg, #dcecf3 0%, #ffffff 22%, #e6f1f5 43%, #ffffff 55%, #d9e8f0 76%, #ffffff 100%); }
${P} .bbgl-dia-lit > s.is-color { opacity: .6; }
${P} .bbgl-dia-lit > s.is-color > u { background: linear-gradient(105deg, #ff52bd 0%, #ffcb43 24%, #86ef82 43%, #36caff 63%, #a34dff 82%, #ff52bd 100%); }
${box('', [0, 0, 160, 94])}${box('.is-text', [T.x, T.y, T.w, T.h])}${P} .bbgl-dia-head, ${P} .bbgl-dia-beam { position: absolute; display: block; will-change: transform; }
${P} :is(.bbgl-dia-head, .bbgl-dia-beam) > svg { display: block; width: 100%; height: 100%; overflow: visible; }
${P} .bbgl-dia-beam { width: 50%; height: ${f(40 / .94)}%; transform-origin: 0 50%; mix-blend-mode: screen; opacity: .55; filter: blur(1px); }
${P} .bbgl-dia-head { width: ${f(26 / 1.6)}%; height: ${f(10 / .94)}%; transform-origin: ${f(8 / 26 * 100)}% 50%; }
`;
        const frames = (name, pts, fn) => `@keyframes ${name} {\n` + pts.map((p, j) => `${f(j / S * 100)}% { ${fn(p, j)} }`).join('\n') + '\n}\n';
        for (const side of ['left', 'right']) {
            const pts = [...Array(S + 1).keys()].map(j => diamondSpot(side, j / S * D.dur));
            const [lx, ly] = D.lamps[side];
            let prev = null;
            const ang = pts.map(([x, y]) => {
                let a = Math.atan2(y - ly, x - lx) * 180 / Math.PI;
                if (prev !== null) a += 360 * Math.round((prev - a) / 360);
                return prev = a;
            });
            const beam = pts.map(([x, y], j) => `rotate(${f(ang[j])}deg) scaleX(${f(Math.min(1.4, Math.max(.45, Math.hypot(x - lx, y - ly) / 78)))})`);
            css += `${P} .bbgl-dia-head.is-${side} { left: ${f((lx - 8) / 1.6)}%; top: ${f((ly - 5) / .94)}%; transform: rotate(${f(ang[0])}deg); }
${P} .bbgl-dia-beam.is-${side} { left: ${f(lx / 1.6)}%; top: ${f((ly - 20) / .94)}%; transform: ${beam[0]}; }
`;
            css += anim(`.bbgl-dia-win.is-${side}`, `bbgl-dia-win-${side}`) + anim(`.bbgl-dia-win.is-${side} .bbgl-dia-lit`, `bbgl-dia-lit-${side}`) +
                anim(`.bbgl-dia-head.is-${side}`, `bbgl-dia-head-${side}`) + anim(`.bbgl-dia-beam.is-${side}`, `bbgl-dia-beam-${side}`) +
                anim(`.bbgl-dia.is-text .bbgl-dia-win.is-${side} .bbgl-dia-lit`, `bbgl-dia-txt-${side}`);
            css += frames(`bbgl-dia-win-${side}`, pts, ([x, y]) => `transform: translate(${f((x - 80) / (2 * R) * 100)}%, ${f((y - 47) / (2 * R) * 100)}%);`);
            css += frames(`bbgl-dia-lit-${side}`, pts, ([x, y]) => `transform: translate(${f(-(x - 80) / 1.6)}%, ${f(-(y - 47) / .94)}%);`);
            css += frames(`bbgl-dia-head-${side}`, pts, (p, j) => `transform: rotate(${f(ang[j])}deg);`);
            css += frames(`bbgl-dia-beam-${side}`, pts, (p, j) => `transform: ${beam[j]};`);
            css += frames(`bbgl-dia-txt-${side}`, pts, ([x, y]) => `transform: translate(${f(-(x - 80) / T.w * 100)}%, ${f(-(y - 47) / T.h * 100)}%);`);
        }
        css += `
#bbgl-panel.bbgl-no-animations :is(.bbgl-dia, .bbgl-dia-beams) { display: none; }
#bbgl-panel.bbgl-no-animations .bbgl-dia-head { animation: none; }
@media (prefers-reduced-motion: reduce) {
    :is(.bbgl-dia, .bbgl-dia-beams) { display: none; }
    .bbgl-dia-head { animation: none; }
}
`;
        return css;
    }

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
    z-index: 1;
}

:is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-title-card-rank-plaque .bbgl-rank-notch-label {
    position: relative;
    display: block;
    width: 100cqw;
    height: 100cqh;
    flex-shrink: 0;
    /* The board margin every emblem stretches to fill: 2% of the box at each side, 3% above, 9% below. */
    transform: translateY(var(--rank-lift, -3%)) scale(var(--rank-sx, .96), var(--rank-sy, .88));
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

/* Dirt on the cardboard (R1) emblem, cut to the emblem's shape. Its texture is set per plaque step
   with the board's dirt (plaqueGrimeCSS()), so the two always match and it's empty on a clean board.
   No background shorthand here: this rule outranks that one and would reset its image. */
:is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-title-card-rank-plaque .bbgl-rank-dirt {
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    background-position: center;
    background-size: 100% 100%;
    background-repeat: no-repeat;
    -webkit-mask: var(--rank-emblem) 0 0 / 100% 100% no-repeat;
    mask: var(--rank-emblem) 0 0 / 100% 100% no-repeat;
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
:is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-shine:is([data-shine^="text:"], [data-shine^="goldtext:"], [data-shine^="goldarrow:"]) > i {
    will-change: opacity;
}

/* A kind's baked glow (shineBloom()): padded past the art (inset set per key at bake), behind it, its
   layers added together (plus-lighter) so the crossfade between two never dips or doubles. */
:is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-shine-bloom {
    position: absolute;
    z-index: -1;
    pointer-events: none;
    opacity: 0;
    transition: opacity .4s ease-out;
    isolation: isolate;
}

:is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-shine-bloom > i {
    position: absolute;
    inset: 0;
    background-size: 100% 100%;
    background-repeat: no-repeat;
    opacity: 0;
    mix-blend-mode: plus-lighter;
    will-change: opacity;
}

/* A kind's flare (flareCSS()): star sprites over the art, placed and timed per key at bake. */
:is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-shine-flare {
    position: absolute;
    inset: 0;
    z-index: 3;
    pointer-events: none;
    opacity: 0;
    transition: opacity .4s ease-out;
}

:is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-shine-flare > b {
    position: absolute;
    aspect-ratio: 1;
    background: var(--flare-star) center / 100% 100% no-repeat;
    opacity: 0;
    will-change: opacity, transform;
}

#bbgl-panel.bbgl-no-animations :is(.bbgl-shine, .bbgl-shine-bloom, .bbgl-shine-flare) {
    display: none;
}

@media (prefers-reduced-motion: reduce) {
    :is(#bbgl-panel, .bbgl-level-title-tooltip) :is(.bbgl-shine, .bbgl-shine-bloom, .bbgl-shine-flare) {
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

${diamondCSS()}

:is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-gold-glow {
    position: absolute; inset: 0; z-index: -1; pointer-events: none; opacity: 0; transition: opacity .4s ease-out;
}
:is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-gg-band { position: absolute; left: -100%; width: 300%; will-change: transform; }
:is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-gg-in { position: absolute; display: block; left: 33.333%; width: 33.333%; will-change: transform; }
:is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-gg-in > s,
:is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-gg-in > s > u { position: absolute; inset: 0; display: block; }
:is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-gg-in > s { filter: blur(${GOLD_GLOW.blur}px); opacity: ${GOLD_GLOW.opacity}; }
:is(#bbgl-panel, .bbgl-level-title-tooltip) .bbgl-gg-in > s > u {
    -webkit-mask: var(--rank-name) center / 100% 100% no-repeat; mask: var(--rank-name) center / 100% 100% no-repeat;
    background: linear-gradient(105deg, #fff4cc 0%, #ffd56a 30%, #fff8e0 52%, #ffc94a 74%, #fff1c2 100%);
}
#bbgl-panel.bbgl-no-animations .bbgl-gold-glow { display: none; }
@media (prefers-reduced-motion: reduce) { .bbgl-gold-glow { display: none; } }
#bbgl-panel.bbgl-compact .bbgl-title-card-rank {
    width: calc(100% - 4px);
}
`;

    // The face's fold lighting for the layer over the lettering (hard-light, so flat cloth is untouched),
    // masked off the side drapes and rolls. Depends only on the fabric.
    const plaqueArtCSS = (() => {
        // fold: the height map's blur, light strength, noise wrinkle and its frequency.
        const FOLDS = {
            sheet: { blur: 3, scale: 3.2, wrinkle: .3, wf: '.04 .03' },
            canvas: { blur: 3, scale: 3.2, wrinkle: .3, wf: '.04 .03' },
            twill: { blur: 3.2, scale: 3, wrinkle: .2, wf: '.04 .03' },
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
        style.textContent += plaqueGrimeCSS(stage);
        applyPlaqueFray(stage, style);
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
    // src: art other than the rank images (the sticker book's gold arrow), by URL.
    function shineHTML(kind, name, src = plaqueArtSrc(name)) {
        const key = `${kind}:${name}`;
        ensureShine(key, kind, name, src);
        const n = SHINE[kind].frames, bloom = SHINE[kind].halo ? `<span class="bbgl-shine-bloom" data-bloom="${key}">${'<i></i>'.repeat(n)}</span>` : '';
        const F = SHINE[kind].flare, flare = F ? `<span class="bbgl-shine-flare" data-flare="${key}" style="--flare-star:url('${FLARE_STAR}')">${'<b></b>'.repeat(1 + F.glitter)}</span>` : '';
        return bloom + `<span class="bbgl-shine" data-shine="${key}" style="--shine-mask:url('${src}')">${'<i></i>'.repeat(n)}</span>` + flare;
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
    function ensureShine(key, kind, name, src = plaqueArtSrc(name)) {
        if (shineState.has(key)) {
            // A re-render made new nodes: watch them once they're laid out.
            requestAnimationFrame(() => recheckShine(key));
            return;
        }
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = src;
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
    // A kind's halo: the glow each snapshot's light throws past the art, one padded image per snapshot,
    // crossfaded on its own keyframes (bbgl-shine-{kind}-bN). The light a snapshot adds is its brightness
    // over the darkest any snapshot has at that pixel, cut to the art's alpha, spread onto a canvas padded by
    // `pad` of the width on every side by `blur`: [size (share of the width), weight] pairs, each three box
    // blurs (close to a Gaussian), summed, so a tight core sits inside a wide spread;
    // and drawn in `color`, its alpha 1 - e^(-gain * light) so the core saturates and the spread stays soft.
    function shineBloom(frames, img, w, h, o) {
        const B = o.halo, pad = Math.round(B.pad * w), W = w + 2 * pad, H = h + 2 * pad, n = w * h;
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const cx = c.getContext('2d', { willReadFrequently: true });
        cx.drawImage(img, 0, 0, w, h);
        const alpha = cx.getImageData(0, 0, w, h).data;
        const lum = frames.map(f => {
            const d = f.data, L = new Float32Array(n);
            for (let i = 0; i < n; i++) L[i] = (.3 * d[i * 4] + .59 * d[i * 4 + 1] + .11 * d[i * 4 + 2]) / 255;
            return L;
        });
        const base = new Float32Array(n).fill(Infinity);
        lum.forEach(L => { for (let i = 0; i < n; i++) if (L[i] < base[i]) base[i] = L[i]; });
        const tmp = new Float32Array(W * H);
        const pass = (src, dst, len, lines, step, lineStep, r) => {
            const k = 1 / (2 * r + 1);
            for (let l = 0; l < lines; l++) {
                const o0 = l * lineStep;
                let sum = 0;
                for (let x = 0; x <= r && x < len; x++) sum += src[o0 + x * step];
                for (let x = 0; x < len; x++) {
                    dst[o0 + x * step] = sum * k;
                    if (x + r + 1 < len) sum += src[o0 + (x + r + 1) * step];
                    if (x - r >= 0) sum -= src[o0 + (x - r) * step];
                }
            }
        };
        const src = new Float32Array(W * H), one = new Float32Array(W * H);
        return lum.map(L => {
            const g = new Float32Array(W * H);
            for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
                const i = y * w + x;
                src[(y + pad) * W + x + pad] = Math.max(0, L[i] - base[i]) * alpha[i * 4 + 3] / 255;
            }
            for (const [size, weight] of B.blur) {
                const r = Math.max(1, Math.round(size * w / Math.sqrt(3)));
                one.set(src);
                for (let it = 0; it < 3; it++) {
                    pass(one, tmp, W, H, 1, W, r);
                    pass(tmp, one, H, W, W, 1, r);
                }
                for (let i = 0; i < W * H; i++) g[i] += one[i] * weight;
            }
            const out = new ImageData(W, H), d = out.data, [cr, cg, cb] = B.color;
            for (let i = 0; i < W * H; i++) {
                d[i * 4] = cr;
                d[i * 4 + 1] = cg;
                d[i * 4 + 2] = cb;
                d[i * 4 + 3] = Math.round((1 - Math.exp(-g[i] * B.gain)) * 255);
            }
            return out;
        });
    }
    // A kind's flare: a star (FLARE_STAR) that bursts on the art's point (its leftmost tip, `tipIn` of the
    // width inside it, `star` widths across) and `glitter` small twinkles on the bevel (within `edge` of the
    // width of the silhouette, spread along the sweep). Both follow the passes of the sweep (sampled from
    // goldSweepPath(), the same band centre goldFrames() uses): the glitter while the band crosses the art and
    // a little after, the star `starDelay` s after each pass has left it. Opacity and transform only, on keyframes made per key at bake time.
    const FLARE_STAR = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-50 -50 100 100"><defs><radialGradient id="g"><stop offset="0" stop-color="#fffdf2"/><stop offset=".25" stop-color="#fff1c2" stop-opacity=".75"/><stop offset="1" stop-color="#ffd970" stop-opacity="0"/></radialGradient><linearGradient id="v" x1="0" y1="-1" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop offset="0" stop-color="#fff6d6" stop-opacity="0"/><stop offset=".5" stop-color="#fffef8"/><stop offset="1" stop-color="#fff6d6" stop-opacity="0"/></linearGradient><linearGradient id="h" href="#v" x1="-1" y1="0" x2="1" y2="0"/></defs><circle r="22" fill="url(#g)"/><path d="M0-50L3.2 0 0 50-3.2 0Z" fill="url(#v)"/><path d="M-50 0L0-3.2 50 0 0 3.2Z" fill="url(#h)"/><path d="M-20-20L1.6-1.6 20 20-1.6 1.6ZM20-20L1.6 1.6-20 20-1.6-1.6Z" fill="#fff8e0" opacity=".55"/><circle r="4" fill="#fff"/></svg>`);
    let flareSerial = 0;
    function flareCSS(key, kind, img, ar, scope) {
        const o = SHINE[kind], F = o.flare, w = 120, h = Math.max(2, Math.round(w * ar)), f = v => +v.toFixed(3);
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const cx = c.getContext('2d', { willReadFrequently: true });
        cx.drawImage(img, 0, 0, w, h);
        const a = cx.getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > 128;
        const [axx, axy] = GOLD_SHINE.axis, corner = (x, y) => x * axx + y * ar * axy;
        const cs = [corner(0, 0), corner(1, 0), corner(0, 1), corner(1, 1)], d0 = Math.min(...cs), d1 = Math.max(...cs);
        const along = (x, y) => (corner(x, y) - d0) / (d1 - d0);
        // Tip: the leftmost column with art, its rows' middle.
        let tx = -1, ty = 0;
        for (let x = 0; x < w && tx < 0; x++) {
            const ys = [];
            for (let y = 0; y < h; y++) if (on(x, y)) ys.push(y);
            if (ys.length) { tx = x; ty = (ys[0] + ys[ys.length - 1]) / 2; }
        }
        const tip = [(tx + F.tipIn * w) / w, ty / h];
        // Glitter: bevel pixels, sorted along the sweep, picked evenly with a fixed jitter, kept off the tip.
        const e = Math.max(1, Math.round(F.edge * w)), edge = [];
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            if (!on(x, y)) continue;
            if (!on(x - e, y) || !on(x + e, y) || !on(x, y - e) || !on(x, y + e)) edge.push([(x + .5) / w, (y + .5) / h]);
        }
        edge.sort((p, q) => along(...p) - along(...q));
        const pts = [];
        for (let i = 0; i < F.glitter && edge.length; i++) {
            const jit = ((i * .618034) % 1 - .5) * .6;
            let k = Math.round((i + .5 + jit) / F.glitter * (edge.length - 1)), tries = 0;
            while (tries++ < edge.length && Math.hypot(edge[k][0] - tip[0], (edge[k][1] - tip[1]) * ar) < .25) k = (k + 7) % edge.length;
            pts.push(edge[k]);
        }
        // The passes: the stretches of the cycle while the band centre moves over the art (its along range,
        // widened by half a band), as shares of the cycle.
        const dur = GOLD_SHINE.dur, N = Math.round(dur * 120), sec = v => v / dur;
        const mOut = o.band * 1.25, mBack = o.band * GOLD_SHINE.back.band * GOLD_SHINE.back.margin;
        const centre = t => { const p = goldSweepPath(t), m = p <= 1 ? mOut : mBack, pos = p <= 1 ? p : 2 - p; return -m + (1 + 2 * m) * pos; };
        let a0 = Infinity, a1 = -Infinity;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (on(x, y)) { const u = along((x + .5) / w, (y + .5) / h); a0 = Math.min(a0, u); a1 = Math.max(a1, u); }
        const lo = a0 - o.band / 2, hi = a1 + o.band / 2, passes = [];
        let cur = null, prev = centre(0);
        for (let j = 1; j <= N; j++) {
            const t = j / N, c = centre(t), live = c !== prev && c >= lo && c <= hi;
            if (live && !cur) passes.push(cur = { t0: t, t1: t, cs: [] });
            if (live) { cur.t1 = t; cur.cs.push([t, c]); } else cur = null;
            prev = c;
        }
        // When a pass's band centre reaches u (its first crossing, else the pass's start).
        const reach = (pass, u) => {
            for (let k = 1; k < pass.cs.length; k++) if ((pass.cs[k - 1][1] - u) * (pass.cs[k][1] - u) <= 0) return pass.cs[k][0];
            return pass.t0;
        };
        const id = ++flareSerial, sel = `[data-flare="${key}"] > b`, pct = v => f(Math.min(100, Math.max(0, v * 100)));
        // stops: [time (share of cycle), opacity, scale, rotation deg]. Pulses are laid end to end; one that
        // would start before the last has finished is dropped.
        const frames = (name, pulses, rest) => {
            const stops = [[0, 0, ...rest]];
            for (const p of pulses) {
                if (p[0][0] < stops[stops.length - 1][0] || p[p.length - 1][0] > 1) continue;
                stops.push(...p);
            }
            stops.push([1, 0, ...stops[stops.length - 1].slice(2)]);
            return `@keyframes ${name} {\n` + stops.map(([t, op, sc, rot]) =>
                `${pct(t)}% { opacity: ${f(op)}; transform: translate(-50%, -50%) scale(${f(sc)}) rotate(${rot}deg); }`).join('\n') + '\n}\n';
        };
        const run = name => `animation: ${name} ${dur}s linear var(--bbgl-titles-animation-delay, 0ms) infinite;`;
        let css = '';
        // The star bursts once each pass has left the art.
        const star = passes.map(({ t1 }) => {
            const t = t1 + sec(F.starDelay);
            return [[t, 0, .2, 0], [t + sec(.16), 1, 1.15, 20], [t + sec(.5), .55, .8, 38], [t + sec(.95), 0, .45, 55]];
        });
        css += `${sel}:nth-child(1) { left: ${f(tip[0] * 100)}%; top: ${f(tip[1] * 100)}%; width: ${f(F.star * 100)}%; ${run(`bbgl-fl-${id}-0`)} }\n` +
            frames(`bbgl-fl-${id}-0`, star, [.2, 0]);
        // Glitter: each spot twinkles over and over from when the band reaches it until `tail` s after the pass
        // has left, every `every` s (jittered per twinkle), fading over the tail.
        pts.forEach(([x, y], i) => {
            const size = F.glitterSize * (.65 + .7 * ((i * .381966) % 1)), u = along(x, y), pulses = [];
            let n = 0;
            for (const pass of passes) {
                const end = pass.t1 + sec(F.tail);
                let t = reach(pass, u) + sec(((i * .754877) % 1) * .15);
                while (t + sec(.4) < end) {
                    const r = ((n * .618034 + i * .414214) % 1), rot = Math.round(r * 90);
                    const fade = t > pass.t1 ? 1 - (t - pass.t1) / sec(F.tail) : 1, a = (.6 + .4 * r) * Math.max(.25, fade);
                    pulses.push([[t, 0, .1, rot], [t + sec(.1), a, .7 + .4 * r, rot + 15], [t + sec(.4), 0, .3, rot + 30]]);
                    t += sec(F.every * (.75 + .5 * r));
                    n++;
                }
            }
            css += `${sel}:nth-child(${i + 2}) { left: ${f(x * 100)}%; top: ${f(y * 100)}%; width: ${f(size * 100)}%; ${run(`bbgl-fl-${id}-${i + 1}`)} }\n` +
                frames(`bbgl-fl-${id}-${i + 1}`, pulses, [.1, 0]);
        });
        return css + `@media (prefers-reduced-motion: no-preference) { ${scope} .bbgl-shine-flare[data-flare="${key}"] { opacity: 1; } }\n`;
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
            st.ar = box.height / box.width;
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
                const encode = list => {
                    const c = document.createElement('canvas');
                    c.width = list[0].width;
                    c.height = list[0].height;
                    const ctx = c.getContext('2d');
                    return list.map(data => {
                        ctx.putImageData(data, 0, 0);
                        return new Promise(res => c.toBlob(res, 'image/png'));
                    });
                };
                const all = SHINE[kind].halo ? r.value.concat(shineBloom(r.value, img, w, h, SHINE[kind])) : r.value;
                const lists = SHINE[kind].halo ? [r.value, all.slice(r.value.length)] : [r.value];
                Promise.all(lists.flatMap(encode)).then(blobs => blobs.every(Boolean) ? shineURLs(blobs) : blobs.map(() => null)).then(urls => {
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
        const K = SHINE[kind].frames;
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
                `${scope} :is(.bbgl-shine[data-shine="${key}"], .bbgl-shine-bloom[data-bloom="${key}"]) { opacity: 1; }\n` +
                `${scope} [data-shine-host="${key}"] :is(.bbgl-rank-emblem, .bbgl-rank-name-img) { visibility: hidden; }\n}\n` +
                urls.map((u, i) => i < K ? `.bbgl-shine[data-shine="${key}"] > i:nth-child(${i + 1}) { background-image: url("${u}"); }`
                    : `.bbgl-shine-bloom[data-bloom="${key}"] > i:nth-child(${i - K + 1}) { background-image: url("${u}"); }`).join('\n') + '\n' +
                (SHINE[kind].flare ? flareCSS(key, kind, img, st.ar, scope) : '') +
                (SHINE[kind].halo ? `.bbgl-shine-bloom[data-bloom="${key}"] { inset: ${+(-SHINE[kind].halo.pad / st.ar * 100).toFixed(3)}% ${+(-SHINE[kind].halo.pad * 100).toFixed(3)}%; }\n` : '') +
                (SHINE[kind].glow ? goldGlowCSS(key, st.ar, scope, kind) : ''));
            style.textContent = [...shineRules.values()].join('');
        };
        sized();
    }
    // R5 gold's bar name glow (goldGlowHTML()): a blurred gold halo behind the letters, seen only through a
    // soft band that rides the baked light's sweep (goldFrames(): band centre per phase, along GOLD_SHINE.axis),
    // so the name glows only where the light is. The band window is a square 3 box-widths across, centred on
    // the box, masked to a strip across the axis and moved along it; the halo inside moves back by the same
    // amount, so it stays on the letters. Its path depends on the box's proportions, so its keyframes are made
    // per key at bake time (ar = height / width). GOLD_GLOW is with the other constants, before RANK_EMBLEM_CSS.
    let goldGlowSerial = 0;
    function goldGlowCSS(key, ar, scope, kind) {
        const o = SHINE[kind], G = GOLD_GLOW, [ux, uy] = GOLD_SHINE.axis, f = v => +v.toFixed(3);
        const id = ++goldGlowSerial, span = Math.abs(ux) + Math.abs(uy) * ar, sigma = o.band * span, L = 3 * (Math.abs(ux) + Math.abs(uy));
        const angle = f(Math.atan2(ux, -uy) * 180 / Math.PI), at = d => f(50 + d / L * 100);
        const mask = `linear-gradient(${angle}deg, transparent ${at(-G.fade * sigma)}%, #000 ${at(-G.core * sigma)}%, #000 ${at(G.core * sigma)}%, transparent ${at(G.fade * sigma)}%)`;
        const D = [...Array(G.samples + 1).keys()].map(j => {
            const p = goldSweepPath(j / G.samples), pos = p <= 1 ? p : 2 - p, m = p <= 1 ? o.band * 1.25 : o.band * GOLD_SHINE.back.band * GOLD_SHINE.back.margin;
            return (-m + (1 + 2 * m) * pos - .5) * span;
        });
        const frames = (name, fn) => `@keyframes ${name} {\n` + D.map((d, j) => `${f(j / G.samples * 100)}% { transform: ${fn(d)}; }`).join('\n') + '\n}\n';
        const run = name => `animation: ${name} ${GOLD_SHINE.dur}s linear var(--bbgl-titles-animation-delay, 0ms) infinite;`;
        const sel = `[data-gold-glow="${key}"]`;
        return `${sel} .bbgl-gg-band { top: ${f(-(3 - ar) / 2 / ar * 100)}%; height: ${f(300 / ar)}%; -webkit-mask: ${mask}; mask: ${mask}; ${run(`bbgl-gg-${id}-w`)} }\n` +
            `${sel} .bbgl-gg-in { top: ${f((3 - ar) / 2 / 3 * 100)}%; height: ${f(ar / 3 * 100)}%; ${run(`bbgl-gg-${id}-i`)} }\n` +
            `@media (prefers-reduced-motion: no-preference) { ${scope} .bbgl-gold-glow${sel} { opacity: 1; } }\n` +
            frames(`bbgl-gg-${id}-w`, d => `translate(${f(d * ux / 3 * 100)}%, ${f(d * uy / 3 * 100)}%)`) +
            frames(`bbgl-gg-${id}-i`, d => `translate(${f(-d * ux * 100)}%, ${f(-d * uy / ar * 100)}%)`);
    }
    function goldGlowHTML(name, kind = 'goldtext') {
        return `<span class="bbgl-gold-glow" data-gold-glow="${kind}:${name}" aria-hidden="true"><span class="bbgl-gg-band"><span class="bbgl-gg-in"><s><u></u></s></span></span></span>`;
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
    // Fully Bricked's art (DIAMOND): per key, the lit image for each lamp side and the two spark sets, baked
    // once at the image's own size (static layers, so the browser's scaling is steady) and published as
    // custom properties on [data-dia]. Until then the layers are transparent and the lamps still sweep.
    const HUE_STEPS = 1024;
    const HUE_TABLE = [0, 1, 2].map(c => Float32Array.from({ length: HUE_STEPS }, (_, k) => .5 + .5 * Math.cos(2 * Math.PI * (k / HUE_STEPS - c / 3))));
    const diamondState = new Map(), diamondRules = new Map();
    let diamondSerial = 0;
    function ensureDiamond(key, mode, name) {
        if (diamondState.has(key)) return;
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = plaqueArtSrc(name);
        diamondState.set(key, img);
        img.decode().then(() => bakeDiamond(key, mode, img), () => diamondState.delete(key));
    }
    // One step per idle slot (setup, each light, its glow, sparks), so no single task runs long. Images come
    // out in order: the lit image per light, the glow per light, then the two spark sets.
    function bakeDiamond(key, mode, img) {
        const o = mode === 'text' ? DIAMOND.textShade : DIAMOND.card;
        const w = img.naturalWidth, h = img.naturalHeight, nl = o.lights.length;
        const steps = [() => diamondSetup(img, w, h, mode === 'text' ? DIAMOND.text : { x: 0, y: 0, w: 160, h: 94 })];
        o.lights.forEach(L => steps.push(base => diamondLit(base, o, L)));
        o.lights.forEach((L, k) => steps.push(base => diamondGlow(base, out[k], o)));
        steps.push(base => diamondSparks(base, o));
        const out = [];
        let base = null;
        const idle = fn => setTimeout(() => typeof requestIdleCallback === 'function' ? requestIdleCallback(fn, { timeout: 300 }) : fn(), 16);
        const run = () => {
            const step = steps.shift();
            if (!base) base = step();
            else { const r = step(base); if (Array.isArray(r)) out.push(...r); else out.push(r); }
            if (steps.length) return idle(run);
            const c = document.createElement('canvas');
            c.width = w;
            c.height = h;
            const ctx = c.getContext('2d');
            Promise.all(out.map(px => {
                ctx.putImageData(new ImageData(px, w, h), 0, 0);
                return new Promise(res => c.toBlob(res, 'image/png'));
            })).then(blobs => blobs.every(Boolean) ? shineURLs(blobs) : null).then(urls => {
                if (!urls || !urls.every(Boolean)) return;
                const l = urls[0], r = urls[nl - 1], gl = urls[nl], gr = urls[2 * nl - 1];
                const [a, b] = urls.slice(-2);
                const sel = `[data-dia="${key}"]`;
                diamondRules.set(key, `${sel} { --dia-l: url("${l}"); --dia-r: url("${r}"); --dia-gl: url("${gl}"); --dia-gr: url("${gr}"); --dia-a: url("${a}"); --dia-b: url("${b}"); }\n` +
                    `@media (prefers-reduced-motion: no-preference) { :is(#bbgl-panel:not(.bbgl-no-animations), .bbgl-level-title-tooltip) .bbgl-dia${sel} { opacity: 1; } }\n`);
                let style = document.getElementById('bbgl-rank-diamond');
                if (!style) {
                    style = document.createElement('style');
                    style.id = 'bbgl-rank-diamond';
                    (document.head || document.documentElement).appendChild(style);
                }
                style.textContent = [...diamondRules.values()].join('');
            });
        };
        idle(run);
    }
    // rect: the plate region the image shows (plate units), so the colour pattern and the relief's scale match
    // between the emblem and the bar lettering.
    function diamondSetup(img, w, h, rect) {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, w, h);
        const src = ctx.getImageData(0, 0, w, h).data, DS = DIAMOND.shade, n = w * h;
        const R = new Float32Array(n), G = new Float32Array(n), B = new Float32Array(n), relief = new Float32Array(n);
        const alpha = new Uint8ClampedArray(n), metal = new Float32Array(n), hue = new Uint16Array(n);
        eachRow(h, y => { for (let i = y * w, j = i * 4, e = i + w; i < e; i++, j += 4) {
            const r = src[j] / 255, g = src[j + 1] / 255, b = src[j + 2] / 255;
            R[i] = r; G[i] = g; B[i] = b;
            relief[i] = .2126 * r + .7152 * g + .0722 * b;
            alpha[i] = src[j + 3];
            metal[i] = smooth(.18, .5, relief[i]);
        } });
        const pw = w / rect.w * 160, surf = blurSeparable(relief, w, h, DS.blur * pw, DS.blur * pw);
        const nx = new Float32Array(n), ny = new Float32Array(n), nz = new Float32Array(n), ss = DS.surfaceScale * pw / 500;
        eachRow(h, y => {
            const ym = (y > 0 ? y - 1 : 0) * w, y0 = y * w, yp = (y < h - 1 ? y + 1 : y) * w;
            for (let x = 0; x < w; x++) {
                const xm = x > 0 ? x - 1 : 0, xp = x < w - 1 ? x + 1 : x;
                const gx = surf[ym + xp] + 2 * surf[y0 + xp] + surf[yp + xp] - surf[ym + xm] - 2 * surf[y0 + xm] - surf[yp + xm];
                const gy = surf[yp + xm] + 2 * surf[yp + x] + surf[yp + xp] - surf[ym + xm] - 2 * surf[ym + x] - surf[ym + xp];
                const ax = -ss * .25 * gx, ay = -ss * .25 * gy, il = 1 / Math.sqrt(ax * ax + ay * ay + 1), i = y0 + x;
                nx[i] = ax * il; ny[i] = ay * il; nz[i] = il;
                const hv = DS.hue0 + DS.hueN * (nx[i] + ny[i]) + .35 * (rect.x + x / w * rect.w) / 160 + .25 * (rect.y + y / h * rect.h) / 94;
                hue[i] = ((hv - Math.floor(hv)) * HUE_STEPS) | 0;
            }
        });
        return { w, h, n, R, G, B, relief, alpha, metal, hue, nx, ny, nz };
    }
    function diamondLit(base, o, [lx0, ly0]) {
        const { w, h, n, R, G, B, relief, alpha, metal, hue, nx, ny, nz } = base, DS = DIAMOND.shade;
        const il = 1 / Math.sqrt(lx0 * lx0 + ly0 * ly0 + o.z * o.z), lx = lx0 * il, ly = ly0 * il, lz = o.z * il;
        const hz0 = lz + 1, ih = 1 / Math.sqrt(lx * lx + ly * ly + hz0 * hz0), hx = lx * ih, hy = ly * ih, hz = hz0 * ih;
        const PS = powTable(o.exp), [H0, H1, H2] = HUE_TABLE, pa = DS.pastel, knee = DS.knee;
        const px = new Uint8ClampedArray(n * 4);
        eachRow(h, y => { for (let i = y * w, e = i + w; i < e; i++) {
            const a = alpha[i];
            if (!a) continue;
            const Nx = nx[i], Ny = ny[i], Nz = nz[i], m = metal[i], lum = relief[i];
            const nl = Nx * lx + Ny * ly + Nz * lz, nh = Nx * hx + Ny * hy + Nz * hz;
            const diff = nl > 0 ? nl : 0;
            const spec = nh > 0 ? PS[nh >= 1 ? POW_STEPS : nh * POW_STEPS + .5 | 0] : 0;
            // The tint is divided by its own luminance, so it shifts hue without adding brightness.
            const hk = hue[i];
            let pr = 1 - pa + pa * H0[hk], pg = 1 - pa + pa * H1[hk], pb = 1 - pa + pa * H2[hk];
            const pl = 1 / (.2126 * pr + .7152 * pg + .0722 * pb);
            pr *= pl; pg *= pl; pb *= pl;
            const ta = m * o.tint + (1 - m) * o.brickTint, pop = 1 + o.pop * m + .5 * (1 - m);
            const lift = o.gain * m * (.35 + .65 * diff + .9 * spec) + o.brickGain * (1 - m) * diff;
            // The light is white: a white glow on the metal (glow over the lit side, white at facets facing
            // the lamp), only faintly tinted. The colour comes from the metal's own boosted saturation and
            // iridescent tint, so the light reveals the colour rather than carrying it.
            const ws = m * (o.white * spec + o.glow * (.5 + .5 * diff)) + (1 - m) * o.brickWhite * (.5 + .5 * diff);
            // shift: on metal, the boosted colour is turned toward the iridescent hue at this pixel, keeping its
            // strength (at least minChroma), so the facets show the whole spectrum instead of the metal's own
            // pink amplified.
            const k = o.shift * m, cr0 = (R[i] - lum) * pop, cg0 = (G[i] - lum) * pop, cb0 = (B[i] - lum) * pop;
            const M = Math.max(Math.sqrt(cr0 * cr0 + cg0 * cg0 + cb0 * cb0), o.minChroma * m);
            const tr = pr - 1, tg = pg - 1, tb = pb - 1, tk = M / (Math.sqrt(tr * tr + tg * tg + tb * tb) || 1);
            const ch = (c0, tc, t) => { const v = lum + (1 - k) * c0 + k * tc * tk; return (v > 0 ? v : 0) * (1 + lift) * (1 - ta + ta * t) + ws * (.8 + .2 * t); };
            let r = ch(cr0, tr, pr), g = ch(cg0, tg, pg), b = ch(cb0, tb, pb);
            // pink: pinks and magentas (red and blue both clearly over green) lose `sat` of their colour and
            // `dim` of their brightness, so they stop outshining the other hues.
            const pk = o.pink, pw = smooth(.03, .16, Math.min(r, b * 1.15) - g);
            if (pw > 0) {
                const pl2 = .2126 * r + .7152 * g + .0722 * b, ks = pk.sat * pw, kd = 1 - pk.dim * pw;
                r = (r + (pl2 - r) * ks) * kd; g = (g + (pl2 - g) * ks) * kd; b = (b + (pl2 - b) * ks) * kd;
            }
            // Eased toward full on the brightest channel, all three scaled alike, so highlights keep their colour.
            const mx = r > g ? (r > b ? r : b) : (g > b ? g : b);
            if (mx > knee) { const k = metalShoulder(Math.min(2, mx), knee) / mx; r *= k; g *= k; b *= k; }
            const j = i * 4;
            px[j] = r * 255 + .5; px[j + 1] = g * 255 + .5; px[j + 2] = b * 255 + .5;
            px[j + 3] = a;
        } });
        return px;
    }
    // The glow around whatever a light touches: the lit image's bright pixels (from `glowFrom` brightness up,
    // weighted toward metal) blurred by shade.bloomR of the width, in their own colour eased a little toward
    // white, at `bloom` strength. Not cut to the art, so it spills past the edges.
    function diamondGlow(base, lit, o) {
        const { w, h, n, metal } = base;
        const cr = new Float32Array(n), cg = new Float32Array(n), cb = new Float32Array(n), ca = new Float32Array(n);
        eachRow(h, y => { for (let i = y * w, j = i * 4, e = i + w; i < e; i++, j += 4) {
            const a = lit[j + 3] / 255;
            if (!a) continue;
            const r = lit[j] / 255, g = lit[j + 1] / 255, b = lit[j + 2] / 255;
            const k = smooth(o.glowFrom, 1, .2126 * r + .7152 * g + .0722 * b) * a * (.35 + .65 * metal[i]);
            cr[i] = r * k; cg[i] = g * k; cb[i] = b * k; ca[i] = k;
        } });
        const s = DIAMOND.shade.bloomR * w;
        const [br, bg, bb, ba] = [cr, cg, cb, ca].map(c => blurSeparable(c, w, h, s, s));
        const px = new Uint8ClampedArray(n * 4);
        for (let i = 0, j = 0; i < n; i++, j += 4) {
            const a = ba[i];
            if (a < .002) continue;
            const ia = 1 / a;
            px[j] = 255 * (.7 * br[i] * ia + .3); px[j + 1] = 255 * (.7 * bg[i] * ia + .3); px[j + 2] = 255 * (.7 * bb[i] * ia + .3);
            px[j + 3] = 255 * Math.min(1, a * o.bloom);
        }
        return px;
    }
    // Two spark sets (alternate seeds), transparent outside the stars and cut to the art's alpha.
    function diamondSparks(base, o) {
        const { w, h, n, relief, alpha, hue, R, G, B } = base, pr = o.peak, [H0, H1, H2] = HUE_TABLE;
        // gemOnly: just the diamonds, which are near-white (little spread between channels), not the tinted metal.
        const ok = i => alpha[i] > 230 && (!o.gemOnly || Math.max(R[i], G[i], B[i]) - Math.min(R[i], G[i], B[i]) < .14);
        const vals = [];
        for (let i = 0; i < n; i++) if (ok(i)) vals.push(relief[i]);
        vals.sort((a, b) => a - b);
        const floor = vals.length ? vals[Math.floor(vals.length * DIAMOND.shade.quantile)] : 1;
        const cand = [];
        for (let y = pr; y < h - pr; y++) for (let x = pr; x < w - pr; x++) {
            const i = y * w + x, r = relief[i];
            if (!ok(i) || r < floor) continue;
            let peak = true;
            for (let v = -pr; v <= pr && peak; v++) for (let u = -pr; u <= pr; u++) {
                if ((u || v) && relief[i + v * w + u] >= r && (v < 0 || (v === 0 && u < 0) || relief[i + v * w + u] > r)) { peak = false; break; }
            }
            if (peak) cand.push(i);
        }
        let st = 0x9e3779b9;
        const rnd = () => (st = (Math.imul(st, 1664525) + 1013904223) >>> 0) / 4294967296;
        for (let j = cand.length - 1; j > 0; j--) { const t = Math.floor(rnd() * (j + 1)); [cand[j], cand[t]] = [cand[t], cand[j]]; }
        // rt: ray half-thickness, scaled with the star so the rays survive the art being shown smaller than baked.
        const s = Math.max(1.2, o.size * w), reach = Math.ceil(s * 6), rt = Math.max(1, s * .2);
        return [0, 1].map(set => {
            const acc = new Float32Array(n), px = new Uint8ClampedArray(n * 4);
            cand.slice(0, o.sparks).forEach((i, k) => {
                if (k % 2 !== set) return;
                const cx = i % w, cy = (i / w) | 0, amp = .85 + .15 * rnd();
                for (let v = -reach; v <= reach; v++) for (let u = -reach; u <= reach; u++) {
                    const x = cx + u, y = cy + v;
                    if (x < 0 || y < 0 || x >= w || y >= h) continue;
                    const au = Math.abs(u), av = Math.abs(v);
                    // A small, hard core with a long horizontal flare, a vertical ray half as long, and shorter diagonals.
                    let f = Math.exp(-(u * u + v * v) / (s * s) * 3);
                    if (av < rt) f = Math.max(f, Math.exp(-au / (s * 2.6)) * (1 - av / rt));
                    if (au < rt) f = Math.max(f, Math.exp(-av / (s * 1.3)) * (1 - au / rt));
                    if (Math.abs(au - av) < rt * .7) f = Math.max(f, Math.exp(-au * 1.414 / (s * .8)) * .5 * (1 - Math.abs(au - av) / (rt * .7)));
                    const q = y * w + x;
                    acc[q] = 1 - (1 - acc[q]) * (1 - Math.min(1, f * amp * 1.3));
                }
            });
            for (let i = 0; i < n; i++) {
                if (acc[i] < .004 || !alpha[i]) continue;
                const hk = hue[i], j = i * 4;
                px[j] = 255 * (.8 + .2 * H0[hk]); px[j + 1] = 255 * (.8 + .2 * H1[hk]); px[j + 2] = 255 * (.8 + .2 * H2[hk]);
                px[j + 3] = acc[i] * alpha[i];
            }
            return px;
        });
    }
    // Card markup: `back` (beams, under the emblem image) and `front` (spot windows and lamps, over it).
    function diamondPlaqueHTML(name) {
        const key = `card:${name}`;
        ensureDiamond(key, 'card', name);
        const id = ++diamondSerial, k = DIAMOND.lampScale, n = v => +(v * k).toFixed(2), sides = ['left', 'right'];
        const beams = sides.map(s => `<span class="bbgl-dia-beam is-${s}"><svg viewBox="0 -20 80 40" preserveAspectRatio="none"><defs>` +
            `<linearGradient id="bbgl-dia-beam-${id}-${s}"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".55" stop-color="#e6dcff" stop-opacity=".3"/><stop offset="1" stop-color="#cfe6ff" stop-opacity="0"/></linearGradient>` +
            `</defs><polygon points="0,-1.2 78,-19 78,19 0,1.2" fill="url(#bbgl-dia-beam-${id}-${s})"/></svg></span>`).join('');
        // The light bar (DIAMOND.bar): a chrome rail across the emblem's clipped bottom point, the lamps on
        // short stems and mounts at its ends.
        const B = DIAMOND.bar, by = B.y - B.h / 2, r = B.h / 2;
        const bases = '<svg viewBox="0 0 160 94" preserveAspectRatio="none" overflow="visible"><defs>' +
            `<linearGradient id="bbgl-dia-metal-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4e55"/><stop offset=".35" stop-color="#26292e"/><stop offset="1" stop-color="#101113"/></linearGradient>` +
            `<linearGradient id="bbgl-dia-bar-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a7079"/><stop offset=".18" stop-color="#3b3f45"/><stop offset=".55" stop-color="#1d1f23"/><stop offset="1" stop-color="#0d0e10"/></linearGradient></defs>` +
            `<rect x="${B.x0}" y="${by}" width="${B.x1 - B.x0}" height="${B.h}" rx="${r}" fill="#050506" opacity=".55" transform="translate(.3 .9)"/>` +
            `<rect x="${B.x0}" y="${by}" width="${B.x1 - B.x0}" height="${B.h}" rx="${r}" fill="url(#bbgl-dia-bar-${id})" stroke="#08090a" stroke-width=".35"/>` +
            `<rect x="${B.x0 + r}" y="${by + .55}" width="${B.x1 - B.x0 - 2 * r}" height=".5" rx=".25" fill="#a9b0ba" opacity=".45"/>` +
            sides.map(s => { const [x, y] = DIAMOND.lamps[s]; return `<rect x="${x - n(.5)}" y="${y + n(.6)}" width="${n(1)}" height="${by - y - n(.6)}" fill="#24272b"/>` +
                `<rect x="${x - n(1.6)}" y="${by - n(1)}" width="${n(3.2)}" height="${n(1.2)}" rx="${n(.4)}" fill="url(#bbgl-dia-metal-${id})" stroke="#08090a" stroke-width=".25"/>`; }).join('') + '</svg>';
        const heads = sides.map(s => `<span class="bbgl-dia-head is-${s}"><svg viewBox="-8 -5 26 10" preserveAspectRatio="none"><defs>` +
            `<linearGradient id="bbgl-dia-hm-${id}-${s}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4e55"/><stop offset=".35" stop-color="#26292e"/><stop offset="1" stop-color="#101113"/></linearGradient>` +
            `<radialGradient id="bbgl-dia-glow-${id}-${s}"><stop offset="0" stop-color="#f4f0ff" stop-opacity=".7"/><stop offset="1" stop-color="#eef7ff" stop-opacity="0"/></radialGradient></defs>` +
            `<rect x="${-n(4)}" y="${-n(2.1)}" width="${n(11)}" height="${n(4.2)}" rx="${n(2.1)}" fill="url(#bbgl-dia-hm-${id}-${s})" stroke="#08090a" stroke-width=".3"/>` +
            `<rect x="${-n(1.5)}" y="${-n(2.1)}" width="${n(.5)}" height="${n(4.2)}" fill="#08090a" opacity=".55"/>` +
            `<ellipse cx="${n(6.6)}" cy="0" rx="${n(.9)}" ry="${n(1.8)}" fill="#eef7ff"/>` +
            `<circle cx="${n(7)}" cy="0" r="${n(2.6)}" fill="url(#bbgl-dia-glow-${id}-${s})"/></svg></span>`).join('');
        const win = s => `<span class="bbgl-dia-win is-${s}"><span class="bbgl-dia-lit"><b></b></span><span class="bbgl-dia-sp"><span class="bbgl-dia-lit"><i></i><i class="is-b"></i></span></span></span>`;
        return {
            back: `<span class="bbgl-dia-beams" aria-hidden="true">${beams}</span>`,
            front: `<span class="bbgl-dia" data-dia="${key}" aria-hidden="true">${win('left')}${win('right')}</span>` +
                `<span class="bbgl-dia-lamps" aria-hidden="true">${bases}${heads}</span>`
        };
    }
    // Bar lettering markup: the same spot windows as the card, inside the lettering's box, plus a second set
    // behind the lettering (is-glow) holding a blurred white and colour halo, so the text glows only where
    // lit. The blur sits outside the letter mask, so the halo spreads past the letters.
    function diamondTextHTML(name) {
        const key = `text:${name}`;
        ensureDiamond(key, 'text', name);
        const win = s => `<span class="bbgl-dia-win is-${s}"><span class="bbgl-dia-lit"><b></b></span><span class="bbgl-dia-sp"><span class="bbgl-dia-lit"><i></i><i class="is-b"></i></span></span></span>`;
        const glow = s => `<span class="bbgl-dia-win is-${s}"><span class="bbgl-dia-lit"><s class="is-white"><u></u></s><s class="is-color"><u></u></s></span></span>`;
        return `<span class="bbgl-dia is-text is-glow" data-dia="${key}" aria-hidden="true">${glow('left')}${glow('right')}</span>` +
            `<span class="bbgl-dia is-text" data-dia="${key}" aria-hidden="true">${win('left')}${win('right')}</span>`;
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

    // ─── Plaque title canvas baking against the real drape image ────────────
    // Renders the fitted, bent title text onto an overlay canvas on .bbgl-title-card-sign-face using the
    // actual drape-*.webp pixels for per-pixel fold displacement, weave knock-out, alpha clipping around
    // tears/holes, and fabric-matched lighting & material shading. The DOM text stays in place (hidden
    // once baked) for layout measurement, tooltips, and fallback if a drape image can't be read.
    // Seeded value noise (roughly 0-1) for the grime and the paint.
    const plqHash = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
    const plqNoise = (x, y, s) => {
        const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
        const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
        const a = plqHash(ix, iy, s), b = plqHash(ix + 1, iy, s), c = plqHash(ix, iy + 1, s), d = plqHash(ix + 1, iy + 1, s);
        return (a + (b - a) * ux) * (1 - uy) + (c + (d - c) * ux) * uy;
    };
    const plqFbm = (x, y, s, oct = 4) => {
        let v = 0, amp = .5, tot = 0;
        for (let o = 0; o < oct; o++) { v += plqNoise(x, y, s + o * 17) * amp; tot += amp; x *= 2.03; y *= 2.03; amp *= .5; }
        return v / tot;
    };

    // Dirt over the board and cloth: drawn once per kind and amount into a small transparent texture,
    // layered over the art and masked to its alpha. Each kind returns layers [r, g, b, a] for a pixel at
    // (u, v) across the art (x, y in texture px), composited bottom to top.
    const PLAQUE_GRIME = {
        board: {
            w: 480, h: 240,
            // Grime packed into the edges and corners, streaked along the grain, with a few hand smudges and specks.
            px: (u, v, x, y) => {
                const d = Math.min(u * 2, (1 - u) * 2, v, 1 - v);
                const blot = plqFbm(u * 6, v * 3, 3);
                const streak = plqFbm(u * 2.5, v * 34, 5, 3);
                // Hard-edged spots carry most of it, so it reads as patchy rather than an even darkening.
                const spots = smooth(.6, .66, plqFbm(u * 14, v * 7, 23)) * (.6 + .4 * plqNoise(u * 60, v * 30, 29));
                let a = .4 * (1 - smooth(0, .3, d)) * (.5 + blot) + .2 * smooth(.5, .7, blot) + .2 * smooth(.5, .68, streak) + .75 * spots;
                for (const [cx, cy, r] of [[.2, .72, .07], [.8, .28, .05], [.64, .84, .06], [.08, .2, .05]]) {
                    const dd = ((u - cx) * 2) ** 2 + (v - cy) ** 2;
                    a += .3 * Math.exp(-dd / (r * r)) * (.5 + plqNoise(u * 40, v * 20, 7));
                }
                const layers = [[54, 40, 26, Math.min(.72, a * .55)]];
                if (plqHash(x, y, 9) > .9965) layers.push([30, 22, 14, .55]);
                return layers;
            }
        },
        // The board's dirt, shifted so the emblem doesn't repeat the board's spots.
        emblem: {
            w: 480, h: 248,
            px: (u, v, x, y) => PLAQUE_GRIME.board.px((u + .37) % 1, (v + .21) % 1, x + 97, y + 53)
        },
        // Warehouse-floor dust on the canvas: grey-brown, settled toward the hem, scuffed in patches.
        dust: {
            w: 456, h: 190,
            px: (u, v, x, y) => {
                const layers = [[118, 108, 92, .12 + .14 * plqFbm(u * 4, v * 2, 81)]];
                layers.push([92, 82, 68, .45 * smooth(.58, .66, plqFbm(u * 10, v * 4, 83)) * (.5 + .5 * plqNoise(u * 60, v * 25, 85))]);
                layers.push([70, 62, 52, smooth(.45, 1, v) * (.25 + .35 * plqFbm(u * 8, v * 5, 87))]);
                if (plqHash(x, y, 89) > .998) layers.push([50, 44, 38, .4]);
                return layers;
            }
        },
        cloth: {
            w: 456, h: 190,
            // Dingy yellowing all over, water stains with tide-line rims, dirt worked into the hem, specks.
            px: (u, v, x, y) => {
                const layers = [[124, 98, 54, .1 + .12 * plqFbm(u * 4, v * 2, 11)]];
                let stain = 0;
                for (const [cx, cy, r] of [[.3, .36, .09], [.71, .56, .075], [.56, .19, .05], [.16, .62, .06], [.86, .3, .045], [.44, .66, .04], [.8, .76, .05], [.1, .25, .035]]) {
                    const rr = r * (.8 + .4 * plqFbm(u * 9, v * 9, 21 + cx * 10, 3));
                    const d = Math.hypot((u - cx) * 2.4, v - cy) / rr;
                    stain += (d < 1 ? .07 * (.6 + .4 * d) : 0) + .26 * Math.exp(-(((d - 1) / .07) ** 2));
                }
                layers.push([112, 80, 38, Math.min(.4, stain)]);
                layers.push([78, 60, 38, .4 * smooth(.6, .67, plqFbm(u * 12, v * 5, 37)) * (.6 + .4 * plqNoise(u * 70, v * 30, 39))]);
                layers.push([60, 48, 34, smooth(.5, 1, v) * (.18 + .32 * plqFbm(u * 7, v * 5, 13))]);
                if (plqHash(x, y, 19) > .998) layers.push([40, 32, 24, .45]);
                return layers;
            }
        }
    };
    const plaqueGrimeUrls = new Map();
    function plaqueGrimeUrl(kind, amt) {
        const key = `${kind}|${amt}`;
        if (plaqueGrimeUrls.has(key)) return plaqueGrimeUrls.get(key);
        const g = PLAQUE_GRIME[kind];
        const c = document.createElement('canvas');
        c.width = g.w; c.height = g.h;
        const ctx = c.getContext('2d');
        const img = ctx.createImageData(g.w, g.h), d = img.data;
        for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
            let r = 0, gg = 0, b = 0, a = 0;
            for (const [lr, lg, lb, la0] of g.px((x + .5) / g.w, (y + .5) / g.h, x, y)) {
                const la = Math.max(0, Math.min(1, la0 * amt));
                const na = la + a * (1 - la);
                if (na <= 0) continue;
                r = (lr * la + r * a * (1 - la)) / na;
                gg = (lg * la + gg * a * (1 - la)) / na;
                b = (lb * la + b * a * (1 - la)) / na;
                a = na;
            }
            const j = (y * g.w + x) * 4;
            d[j] = r; d[j + 1] = gg; d[j + 2] = b; d[j + 3] = Math.round(a * 255);
        }
        ctx.putImageData(img, 0, 0);
        const url = `url("${c.toDataURL()}")`;
        plaqueGrimeUrls.set(key, url);
        return url;
    }
    // The doubled class outranks plaqueRules' image rules for the same step.
    // Board corner caps (step key `corners`), drawn for the top-left corner and rotated for the others.
    // tin: a plain low-profile sheet-metal triangle.
    const PLAQUE_CORNER_SIZE = '13%';
    const PLAQUE_CORNER_SIZES = { riveted: '13.7%', filigree: '13.7%', filigreePlum: '13.7%' };
    // Step key casing: a thin steel band round the board's edge in the caps' finish, under the caps.
    // Stretched over the board, so its strokes don't scale (fixed px whatever the card's size).
    // casing true is the standard band; 'wide' a little heavier (step 23).
    const PLAQUE_CASING_W = { true: 5, wide: 6.6 };
    const plaqueCasing = kind => {
        const sw = PLAQUE_CASING_W[kind] || PLAQUE_CASING_W.true, o = sw / 2 + .1, n = sw + .4;
        return `url("data:image/svg+xml,${(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 540 522' preserveAspectRatio='none'>` +
            `<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#a3a8b0'/><stop offset='.5' stop-color='#737881'/><stop offset='1' stop-color='#3c3f45'/></linearGradient></defs>` +
            `<rect x='${o}' y='${o}' width='${540 - 2 * o}' height='${522 - 2 * o}' rx='${11 - o}' fill='none' stroke='url(#g)' stroke-width='${sw}' vector-effect='non-scaling-stroke'/>` +
            `<rect x='1' y='1' width='538' height='520' rx='10' fill='none' stroke='#26282c' stroke-width='1' vector-effect='non-scaling-stroke'/>` +
            `<rect x='${n}' y='${n}' width='${540 - 2 * n}' height='${522 - 2 * n}' rx='${Math.max(3, 11.4 - n)}' fill='none' stroke='rgba(0,0,0,.35)' stroke-width='1' vector-effect='non-scaling-stroke'/>` +
            `<path d='M10 ${(o + .4).toFixed(1)}H530' stroke='rgba(225,232,242,.55)' stroke-width='.8' vector-effect='non-scaling-stroke'/>` +
            `</svg>`).replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E')}")`;
    };
    // Step key inlay: a hairline set into the wood just inside the casing (or the board's edge without
    // one), following its corners. Stays on once added; later steps retint it by naming another entry.
    // Each entry is its layers, bottom first: [inset offset, stroke, width px]. channel: an empty routed
    // groove (dark floor, the far wall catching light), waiting for a neon tube; purple: enamel filled.
    const PLAQUE_INLAY = {
        channel: [[.33, 'rgba(0,0,0,.5)', 1.9], [0, 'rgba(16,7,4,.88)', 1], [-.45, 'rgba(0,0,0,.3)', .45], [.62, 'rgba(255,228,196,.37)', .38]],
        // tube: the channel with the reflective cord (step 24's piping) laid in it, unlit.
        tube: [[.33, 'rgba(0,0,0,.5)', 1.9], [0, 'rgba(16,7,4,.88)', 1], [-.45, 'rgba(0,0,0,.3)', .45], [.62, 'rgba(255,228,196,.37)', .38], [0, '#5f5878', .95], [0, '#b0a8c8', .6], [0, 'rgba(255,255,255,.75)', .22]],
        // neon: the tube lit lilac-white, a soft glow spilling over the channel's edges.
        neon: [[.33, 'rgba(0,0,0,.5)', 1.9], [0, 'rgba(16,7,4,.88)', 1], [0, 'rgba(214,170,255,.13)', 4.2], [0, 'rgba(214,170,255,.24)', 2.4], [0, '#c9b2ec', .95], [0, '#efe4ff', .6], [0, '#ffffff', .22]],
        purple: [[.2, 'rgba(20,4,36,.7)', 1.4], [0, '#5a1a9a', .8], [-.2, 'rgba(200,160,240,.45)', .3]]
    };
    const plaqueInlay = (kind, casing) => {
        // The casing's stroke is fixed px but this inset is in board units (~.34 px each on the card).
        const n = (casing ? (PLAQUE_CASING_W[casing] || PLAQUE_CASING_W.true) * 1.8 : 0) + 4.5;
        const r = (d, stroke, sw) => `<rect x='${n + d}' y='${n + d}' width='${540 - 2 * (n + d)}' height='${522 - 2 * (n + d)}' rx='${Math.max(2, 9 - n * .4)}' fill='none' stroke='${stroke}' stroke-width='${sw}' vector-effect='non-scaling-stroke'/>`;
        return `url("data:image/svg+xml,${(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 540 522' preserveAspectRatio='none'>` +
            (PLAQUE_INLAY[kind] || PLAQUE_INLAY.channel).map(l => r(...l)).join('') +
            `</svg>`).replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E')}")`;
    };
    const PLAQUE_CORNERS = {
        tin: `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b9b6ae"/><stop offset="1" stop-color="#7d7a73"/></linearGradient></defs>` +
            `<path d="M0 0H30L0 30Z" fill="rgba(0,0,0,.3)" transform="translate(.8 1)"/>` +
            `<path d="M0 0H30L0 30Z" fill="url(#g)" stroke="#55524c" stroke-width=".8"/>`,
        // brushed: the same low profile in brushed steel, a fine grain across it and a lit bevel on the cut edge.
        brushed: `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2e4e7"/><stop offset=".5" stop-color="#a9adb3"/><stop offset="1" stop-color="#6f737a"/></linearGradient>` +
            `<clipPath id="c"><path d="M0 0H30L0 30Z"/></clipPath></defs>` +
            `<path d="M0 0H30L0 30Z" fill="rgba(0,0,0,.32)" transform="translate(.8 1)"/>` +
            `<path d="M0 0H30L0 30Z" fill="url(#g)"/>` +
            `<g clip-path="url(#c)" stroke-width=".3">` +
            Array.from({ length: 22 }, (_, i) => `<path d="M${-2 + i * 1.5} 0L0 ${-2 + i * 1.5}" stroke="${i % 3 ? 'rgba(255,255,255,.22)' : 'rgba(0,0,0,.14)'}"/>`).join('') + `</g>` +
            `<path d="M29 1L1 29" stroke="rgba(255,255,255,.75)" stroke-width=".9"/>` +
            `<path d="M0 0H30L0 30Z" fill="none" stroke="#4a4d53" stroke-width=".7"/>`,
        // rusty: dark, dull iron with rust blooming from the corner and along the edges, and a dim bevel.
        rusty: `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6e6a64"/><stop offset=".55" stop-color="#4a4743"/><stop offset="1" stop-color="#2f2d2a"/></linearGradient>` +
            `<radialGradient id="r" cx="0" cy="0" r="1"><stop offset="0" stop-color="#7a3d17" stop-opacity=".85"/><stop offset=".45" stop-color="#8f4f22" stop-opacity=".5"/><stop offset="1" stop-color="#8f4f22" stop-opacity="0"/></radialGradient>` +
            `<clipPath id="c"><path d="M0 0H30L0 30Z"/></clipPath></defs>` +
            `<path d="M0 0H30L0 30Z" fill="rgba(0,0,0,.36)" transform="translate(.8 1)"/>` +
            `<path d="M0 0H30L0 30Z" fill="url(#g)"/>` +
            `<g clip-path="url(#c)">` +
            `<circle cx="0" cy="0" r="16" fill="url(#r)"/>` +
            [[22, 3, 2.6, .55], [25, 2.2, 1.6, .7], [4, 21, 2.4, .6], [3, 25.5, 1.5, .7], [13, 9, 1.4, .45], [9, 15, 1, .5], [17, 5, .9, .5]]
                .map(([x, y, r, o]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .75}" fill="#8a4a1e" opacity="${o}"/>`).join('') +
            `<path d="M28 1.6L1.6 28" stroke="#9a5528" stroke-width="1.6" opacity=".45"/>` +
            `</g>` +
            `<path d="M29 1L1 29" stroke="rgba(255,240,220,.28)" stroke-width=".7"/>` +
            `<path d="M0 0H30L0 30Z" fill="none" stroke="#2a2724" stroke-width=".8"/>`,
        // riveted: the polished cap, a touch bigger, with an engraved inner border following its edges, a
        // scalloped cut edge and three domed rivets holding it down.
        riveted: `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a3a8b0"/><stop offset=".35" stop-color="#737881"/><stop offset=".7" stop-color="#555961"/><stop offset="1" stop-color="#3c3f45"/></linearGradient>` +
            `<linearGradient id="s" x1="0" y1="1" x2="1" y2="0"><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".42"/><stop offset=".58" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
            `<radialGradient id="rv" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#cfd3d9"/><stop offset=".8" stop-color="#6a6f77"/><stop offset="1" stop-color="#3a3d43"/></radialGradient></defs>` +
            `<path d="M0 0H31Q28.5 2.8 29 5Q26 6.6 25 9.6Q22 10.6 20.6 13.6Q17.6 14.4 16.4 17.4Q13.4 18.2 12.2 21.2Q9.2 22 8 25Q5.2 25.6 5 29Q2.8 28.6 0 31Z" fill="rgba(0,0,0,.34)" transform="translate(.8 1)"/>` +
            `<path id="p" d="M0 0H31Q28.5 2.8 29 5Q26 6.6 25 9.6Q22 10.6 20.6 13.6Q17.6 14.4 16.4 17.4Q13.4 18.2 12.2 21.2Q9.2 22 8 25Q5.2 25.6 5 29Q2.8 28.6 0 31Z" fill="url(#g)"/>` +
            `<path d="M0 0H31Q28.5 2.8 29 5Q26 6.6 25 9.6Q22 10.6 20.6 13.6Q17.6 14.4 16.4 17.4Q13.4 18.2 12.2 21.2Q9.2 22 8 25Q5.2 25.6 5 29Q2.8 28.6 0 31Z" fill="url(#s)"/>` +
            `<path d="M2.6 2.6H22.5L2.6 22.5Z" fill="none" stroke="rgba(40,43,48,.55)" stroke-width=".55"/>` +
            `<path d="M3.3 3.3H21L3.3 21" fill="none" stroke="rgba(255,255,255,.55)" stroke-width=".35"/>` +
            [[6.4, 6.4], [15, 4.8], [4.8, 15]].map(([x, y]) =>
                `<circle cx="${x + .3}" cy="${y + .45}" r="1.75" fill="rgba(0,0,0,.4)"/><circle cx="${x}" cy="${y}" r="1.6" fill="url(#rv)"/>` +
                `<ellipse cx="${x - .5}" cy="${y - .55}" rx=".45" ry=".28" fill="#fff" opacity=".9" transform="rotate(-35 ${x - .5} ${y - .55})"/>`).join('') +
            `<path d="M0 0H31Q28.5 2.8 29 5Q26 6.6 25 9.6Q22 10.6 20.6 13.6Q17.6 14.4 16.4 17.4Q13.4 18.2 12.2 21.2Q9.2 22 8 25Q5.2 25.6 5 29Q2.8 28.6 0 31Z" fill="none" stroke="#26282c" stroke-width=".7"/>`,
        // filigree: the riveted cap's footprint with an ogee-scalloped edge pointed on the diagonal, polished
        // chrome with an engraved inner border and scrollwork, a purple crystal in a bezel at the corner
        // and two small rivets.
        filigree: `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9cdd4"/><stop offset=".35" stop-color="#8a8f98"/><stop offset=".7" stop-color="#5c6068"/><stop offset="1" stop-color="#3c3f45"/></linearGradient>` +
            `<linearGradient id="s" x1="0" y1="1" x2="1" y2="0"><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".5"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
            `<radialGradient id="j" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fbf2ff"/><stop offset=".3" stop-color="#d7a6ff"/><stop offset=".7" stop-color="#8a3ee6"/><stop offset="1" stop-color="#2e0a5a"/></radialGradient>` +
            `<radialGradient id="rv" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#cfd3d9"/><stop offset=".8" stop-color="#6a6f77"/><stop offset="1" stop-color="#3a3d43"/></radialGradient></defs>` +
            `<path d="M0 0H31Q29 4 25 5Q24 9.5 19.5 10Q20.5 14 16.8 16.8Q14 20.5 10 19.5Q9.5 24 5 25Q4 29 0 31Z" fill="rgba(0,0,0,.36)" transform="translate(.8 1)"/>` +
            `<path d="M0 0H31Q29 4 25 5Q24 9.5 19.5 10Q20.5 14 16.8 16.8Q14 20.5 10 19.5Q9.5 24 5 25Q4 29 0 31Z" fill="url(#g)"/>` +
            `<path d="M0 0H31Q29 4 25 5Q24 9.5 19.5 10Q20.5 14 16.8 16.8Q14 20.5 10 19.5Q9.5 24 5 25Q4 29 0 31Z" fill="url(#s)"/>` +
            `<path d="M0 0H31Q29 4 25 5Q24 9.5 19.5 10Q20.5 14 16.8 16.8Q14 20.5 10 19.5Q9.5 24 5 25Q4 29 0 31Z" fill="none" stroke="rgba(40,43,48,.55)" stroke-width=".7" transform="scale(.8)"/>` +
            `<path d="M0 0H31Q29 4 25 5Q24 9.5 19.5 10Q20.5 14 16.8 16.8Q14 20.5 10 19.5Q9.5 24 5 25Q4 29 0 31Z" fill="none" stroke="rgba(255,255,255,.5)" stroke-width=".4" transform="translate(.45 .45) scale(.78)"/>` +
            `<path d="M12.5 4.2C15.5 3.6 17.3 5.6 16 7.3C14.8 8.8 12.6 7.6 13.6 6.3" fill="none" stroke="rgba(35,38,44,.6)" stroke-width=".55" stroke-linecap="round"/>` +
            `<path d="M4.2 12.5C3.6 15.5 5.6 17.3 7.3 16C8.8 14.8 7.6 12.6 6.3 13.6" fill="none" stroke="rgba(35,38,44,.6)" stroke-width=".55" stroke-linecap="round"/>` +
            `<path d="M12.8 4.6C15.4 4.2 16.8 5.8 15.8 7" fill="none" stroke="rgba(255,255,255,.45)" stroke-width=".3" stroke-linecap="round"/>` +
            `<path d="M4.6 12.8C4.2 15.4 5.8 16.8 7 15.8" fill="none" stroke="rgba(255,255,255,.45)" stroke-width=".3" stroke-linecap="round"/>` +
            `<circle cx="7.4" cy="7.9" r="4" fill="rgba(0,0,0,.4)"/>` +
            `<circle cx="7" cy="7.4" r="3.9" fill="url(#rv)"/>` +
            `<path d="M7 4.2L9.3 5.1L10.2 7.4L9.3 9.7L7 10.6L4.7 9.7L3.8 7.4L4.7 5.1Z" fill="url(#j)" stroke="#2a0b50" stroke-width=".3"/>` +
            `<path d="M7 5.8L8.1 6.3L8.6 7.4L8.1 8.5L7 9L5.9 8.5L5.4 7.4L5.9 6.3Z" fill="rgba(245,225,255,.35)" stroke="rgba(255,255,255,.45)" stroke-width=".2"/>` +
            `<path d="M4.9 5.5h1.6M5.7 4.7v1.6" stroke="#fff" stroke-width=".35" stroke-linecap="round"/>` +
            [[20.5, 3.4], [3.4, 20.5]].map(([x, y]) =>
                `<circle cx="${x + .25}" cy="${y + .4}" r="1.35" fill="rgba(0,0,0,.4)"/><circle cx="${x}" cy="${y}" r="1.25" fill="url(#rv)"/>` +
                `<ellipse cx="${x - .4}" cy="${y - .42}" rx=".36" ry=".22" fill="#fff" opacity=".9" transform="rotate(-35 ${x - .4} ${y - .42})"/>`).join('') +
            `<path d="M0 0H31Q29 4 25 5Q24 9.5 19.5 10Q20.5 14 16.8 16.8Q14 20.5 10 19.5Q9.5 24 5 25Q4 29 0 31Z" fill="none" stroke="#26282c" stroke-width=".7"/>`,
        // polished: the brushed cap buffed up: the grain mostly polished out, a brighter face with a soft
        // highlight streak across it, and a crisper lit bevel.
        polished: `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a3a8b0"/><stop offset=".35" stop-color="#737881"/><stop offset=".7" stop-color="#555961"/><stop offset="1" stop-color="#3c3f45"/></linearGradient>` +
            `<linearGradient id="s" x1="0" y1="1" x2="1" y2="0"><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".45"/><stop offset=".58" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
            `<clipPath id="c"><path d="M0 0H30L0 30Z"/></clipPath></defs>` +
            `<path d="M0 0H30L0 30Z" fill="rgba(0,0,0,.34)" transform="translate(.8 1)"/>` +
            `<path d="M0 0H30L0 30Z" fill="url(#g)"/>` +
            `<g clip-path="url(#c)" stroke-width=".25">` +
            Array.from({ length: 22 }, (_, i) => `<path d="M${-2 + i * 1.5} 0L0 ${-2 + i * 1.5}" stroke="${i % 3 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.05)'}"/>`).join('') +
            `<path d="M0 0H30L0 30Z" fill="url(#s)"/></g>` +
            `<path d="M29 1L1 29" stroke="rgba(220,228,240,.7)" stroke-width=".8"/>` +
            `<path d="M27.6 1.6L1.6 27.6" stroke="rgba(0,0,0,.18)" stroke-width=".4"/>` +
            `<path d="M0 0H30L0 30Z" fill="none" stroke="#26282c" stroke-width=".7"/>`
    };
    // filigreePlum: the filigree cap with a deeper purple crystal (step 26).
    PLAQUE_CORNERS.filigreePlum = PLAQUE_CORNERS.filigree.replace('<stop offset="0" stop-color="#fbf2ff"/><stop offset=".3" stop-color="#d7a6ff"/><stop offset=".7" stop-color="#8a3ee6"/><stop offset="1" stop-color="#2e0a5a"/>',
        '<stop offset="0" stop-color="#f1dcff"/><stop offset=".3" stop-color="#b468ff"/><stop offset=".7" stop-color="#6418cc"/><stop offset="1" stop-color="#1c033f"/>');
    const plaqueCornerUrl = (kind, rot) => `url("data:image/svg+xml,${`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><g transform="rotate(${rot} 20 20)">${PLAQUE_CORNERS[kind]}</g></svg>`
        .replace(/"/g, "'").replace(/%/g, '%25').replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E')}")`;

    function plaqueGrimeCSS(stage) {
        const step = PLAQUE_STEPS[stage];
        const sel = `.bbgl-title-card.is-progressive.is-progressive[data-sign-stage="${stage}"]`;
        const layer = (part, art, kind, amt) => {
            const src = plaqueArtUrl(art);
            return `${sel}${part} {\nbackground-image: ${plaqueGrimeUrl(kind, amt)}, ${src};\n-webkit-mask: ${src} center / 100% 100% no-repeat;\nmask: ${src} center / 100% 100% no-repeat;\n}\n`;
        };
        let css = '';
        if (step.boardDirt > 0) {
            css += layer('::after', PLAQUE_BOARD_ART[step.board], 'board', step.boardDirt);
            css += `${sel} .bbgl-rank-dirt {\nbackground-image: ${plaqueGrimeUrl('emblem', step.boardDirt)};\n}\n`;
        }
        // Corner caps over the board's corners: one SVG per corner, layered over the board image.
        if (step.corners) {
            const board = plaqueArtUrl(PLAQUE_BOARD_ART[step.board]);
            const caps = ['left top', 'right top', 'right bottom', 'left bottom'].map((pos, r) => [plaqueCornerUrl(step.corners, r * 90), pos]);
            if (step.casing) caps.push([plaqueCasing(step.casing), 'center', '100% 100%']);
            if (step.inlay) caps.push([plaqueInlay(step.inlay, step.casing), 'center', '100% 100%']);
            css += `${sel}::after {\nbackground-image: ${caps.map(c => c[0]).join(', ')}, ${board};\n` +
                `background-position: ${caps.map(c => c[1]).join(', ')}, center;\n` +
                `background-size: ${caps.map(c => c[2] || `auto ${PLAQUE_CORNER_SIZES[step.corners] || PLAQUE_CORNER_SIZE}`).join(', ')}, 100% 100%;\n` +
                `background-repeat: no-repeat;\n}\n`;
        }
        // A dye wash over the cloth (and its threads and stitching): a CSS filter string.
        if (step.wash) css += `${sel} .bbgl-title-card-sign-face::before {\nfilter: ${step.wash};\n}\n`;
        if (step.clothDirt > 0 && !step.fray) css += layer(' .bbgl-title-card-sign-face::before', PLAQUE_DRAPE_ART[step.fabric], step.grime || 'cloth', step.clothDirt);
        return css;
    }

    // Raw cut edges: the drape's own alpha, softened and re-cut at a noisy threshold so the edge goes
    // ragged, plus loose threads hanging off the bottom edges in the cloth's colour. Built from the drape
    // map, so it lands once that has loaded; the cloth's grime is added in the same rule.
    // The folded hem's dye (fray 'folded', step key leather), as multipliers on the weave's brightness.
    const PLAQUE_FOLD_TINTS = { tan: [.8, .42, .27], dark: [.56, .3, .17], navy: [.24, .3, .52], royal: [.52, .29, .55], silver: [.8, .83, .92] };
    const plaqueFrays = new Map();
    // mode 'frizz': the drape's clean edge with only the hem frizz, shorter (a cleaned-up canvas).
    // The twill curls' open insides (face units, left curl; the right is mirrored), traced from the art.
    const PLAQUE_LINING_PTS = [[7.9,92.5], [13.1,88.6], [20.5,86.5], [30.3,87.1], [38,91], [39.6,93.4], [38.3,96.1], [31.9,99.1], [23.4,102.1], [17.7,105.2], [15.3,100], [11.9,96.1]];
    // Navy bullion fringe on the bottom hem (step key fringe), drawn into both the cloth (tctx) and its mask
    // (mctx) so it can hang past the art. Edges are measured off the art's alpha.
    function plaqueTrim(tctx, mctx, alpha, soft, w, h, P, k) {
        const navy = '#1c264a', dark = '#0d1328', sheen = 'rgba(150,166,214,.75)';
        {
            // Hung along the bottom hem (E) only: down-facing pixels of the drape's lowest edge (so not up the
            // curls' inner sides) past the side flaps' fold line continued down (art px of the 600 x 206 drape:
            // x = 15.5 + .425y, Misc. Documents/drape-parts-reference.png).
            // Strands hang mostly down, swung out a little along the
            // edge's outward normal (soft alpha's downhill direction). Edge pixels are thinned to one per pitch.
            const len = Math.min(P - 1, 6.5 * k), band = 2 * k, pitch = 2.3 * k;
            const colBot = new Int32Array(w).fill(-1);
            for (let x = 0; x < w; x++) for (let y = h - 1; y >= 0; y--) if (alpha[y * w + x] > .6) { colBot[x] = y; break; }
            const edge = [];
            for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
                const i = y * w + x;
                if (alpha[i] <= .6 || (alpha[i - 1] > .6 && alpha[i + 1] > .6 && alpha[i - w] > .6 && (y + 1 >= h || alpha[i + w] > .6))) continue;
                const nx = soft[i - 1] - soft[i + 1], ny = soft[i - w] - soft[i + w], nl = Math.hypot(nx, ny);
                if (nl < 1e-4) continue;
                const ux = nx / nl, uy = ny / nl;
                const xm = Math.min(x, w - 1 - x) * 600 / w, hem = xm >= 15.5 + .425 * y * 206 / h;
                if (hem) { if (uy >= .25 && y >= colBot[x] - 1.5 * k) edge.push([x, y, ux, uy]); }
            }
            const picked = [];
            for (const e of edge) if (picked.every(q => (q[0] - e[0]) ** 2 + (q[1] - e[1]) ** 2 >= pitch * pitch)) picked.push(e);
            // Strands first, so the header covers their tops.
            for (const [x, y0, ux, uy] of picked) {
                let dx = ux * .45, dy = 1;
                const dl = Math.hypot(dx, dy); dx /= dl; dy /= dl;
                const L = len * (.92 + .16 * plqHash(x, y0, 91)), sway = (plqHash(x, y0, 93) - .5) * .8 * k;
                const ex = x + dx * L + sway * .6, ey = y0 + dy * L, mx = x + dx * L * .5 + sway, my = y0 + dy * L * .5;
                for (const [c, col, lw] of [[mctx, '#fff', 1.9 * k], [tctx, dark, 1.9 * k], [tctx, navy, 1.35 * k]]) {
                    c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round';
                    c.beginPath(); c.moveTo(x, y0); c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
                }
                // Each bullion strand is a twisted cord: lit diagonals down its length.
                tctx.strokeStyle = sheen; tctx.lineWidth = .4 * k;
                for (let t = 1.2 * k; t < L - .6 * k; t += 1.3 * k) {
                    const f = t / L, u = 1 - f, cx = u * u * x + 2 * u * f * mx + f * f * ex, cy = u * u * y0 + 2 * u * f * my + f * f * ey;
                    tctx.beginPath(); tctx.moveTo(cx - .55 * k, cy - .35 * k); tctx.lineTo(cx + .55 * k, cy + .35 * k); tctx.stroke();
                }
            }
            // Header: a woven navy band traced over every edge pixel, lit on its upper side.
            const dot = (c, col, rad, ox, oy) => { c.fillStyle = col; for (const [x, y, ux, uy] of edge) { c.beginPath(); c.arc(x - ux * band * .2 + ox, y - uy * band * .2 + oy, rad, 0, Math.PI * 2); c.fill(); } };
            dot(mctx, '#fff', band * .65, 0, 0);
            dot(tctx, 'rgba(0,0,0,.12)', band * .7, .3 * k, .5 * k);
            dot(tctx, dark, band * .6, 0, 0);
            dot(tctx, navy, band * .42, 0, 0);
            dot(tctx, 'rgba(150,166,214,.35)', band * .18, 0, -band * .3);
        }
    }
    function plaqueFray(fabric, map, mode, rivets, leather, lining, fringe, curlHem, piping) {
        const cacheKey = `${fabric}|${mode}|${rivets || 0}|${leather || ''}|${lining || ''}|${fringe ? 1 : 0}|${curlHem || ''}|${piping || 0}`, frizzOnly = mode === 'frizz', rolled = mode === 'rolled' || mode === 'rolled-sewn' || mode === 'rolled-silver', silverHem = mode === 'rolled-silver', folded = mode === 'folded' || rolled, hemmed = mode === 'hem' || mode === 'hems' || folded || mode === 'tape', banded = folded || mode === 'tape', cleanEdge = mode === 'frizz' || hemmed;
        if (plaqueFrays.has(cacheKey)) return plaqueFrays.get(cacheKey);
        const { w, h, alpha, R, G, B } = map, k = w / 228, n = w * h;
        const soft = blurSeparable(alpha, w, h, 3 * k, 3 * k);
        const mc = document.createElement('canvas'), tc = document.createElement('canvas');
        // P blank rows under the art, so hanging threads and frizz can run past the drape's own bottom edge.
        const P = Math.round(14 * k);
        mc.width = tc.width = w; mc.height = tc.height = h + P;
        const mctx = mc.getContext('2d'), tctx = tc.getContext('2d');
        // mode 'folded' trims the art's own fringe off: a clean edge 	rim above its smoothed bottom.
        const ye = new Float32Array(w).fill(-1);
        if (folded) {
            const raw = new Float32Array(w).fill(-1), fr2 = Math.max(1, Math.round(5 * k));
            for (let x = 0; x < w; x++) for (let y = h - 1; y >= 0; y--) if (alpha[y * w + x] > .6) { raw[x] = y; break; }
            for (let x = 0; x < w; x++) {
                let sum = 0, cnt = 0;
                for (let j = -fr2; j <= fr2; j++) { const v = raw[x + j]; if (v >= 0 && Math.abs(v - raw[x]) < 4 * k) { sum += v; cnt++; } }
                if (raw[x] >= 0) ye[x] = sum / cnt - 3 * k;
            }
        }
        const img = mctx.createImageData(w, h), d = img.data;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            const i = y * w + x;
            if (alpha[i] <= 0) continue;
            const cut = ye[x] >= 0 ? Math.max(0, Math.min(1, ye[x] + .5 - y)) : 1;
            if (cut <= 0) continue;
            const t = .5 + (plqFbm(x / (2 * k), y / (2 * k), 61, 3) - .5) * 2.1;
            const j = i * 4;
            d[j] = d[j + 1] = d[j + 2] = 255;
            // Ragged cut everywhere except the top edge (up-facing) and the side flaps' (B) side-facing edges, top to bottom. B ends at its fold shadow, a straight line
            // continued down past the curl (Misc. Documents/drape-parts-reference.png); past it the hem (E) stays ragged.
            let ragged = cleanEdge ? 0 : 1;
            if (ragged && x > 0 && x < w - 1 && y > 0 && y < h - 1) {
                const nx = soft[i - 1] - soft[i + 1], ny = soft[i - w] - soft[i + w], nl = Math.hypot(nx, ny);
                if (nl > 1e-4) ragged = 1 - smooth(.55, .75, Math.abs(nx) / nl) * (1 - smooth(-.012, .012, Math.min(x, w - 1 - x) / w - (.03 + .141 * y / h)));
                if (nl > 1e-4) ragged *= 1 - smooth(.55, .75, -ny / nl);
            }
            const a = ragged > 0 ? alpha[i] + (Math.min(alpha[i], smooth(t - .07, t + .07, soft[i])) - alpha[i]) * ragged : alpha[i];
            d[j + 3] = Math.round(cut * a * 255);
        }
        mctx.putImageData(img, 0, 0);
        mctx.strokeStyle = '#fff';
        mctx.lineCap = tctx.lineCap = 'round';
        mctx.lineWidth = tctx.lineWidth = .6 * k;
        for (let x = 2; x < w - 2; x++) {
            if (cleanEdge || plqHash(x, 0, 71) > .085) continue;
            let yb = -1;
            for (let y = h - 1; y >= 0; y--) if (alpha[y * w + x] > .6) { yb = y; break; }
            if (yb < 0) continue;
            const len = Math.min((3 + 11 * plqHash(x, 1, 73)) * k, h + P - yb - 2);
            if (len < 1.5 * k) continue;
            const ci = Math.max(0, yb - Math.round(2 * k)) * w + x;
            tctx.strokeStyle = `rgb(${Math.round(R[ci] * 230)},${Math.round(G[ci] * 230)},${Math.round(B[ci] * 230)})`;
            const bend = (plqHash(x, 2, 75) - .5) * 2 * k, end = (plqHash(x, 3, 77) - .5) * 3 * k;
            for (const ctx of [mctx, tctx]) {
                ctx.beginPath();
                ctx.moveTo(x, yb - k);
                ctx.quadraticCurveTo(x + bend, yb + len * .5, x + end, yb + len);
                ctx.stroke();
            }
        }
        // Frizz: fine fibres poking out of the cut bottom hem only (downward-facing edge), along the outward normal (the soft alpha's
        // downhill direction), each curling a little.
        mctx.lineWidth = tctx.lineWidth = .35 * k;
        for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
            const i = y * w + x;
            if (hemmed || soft[i] < .35 || soft[i] > .7 || plqHash(x, y, 81) > .6) continue;
            const nx = soft[i - 1] - soft[i + 1], ny = soft[i - w] - soft[i + w], nl = Math.hypot(nx, ny);
            if (nl < 1e-4) continue;
            const ux = nx / nl, uy = ny / nl;
            if (uy < .55) continue;
            const len = (2 + 8 * plqHash(x, y, 83) ** 1.4) * k * (frizzOnly ? .5 : .65), curl = (plqHash(x, y, 85) - .5) * 2.4 * k;
            const ci = Math.max(0, Math.min(n - 1, Math.round(y - uy * 2 * k) * w + Math.round(x - ux * 2 * k)));
            tctx.strokeStyle = `rgb(${Math.round(R[ci] * 235)},${Math.round(G[ci] * 235)},${Math.round(B[ci] * 235)})`;
            const x0 = x - ux * .5 * k, y0 = y - uy * .5 * k;
            for (const ctx of [mctx, tctx]) {
                ctx.beginPath();
                ctx.moveTo(x0, y0);
                ctx.quadraticCurveTo(x0 + ux * len * .5 - uy * curl, y0 + uy * len * .5 + ux * curl, x0 + ux * len - uy * curl * .4, y0 + uy * len + ux * curl * .4);
                ctx.stroke();
            }
        }
        // lining (an [r, g, b] dye, 0-255): the curls' insides redrawn in that colour, keeping the art's own
        // shading and weave, with a soft edge so it blends into the curl's rim.
        if (lining) {
            const lc = document.createElement('canvas');
            lc.width = w; lc.height = h;
            const lctx = lc.getContext('2d');
            lctx.setTransform(w / (240 * .95), 0, 0, h / (106 * .9948), -w * .025 / .95, -h * .0104 / .9948);
            lctx.filter = `blur(${(.6 * k).toFixed(2)}px)`;
            for (const mirror of [false, true]) {
                const pts = PLAQUE_LINING_PTS.map(([u, v]) => [mirror ? 240 - u : u, v]);
                lctx.beginPath();
                const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
                const m0 = mid(pts[pts.length - 1], pts[0]);
                lctx.moveTo(m0[0], m0[1]);
                for (let i = 0; i < pts.length; i++) { const m = mid(pts[i], pts[(i + 1) % pts.length]); lctx.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); }
                lctx.closePath(); lctx.fill();
            }
            const lm = lctx.getImageData(0, 0, w, h).data;
            const li = tctx.getImageData(0, 0, w, h), ld = li.data;
            const [lr, lg, lb] = lining;
            for (let i = 0; i < n; i++) {
                const a = lm[i * 4 + 3] / 255 * alpha[i];
                if (a < .01) continue;
                const f = Math.min(1.9, ((R[i] + G[i] + B[i]) / 3) * 2.1), o = i * 4;
                ld[o] = Math.min(255, lr * f); ld[o + 1] = Math.min(255, lg * f); ld[o + 2] = Math.min(255, lb * f);
                ld[o + 3] = Math.round(a * 255);
            }
            tctx.putImageData(li, 0, 0);
        }
        // mode 'hem': a sewn hem instead of frizz, a dashed stitch line following the bottom edge.
        if (hemmed) {
            const yb = new Float32Array(w).fill(-1);
            if (folded) yb.set(ye);
            else for (let x = 0; x < w; x++) for (let y = h - 1; y >= 0; y--) if (alpha[y * w + x] > .6) { yb[x] = y; break; }
            const rad = Math.round(4 * k), lift = (banded ? 3.1 : 4.5) * k, ys = new Float32Array(w).fill(NaN);
            for (let x = rad; x < w - rad; x++) {
                let sum = 0, cnt = 0, lo = Infinity, hi = -Infinity;
                for (let j = -rad; j <= rad; j++) { const v = yb[x + j]; if (v < 0) { cnt = 0; break; } sum += v; cnt++; lo = Math.min(lo, v); hi = Math.max(hi, v); }
                // Only the face's own hem is measured; at the side knots the edge turns steep.
                if (cnt && hi - lo < 3.5 * k) ys[x] = sum / cnt - lift;
            }
            // One smooth curve for the whole line: a parabola fitted to the middle of the measured hem (its
            // ends dip where the knots begin), drawn across the full width so it runs on under the folds.
            let i0 = -1, i1 = -1;
            for (let x = 0; x < w; x++) if (!isNaN(ys[x])) { if (i0 < 0) i0 = x; i1 = x; }
            if (i0 >= 0) {
                const a0 = i0 + (i1 - i0) * .15, a1 = i1 - (i1 - i0) * .15, mid = w / 2;
                let s0 = 0, s1 = 0, s2 = 0, s3 = 0, s4 = 0, t0 = 0, t1 = 0, t2 = 0;
                for (let x = Math.ceil(a0); x <= a1; x++) if (!isNaN(ys[x])) {
                    const u = (x - mid) / w, u2 = u * u, y = ys[x];
                    s0++; s1 += u; s2 += u2; s3 += u2 * u; s4 += u2 * u2; t0 += y; t1 += u * y; t2 += u2 * y;
                }
                const det3 = (a, b, c, d, e, f, g, hh, ii) => a * (e * ii - f * hh) - b * (d * ii - f * g) + c * (d * hh - e * g);
                const D = det3(s4, s3, s2, s3, s2, s1, s2, s1, s0);
                if (s0 > 3 && Math.abs(D) > 1e-12) {
                    const A = det3(t2, s3, s2, t1, s2, s1, t0, s1, s0) / D;
                    const Bq = det3(s4, t2, s2, s3, t1, s1, s2, t0, s0) / D;
                    const C = det3(s4, s3, t2, s3, s2, t1, s2, s1, t0) / D;
                    for (let x = 0; x < w; x++) { const u = (x - mid) / w; ys[x] = A * u * u + Bq * u + C; }
                }
            }
            // The folds hem their own bottom edge: the measured edge, lightly smoothed, kept only inside them.
            const fy = new Float32Array(w).fill(NaN), fr = Math.max(1, Math.round(1.5 * k));
            for (let x = fr; x < w - fr; x++) {
                let sum = 0, cnt = 0;
                for (let j = -fr; j <= fr; j++) { const v = yb[x + j]; if (v < 0) { cnt = 0; break; } sum += v; cnt++; }
                if (cnt) fy[x] = sum / cnt - lift;
            }
            const FOLDS = new Path2D('M17 5C17 31 30 58 40 87C29 80.5 14.5 82.5 6 89.5C10 66 14 36 17 5Z' +
                'M6 89.5C14.5 82.5 29 80.5 40 87C44.5 91 35 97 19.5 100.5C13 97.5 7.4 94 6 89.5Z' +
                'M223 5C223 31 210 58 200 87C211 80.5 225.5 82.5 234 89.5C230 66 226 36 223 5Z' +
                'M234 89.5C225.5 82.5 211 80.5 200 87C195.5 91 205 97 220.5 100.5C227 97.5 232.6 94 234 89.5Z');
            const dash = 3.4 * k, gap = 3.2 * k;
            // Brown thread with a faint lighter edge under it, so it reads sunk into the weave.
            const stitch = (line, clip, silver) => {
                const sc = document.createElement('canvas');
                sc.width = w; sc.height = h + P;
                const sctx = sc.getContext('2d');
                sctx.lineCap = 'round';
                // Felt: a saddle stitch instead of dashes (plaqueSaddle()).
                if (fabric === 'felt') {
                    const runs = [];
                    let cur = null;
                    for (let x = 0; x < w; x++) {
                        if (isNaN(line[x])) { cur = null; continue; }
                        if (!cur) runs.push(cur = []);
                        cur.push([x, line[x]]);
                    }
                    plaqueSaddle(sctx, runs, k, silverHem);
                }
                for (const pass of (fabric === 'felt' ? [] : [0, 1])) {
                    sctx.lineWidth = (pass ? 1.3 : 2) * k;
                    let run = 0;
                    for (let x = 1; x < w; x++) {
                        if (isNaN(line[x]) || isNaN(line[x - 1])) { run = 0; continue; }
                        const seg = Math.hypot(1, line[x] - line[x - 1]);
                        if ((run % (dash + gap)) < dash) {
                            const ci = Math.max(0, Math.min(h - 1, Math.round(line[x] - 2 * k))) * w + x;
                            sctx.strokeStyle = pass
                                ? (silver ? `rgb(${Math.round(R[ci] * 30 + 178)},${Math.round(G[ci] * 30 + 184)},${Math.round(B[ci] * 30 + 200)})`
                                    : mode === 'tape' ? `rgb(${Math.round(R[ci] * 30 + 205)},${Math.round(G[ci] * 30 + 202)},${Math.round(B[ci] * 30 + 192)})`
                                    : fabric === 'twill' ? `rgb(${Math.round(R[ci] * 14 + 22)},${Math.round(G[ci] * 16 + 32)},${Math.round(B[ci] * 26 + 70)})`
                                    : mode === 'folded' ? `rgb(${Math.round(R[ci] * 18 + 46)},${Math.round(G[ci] * 14 + 26)},${Math.round(B[ci] * 10 + 14)})`
                                    : `rgb(${Math.round(R[ci] * 40 + 92)},${Math.round(G[ci] * 34 + 56)},${Math.round(B[ci] * 26 + 26)})`)
                                : 'rgba(255,240,215,.2)';
                            sctx.beginPath();
                            sctx.moveTo(x - 1, line[x - 1] + (pass ? 0 : .5 * k));
                            sctx.lineTo(x, line[x] + (pass ? 0 : .5 * k));
                            sctx.stroke();
                        }
                        run += seg;
                    }
                }
                // Fold geometry is the plaque light's (240x106 face units), mapped into the drape image
                // through PLAQUE_DRAPE_BOX: the face's line goes behind the folds, the folds' own line stays on them.
                sctx.globalCompositeOperation = clip;
                sctx.setTransform(w / (240 * .95), 0, 0, h / (106 * .9948), -w * .025 / .95, -h * .0104 / .9948);
                sctx.fill(FOLDS);
                tctx.drawImage(sc, 0, 0);
            };
            // mode 'folded': the edge turned under, as a band of contrasting doubled cloth (the weave beside it,
            // mirrored and dyed PLAQUE_FOLD_TINTS) shaded as a fold: dark crease on its inner side, a rounded lip
            // lit along the edge. On the face it runs along the bottom with a soft shadow on the board below;
            // on each curl it runs along the curl's upper arch, where the hem rolls over, and the curl's own
            // stitch line follows it there.
            let foldLine = fy;
            if (banded || curlHem) {
                const band = Math.round((curlHem ? 9 : rolled ? 4 : 6) * k), sh = Math.round(3.5 * k), H2 = h + P;
                const fc = document.createElement('canvas');
                fc.width = w; fc.height = H2;
                const fctx = fc.getContext('2d');
                const toImg = [w / (240 * .95), 0, 0, h / (106 * .9948), -w * .025 / .95, -h * .0104 / .9948];
                fctx.setTransform(...toImg);
                fctx.fill(FOLDS);
                const fm = fctx.getImageData(0, 0, w, H2).data;
                const inFold = (x, y) => fm[(y * w + x) * 4 + 3] > 100;
                // The curls' upper arches (the knots' top edge in the same face units), one y per column.
                const arch = new Float32Array(w).fill(NaN);
                const bez = (a, b, c, d, t) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;
                for (const [x0, x1, x2, x3] of [[6, 14.5, 29, 40], [234, 225.5, 211, 200]]) {
                    for (let i = 0; i <= 400; i++) {
                        const t = i / 400, u = bez(x0, x1, x2, x3, t), v = bez(89.5, 82.5, 80.5, 87, t);
                        const px = Math.round(u * toImg[0] + toImg[4]), py = v * toImg[3] + toImg[5];
                        if (px >= 0 && px < w) arch[px] = py;
                    }
                }
                const bi = tctx.getImageData(0, 0, w, H2), bd = bi.data;
                const mi = mctx.getImageData(0, 0, w, H2), md = mi.data;
                const [tr, tg, tb] = curlHem ? PLAQUE_FOLD_TINTS.navy : rolled ? PLAQUE_FOLD_TINTS[silverHem ? 'silver' : 'royal'] : PLAQUE_FOLD_TINTS[leather] || PLAQUE_FOLD_TINTS.tan;
                // curlHem 'velvet': the curls' rolled edge only, in navy velvet: no weave (the pile hides it), deep
                // in the crease, a soft wide sheen where the pile turns to the light, dark again at the lip.
                const velvet = curlHem === 'velvet' || rolled;
                // mode 'tape': sewn-on binding tape rather than a fold, so it's flat, darkening only at its
                // two edges, with a cream stripe woven down its middle.
                const tape = mode === 'tape';
                const shade = velvet ? t => t < .12 ? .3 + t / .12 * .35 : t < .45 ? .65 + Math.sin((t - .12) / .33 * Math.PI / 2) * .3 : t < .85 ? .95 + Math.sin((t - .45) / .4 * Math.PI) * .55 : .95 - (t - .85) / .15 * .45
                    : tape ? t => (t < .1 ? .7 + t * 3 : t > .9 ? 1 - (t - .9) * 3 : 1) : t => t < .12 ? .5 + t / .12 * .38
                    : t < .24 ? .88 + Math.sin((t - .12) / .12 * Math.PI) * .2
                    : t < .66 ? .9
                    : t < .9 ? .9 + Math.sin((t - .66) / .24 * Math.PI / 2) * .24
                    : 1.14 - (t - .9) / .1 * .5;
                // t: 0 at the crease, 1 at the lip. The lip is rolled, so its weave flattens out.
                const paint = (x, y, t, sy) => {
                    const si = Math.max(0, Math.min(h - 1, sy)) * w + x, o = (y * w + x) * 4;
                    let lum = (R[si] + G[si] + B[si]) / 3;
                    if (velvet) lum = .5 + (lum - .5) * .15 + (plqHash(x, y, 97) - .5) * .03;
                    if (!tape && !velvet && t > .62) lum += (.72 - lum) * (t - .62) / .38 * .65;
                    const f = shade(t) * lum * 1.35 * 255;
                    const stripe = tape && t > .4 && t < .56;
                    const [cr, cg, cb] = stripe ? [1.25, 1.22, 1.12] : [tr, tg, tb];
                    // Velvet's highlights go pale and silvery where the pile turns to the light.
                    const glow = velvet ? Math.max(0, shade(t) - (rolled ? .95 : 1.05)) * (rolled ? 120 : 150) : 0;
                    bd[o] = Math.min(255, cr * f + glow); bd[o + 1] = Math.min(255, cg * f + glow); bd[o + 2] = Math.min(255, cb * f + glow * 1.15);
                    bd[o + 3] = 255;
                };
                const bandTop = new Float32Array(w).fill(NaN);
                for (let x = 1; x < w - 1 && banded; x++) {
                    const e = yb[x];
                    if (e < 0) continue;
                    const jump = Math.abs(yb[x + 1] - e) > 2 * k || Math.abs(yb[x - 1] - e) > 2 * k;
                    const top = e - band;
                    if (!jump && !inFold(x, Math.max(0, Math.round(top)))) bandTop[x] = top;
                    if (!jump) for (let y = Math.max(0, Math.ceil(top)); y <= Math.floor(e); y++) {
                        if (inFold(x, y)) continue;
                        paint(x, y, (y - top) / band, Math.round(2 * top - y));
                    }
                    if (inFold(x, Math.min(H2 - 1, Math.floor(e)))) continue;
                    for (let dy = 1; dy <= sh; dy++) {
                        const y = Math.floor(e) + dy;
                        if (y >= H2) break;
                        const o = (y * w + x) * 4, a = .45 * (1 - dy / sh) ** 1.6;
                        if (md[o + 3] / 255 >= a) continue;
                        bd[o] = bd[o + 1] = bd[o + 2] = 0; bd[o + 3] = 255;
                        md[o] = md[o + 1] = md[o + 2] = 255; md[o + 3] = Math.round(a * 255);
                    }
                }
                // 'rolled-sewn': the bottom stitch follows the velvet's own top edge, just above it on the felt.
                if (rolled) {
                    const r2 = Math.max(1, Math.round(3 * k));
                    for (let x = 0; x < w; x++) {
                        let sum = 0, cnt = 0;
                        for (let j = -r2; j <= r2; j++) { const v = bandTop[x + j]; if (v === v && v !== undefined) { sum += v; cnt++; } }
                        ys[x] = bandTop[x] === bandTop[x] && cnt ? sum / cnt - 1.2 * k : NaN;
                    }
                }
                foldLine = new Float32Array(w).fill(NaN);
                for (let x = 0; x < w; x++) {
                    const a = arch[x];
                    if (isNaN(a)) continue;
                    // The velvet's stitch runs along its top, through both it and the twill above; on the
                    // rolled velvet hem it sits just above the roll instead, on the felt.
                    foldLine[x] = rolled ? a - 2 * k : a + band * (curlHem ? .3 : .5);
                    for (let y = Math.max(0, Math.ceil(a)); y <= Math.min(H2 - 1, Math.floor(a + band)); y++) {
                        if (!inFold(x, y) || md[(y * w + x) * 4 + 3] < 40) continue;
                        paint(x, y, 1 - (y - a) / band, y + band);
                    }
                }
                tctx.putImageData(bi, 0, 0);
                mctx.putImageData(mi, 0, 0);
            }
            if (mode !== 'rolled') {
                stitch(ys, 'destination-out');
                stitch(foldLine, 'destination-in', !!curlHem);
            }
            // A plain hem also runs over each curl's upper arch, where the cloth rolls over (the FOLDS curls' top
            // edge, face units), a little below it on the curl.
            if (!banded && !curlHem) {
                const archLine = new Float32Array(w).fill(NaN), sxu = w / (240 * .95), syu = h / (106 * .9948);
                const bez = (a, b, c, d, t) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;
                const arches = [[6, 14.5, 29, 40, 89.5, 82.5, 80.5, 87], [234, 225.5, 211, 200, 89.5, 82.5, 80.5, 87]];
                for (const [x0, x1, x2, x3, y0, y1, y2, y3] of arches) {
                    for (let i = 0; i <= 400; i++) {
                        const t = i / 400, px = Math.round((bez(x0, x1, x2, x3, t) - 6) * sxu);
                        if (px >= 0 && px < w) archLine[px] = (bez(y0, y1, y2, y3, t) + 2.2 - 1.1) * syu;
                    }
                }
                stitch(archLine, 'destination-in');
            }
            // mode 'hems': a matching stitch line just under the top edge too, on the face only.
            if (mode === 'hems') {
                const yt = new Float32Array(w).fill(-1), tl = new Float32Array(w).fill(NaN);
                for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) if (alpha[y * w + x] > .6) { yt[x] = y; break; }
                for (let x = rad; x < w - rad; x++) {
                    let sum = 0, cnt = 0;
                    for (let j = -rad; j <= rad; j++) { const v = yt[x + j]; if (v < 0) { cnt = 0; break; } sum += v; cnt++; }
                    if (cnt) tl[x] = sum / cnt + 4 * k;
                }
                // Stop where the top edge starts rolling down into the side drapes: keep only the flat run.
                const mid = tl[w >> 1];
                let l = w >> 1, r = w >> 1;
                while (l > 0 && Math.abs(tl[l - 1] - mid) < 1.2 * k) l--;
                while (r < w - 1 && Math.abs(tl[r + 1] - mid) < 1.2 * k) r++;
                const trim = Math.round(4 * k);
                for (let x = 0; x < w; x++) if (x < l + trim || x > r - trim) tl[x] = NaN; else tl[x] = mid;
                stitch(tl, 'destination-out');
            }
        }
        // piping: a reflective cord piped along the top edge (the neon tube's path once it lights up). The top run follows the drape's top edge out to the board's corners.
        if (piping) {
            const runs = [];
            const yt = new Float32Array(w).fill(-1), tl = new Float32Array(w).fill(NaN), rad = Math.round(4 * k);
            for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) if (alpha[y * w + x] > .6) { yt[x] = y; break; }
            for (let x = rad; x < w - rad; x++) {
                let sum = 0, cnt = 0;
                for (let j = -rad; j <= rad; j++) { const v = yt[x + j]; if (v < 0) { cnt = 0; break; } sum += v; cnt++; }
                if (cnt) tl[x] = sum / cnt + 1.7 * k;
            }
            // Out from the middle until the edge turns steep (the corner, where it rolls down the side).
            const at = x => tl[Math.max(rad, Math.min(w - 1 - rad, x))];
            let l = w >> 1, r = w >> 1;
            while (l > 0 && Math.abs(at(l - 1) - at(l)) < .45) l--;
            while (r < w - 1 && Math.abs(at(r + 1) - at(r)) < .45) r++;
            const top = [];
            for (let x = l; x <= r; x++) top.push([x, at(x)]);
            runs.push(top);
            plaquePiping(tctx, runs, k, piping === 'neon');
        }
        // Rivets nailing the top edge to the board. plain: seven small domed heads. polished: four bigger
        // polished heads, in pairs either side of centre so they skip the word The over the title.
        // grommets: brass eyelets in the same four places, each with a cord running up over the top edge.
        if (rivets) {
            // snaps: six flat chrome snap caps, three either side of The.
            // rosettes: six ornate rivets set on the top stitch line (yt + 4k), three either side of The, the
            // stitching running into them.
            // garland: the rosettes with navy ribbon swags hung between neighbours (none across The).
            // rhinestones: six purple crystals in silver claw settings, in the rosettes' places.
            // starPlum: the stars in purple-tinted chrome with deeper purple crystals.
            // star: each crystal set at the heart of a four-point polished silver star, its top point level with the top of The (7.3 units down; the points reach 2.3 × 2.1).
            const own = rivets === 'snaps' || rivets === 'rosettes' || rivets === 'garland' || rivets === 'rhinestones' || rivets === 'star' || rivets === 'starPlum';
            if (own) {
                const spots = rivets === 'snaps' ? [.12, .23, .34, .66, .77, .88] : [.1, .22, .34, .66, .78, .9];
                const pts = [];
                for (const at of spots) {
                    const x = Math.round(w * at);
                    let yt = -1;
                    for (let y = 0; y < h; y++) if (alpha[y * w + x] > .6) { yt = y; break; }
                    pts.push(yt < 0 ? null : [x, yt + (rivets === 'snaps' ? 3.6 : rivets === 'star' || rivets === 'starPlum' ? 12.1 : rivets === 'rhinestones' ? 6.5 : 4) * k]);
                }
                if (rivets === 'garland') for (let i = 0; i + 1 < pts.length; i++) {
                    if (!pts[i] || !pts[i + 1] || spots[i + 1] - spots[i] > .2) continue;
                    plaqueSwag(tctx, pts[i], pts[i + 1], k);
                }
                for (const p of pts) {
                    if (!p) continue;
                    if (rivets === 'snaps') plaqueSnap(tctx, p[0], p[1], 2.2 * k, k);
                    else if (rivets === 'rhinestones') plaqueRhinestone(tctx, p[0], p[1], 2.1 * k, k);
                    else if (rivets === 'star' || rivets === 'starPlum') plaqueStarStud(tctx, p[0], p[1], 2.1 * k, k, rivets === 'starPlum');
                    else plaqueRosette(tctx, p[0], p[1], 2.5 * k, k);
                }
            }
            const polished = rivets === 'polished' || rivets === 'grommets';
            if (rivets && !own) {
            const spots = polished ? [.13, .33, .67, .87] : Array.from({ length: 7 }, (_, r) => .14 + .72 * r / 6);
            for (const at of spots) {
                const x = Math.round(w * at);
                let yt = -1;
                for (let y = 0; y < h; y++) if (alpha[y * w + x] > .6) { yt = y; break; }
                if (yt < 0) continue;
                const cy = yt + (polished ? 3.6 : 3.2) * k, rr = (polished ? 2.6 : 1.7) * k;
                if (rivets === 'grommets') { plaqueGrommet(tctx, x, yt + 7 * k, yt, rr, k); continue; }
                tctx.fillStyle = 'rgba(0,0,0,.4)';
                tctx.beginPath(); tctx.arc(x + .35 * k, cy + .55 * k, rr * 1.12, 0, Math.PI * 2); tctx.fill();
                const g = tctx.createRadialGradient(x - rr * (polished ? .3 : .35), cy - rr * (polished ? .35 : .4), rr * (polished ? .05 : .1), x, cy, rr);
                if (polished) { g.addColorStop(0, '#ffffff'); g.addColorStop(.25, '#d8dbe0'); g.addColorStop(.6, '#8a8f97'); g.addColorStop(.88, '#3b3e44'); g.addColorStop(1, '#22242a'); }
                else { g.addColorStop(0, '#e9e6df'); g.addColorStop(.45, '#9a958c'); g.addColorStop(1, '#3d3a35'); }
                tctx.fillStyle = g;
                tctx.beginPath(); tctx.arc(x, cy, rr, 0, Math.PI * 2); tctx.fill();
                if (!polished) continue;
                // A sharp specular spot and a faint bounce of light along the lower edge.
                tctx.fillStyle = 'rgba(255,255,255,.95)';
                tctx.beginPath(); tctx.ellipse(x - rr * .36, cy - rr * .4, rr * .26, rr * .16, -.6, 0, Math.PI * 2); tctx.fill();
                tctx.strokeStyle = 'rgba(255,255,255,.35)'; tctx.lineWidth = .35 * k;
                tctx.beginPath(); tctx.arc(x, cy, rr * .72, .35 * Math.PI, .75 * Math.PI); tctx.stroke();
            }
            }
        }
        if (fringe) plaqueTrim(tctx, mctx, alpha, soft, w, h, P, k);
        const out = { mask: `url("${mc.toDataURL()}")`, threads: `url("${tc.toDataURL()}")`,
            artPct: h / (h + P) * 100, extendPct: 99.48 * P / h };
        plaqueFrays.set(cacheKey, out);
        return out;
    }
    // A brass eyelet set in the cloth with a twisted cord through it, running up over the cloth's top edge
    // (yt) to whatever it's tied to behind. rr is the eyelet's outer radius; k is drape px per face unit.
    // A flat chrome snap cap: a bright rim, a pressed groove, and a flat face with a soft sheen.
    function plaqueSnap(c, x, cy, rr, k) {
        c.fillStyle = 'rgba(0,0,0,.38)';
        c.beginPath(); c.arc(x + .3 * k, cy + .5 * k, rr * 1.1, 0, Math.PI * 2); c.fill();
        const rim = c.createLinearGradient(x - rr, cy - rr, x + rr, cy + rr);
        rim.addColorStop(0, '#f4f6f9'); rim.addColorStop(.5, '#9ca3ad'); rim.addColorStop(1, '#4a4f57');
        c.fillStyle = rim;
        c.beginPath(); c.arc(x, cy, rr, 0, Math.PI * 2); c.fill();
        c.strokeStyle = 'rgba(30,33,38,.7)'; c.lineWidth = .4 * k;
        c.beginPath(); c.arc(x, cy, rr * .7, 0, Math.PI * 2); c.stroke();
        const face = c.createLinearGradient(x - rr * .6, cy - rr * .6, x + rr * .6, cy + rr * .6);
        face.addColorStop(0, '#d9dde3'); face.addColorStop(.55, '#b3b9c1'); face.addColorStop(1, '#7d838c');
        c.fillStyle = face;
        c.beginPath(); c.arc(x, cy, rr * .62, 0, Math.PI * 2); c.fill();
        c.fillStyle = 'rgba(255,255,255,.8)';
        c.beginPath(); c.ellipse(x - rr * .3, cy - rr * .32, rr * .22, rr * .1, -.7, 0, Math.PI * 2); c.fill();
    }
    // An ornate rivet: a thin navy-thread ring sewn round it, a beaded chrome washer, and a polished dome
    // with a stamped star.
    // A navy ribbon swag hung between two points: a sagging band, wider at the bottom of the dip, lit along
    // its upper edge, with a soft shadow on the cloth below.
    // Gathered at each end (narrow, bunched) and opening out across the dip, where it hangs heaviest.
    // Built from thin slices along a catenary-like curve: each slice is shaded by the pleats (soft folds
    // running from the gathered ends), lit along the top edge, darker toward the curled lower edge, which
    // ripples slightly. The shadow on the cloth is offset and blurred.
    function plaqueSwag(c, a, b, k) {
        const [x1, y1] = a, [x2, y2] = b, sag = 5.5 * k, N = 64;
        const span = x2 - x1, pleats = 3.5;
        // Centre line, its top and bottom edges for slice t (0..1).
        const at = t => {
            const x = x1 + span * t, y = y1 + (y2 - y1) * t + sag * (1 - Math.pow(2 * t - 1, 2)) * (1 + .12 * (1 - Math.abs(2 * t - 1)));
            const open = Math.sin(Math.PI * t), wid = (.8 + 2 * Math.pow(open, .8)) * k;
            const ripple = Math.sin(t * Math.PI * pleats * 2) * .35 * k * open;
            return { x, top: y - wid * .45, bot: y + wid * .55 + ripple };
        };
        const S = [];
        for (let i = 0; i <= N; i++) S.push(at(i / N));
        const outline = () => {
            c.beginPath(); c.moveTo(S[0].x, S[0].top);
            for (const s of S) c.lineTo(s.x, s.top);
            for (let i = N; i >= 0; i--) c.lineTo(S[i].x, S[i].bot);
            c.closePath();
        };
        c.save();
        c.filter = `blur(${(.7 * k).toFixed(2)}px)`;
        c.translate(.5 * k, 1.3 * k);
        outline(); c.fillStyle = 'rgba(0,0,0,.32)'; c.fill();
        c.restore();
        // Slices: pleat shading across, plus a top-lit / bottom-shaded gradient within each slice.
        for (let i = 0; i < N; i++) {
            const p = S[i], q = S[i + 1], t = (i + .5) / N;
            const fold = .5 + .5 * Math.cos(t * Math.PI * pleats * 2);
            const ends = 1 - Math.sin(Math.PI * t);
            const lit = .62 + .38 * fold - .18 * ends;
            const g = c.createLinearGradient(0, Math.min(p.top, q.top), 0, Math.max(p.bot, q.bot));
            const col = m => `rgb(${Math.round(42 * m)},${Math.round(58 * m)},${Math.round(112 * m)})`;
            g.addColorStop(0, col(lit * 1.45)); g.addColorStop(.25, col(lit * 1.1)); g.addColorStop(.75, col(lit * .72)); g.addColorStop(1, col(lit * .45));
            c.fillStyle = g;
            c.beginPath();
            c.moveTo(p.x - .3, p.top); c.lineTo(q.x + .3, q.top); c.lineTo(q.x + .3, q.bot); c.lineTo(p.x - .3, p.bot);
            c.closePath(); c.fill();
        }
        // A fine sheen along the top edge and a dark crease line just inside the bottom edge.
        c.lineWidth = .35 * k;
        c.strokeStyle = 'rgba(190,205,245,.4)';
        c.beginPath(); S.forEach((s, i) => (i ? c.lineTo : c.moveTo).call(c, s.x, s.top + .25 * k)); c.stroke();
        c.strokeStyle = 'rgba(8,12,28,.5)';
        c.beginPath(); S.forEach((s, i) => (i ? c.lineTo : c.moveTo).call(c, s.x, s.bot - .3 * k)); c.stroke();
        // Bunched cloth where it's pinned: a few short dark gathers fanning from each end.
        c.strokeStyle = 'rgba(10,14,32,.55)'; c.lineWidth = .3 * k;
        for (const [ex, ey, dir] of [[x1, y1, 1], [x2, y2, -1]]) for (const f of [-.6, 0, .6]) {
            c.beginPath(); c.moveTo(ex, ey + f * .3 * k);
            c.quadraticCurveTo(ex + dir * 2 * k, ey + f * .9 * k + .6 * k, ex + dir * 3.6 * k, ey + f * 1.4 * k + 1.4 * k);
            c.stroke();
        }
    }
    // A faceted purple crystal in a four-claw silver setting: octagonal stone lit from the top left, a
    // pale table, facet lines out to its edge, and a small star glint.
    // A round satin cord along each run of [x, y] points: a shadow under it, a pale lavender-silver body
    // shaded round, and a bright reflective line along its top.
    // lit: the cord as a lit neon tube: a soft lilac halo round a near-white core.
    function plaquePiping(c, runs, k, lit) {
        const line = (col, lw, oy) => {
            c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round';
            for (const pts of runs) {
                if (pts.length < 2) continue;
                c.beginPath();
                pts.forEach(([x, y], i) => i ? c.lineTo(x, y + oy) : c.moveTo(x, y + oy));
                c.stroke();
            }
        };
        if (lit) {
            c.save();
            c.shadowColor = 'rgba(214,170,255,.75)'; c.shadowBlur = 3.2 * k;
            line('rgba(214,170,255,.32)', 2.6 * k, 0);
            c.restore();
            line('#c9b2ec', 1.6 * k, 0);
            line('#efe4ff', 1.05 * k, 0);
            line('#ffffff', .4 * k, -.1 * k);
            return;
        }
        line('rgba(0,0,0,.5)', 2.3 * k, .45 * k);
        line('#5f5878', 1.8 * k, 0);
        line('#a49cbf', 1.3 * k, -.15 * k);
        line('#d9d3ea', .7 * k, -.35 * k);
        line('rgba(255,255,255,.9)', .28 * k, -.48 * k);
    }
    // Felt's saddle stitch along each run of [x, y] points: short plump stitches slanted across the line
    // in two-tone royal purple (or silver) thread, matching the velvet hem, each sunk into the pile at both ends.
    function plaqueSaddle(c, runs, k, silver) {
        const pitch = 3.8 * k, len = 2.9 * k, cs = Math.cos(-.62), sn = Math.sin(-.62);
        const marks = [];
        for (const pts of runs) {
            let run = 0, next = pitch * .5;
            for (let i = 1; i < pts.length; i++) {
                const dx = pts[i][0] - pts[i - 1][0], dy = pts[i][1] - pts[i - 1][1], seg = Math.hypot(dx, dy);
                if (!seg) continue;
                run += seg;
                if (run < next) continue;
                next += pitch;
                const ux = dx / seg, uy = dy / seg;
                const vx = (ux * cs - uy * sn) * len / 2, vy = (ux * sn + uy * cs) * len / 2;
                const [x, y] = pts[i];
                marks.push([x - vx, y - vy, x + vx, y + vy]);
            }
        }
        const pass = (col, lw, ox, oy, shrink) => {
            c.strokeStyle = col; c.lineWidth = lw;
            for (const [x0, y0, x1, y1] of marks) {
                const mx = (x1 - x0) * shrink, my = (y1 - y0) * shrink;
                c.beginPath(); c.moveTo(x0 + mx + ox, y0 + my + oy); c.lineTo(x1 - mx + ox, y1 - my + oy); c.stroke();
            }
        };
        pass('rgba(0,0,0,.5)', 1.9 * k, .35 * k, .55 * k, 0);
        pass(silver ? '#5d626c' : '#2c1230', 1.6 * k, 0, 0, 0);
        pass(silver ? '#b9bec8' : '#6a3a74', 1.05 * k, -.1 * k, -.15 * k, .08);
        pass(silver ? 'rgba(255,255,255,.95)' : 'rgba(196,158,206,.8)', .4 * k, -.25 * k, -.35 * k, .22);
        c.fillStyle = 'rgba(12,0,24,.7)';
        for (const [x0, y0, x1, y1] of marks) for (const [px, py] of [[x0, y0], [x1, y1]]) {
            c.beginPath(); c.arc(px, py, .42 * k, 0, Math.PI * 2); c.fill();
        }
    }
    function plaqueRhinestone(c, x, cy, rr, k, deep) {
        c.fillStyle = 'rgba(0,0,0,.45)';
        c.beginPath(); c.arc(x + .35 * k, cy + .55 * k, rr * 1.2, 0, Math.PI * 2); c.fill();
        const cup = c.createLinearGradient(x - rr, cy - rr, x + rr, cy + rr);
        cup.addColorStop(0, '#f2f3f7'); cup.addColorStop(.55, '#9096a0'); cup.addColorStop(1, '#3c3f46');
        c.fillStyle = cup;
        c.beginPath(); c.arc(x, cy, rr * 1.08, 0, Math.PI * 2); c.fill();
        const oct = r => { c.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; c.lineTo(x + Math.cos(a) * r, cy + Math.sin(a) * r); } c.closePath(); };
        const stone = c.createRadialGradient(x - rr * .3, cy - rr * .35, rr * .05, x, cy, rr);
        if (deep) { stone.addColorStop(0, '#f1dcff'); stone.addColorStop(.3, '#b468ff'); stone.addColorStop(.7, '#6418cc'); stone.addColorStop(1, '#1c033f'); }
        else { stone.addColorStop(0, '#fbf2ff'); stone.addColorStop(.3, '#d7a6ff'); stone.addColorStop(.7, '#8a3ee6'); stone.addColorStop(1, '#2e0a5a'); }
        c.fillStyle = stone; oct(rr * .92); c.fill();
        c.strokeStyle = 'rgba(255,240,255,.35)'; c.lineWidth = .22 * k;
        for (let i = 0; i < 8; i++) {
            const a = Math.PI / 8 + i * Math.PI / 4;
            c.beginPath(); c.moveTo(x + Math.cos(a) * rr * .42, cy + Math.sin(a) * rr * .42); c.lineTo(x + Math.cos(a) * rr * .92, cy + Math.sin(a) * rr * .92); c.stroke();
        }
        c.fillStyle = 'rgba(245,225,255,.4)'; oct(rr * .42); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.5)'; c.stroke();
        for (let i = 0; i < 4; i++) {
            const a = Math.PI / 4 + i * Math.PI / 2, px = x + Math.cos(a) * rr * .95, py = cy + Math.sin(a) * rr * .95;
            const pg = c.createRadialGradient(px - rr * .08, py - rr * .08, 0, px, py, rr * .26);
            pg.addColorStop(0, '#ffffff'); pg.addColorStop(1, '#6d727b');
            c.fillStyle = pg;
            c.beginPath(); c.arc(px, py, rr * .24, 0, Math.PI * 2); c.fill();
        }
        const gx = x - rr * .32, gy = cy - rr * .36;
        c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = .28 * k;
        c.beginPath(); c.moveTo(gx - rr * .55, gy); c.lineTo(gx + rr * .55, gy); c.moveTo(gx, gy - rr * .55); c.lineTo(gx, gy + rr * .55); c.stroke();
        c.fillStyle = '#ffffff';
        c.beginPath(); c.arc(gx, gy, rr * .12, 0, Math.PI * 2); c.fill();
    }
    // A four-point star stud: a polished silver star, its long points up/down/left/right and short ones on
    // the diagonals, bevelled light-to-dark, with a rhinestone at its heart. The silhouette reads at small sizes.
    function plaqueStarStud(c, x, cy, rr, k, plum) {
        const star = (R, r2, ox, oy) => {
            c.beginPath();
            for (let i = 0; i < 8; i++) {
                const a = -Math.PI / 2 + i * Math.PI / 4, rad = i % 2 ? r2 : R;
                c.lineTo(x + ox + Math.cos(a) * rad, cy + oy + Math.sin(a) * rad);
            }
            c.closePath();
        };
        c.fillStyle = 'rgba(0,0,0,.45)'; star(rr * 2.3, rr * .8, .35 * k, .55 * k); c.fill();
        const g = c.createLinearGradient(x - rr * 2, cy - rr * 2, x + rr * 2, cy + rr * 2);
        if (plum) { g.addColorStop(0, '#f4e6ff'); g.addColorStop(.45, '#a27ad6'); g.addColorStop(1, '#2e1850'); }
        else { g.addColorStop(0, '#ffffff'); g.addColorStop(.45, '#b5bac3'); g.addColorStop(1, '#3e4148'); }
        c.fillStyle = g; star(rr * 2.3, rr * .8, 0, 0); c.fill();
        c.strokeStyle = 'rgba(30,32,38,.7)'; c.lineWidth = .25 * k; c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = .2 * k;
        c.beginPath();
        for (let i = 0; i < 4; i++) { const a = -Math.PI / 2 + i * Math.PI / 2; c.moveTo(x, cy); c.lineTo(x + Math.cos(a) * rr * 2.1, cy + Math.sin(a) * rr * 2.1); }
        c.stroke();
        plaqueRhinestone(c, x, cy, rr * .75, k * .75, plum);
    }
    function plaqueRosette(c, x, cy, rr, k) {
        c.strokeStyle = 'rgba(30,42,88,.9)'; c.lineWidth = .8 * k; c.setLineDash([1.4 * k, 1 * k]);
        c.beginPath(); c.arc(x, cy, rr * 1.45, 0, Math.PI * 2); c.stroke();
        c.setLineDash([]);
        c.fillStyle = 'rgba(0,0,0,.4)';
        c.beginPath(); c.arc(x + .35 * k, cy + .55 * k, rr * 1.12, 0, Math.PI * 2); c.fill();
        const ring = c.createLinearGradient(x - rr, cy - rr, x + rr, cy + rr);
        ring.addColorStop(0, '#f6f7fa'); ring.addColorStop(.5, '#a3a9b2'); ring.addColorStop(1, '#4c5058');
        c.fillStyle = ring;
        c.beginPath(); c.arc(x, cy, rr, 0, Math.PI * 2); c.fill();
        // Beads round the washer.
        for (let i = 0; i < 12; i++) {
            const a = i / 12 * Math.PI * 2, bx = x + Math.cos(a) * rr * .82, by = cy + Math.sin(a) * rr * .82;
            const bg = c.createRadialGradient(bx - rr * .05, by - rr * .05, 0, bx, by, rr * .14);
            bg.addColorStop(0, '#ffffff'); bg.addColorStop(1, '#6b7079');
            c.fillStyle = bg;
            c.beginPath(); c.arc(bx, by, rr * .13, 0, Math.PI * 2); c.fill();
        }
        const dome = c.createRadialGradient(x - rr * .2, cy - rr * .25, rr * .03, x, cy, rr * .6);
        dome.addColorStop(0, '#ffffff'); dome.addColorStop(.35, '#d6dae0'); dome.addColorStop(.8, '#80868f'); dome.addColorStop(1, '#3d4047');
        c.fillStyle = dome;
        c.beginPath(); c.arc(x, cy, rr * .6, 0, Math.PI * 2); c.fill();
        c.fillStyle = 'rgba(40,44,52,.55)';
        c.beginPath();
        for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = (i % 2 ? .13 : .32) * rr; c.lineTo(x + Math.cos(a) * r, cy + Math.sin(a) * r); }
        c.closePath(); c.fill();
        c.fillStyle = 'rgba(255,255,255,.9)';
        c.beginPath(); c.ellipse(x - rr * .28, cy - rr * .3, rr * .14, rr * .08, -.6, 0, Math.PI * 2); c.fill();
    }
    function plaqueGrommet(c, x, cy, yt, rr, k) {
        const hole = rr * .5;
        c.fillStyle = 'rgba(0,0,0,.4)';
        c.beginPath(); c.arc(x + .35 * k, cy + .6 * k, rr * 1.1, 0, Math.PI * 2); c.fill();
        const g = c.createRadialGradient(x - rr * .35, cy - rr * .4, rr * .1, x, cy, rr);
        g.addColorStop(0, '#fff3c4'); g.addColorStop(.35, '#e2b452'); g.addColorStop(.75, '#9a6a1c'); g.addColorStop(1, '#4e3108');
        c.fillStyle = g;
        c.beginPath(); c.arc(x, cy, rr, 0, Math.PI * 2); c.arc(x, cy, hole, 0, Math.PI * 2, true); c.fill('evenodd');
        // The hole: dark board behind, with the eyelet's inner lip catching light along its lower side.
        c.fillStyle = '#1c120a';
        c.beginPath(); c.arc(x, cy, hole, 0, Math.PI * 2); c.fill();
        c.strokeStyle = 'rgba(255,230,160,.6)'; c.lineWidth = .3 * k;
        c.beginPath(); c.arc(x, cy, hole, .15 * Math.PI, .85 * Math.PI); c.stroke();
        c.fillStyle = 'rgba(255,255,255,.85)';
        c.beginPath(); c.ellipse(x - rr * .5, cy - rr * .5, rr * .2, rr * .11, -.7, 0, Math.PI * 2); c.fill();
        // The cord: out of the hole and straight up over the top edge, twisted, with a shadow beside it.
        const cw = 1.9 * k, top = yt - k;
        c.fillStyle = 'rgba(0,0,0,.3)';
        c.fillRect(x - cw / 2 + .5 * k, top, cw, cy - top);
        const cg = c.createLinearGradient(x - cw / 2, 0, x + cw / 2, 0);
        cg.addColorStop(0, '#4a2f14'); cg.addColorStop(.45, '#c99a5e'); cg.addColorStop(1, '#3d2610');
        c.fillStyle = cg;
        c.fillRect(x - cw / 2, top, cw, cy - top);
        c.strokeStyle = 'rgba(40,24,8,.75)'; c.lineWidth = .35 * k;
        for (let y = cy - .6 * k; y > top; y -= 1.1 * k) { c.beginPath(); c.moveTo(x - cw / 2, y); c.lineTo(x + cw / 2, y - .8 * k); c.stroke(); }
    }    function applyPlaqueFray(stage, style) {
        const step = PLAQUE_STEPS[stage];
        if (!step.fray) return;
        const sel = `.bbgl-title-card.is-progressive.is-progressive[data-sign-stage="${stage}"] .bbgl-title-card-sign-face`;
        const build = () => {
            const f = plaqueFray(step.fabric, drapeMaps.get(step.fabric), step.fray, step.rivets, step.leather, step.lining, step.fringe, step.curlHem, step.piping);
            const src = plaqueArtUrl(PLAQUE_DRAPE_ART[step.fabric]);
            const grime = step.clothDirt > 0 ? `${plaqueGrimeUrl(step.grime || 'cloth', step.clothDirt)}, ` : '';
            // clothShade (0-1): darkens the cloth art only, under the threads, so hems, stitching and trim keep their colour.
            const shade = step.clothShade > 0 ? `linear-gradient(rgba(0,0,0,${step.clothShade}), rgba(0,0,0,${step.clothShade})), ` : '';
            const artSize = `100% ${f.artPct.toFixed(3)}%`;
            style.textContent += `${sel}::before {\n` +
                `bottom: ${(-0.52 - f.extendPct).toFixed(3)}%;\n` +
                `background-image: ${grime}${f.threads}, ${shade}${src};\n` +
                `background-position: top;\nbackground-repeat: no-repeat;\nbackground-size: ${grime ? '100% 100%, ' : ''}100% 100%, ${shade ? artSize + ', ' : ''}${artSize};\n` +
                `-webkit-mask: ${f.mask} top / 100% 100% no-repeat;\nmask: ${f.mask} top / 100% 100% no-repeat;\n}\n`;
        };
        if (ensureDrapeMap(step.fabric, build)) build();
    }

    // Handwork on ink lettering, over the fabric's own PLAQUE_TEXT_FX. sloppy: shaky, uneven letters
    // (jitter*), a second shifted coat on each (overpaint, share of a 240-unit face), runs below some
    // letters (drips, lengths in font sizes), paint wicking out along the threads (wick), blotchy coverage
    // (splotch, size in face units) and dry-brush streaks across the strokes (dry).
    const PLAQUE_PAINT = {
        sloppy: {
            jitterRot: 2.2, jitterY: .8, jitterAlpha: .1, jitterScale: .04,
            overpaint: { offset: .35, alpha: .35 },
            drips: { chance: .2, len: [.12, .3], width: .04 },
            wick: { radius: .8, amt: .35 },
            splotch: { size: 9, amt: .25, pool: .2 },
            dry: { len: 16, thin: 1.1, amt: .3 }
        },
        // Wood type pressed by hand: letters take uneven ink, coverage goes patchy, and a few letters
        // were stamped twice slightly off.
        // Pressed on purpose: full, even coverage, only a little unevenness left.
        pressed: {
            jitterAlpha: .1, weaveMin: .62,
            splotch: { size: 6, amt: .12, pool: .05 }
        },
        stamped: {
            jitterAlpha: .25, weaveMin: .45,
            overpaint: { offset: 1.1, alpha: .3, chance: .15 },
            splotch: { size: 5, amt: .28, pool: .1 }
        }
    };
    const PLAQUE_DRAPE_BOX = { x0: .025, y0: .0104, w: .95, h: .9948 };
    const PLAQUE_TEXT_FX = {
        sheet: {
            mode: 'ink', color: [20, 18, 17], alpha: 1, bleed: .95,
            dispFold: 3, weaveMin: .3, weaveAmt: .7, weaveBias: .15, foldAmt: 0,
            jitterRot: 1.5, jitterY: .55, jitterAlpha: .08
        },
        canvas: {
            mode: 'ink', color: [42, 18, 10], alpha: 1, bleed: 1.5,
            dispFold: 3.5, weaveMin: .27, weaveAmt: .73, weaveBias: .18, foldAmt: 1,
            jitterRot: 1, jitterY: .3, jitterAlpha: .06
        },
        twill: {
            mode: 'ink', color: [24, 34, 62], alpha: .96, bleed: .5,
            dispFold: 1.2, weaveMin: .66, weaveAmt: .34, weaveBias: .08, foldAmt: .5,
            jitterRot: 0, jitterY: 0, jitterAlpha: .02, embolden: .045
        },
        felt: {
            mode: 'felt', fill: [218, 204, 226], stroke: [49, 0, 71], strokeW: .11,
            alpha: .82, dispFold: .9, foldAmt: 1, texAmt: .26
        },
        velvet: {
            mode: 'gold', goldTop: [240, 231, 183], goldBot: [214, 158, 52],
            alpha: .82, dispFold: .2, foldAmt: 0, texAmt: .32
        }
    };
    // Step key letterFx: changes to the fabric's PLAQUE_TEXT_FX from that step on. varsity2: a bright violet
    // keyline between each letter's fill and its dark purple border (trim, trimW in font sizes; the fill
    // covers its inner half), the fill shading from pale lilac to violet down each letter (fill, fillBot), a
    // satin sheen on it (sheen) and less pile texture so it reads smoother.
    const PLAQUE_LETTER_FX = {
        varsity2: { trim: [184, 112, 255], trimW: .05, fill: [238, 220, 255], fillBot: [172, 112, 236], sheen: .4, texAmt: .14 }
    };
    const drapeMaps = new Map();
    const drapeOrphans = new Map();
    // Font specs bakePlaqueTitle() has already waited on once.
    const plaqueFontTried = new Set();
    function ensureDrapeMap(fabric, onReady) {
        let entry = drapeMaps.get(fabric);
        if (entry) {
            if (entry.status === 'ready') return entry;
            if (entry.status === 'loading' && onReady) entry.waiters.add(onReady);
            return null;
        }
        entry = { status: 'loading', waiters: new Set([...(drapeOrphans.get(fabric) || []), ...(onReady ? [onReady] : [])]) };
        drapeOrphans.delete(fabric);
        drapeMaps.set(fabric, entry);
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = plaqueArtSrc(PLAQUE_DRAPE_ART[fabric]);
        img.decode().then(() => {
            const maxW = 640, scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
            const w = Math.max(1, Math.round(img.naturalWidth * scale));
            const h = Math.max(1, Math.round(img.naturalHeight * scale));
            const c = document.createElement('canvas');
            c.width = w; c.height = h;
            const ctx = c.getContext('2d', { willReadFrequently: true });
            ctx.drawImage(img, 0, 0, w, h);
            const src = ctx.getImageData(0, 0, w, h).data;
            const n = w * h;
            const R = new Float32Array(n), G = new Float32Array(n), B = new Float32Array(n);
            const alpha = new Float32Array(n), lum = new Float32Array(n);
            for (let i = 0, j = 0; i < n; i++, j += 4) {
                const r = src[j] / 255, g = src[j + 1] / 255, b = src[j + 2] / 255;
                R[i] = r; G[i] = g; B[i] = b;
                alpha[i] = src[j + 3] / 255;
                lum[i] = .2126 * r + .7152 * g + .0722 * b;
            }
            // Measure central face mean luminance so macro folds center around 0 on the drape face.
            let sumL = 0, cntL = 0;
            const x1 = Math.floor(w * .16), x2 = Math.ceil(w * .84), y1 = Math.floor(h * .12), y2 = Math.ceil(h * .76);
            for (let y = y1; y < y2; y++) for (let x = x1; x < x2; x++) {
                const i = y * w + x;
                if (alpha[i] > .85) { sumL += lum[i]; cntL++; }
            }
            const meanL = cntL ? sumL / cntL : .5;
            const macro = blurSeparable(lum, w, h, w * .032, w * .032);
            const micro = blurSeparable(lum, w, h, Math.max(1.2, w * .006), Math.max(1.2, w * .006));
            const fold = new Float32Array(n), rawGrain = new Float32Array(n), grain = new Float32Array(n);
            const isDark = fabric === 'felt' || fabric === 'velvet';
            let sumF2 = 0, sumG2 = 0, cntF = 0;
            for (let i = 0; i < n; i++) rawGrain[i] = lum[i] - micro[i];
            for (let y = y1; y < y2; y++) for (let x = x1; x < x2; x++) {
                const i = y * w + x;
                if (alpha[i] > .85) {
                    const df = macro[i] - meanL;
                    sumF2 += df * df;
                    sumG2 += rawGrain[i] * rawGrain[i];
                    cntF++;
                }
            }
            const fNorm = isDark
                ? Math.max(.03, Math.sqrt(cntF ? sumF2 / cntF : .001) * 2.1)
                : Math.max(.12, meanL);
            const gNorm = Math.max(.015, Math.sqrt(cntF ? sumG2 / cntF : .001) * (isDark ? 1.6 : 1.8));
            for (let i = 0; i < n; i++) {
                const fl = (macro[i] - meanL) / fNorm;
                fold[i] = fl < -1 ? -1 : fl > 1 ? 1 : fl;
                const gr = rawGrain[i] / gNorm;
                grain[i] = gr < -1 ? -1 : gr > 1 ? 1 : gr;
            }
            // Sobel gradient of smooth macro folds only (extra-smoothed on dark fabrics so creases never double).
            const dispSrc = isDark ? blurSeparable(fold, w, h, w * .018, w * .018) : fold;
            const gx = new Float32Array(n), gy = new Float32Array(n);
            let maxG = .001;
            for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
                const i = y * w + x;
                const dx = dispSrc[i - w + 1] + 2 * dispSrc[i + 1] + dispSrc[i + w + 1] - dispSrc[i - w - 1] - 2 * dispSrc[i - 1] - dispSrc[i + w - 1];
                const dy = dispSrc[i + w - 1] + 2 * dispSrc[i + w] + dispSrc[i + w + 1] - dispSrc[i - w - 1] - 2 * dispSrc[i - w] - dispSrc[i - w + 1];
                gx[i] = dx; gy[i] = dy;
                if (x >= x1 && x < x2 && y >= y1 && y < y2) {
                    const m = Math.hypot(dx, dy);
                    if (m > maxG) maxG = m;
                }
            }
            const invG = 1 / Math.max(.08, maxG * .65);
            for (let i = 0; i < n; i++) {
                gx[i] = Math.max(-1.0, Math.min(1.0, gx[i] * invG));
                gy[i] = Math.max(-1.0, Math.min(1.0, gy[i] * invG));
            }
            Object.assign(entry, { status: 'ready', w, h, R, G, B, alpha, fold, grain, gx, gy });
            const cbs = [...entry.waiters];
            entry.waiters.clear();
            cbs.forEach(cb => cb());
        }).catch(() => {
            // Dropped rather than kept as an error, so the next layout tries the image again. Until
            // then the card shows its plain DOM lettering.
            // Its waiters (the fray rule, which nothing else re-requests) carry over to that next try.
            drapeMaps.delete(fabric);
            drapeOrphans.set(fabric, [...entry.waiters]);
            entry.waiters.clear();
        });
        return null;
    }

    // Underglow: purple light spilling out under the hem only, between the curls. Built from the drape's own
    // silhouette: each column lights from its lowest cloth pixel downward, then the light is blurred twice (a
    // rim and a wide spill) and cut back to below that line, so nothing shows beside or above the cloth.
    // A canvas on the card under the sign and the rank emblem, lined up with the face and taller than it.
    const PLAQUE_GLOW_H = 1.6;
    // The glow's shape, in % of the face's height unless noted. fall: how far the source light runs down
    // from the hem. rimBlur/spillBlur: [x, y] blur of each layer; rim/spill: their weights. srcIn-srcFull:
    // where the light source fades in from each end (face units of 240); outIn-outFull: the same cut on the
    // finished light, so the blur's spread is kept off the curls too.
    const PLAQUE_GLOW = { fall: 4, rimBlur: [3.2, 1.5], spillBlur: [8, 7], rim: .45, spill: 1.8, alpha: .6, srcIn: 30, srcFull: 35, outIn: 27, outFull: 31 };
    function plaqueUnderglow(face, step, map, fw, fh) {
        const card = face.closest('.bbgl-title-card');
        let glow = card && card.querySelector(':scope > .bbgl-plq-glow');
        if (!card || !step || !step.underglow) { if (glow) glow.remove(); face._plqGlowKey = ''; return; }
        // The face's box in the card (face -> sign -> card offset chain), so the glow lines up with the drape.
        const place = el => {
            let x = 0, y = 0;
            for (let n = face; n && n !== card; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
            Object.assign(el.style, { left: `${x}px`, top: `${y}px`, width: `${fw}px`, height: `${fh * PLAQUE_GLOW_H}px` });
        };
        if (glow) place(glow);
        const w = Math.ceil(fw * 1.5), h = Math.ceil(fh * PLAQUE_GLOW_H * 1.5);
        const key = `${step.fabric}|${w}x${h}`;
        if (glow && face._plqGlowKey === key) return;
        const db = PLAQUE_DRAPE_BOX, fhPx = h / PLAQUE_GLOW_H;
        const hem = new Float32Array(w).fill(-1);
        for (let x = 0; x < w; x++) {
            const u = (x / w - db.x0) / db.w;
            if (u < 0 || u > 1) continue;
            const mx = Math.round(u * (map.w - 1));
            for (let my = map.h - 1; my >= 0; my--) if (map.alpha[my * map.w + mx] > .5) { hem[x] = (db.y0 + my / (map.h - 1) * db.h) * fhPx; break; }
        }
        let lo = hem.findIndex(v => v >= 0), hi = w - 1;
        while (hi >= 0 && hem[hi] < 0) hi--;
        if (lo < 0) return;
        for (let x = 0; x < w; x++) if (hem[x] < 0) hem[x] = x < lo ? hem[lo] : x > hi ? hem[hi] : hem[x - 1];
        const s = fhPx / 100;
        // Only the straight hem between the curls lights: the curls hang off the board, so nothing glows under
        // them. side(x) fades the light out toward each curl (face units of 240; the curls end near 40).
        const G = PLAQUE_GLOW;
        const side = (x, a, b) => { const u = x / w * 240; return smooth(a, b, u) * smooth(a, b, 240 - u); };
        const src = new Float32Array(w * h);
        for (let x = lo; x <= hi; x++) {
            const m = side(x, G.srcIn, G.srcFull);
            if (m <= 0) continue;
            const y0 = Math.max(0, Math.floor(hem[x] - 2 * s));
            for (let y = y0; y < h; y++) src[y * w + x] = m * Math.exp(-Math.max(0, y - hem[x]) / (G.fall * s));
        }
        // Two layers of the same source: a tight rim of light right at the hem, and a soft spill blurred mostly
        // downward (little sideways, so it stays even along the hem) so it reads as a lamp hidden under the cloth.
        const rim = blurSeparable(src, w, h, G.rimBlur[0] * s, G.rimBlur[1] * s);
        const spill = blurSeparable(src, w, h, G.spillBlur[0] * s, G.spillBlur[1] * s);
        if (!glow) {
            glow = document.createElement('canvas');
            glow.className = 'bbgl-plq-glow';
            glow.setAttribute('aria-hidden', 'true');
            card.prepend(glow);
            place(glow);
        }
        glow.width = w; glow.height = h;
        const gctx = glow.getContext('2d'), img = gctx.createImageData(w, h), d = img.data;
        for (let x = 0; x < w; x++) {
            const m = side(x, G.outIn, G.outFull);
            if (m <= 0) continue;
            for (let y = 0; y < h; y++) {
                // A soft cut just above the hem: the cloth covers what's above it anyway, this only keeps
                // light out of the gaps where the hem meets the curls.
                const cut = smooth(hem[x] - 4 * s, hem[x] + 1 * s, y);
                const k = y * w + x;
                const a = Math.min(1, rim[k] * G.rim + spill[k] * G.spill) * cut * m;
                if (a < .004) continue;
                const i = k * 4;
                d[i] = 118; d[i + 1] = 40; d[i + 2] = 204; d[i + 3] = Math.round(a * G.alpha * 255);
            }
        }
        gctx.putImageData(img, 0, 0);
        face._plqGlowKey = key;
    }

    function bakePlaqueTitle(face, items, key) {
        if (!face) return;
        const card = face.closest('.bbgl-title-card.is-progressive');
        const step = card && PLAQUE_STEPS[parseInt(card.dataset.signStage, 10)];
        const fabric = step && step.fabric;
        const paint = step && step.paint && PLAQUE_PAINT[step.paint];
        const lfx = step && step.letterFx && PLAQUE_LETTER_FX[step.letterFx];
        const fx = fabric && PLAQUE_TEXT_FX[fabric] && { ...PLAQUE_TEXT_FX[fabric], ...(paint || {}), ...(lfx || {}) };
        const fw = face.offsetWidth, fh = face.offsetHeight;
        if (!fx || !(fw > 0 && fh > 0) || !items.length) {
            face.classList.remove('has-baked-title');
            return;
        }
        // Oversample at least 2x so displacement stays crisp even on 1x displays.
        const dpr = Math.max(2, Math.min(3, window.devicePixelRatio || 1));
        const cw = Math.ceil(fw * dpr), ch = Math.ceil(fh * dpr);
        // underglow is in the key so a step that only adds or drops the glow doesn't stop at the early return below.
        const fullKey = `${fabric}|${step.paint || ''}|${step.letterFx || ''}|${step.flair || 0}|${step.underglow ? 'glow' : ''}|${cw}x${ch}|${key}`;
        if (face._plqBakeKey === fullKey && face.classList.contains('has-baked-title')) return;

        // Re-lays out every card on screen, not just this face: the card is often rebuilt while the
        // image loads (boot renders, then the first sync re-renders), and this face is gone by then.
        const relayoutAll = () => {
            if (typeof layoutPlaqueTitle !== 'function') return;
            document.querySelectorAll('.bbgl-title-card-sign-face .bbgl-title-card-value').forEach(layoutPlaqueTitle);
        };
        const map = ensureDrapeMap(fabric, relayoutAll);
        if (!map) return;
        plaqueUnderglow(face, step, map, fw, fh);

        // Chrome can draw canvas text in a web font that hasn't finished loading as nothing at all,
        // and the bake would then be kept as done. So the lettering's fonts are loaded first; the
        // plain DOM lettering shows until then. A font that won't load (blocked, offline) is tried
        // once, then baked with whatever the browser falls back to.
        if (document.fonts && document.fonts.check) {
            const specs = [...new Set(items.map(it => `${it.fontStyle} ${it.fontWeight} ${it.fontSize}px ${it.fontFamily}`))]
                .filter(s => !plaqueFontTried.has(s) && !document.fonts.check(s));
            if (specs.length) {
                specs.forEach(s => plaqueFontTried.add(s));
                face.classList.remove('has-baked-title');
                face._plqBakeKey = '';
                Promise.all(specs.map(s => document.fonts.load(s).catch(() => {}))).then(relayoutAll);
                return;
            }
        }

        // Scratch canvas for crisp vector text at device pixels.
        const txtC = document.createElement('canvas');
        txtC.width = cw; txtC.height = ch;
        const tctx = txtC.getContext('2d', { willReadFrequently: true });
        tctx.textAlign = 'center';
        tctx.textBaseline = 'alphabetic';

        const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
        const scaleRef = cw / 240;

        for (const it of items) {
            tctx.save();
            tctx.font = `${it.fontStyle} ${it.fontWeight} ${(it.fontSize * dpr).toFixed(2)}px ${it.fontFamily}`;
            const m = tctx.measureText(it.text);
            const asc = m.fontBoundingBoxAscent || it.fontSize * dpr * .78;
            const desc = m.fontBoundingBoxDescent || it.fontSize * dpr * .22;
            const yOff = (asc - desc) / 2;
            let px = (it.cx + it.dx) * dpr;
            let py = (it.top + it.bh / 2 + it.dy) * dpr;
            let rot = it.rot;
            let charAlpha = 1;
            if (fx.jitterRot && !it.isLabel) {
                const h1 = hash(it.seed * 3 + 1) * 2 - 1;
                const h2 = hash(it.seed * 3 + 2) * 2 - 1;
                const h3 = hash(it.seed * 3 + 3);
                rot += h1 * fx.jitterRot * Math.PI / 180;
                py += h2 * fx.jitterY * scaleRef;
                charAlpha = 1 - h3 * fx.jitterAlpha;
            }
            tctx.translate(px, py);
            if (rot) tctx.rotate(rot);
            if (it.sx !== 1) tctx.scale(it.sx, 1);
            if (fx.jitterScale && !it.isLabel) {
                tctx.scale(1 + (hash(it.seed * 3 + 4) * 2 - 1) * fx.jitterScale, 1 + (hash(it.seed * 3 + 5) * 2 - 1) * fx.jitterScale);
            }

            if (fx.mode === 'ink') {
                const [r, g, b] = fx.color;
                const a = fx.alpha * charAlpha;
                tctx.fillStyle = `rgba(${r},${g},${b},${a.toFixed(3)})`;
                if (fx.bleed) {
                    tctx.shadowColor = `rgba(${r},${g},${b},${(a * .55).toFixed(3)})`;
                    tctx.shadowBlur = fx.bleed * dpr;
                }
                tctx.fillText(it.text, 0, yOff);
                if (fx.embolden) {
                    tctx.strokeStyle = tctx.fillStyle;
                    tctx.lineWidth = it.fontSize * dpr * fx.embolden;
                    tctx.lineJoin = 'round';
                    tctx.strokeText(it.text, 0, yOff);
                }
                if (fx.overpaint && !it.isLabel && (fx.overpaint.chance == null || hash(it.seed * 5 + 9) < fx.overpaint.chance)) {
                    const o = fx.overpaint.offset * scaleRef, ang = hash(it.seed * 5 + 7) * Math.PI * 2;
                    tctx.globalAlpha = fx.overpaint.alpha;
                    tctx.fillText(it.text, Math.cos(ang) * o, yOff + Math.sin(ang) * o);
                    tctx.globalAlpha = 1;
                }
                if (fx.drips && !it.isLabel && it.text.trim() && hash(it.seed * 7 + 3) < fx.drips.chance) {
                    const fs = it.fontSize * dpr, [l0, l1] = fx.drips.len;
                    const len = fs * (l0 + (l1 - l0) * hash(it.seed * 7 + 4));
                    const dx = (hash(it.seed * 7 + 5) - .5) * m.width * .3;
                    const dw = fs * fx.drips.width * (.7 + .6 * hash(it.seed * 7 + 6)), y0 = yOff - fs * .06;
                    tctx.beginPath();
                    tctx.moveTo(dx - dw / 2, y0);
                    tctx.quadraticCurveTo(dx - dw * .2, y0 + len * .6, dx - dw * .3, y0 + len);
                    tctx.lineTo(dx + dw * .3, y0 + len);
                    tctx.quadraticCurveTo(dx + dw * .2, y0 + len * .6, dx + dw / 2, y0);
                    tctx.closePath();
                    tctx.fill();
                    tctx.beginPath();
                    tctx.arc(dx, y0 + len, dw * .5, 0, Math.PI * 2);
                    tctx.fill();
                }
            } else if (fx.mode === 'felt') {
                const dim = it.dim;
                if (fx.strokeW > 0) {
                    const [sr, sg, sb] = fx.stroke;
                    tctx.strokeStyle = `rgba(${Math.round(sr * dim)},${Math.round(sg * dim)},${Math.round(sb * dim)},${fx.alpha})`;
                    tctx.lineWidth = it.fontSize * dpr * fx.strokeW;
                    tctx.lineJoin = 'round';
                    tctx.miterLimit = 2;
                    tctx.strokeText(it.text, 0, yOff);
                }
                if (fx.trim) {
                    const [tr, tg, tb] = fx.trim;
                    tctx.strokeStyle = `rgba(${Math.round(tr * dim)},${Math.round(tg * dim)},${Math.round(tb * dim)},${fx.alpha})`;
                    tctx.lineWidth = it.fontSize * dpr * fx.trimW;
                    tctx.strokeText(it.text, 0, yOff);
                }
                const [fr, fg, fb] = fx.fill;
                const fillCol = c => `rgba(${Math.round(c[0] * dim)},${Math.round(c[1] * dim)},${Math.round(c[2] * dim)},${fx.alpha})`;
                if (fx.fillBot) {
                    const grd = tctx.createLinearGradient(0, yOff - asc * .8, 0, yOff);
                    grd.addColorStop(0, fillCol(fx.fill)); grd.addColorStop(1, fillCol(fx.fillBot));
                    tctx.fillStyle = grd;
                } else tctx.fillStyle = `rgba(${Math.round(fr * dim)},${Math.round(fg * dim)},${Math.round(fb * dim)},${fx.alpha})`;
                tctx.fillText(it.text, 0, yOff);
            } else if (fx.mode === 'gold') {
                const dim = it.dim;
                const mid = fx.goldTop.map((v, k) => Math.round(v * .55 + fx.goldBot[k] * .45));
                {
                    const grd = tctx.createLinearGradient(0, yOff - asc * .82, 0, yOff + desc * .25);
                    const c = arr => `rgba(${Math.round(arr[0] * dim)},${Math.round(arr[1] * dim)},${Math.round(arr[2] * dim)},${fx.alpha})`;
                    grd.addColorStop(0, c(fx.goldTop));
                    grd.addColorStop(.5, c(mid));
                    grd.addColorStop(1, c(fx.goldBot));
                    tctx.fillStyle = grd;
                    tctx.fillText(it.text, 0, yOff);
                }
            }
            tctx.restore();
        }

        // Felt flair, sewn on like the letters (same border, keyline and fill). 'feltDash': a pair of swept wing
        // streaks either side of The (a long one over a short one, tapering outward), and three bold chevrons
        // pointing outward off each end of the bottom row, fading as they go.
        // 'feltStars': a four-point sparkle star either side of The and off each end of the bottom row, and a
        // varsity swoosh under the bottom row, thick under its first letter and tapering out past its last.
        // 'feltWings': feltStars with the chevrons past each bottom-row star.
        const feltFlair = fx.mode === 'felt' && { feltDash: { dash: 1, wings: 1 }, feltStars: { stars: 1, swoosh: 1 }, feltWings: { stars: 1, swoosh: 1, wings: 1 } }[step.flair];
        if (feltFlair) {
            const label = items.find(it => it.isLabel);
            const lines = new Map();
            for (const it of items) {
                if (it.isLabel || !it.text.trim()) continue;
                const key = Math.round(it.top / (it.fontSize * .6));
                if (!lines.has(key)) lines.set(key, []);
                lines.get(key).push(it);
            }
            const bottom = [...lines.values()].sort((p, q) => q[0].top - p[0].top)[0];
            const paintShape = (path, fs, y0, y1) => {
                tctx.save();
                tctx.lineJoin = 'round';
                if (fx.strokeW > 0) { path(); tctx.strokeStyle = `rgba(${fx.stroke.join(',')},${fx.alpha})`; tctx.lineWidth = fs * fx.strokeW; tctx.stroke(); }
                if (fx.trim) { path(); tctx.strokeStyle = `rgba(${fx.trim.join(',')},${fx.alpha})`; tctx.lineWidth = fs * fx.trimW; tctx.stroke(); }
                path();
                if (fx.fillBot) {
                    const g = tctx.createLinearGradient(0, y0, 0, y1);
                    g.addColorStop(0, `rgba(${fx.fill.join(',')},${fx.alpha})`); g.addColorStop(1, `rgba(${fx.fillBot.join(',')},${fx.alpha})`);
                    tctx.fillStyle = g;
                } else tctx.fillStyle = `rgba(${fx.fill.join(',')},${fx.alpha})`;
                tctx.fill();
                tctx.restore();
            };
            const sparkle = (x, y, r, fs) => paintShape(() => {
                tctx.beginPath();
                for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + i * Math.PI / 4, rad = i % 2 ? r * .3 : r; tctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); }
                tctx.closePath();
            }, fs, y - r, y + r);
            if (label) {
                tctx.font = `${label.fontStyle} ${label.fontWeight} ${(label.fontSize * dpr).toFixed(2)}px ${label.fontFamily}`;
                const lw = tctx.measureText(label.text).width, fs = label.fontSize * dpr;
                const cx = label.cx * dpr, cy = (label.top + label.bh / 2) * dpr;
                for (const dir of [-1, 1]) {
                    if (feltFlair.stars) sparkle(cx + dir * (lw / 2 + fs * .6), cy, fs * .42, fs);
                    if (feltFlair.dash) {
                        for (const [dy, len, t, lift] of [[-.13, 1.25, .14, .14], [.17, .8, .11, .05]]) {
                            const x0 = cx + dir * (lw / 2 + fs * .28), y0 = cy + dy * fs, x1 = x0 + dir * fs * len, y1 = y0 - fs * lift, h = fs * t;
                            paintShape(() => {
                                tctx.beginPath();
                                tctx.moveTo(x0, y0 - h / 2);
                                tctx.quadraticCurveTo((x0 + x1) / 2, y0 - h * .55 - fs * lift * .2, x1, y1);
                                tctx.quadraticCurveTo((x0 + x1) / 2, y0 + h * .2 - fs * lift * .2, x0, y0 + h / 2);
                                tctx.quadraticCurveTo(x0 - dir * h * .45, y0, x0, y0 - h / 2);
                                tctx.closePath();
                            }, fs, y1 - h, y0 + h);
                        }
                    }
                }
            }
            if (bottom) {
                const fs = bottom[0].fontSize * dpr;
                tctx.font = `${bottom[0].fontStyle} ${bottom[0].fontWeight} ${fs.toFixed(2)}px ${bottom[0].fontFamily}`;
                const asc = tctx.measureText('H').fontBoundingBoxAscent || fs * .78, desc = tctx.measureText('H').fontBoundingBoxDescent || fs * .22;
                const pts = bottom.map(it => {
                    const hw = tctx.measureText(it.text).width / 2;
                    return { x: (it.cx + it.dx) * dpr, hw, cy: (it.top + it.bh / 2 + it.dy) * dpr };
                }).sort((p, q) => p.x - q.x);
                const first = pts[0], last = pts[pts.length - 1];
                const xl = first.x - first.hw, xr = last.x + last.hw;
                const capMid = c => c + (asc - desc) / 2 - fs * .36;
                for (const [end, dir] of [[first, -1], [last, 1]]) {
                    const sx = (dir < 0 ? xl : xr) + dir * fs * (feltFlair.stars ? .42 : -.06), sy = capMid(end.cy);
                    if (feltFlair.stars) sparkle(sx, sy, fs * .24, fs);
                    if (feltFlair.wings) {
                        // Three chevrons, each fainter than the last, the first just off the row's end.
                        const ch = fs * .5, cw = fs * .24, t = fs * .1, gap = fs * .17;
                        for (let n = 0; n < 3; n++) {
                            const ax = sx + dir * (fs * (feltFlair.stars ? .34 : .16) + n * gap);
                            tctx.save();
                            tctx.globalAlpha = 1 - n * .28;
                            paintShape(() => {
                                tctx.beginPath();
                                tctx.moveTo(ax, sy - ch / 2); tctx.lineTo(ax + dir * cw, sy); tctx.lineTo(ax, sy + ch / 2);
                                tctx.lineTo(ax + dir * t * .2, sy + ch / 2); tctx.lineTo(ax + dir * t, sy + ch / 2);
                                tctx.lineTo(ax + dir * (cw + t), sy); tctx.lineTo(ax + dir * t, sy - ch / 2);
                                tctx.closePath();
                            }, fs * .55, sy - ch / 2, sy + ch / 2);
                            tctx.restore();
                        }
                    }
                }
                // Swoosh: along the letters' baselines (following the bend), thick at the left, tapering to a point.
                const base = p => p.cy + (asc - desc) / 2 + fs * .1;
                const x0 = xl - fs * .05, x1 = xr + fs * .3, ym = base(pts[pts.length >> 1]), yl = base(first), yr = base(last) - fs * .06;
                const th = fs * .085;
                if (feltFlair.swoosh) paintShape(() => {
                    tctx.beginPath();
                    tctx.moveTo(x0, yl - th * .5);
                    tctx.quadraticCurveTo((x0 + x1) / 2, ym + (ym - (yl + yr) / 2) - th * .3, x1, yr - th * .1);
                    tctx.quadraticCurveTo((x0 + x1) / 2, ym + (ym - (yl + yr) / 2) + th * .9, x0 + th * .3, yl + th * .55);
                    tctx.quadraticCurveTo(x0 - th * .25, yl, x0, yl - th * .5);
                    tctx.closePath();
                }, fs * .5, ym - th, ym + th);
            }
        }

        // Felt 'feltNeon': lit neon tubes instead of sewn accents (a white-hot core in a lilac tube, its bloom added
        // after the bake). Beside The, a circuit trace either side: a line that kinks up into a hollow node, over a
        // shorter line ending in a dot. Off each end of the bottom row, four equalizer bars, fading outward.
        // Drawn on their own canvas, then bent with the cloth's folds like the letters.
        let neonC = null;
        if (fx.mode === 'felt' && step.flair === 'feltNeon') {
            neonC = document.createElement('canvas');
            neonC.width = cw; neonC.height = ch;
            const n = neonC.getContext('2d');
            n.lineCap = 'round'; n.lineJoin = 'round';
            const tube = (path, lw, alpha) => {
                n.save();
                n.globalAlpha = alpha;
                path(); n.strokeStyle = 'rgb(186,122,255)'; n.lineWidth = lw; n.stroke();
                path(); n.strokeStyle = 'rgb(253,246,255)'; n.lineWidth = lw * .42; n.stroke();
                n.restore();
            };
            const label = items.find(it => it.isLabel);
            if (label) {
                tctx.font = `${label.fontStyle} ${label.fontWeight} ${(label.fontSize * dpr).toFixed(2)}px ${label.fontFamily}`;
                const lw = tctx.measureText(label.text).width, fs = label.fontSize * dpr;
                const cx = label.cx * dpr, cy = (label.top + label.bh / 2) * dpr, t = fs * .11, r = fs * .09;
                for (const dir of [-1, 1]) {
                    const x0 = cx + dir * (lw / 2 + fs * .3), y1 = cy - fs * .06, y2 = cy + fs * .2, X = d => x0 + dir * d * fs;
                    tube(() => {
                        n.beginPath();
                        n.moveTo(X(0), y1); n.lineTo(X(.5), y1); n.lineTo(X(.72), y1 - fs * .22); n.lineTo(X(1), y1 - fs * .22);
                        n.moveTo(X(1) + dir * r * 2, y1 - fs * .22);
                        n.arc(X(1) + dir * r, y1 - fs * .22, r, dir < 0 ? Math.PI : 0, (dir < 0 ? Math.PI : 0) + Math.PI * 2);
                    }, t, 1);
                    tube(() => {
                        n.beginPath();
                        n.moveTo(X(.14), y2); n.lineTo(X(.6), y2);
                        n.moveTo(X(.8), y2); n.lineTo(X(.8) + dir * .01, y2);
                    }, t, .9);
                }
            }
            const lines = new Map();
            for (const it of items) {
                if (it.isLabel || !it.text.trim()) continue;
                const k = Math.round(it.top / (it.fontSize * .6));
                if (!lines.has(k)) lines.set(k, []);
                lines.get(k).push(it);
            }
            const bottom = [...lines.values()].sort((p, q) => q[0].top - p[0].top)[0];
            if (bottom) {
                const fs = bottom[0].fontSize * dpr;
                tctx.font = `${bottom[0].fontStyle} ${bottom[0].fontWeight} ${fs.toFixed(2)}px ${bottom[0].fontFamily}`;
                const asc = tctx.measureText('H').fontBoundingBoxAscent || fs * .78, desc = tctx.measureText('H').fontBoundingBoxDescent || fs * .22;
                const pts = bottom.map(it => ({ x: (it.cx + it.dx) * dpr, hw: tctx.measureText(it.text).width / 2, cy: (it.top + it.bh / 2 + it.dy) * dpr, rot: it.rot || 0 }))
                    .sort((p, q) => p.x - q.x);
                const first = pts[0], last = pts[pts.length - 1], capH = fs * .56;
                // The bars carry on along the bottom line's hem curve (PLAQUE_BEND_FABRIC hem), each upright to it;
                // without one, straight on from the end letter at its tilt.
                const hem = (PLAQUE_BEND_FABRIC[fabric] || {}).hem;
                const curveAt = (end, x) => {
                    if (!hem) return { y: end.cy + Math.tan(end.rot) * (x - end.x), th: end.rot };
                    const u = (x - cw / 2) / cw, ue = (end.x - cw / 2) / cw;
                    return { y: end.cy + plaqueHemDy(hem, u, cw) - plaqueHemDy(hem, ue, cw), th: Math.atan(plaqueHemSlope(hem, u)) };
                };
                const off = (asc - desc) / 2 - fs * .36;
                for (const [end, dir] of [[first, -1], [last, 1]]) {
                    const sx = end.x + dir * (end.hw + fs * .26);
                    [.9, .55, .78, .36].forEach((hgt, i) => {
                        const x = sx + dir * i * fs * .21, hh = capH * hgt / 2;
                        // The bar and its offset from the letters' middle turn with the curve.
                        const { y, th } = curveAt(end, x), sn = Math.sin(th), cs = Math.cos(th);
                        const bx = x - off * sn, by = y + off * cs;
                        tube(() => { n.beginPath(); n.moveTo(bx + hh * sn, by - hh * cs); n.lineTo(bx - hh * sn, by + hh * cs); }, fs * .1, 1 - i * .13);
                    });
                }
            }
        }

        // Small accents in the lettering's own ink (step key flair): a dash with a diamond tip either side of
        // the "The" label, and a small diamond off each end of every title line. Drawn here so they bend and
        // soak into the cloth exactly like the letters.
        // flair 'stars': athletic accents instead: a small star and two short bars either side of The, and
        // two stacked speed bars off each end of the bottom title line.
        // 'starsThe' is the first half: The's accents only.
        if ((step.flair === 'stars' || step.flair === 'starsThe') && fx.mode === 'ink') {
            const [fr, fg, fb] = fx.color;
            tctx.save();
            tctx.fillStyle = `rgba(${fr},${fg},${fb},${(fx.alpha * .9).toFixed(3)})`;
            const star = (x, y, s) => {
                tctx.beginPath();
                for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * .42 : s; tctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
                tctx.closePath(); tctx.fill();
            };
            const label = items.find(it => it.isLabel);
            if (label) {
                tctx.font = `${label.fontStyle} ${label.fontWeight} ${(label.fontSize * dpr).toFixed(2)}px ${label.fontFamily}`;
                const lw = tctx.measureText(label.text).width, fs = label.fontSize * dpr;
                const cx = label.cx * dpr, cy = (label.top + label.bh / 2) * dpr;
                for (const dir of [-1, 1]) {
                    const sx = cx + dir * (lw / 2 + fs * .5);
                    star(sx, cy, fs * .28);
                    const b0 = sx + dir * fs * .42, bl = fs * .75, bh = fs * .09;
                    for (const off of [-.13, .13]) tctx.fillRect(Math.min(b0, b0 + dir * bl), cy + off * fs - bh / 2, bl, bh);
                }
            }
            const lines = new Map();
            for (const it of items) {
                if (it.isLabel) continue;
                const key = Math.round(it.top / (it.fontSize * .6));
                if (!lines.has(key)) lines.set(key, []);
                lines.get(key).push(it);
            }
            const bottom = [...lines.values()].sort((p, q) => q[0].top - p[0].top)[0];
            if (bottom && step.flair === 'stars') {
                bottom.sort((p, q) => p.cx - q.cx);
                const fs = bottom[0].fontSize * dpr;
                for (const [it, dir] of [[bottom[0], -1], [bottom[bottom.length - 1], 1]]) {
                    const x0 = (it.cx + it.dx) * dpr + dir * fs * .45, y = (it.top + it.bh / 2 + it.dy) * dpr;
                    const bh = fs * .1;
                    for (const [off, len] of [[-.14, .7], [.14, .45]]) {
                        const L = fs * len;
                        tctx.save();
                        tctx.translate(x0, y + off * fs);
                        tctx.scale(dir, 1);
                        tctx.beginPath(); tctx.moveTo(0, -bh / 2); tctx.lineTo(L, -bh / 2); tctx.lineTo(L - bh, bh / 2); tctx.lineTo(0, bh / 2); tctx.closePath(); tctx.fill();
                        tctx.restore();
                    }
                }
            }
            tctx.restore();
        } else if (step.flair && fx.mode === 'ink') {
            const [fr, fg, fb] = fx.color;
            tctx.save();
            tctx.fillStyle = tctx.strokeStyle = `rgba(${fr},${fg},${fb},${(fx.alpha * .9).toFixed(3)})`;
            const diamond = (x, y, s) => { tctx.beginPath(); tctx.moveTo(x, y - s); tctx.lineTo(x + s * .7, y); tctx.lineTo(x, y + s); tctx.lineTo(x - s * .7, y); tctx.closePath(); tctx.fill(); };
            const label = items.find(it => it.isLabel);
            if (label) {
                tctx.font = `${label.fontStyle} ${label.fontWeight} ${(label.fontSize * dpr).toFixed(2)}px ${label.fontFamily}`;
                const lw = tctx.measureText(label.text).width, fs = label.fontSize * dpr;
                const cx = label.cx * dpr, cy = (label.top + label.bh / 2) * dpr;
                tctx.lineWidth = Math.max(1, fs * .07);
                for (const dir of [-1, 1]) {
                    const a = cx + dir * (lw / 2 + fs * .3), b = a + dir * fs * .9;
                    tctx.beginPath(); tctx.moveTo(a, cy); tctx.lineTo(b, cy); tctx.stroke();
                    diamond(b + dir * fs * .12, cy, fs * .16);
                }
            }
            const lines = new Map();
            for (const it of items) {
                if (it.isLabel) continue;
                const key = Math.round(it.top / (it.fontSize * .6));
                if (!lines.has(key)) lines.set(key, []);
                lines.get(key).push(it);
            }
            // Only the bottom title line gets them.
            const bottom = [...lines.values()].sort((p, q) => q[0].top - p[0].top).slice(0, 1);
            for (const line of bottom) {
                line.sort((p, q) => p.cx - q.cx);
                const first = line[0], last = line[line.length - 1], fs = first.fontSize * dpr;
                // A small scroll off each end: a stroke that swings out and curls back into a spiral, drawn for the
                // right end and mirrored for the left.
                for (const [it, dir] of [[first, -1], [last, 1]]) {
                    const x0 = (it.cx + it.dx) * dpr + dir * fs * .42, y = (it.top + it.bh / 2 + it.dy) * dpr;
                    const L = fs * .6, r = fs * .13;
                    tctx.save();
                    tctx.translate(x0, y); tctx.scale(dir, 1);
                    tctx.lineWidth = Math.max(1, fs * .065); tctx.lineCap = 'round';
                    tctx.beginPath();
                    tctx.moveTo(0, fs * .08);
                    tctx.bezierCurveTo(L * .35, fs * .22, L * .7, -fs * .28, L, -fs * .06);
                    tctx.arc(L - r, -fs * .06, r, 0, Math.PI * 1.55, false);
                    tctx.stroke();
                    tctx.beginPath(); tctx.arc(L - r * 1.05, -fs * .09, fs * .045, 0, Math.PI * 2); tctx.fill();
                    tctx.restore();
                }
            }
            tctx.restore();
        }
        const txtData = tctx.getImageData(0, 0, cw, ch).data;
        let minX = cw, minY = ch, maxX = -1, maxY = -1;
        for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
            if (txtData[(y * cw + x) * 4 + 3] > 2) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
            }
        }
        if (maxX < minX) {
            face.classList.remove('has-baked-title');
            return;
        }
        const pad = Math.ceil(6 * dpr);
        minX = Math.max(0, minX - pad); minY = Math.max(0, minY - pad);
        maxX = Math.min(cw - 1, maxX + pad); maxY = Math.min(ch - 1, maxY + pad);

        let canvas = face.querySelector(':scope > .bbgl-plq-canvas');
        if (!canvas) {
            canvas = document.createElement('canvas');
            canvas.className = 'bbgl-plq-canvas';
            canvas.setAttribute('aria-hidden', 'true');
            face.appendChild(canvas);
        }
        if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
        const octx = canvas.getContext('2d');
        const outImg = octx.createImageData(cw, ch);
        const out = outImg.data;

        const mw = map.w, mh = map.h, db = PLAQUE_DRAPE_BOX;
        const dispPx = fx.dispFold * scaleRef;
        const sampleMap = (arr, u, v) => {
            const fx0 = u * (mw - 1), fy0 = v * (mh - 1);
            const ix = fx0 | 0, iy = fy0 | 0;
            const tx = fx0 - ix, ty = fy0 - iy;
            const ix1 = ix < mw - 1 ? ix + 1 : ix, iy1 = iy < mh - 1 ? iy + 1 : iy;
            const i00 = iy * mw + ix, i10 = iy * mw + ix1, i01 = iy1 * mw + ix, i11 = iy1 * mw + ix1;
            return (arr[i00] * (1 - tx) + arr[i10] * tx) * (1 - ty) + (arr[i01] * (1 - tx) + arr[i11] * tx) * ty;
        };
        const bw = maxX - minX + 1, bh = maxY - minY + 1;
        const dispR = new Float32Array(bw * bh), dispG = new Float32Array(bw * bh);
        const dispB = new Float32Array(bw * bh), dispA = new Float32Array(bw * bh);
        for (let y = minY; y <= maxY; y++) {
            const v = (y / ch - db.y0) / db.h;
            const vc = v < 0 ? 0 : v > 1 ? 1 : v;
            // Keep "The" at the top unwarped on felt/velvet (fade displacement in below y = 22%).
            const dp = dispPx * (fx.mode === 'ink' ? 1 : smooth(.22, .30, y / ch));
            for (let x = minX; x <= maxX; x++) {
                const u = (x / cw - db.x0) / db.w;
                const uc = u < 0 ? 0 : u > 1 ? 1 : u;
                const sx = x - sampleMap(map.gx, uc, vc) * dp;
                const sy = y - sampleMap(map.gy, uc, vc) * dp;
                const ix = Math.floor(sx), iy = Math.floor(sy);
                if (ix < 0 || iy < 0 || ix >= cw - 1 || iy >= ch - 1) continue;
                const tx = sx - ix, ty = sy - iy;
                const w00 = (1 - tx) * (1 - ty), w10 = tx * (1 - ty), w01 = (1 - tx) * ty, w11 = tx * ty;
                const j00 = (iy * cw + ix) * 4, j10 = j00 + 4, j01 = j00 + cw * 4, j11 = j01 + 4;
                const a = (txtData[j00 + 3] * w00 + txtData[j10 + 3] * w10 + txtData[j01 + 3] * w01 + txtData[j11 + 3] * w11) / 255;
                if (a < .004) continue;
                const bi = (y - minY) * bw + (x - minX);
                const ia = 1 / (a * 255);
                dispA[bi] = a;
                const a00 = txtData[j00 + 3] * w00, a10 = txtData[j10 + 3] * w10, a01 = txtData[j01 + 3] * w01, a11 = txtData[j11 + 3] * w11;
                dispR[bi] = (txtData[j00] * a00 + txtData[j10] * a10 + txtData[j01] * a01 + txtData[j11] * a11) * ia / 255;
                dispG[bi] = (txtData[j00 + 1] * a00 + txtData[j10 + 1] * a10 + txtData[j01 + 1] * a01 + txtData[j11 + 1] * a11) * ia / 255;
                dispB[bi] = (txtData[j00 + 2] * a00 + txtData[j10 + 2] * a10 + txtData[j01 + 2] * a01 + txtData[j11 + 2] * a11) * ia / 255;
            }
        }

        const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
        // Wicking: paint creeps past the stroke edge wherever the blurred coverage outruns the stroke.
        const halo = fx.wick ? blurSeparable(dispA, bw, bh, fx.wick.radius * scaleRef, fx.wick.radius * scaleRef) : null;
        const inkR = fx.color ? fx.color[0] / 255 : 0, inkG = fx.color ? fx.color[1] / 255 : 0, inkB = fx.color ? fx.color[2] / 255 : 0;
        for (let y = minY; y <= maxY; y++) {
            const v = (y / ch - db.y0) / db.h;
            if (v < 0 || v > 1) continue;
            const by = y - minY;
            for (let x = minX; x <= maxX; x++) {
                const u = (x / cw - db.x0) / db.w;
                if (u < 0 || u > 1) continue;
                const aDrape = sampleMap(map.alpha, u, v);
                if (aDrape < .05) continue;
                const bx = x - minX, bi = by * bw + bx;
                const a = dispA[bi];
                const hl = halo ? halo[bi] : 0;
                if (a < .004 && hl < .01) continue;
                const fold = sampleMap(map.fold, u, v);
                const gr = sampleMap(map.grain, u, v);
                const oi = (y * cw + x) * 4;

                if (fx.mode === 'ink') {
                    const dr = sampleMap(map.R, u, v), dg = sampleMap(map.G, u, v), dbC = sampleMap(map.B, u, v);
                    const wv = clamp01(fx.weaveMin + fx.weaveAmt * smooth(-.85, .45, gr + fx.weaveBias));
                    const fShade = clamp01(1 + fold * fx.foldAmt);
                    const solid = a >= .004;
                    let pa = a;
                    if (halo) {
                        const creep = Math.max(0, hl * 1.8 - a) * fx.wick.amt * (.4 + .6 * smooth(-.6, .6, gr)) * (.4 + plqNoise(x / (5 * scaleRef), y / (5 * scaleRef), 31));
                        pa = clamp01(a + creep * (1 - a));
                    }
                    if (fx.splotch) {
                        const s = fx.splotch.size * scaleRef, n = plqFbm(x / s, y / s, 41, 3);
                        pa = clamp01(pa * (1 - fx.splotch.amt * smooth(.45, .66, n)) * (1 + fx.splotch.pool * smooth(.45, .3, n)));
                    }
                    if (fx.dry) {
                        pa *= 1 - fx.dry.amt * smooth(.6, .8, plqNoise(x / (fx.dry.len * scaleRef), y / (fx.dry.thin * scaleRef), 53));
                    }
                    out[oi] = Math.round(clamp01(dr * (solid ? dispR[bi] : inkR) * fShade) * 255);
                    out[oi + 1] = Math.round(clamp01(dg * (solid ? dispG[bi] : inkG) * fShade) * 255);
                    out[oi + 2] = Math.round(clamp01(dbC * (solid ? dispB[bi] : inkB) * fShade) * 255);
                    out[oi + 3] = Math.round(clamp01(pa * wv * aDrape) * 255);
                } else {
                    const tex = fx.texAmt || 0;
                    const texShade = 1 + gr * tex * .48;
                    const texAlpha = clamp01(1 - tex * .52 * (1 - smooth(-.8, .45, gr)));
                    const foldLit = Math.max(.35, Math.min(1.55, 1 + fold * fx.foldAmt * .75));
                    const lit = foldLit * texShade;
                    let r = dispR[bi], g = dispG[bi], b = dispB[bi];
                    if (fx.mode === 'felt') {
                        r = clamp01(r * lit);
                        g = clamp01(g * lit);
                        b = clamp01(b * lit);
                        // sheen: a satin shine on the light fill (not the dark border), brightest where the folds
                        // face the light, plus one broad diagonal glint across the title.
                        if (fx.sheen) {
                            const m = smooth(.5, .72, (dispR[bi] + dispG[bi] + dispB[bi]) / 3);
                            if (m > 0) {
                                const gx = x / cw + y / ch * .55 - .62, glint = Math.exp(-gx * gx / .012);
                                const sh = fx.sheen * m * (.55 * smooth(-.05, .45, fold) + .7 * glint);
                                r = clamp01(r + (1 - r) * sh);
                                g = clamp01(g + (1 - g) * sh);
                                b = clamp01(b + (1 - b) * sh * .9);
                            }
                        }
                    } else {
                        if (lit < 1) {
                            const d = 1 - lit;
                            r = clamp01(r * (1 - d * .68));
                            g = clamp01(g * (1 - d * .84));
                            b = clamp01(b * (1 - d * 1.0));
                        } else {
                            const hi = (lit - 1) * .85;
                            r = clamp01(r + (1 - r) * hi * .85);
                            g = clamp01(g + (.97 - g) * hi * .75);
                            b = clamp01(b + (.85 - b) * hi * .55);
                        }
                    }
                    out[oi] = Math.round(r * 255);
                    out[oi + 1] = Math.round(g * 255);
                    out[oi + 2] = Math.round(b * 255);
                    out[oi + 3] = Math.round(clamp01(a * texAlpha * aDrape) * 255);
                }
            }
        }
        // An empty bake (text drawn before its font was usable) must not hide the DOM lettering or be kept.
        // A near-empty one means the letters were measured mid-animation and landed off the cloth: retry shortly.
        let ink = 0;
        for (let i = 3; i < out.length; i += 4) if (out[i]) ink++;
        // Low bar on purpose: patchy paint (stamped) is still real lettering; the failure case is a handful of pixels.
        if (ink < items.length * 4 * dpr * dpr) {
            face.classList.remove('has-baked-title');
            face._plqBakeKey = '';
            face._plqRetries = (face._plqRetries || 0) + 1;
            if (face._plqRetries <= 20) setTimeout(() => {
                const v = face.isConnected && face.querySelector('.bbgl-title-card-value');
                if (v && typeof layoutPlaqueTitle === 'function') layoutPlaqueTitle(v);
            }, 150);
            return;
        }
        face._plqRetries = 0;
        octx.putImageData(outImg, 0, 0);
        // Bloom by shadow: the source is drawn far off-canvas and only its blurred shadow lands on the face.
        const bloom = (src, color, blur, op) => {
            octx.save();
            octx.globalCompositeOperation = op;
            octx.shadowColor = color; octx.shadowBlur = blur * dpr; octx.shadowOffsetX = cw * 2;
            octx.drawImage(src, -cw * 2, 0);
            octx.restore();
        };
        if (neonC) {
            const nd = neonC.getContext('2d').getImageData(0, 0, cw, ch).data;
            let y0 = ch, y1 = -1;
            for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (nd[(y * cw + x) * 4 + 3]) { if (y < y0) y0 = y; y1 = y; break; }
            const wC = document.createElement('canvas');
            wC.width = cw; wC.height = ch;
            const wctx = wC.getContext('2d'), wi = wctx.createImageData(cw, ch), wo = wi.data;
            const padY = Math.ceil(dispPx) + 2;
            for (let y = Math.max(0, y0 - padY); y <= Math.min(ch - 1, y1 + padY); y++) {
                const v = (y / ch - db.y0) / db.h;
                if (v < 0 || v > 1) continue;
                const dp = dispPx * smooth(.22, .30, y / ch);
                for (let x = 0; x < cw; x++) {
                    const u = (x / cw - db.x0) / db.w;
                    if (u < 0 || u > 1) continue;
                    const aDrape = sampleMap(map.alpha, u, v);
                    if (aDrape < .05) continue;
                    const sx = x - sampleMap(map.gx, u, v) * dp, sy = y - sampleMap(map.gy, u, v) * dp;
                    const ix = Math.floor(sx), iy = Math.floor(sy);
                    if (ix < 0 || iy < 0 || ix >= cw - 1 || iy >= ch - 1) continue;
                    const tx = sx - ix, ty = sy - iy, j = (iy * cw + ix) * 4, o = (y * cw + x) * 4;
                    const w = [(1 - tx) * (1 - ty), tx * (1 - ty), (1 - tx) * ty, tx * ty], js = [j, j + 4, j + cw * 4, j + cw * 4 + 4];
                    let a = 0, r = 0, g = 0, b = 0;
                    for (let q = 0; q < 4; q++) { const aw = nd[js[q] + 3] * w[q]; a += aw; r += nd[js[q]] * aw; g += nd[js[q] + 1] * aw; b += nd[js[q] + 2] * aw; }
                    if (a < 1) continue;
                    wo[o] = r / a; wo[o + 1] = g / a; wo[o + 2] = b / a; wo[o + 3] = a * aDrape;
                }
            }
            wctx.putImageData(wi, 0, 0);
            bloom(wC, 'rgba(184,104,255,1)', 4, 'source-over');
            bloom(wC, 'rgba(150,70,255,.8)', 11, 'source-over');
            octx.drawImage(wC, 0, 0);
        }
        face._plqBakeKey = fullKey;
        face.classList.add('has-baked-title');
    }
