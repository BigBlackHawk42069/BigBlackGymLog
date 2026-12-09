
/**
 *  [SECTION X] DEV TOOLS
 *  ========================================================================
 *  Everything in this file is dev-only. release-build.ps1 (via build-root.js's
 *  DEVTOOLS_FILES set) drops this entire file when producing BigBlackGymLog.js —
 *  it only ever ships in the dev build. The single point of contact with
 *  production code is the guarded `initDevTools()` call in init() (10-section-ix-init.js).
 */
(function() {
    const btnStyle = 'background:#444;color:#fff;border:1px solid #666;padding:4px 6px;border-radius:3px;cursor:pointer;font-family:sans-serif;font-size:10px;line-height:1.3;';
    const smallBtn = 'flex:1;min-width:0;padding:4px 3px;font-size:10px;';
    const inputStyle = 'width:48px;background:#333;color:#fff;border:1px solid #666;border-radius:3px;padding:3px 4px;font-family:sans-serif;font-size:10px;';
    const selectStyle = 'flex:1;min-width:0;background:#333;color:#fff;border:1px solid #666;border-radius:3px;padding:3px 3px;font-family:sans-serif;font-size:10px;';
    const ACTIVE_BG = '#6a1b9a';
    const POS_KEY = 'bbgl_dev_widget_pos';
    const SIZE_KEY = 'bbgl_dev_widget_size';

    // Set at load rather than in initDevTools(), so it's in place before any doc can be fetched.
    runtime._devDocsBase = 'https://raw.githubusercontent.com/BigBlackHawk42069/BigBlackGymLog/dev/Assets/UserDocs/';

    let widgetEl = null;
    let toggleBtn = null;
    // Minimized hides the widget while dev mode stays on; kept for the session.
    const MIN_KEY = 'bbgldev_minimized';
    let minimized = sessionStorage.getItem(MIN_KEY) === '1';

    function setMinimized(on) {
        minimized = !!on;
        sessionStorage.setItem(MIN_KEY, minimized ? '1' : '0');
        renderDevToggleUI();
    }
    let refreshTimer = null;
    // Section refreshers run on a short tick while the widget is open, so every readout tracks what
    // the level bar is actually showing (including mid-animation and real syncs).
    const refreshers = [];

    function setDevMode(on) {
        runtime.devMode = !!on;
        sessionStorage.setItem(KEYS.DEV_MODE, String(runtime.devMode));
        if (!runtime.devMode && clearBooksPreview) clearBooksPreview();
        if (runtime.devMode) { minimized = false; sessionStorage.setItem(MIN_KEY, '0'); }
        renderDevToggleUI();
        Log.info(`Developer mode ${runtime.devMode ? 'ENABLED' : 'DISABLED'}`);
    }

    function renderDevToggleUI() {
        const shown = runtime.devMode && !minimized;
        if (widgetEl) widgetEl.style.display = shown ? 'flex' : 'none';
        if (toggleBtn) {
            toggleBtn.style.background = runtime.devMode ? ACTIVE_BG : '#444';
            toggleBtn.style.outline = runtime.devMode && minimized ? '2px dashed #ce93d8' : 'none';
            toggleBtn.title = runtime.devMode && minimized ? 'Restore the BBGL dev widget' : 'Toggle BBGL dev mode';
        }
        clearInterval(refreshTimer);
        refreshTimer = null;
        if (shown) {
            runRefreshers();
            refreshTimer = setInterval(runRefreshers, 300);
        }
    }

    function runRefreshers() {
        refreshers.forEach(fn => {
            try { fn(); } catch (e) { /* UI not built yet */ }
        });
    }

    // One block of the widget's vertical stack; the divider sits on its top edge.
    function buildDevSection(title, children) {
        const section = document.createElement('div');
        section.style.cssText = 'display:flex;flex-direction:column;gap:4px;min-width:0;margin:0 6px 6px;padding:6px 7px 7px;background:#2c2c2c;border:1px solid #3d3d3d;border-left:3px solid #6a1b9a;border-radius:4px;';
        const label = document.createElement('div');
        label.textContent = title;
        label.style.cssText = 'color:#ce93d8;font-family:sans-serif;font-size:10px;font-weight:bold;text-transform:uppercase;letter-spacing:0.6px;margin-bottom:1px;';
        section.appendChild(label);
        children.forEach(c => section.appendChild(c));
        return section;
    }

    function buildDevButton(text, onClick, extraStyle) {
        const btn = document.createElement('button');
        btn.textContent = text;
        btn.style.cssText = btnStyle + (extraStyle || '');
        btn.onclick = onClick;
        return btn;
    }

    function buildRow(children, extraStyle) {
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;gap:3px;align-items:center;' + (extraStyle || '');
        children.forEach(c => row.appendChild(c));
        return row;
    }

    function buildSelect(options) {
        const sel = document.createElement('select');
        sel.style.cssText = selectStyle;
        options.forEach(([value, label]) => {
            const opt = document.createElement('option');
            opt.value = value;
            opt.textContent = label;
            sel.appendChild(opt);
        });
        return sel;
    }

    // The refreshers call these every 300ms; writing only on change keeps an idle widget from
    // restyling itself and waking the page's DOM observer (it lives outside #bbgl-panel) each tick.
    function setActive(btn, on) {
        if (btn._bbglActive === on) return;
        btn._bbglActive = on;
        btn.style.background = on ? ACTIVE_BG : '#444';
    }

    function setTextIfChanged(el, text) {
        if (el.textContent !== text) el.textContent = text;
    }

    // ─── Level helpers ──────────────────────────────────────────────────────
    // Level ▲ clicks that land while a level sequence is playing add their EXP without joining the
    // animation queue (runLevelAnimationQueue() only ever extends to _targetLevelExp, which these
    // never touch); the bar's number follows the clicks and snaps to the total once it finishes.
    let levelUpSnapPending = false;

    // The EXP total the bar is displaying right now (lags the real total while it animates).
    function shownLevelExp() {
        if (levelUpSnapPending) return getLiveLevelExp();
        return runtime._lastLevelExp !== undefined ? runtime._lastLevelExp : getLiveLevelExp();
    }

    function addNextLevelExp() {
        const p = calculateLevelProgress(getLiveLevelExp());
        runtime.careerLevelExp = (runtime.careerLevelExp || 0) + Math.max(1, p.expToNext - p.expInLevel);
    }

    // Drives the level bar directly instead of dispatching bbgl:dataUpdated, whose listener also
    // rebuilds the calendar (restarting today's jewel shine) for EXP that changes nothing there.
    function devLevelUp() {
        if (!runtime._isAnimatingLevel) {
            addNextLevelExp();
            updateLevelBar();
            return;
        }
        addNextLevelExp();
        if (levelUpSnapPending) return;
        levelUpSnapPending = true;
        const tick = () => {
            if (runtime._isAnimatingLevel) {
                // The sequence writes its own level number as each step lands; keep ours on top,
                // unless it's mid-atrophy, where the digits belong to that sequence.
                const target = calculateLevelProgress(getLiveLevelExp());
                if (target.atrophy === calculateLevelProgress(runtime._lastLevelExp).atrophy) {
                    getLevelBars().forEach(b => {
                        if (b.container.dataset.level !== String(target.level)) setLevelBarNumber(b, target.level);
                    });
                }
                requestAnimationFrame(tick);
                return;
            }
            levelUpSnapPending = false;
            // Silent: snaps to the new total instead of queueing another climb. A snap plays no
            // sequence, so the titles page's rank readout is repainted here instead.
            updateLevelBar(true);
            refreshRankDisplays();
            runRefreshers();
        };
        requestAnimationFrame(tick);
    }

    function shownProgress() {
        return calculateLevelProgress(shownLevelExp());
    }

    // Writes the real EXP for (atrophy, level) into runtime.careerLevelExp rather than a cosmetic
    // override, so Train/Level Up keep advancing from the previewed spot. Today's real synced EXP
    // sits on top of careerLevelExp in getLiveLevelExp(), so it's netted out to land exactly.
    // Snaps instead of animating: the level-up animation queue crawls through big jumps.
    // frac (0-1) lands that far into the level. The gain glow's baseline restarts at the new spot,
    // so the next Train lights only what it adds.
    function jumpToLevel(atrophy, level, frac = 0) {
        const lvl = Math.min(LEVEL_CAP, Math.max(0, level));
        const todayReal = getLiveLevelExp() - (runtime.careerLevelExp || 0);
        let target = 0;
        for (let a = 0; a < atrophy; a++) target += LEVEL_ATRO_BUDGETS[a];
        for (let lv = 0; lv < lvl; lv++) target += computeLevelExpCost(lv, atrophy);
        // Fractional EXP so low levels (a few dozen EXP each) land exactly; 100% stops a hair short of
        // the level-up so the bar reads as full without levelling.
        if (lvl < LEVEL_CAP) {
            const cost = computeLevelExpCost(lvl, atrophy);
            target += frac >= 1 ? cost - .001 : cost * Math.max(0, frac);
        }
        runtime.careerLevelExp = Math.max(0, target - todayReal);
        const newTotal = getLiveLevelExp();
        runtime._lastLevelExp = newTotal;
        // A jump beats the plaque step's rank EXP until the step is changed again (setStage).
        delete runtime._rankDisplayExp;
        if (typeof refreshRankDisplays === 'function') refreshRankDisplays();
        getLevelBars().forEach(b => {
            b.fill._gainBase = null;
            renderLevelBarInstant(b, newTotal);
        });
        window.dispatchEvent(new CustomEvent('bbgl:dataUpdated'));
        runRefreshers();
    }

    // Reward popups only ever fire once per id (viewState.rewardsSeen), so a tier you've already
    // atrophied past in testing stays silent. Wiping the matching ids makes it play again.
    function clearRewardMemory(prefixes) {
        const seen = viewState.rewardsSeen;
        if (!seen) return;
        Object.keys(seen).forEach(id => {
            if (!prefixes || prefixes.some(pre => id.startsWith(pre))) delete seen[id];
        });
        saveViewState();
    }

    // ─── API Counter (widget header, no section) ────────────────────────────
    function buildApiCounter() {
        const hud = document.createElement('div');
        hud.id = 'bbgl-api-hud';
        hud.style.cssText = 'color:#aaa;font-family:sans-serif;font-size:10px;text-align:center;margin-bottom:3px;';
        hud.innerHTML = `API Calls: ${runtime.apiCallTotal}`;
        return hud;
    }

    // ─── Level Preview section (XP/level testing) ──────────────────────────
    function buildLevelPreviewSection() {
        const addExp = gain => {
            runtime.careerLevelExp = (runtime.careerLevelExp || 0) + gain;
            window.dispatchEvent(new CustomEvent('bbgl:dataUpdated'));
        };
        const tierBtn = smallBtn;

        // Snaps to Lv 99, then adds the last level's EXP normally (like Level ▲) so the real
        // sequence plays for the current tier: atrophy on A0/A1, Fully Bricked on A2.
        const atrophyBtn = buildDevButton('Play Atrophy', async () => {
            const { atrophy, level } = shownProgress();
            if (isFullyBricked(atrophy, level)) return;
            // Fresh docs first: the saved copy is otherwise kept for a day.
            localStorage.removeItem(KEYS.LEVEL_DOCS);
            await prefetchLevelDocs(99);
            // So the modal at the end plays every time you test the sequence.
            clearRewardMemory(['atrophy:', 'bricked']);
            jumpToLevel(atrophy, LEVEL_CAP - 1);
            addNextLevelExp();
            window.dispatchEvent(new CustomEvent('bbgl:dataUpdated'));
        }, smallBtn);
        refreshers.push(() => {
            const p = shownProgress();
            const t = p.atrophy < 2 ? `Finish Atrophy ${p.atrophy}` : 'Fully Bricked sequence';
            if (atrophyBtn.title !== t) atrophyBtn.title = t;
        });
        const dayTierRow = buildRow([
            ['Green Day', 1000],
            ['Gold Day', 1500],
            ['Diamond Day', 2000]
        ].map(([label, e]) => buildDevButton(label, () => addExp(computeDailyLevelExp(e, true, false)), tierBtn)));

        // Follows today's real Happy Jump state, like a real train would.
        const trainRow = buildRow([100, 150, 400].map(e => buildDevButton(`Train ${e}E`, () => {
            const { hjDaySet } = DataController.getHappyJumpData();
            addExp(computeDailyLevelExp(e, true, hjDaySet.has(Formatter.dateLogical())));
        }, tierBtn)));

        // Level stepper: the input always mirrors the level on the bar; typing a level jumps to it
        // within the current atrophy tier.
        const levelInput = document.createElement('input');
        levelInput.type = 'number';
        levelInput.step = '1';
        levelInput.style.cssText = inputStyle + 'flex:1;text-align:center;';
        levelInput.title = 'Current level (edit to jump within this atrophy)';
        levelInput.addEventListener('change', () => {
            const lvl = parseInt(levelInput.value, 10);
            if (!Number.isFinite(lvl)) return;
            jumpToLevel(shownProgress().atrophy, lvl);
            levelInput.blur();
        });
        levelInput.addEventListener('keydown', e => { if (e.key === 'Enter') levelInput.dispatchEvent(new Event('change')); });

        const downBtn = buildDevButton('▼ Level', () => {
            const p = shownProgress();
            if (p.level > 0) jumpToLevel(p.atrophy, p.level - 1);
            else if (p.atrophy > 0) jumpToLevel(p.atrophy - 1, LEVEL_CAP - 1);
        }, smallBtn);
        // Level Up adds the EXP normally so the real level-up animation still plays (once — see devLevelUp()).
        const upBtn = buildDevButton('Level ▲', devLevelUp, smallBtn);
        const levelRow = buildRow([downBtn, levelInput, upBtn]);

        // Fill stepper: drops the bar anywhere in the current level, to test the gain glow from there.
        const fillSlider = document.createElement('input');
        fillSlider.type = 'range';
        fillSlider.min = '0';
        fillSlider.max = '100';
        fillSlider.step = '1';
        fillSlider.style.cssText = 'flex:1;';
        const fillLabel = document.createElement('span');
        fillLabel.style.cssText = 'color:#fff;font-size:10px;width:34px;text-align:right;';
        const levelPct = p => p.expToNext > 0 ? Math.round((p.expInLevel / p.expToNext) * 100) : 0;
        fillSlider.addEventListener('input', () => {
            fillLabel.textContent = fillSlider.value + '%';
            const p = shownProgress();
            jumpToLevel(p.atrophy, p.level, fillSlider.value / 100);
        });
        const fillRow = buildRow([fillSlider, fillLabel]);

        refreshers.push(() => {
            if (document.activeElement !== fillSlider) {
                const pct = String(levelPct(shownProgress()));
                if (fillSlider.value !== pct) fillSlider.value = pct;
                fillLabel.textContent = pct + '%';
            }
        });

        refreshers.push(() => {
            if (document.activeElement === levelInput) return;
            const p = shownProgress();
            if (levelInput.min !== '0') levelInput.min = '0';
            if (levelInput.max !== String(LEVEL_CAP)) levelInput.max = String(LEVEL_CAP);
            if (levelInput.value !== String(p.level)) levelInput.value = p.level;
        });

        return buildDevSection('Level Preview', [buildRow([atrophyBtn]), dayTierRow, trainRow, levelRow, fillRow]);
    }

    // ─── Calendar Preview section ───────────────────────────────────────────
    function buildCalendarPreviewSection() {
        const tierBtn = smallBtn;

        // Puts a new-sticker post-it on last week's latest sticker day (or the most recent earlier one
        // if last week has none). Clearing it only drops the override; the sticker's real state is untouched.
        const placeNewNote = withStack => {
            const today = Formatter.dateLogical();
            const thisWeek = getWeekKey(today);
            const lastWeek = getWeekKey(Formatter.dateISO(...(d => [d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()])(new Date(Formatter.parse(today).getTime() - 7 * 86400000))));
            const days = [...DataController.getStickerMap().keys()].filter(d => getWeekKey(d) < thisWeek).sort();
            const target = days.filter(d => getWeekKey(d) === lastWeek).pop() || days.pop();
            if (!target) { Log.info('[dev] No sticker days before this week to put a post-it on'); return; }
            runtime._devNewNoteDate = target;
            runtime._devPostItStackDate = withStack ? target : null;
            Log.info(`[dev] New sticker post-it${withStack ? ' over a 3-note stack' : ''} on ${target}${getWeekKey(target) === lastWeek ? '' : ' (last week has no sticker)'}`);
            if (dom.panel) renderPanelContent();
        };
        const newNoteRow = buildRow([
            buildDevButton('New Sticker Post-it', () => placeNewNote(false), tierBtn),
            buildDevButton('+ 3-Note Stack', () => placeNewNote(true), tierBtn)
        ]);

        // Seasonal header hemisphere (runtime._devHemisphere, read by isSouthernHemisphere() in 04).
        const seasonSelect = document.createElement('select');
        seasonSelect.style.cssText = selectStyle;
        seasonSelect.innerHTML = `<option value="">Seasons: Auto (${isSouthernHemisphere() ? 'Southern' : 'Northern'} by time zone)</option><option value="north">Seasons: Northern</option><option value="south">Seasons: Southern</option>`;
        seasonSelect.value = runtime._devHemisphere || '';
        seasonSelect.addEventListener('change', () => {
            runtime._devHemisphere = seasonSelect.value || null;
            if (dom.panel) renderPanelContent();
        });
        const seasonRow = buildRow([seasonSelect]);

        // Weekly bar override (runtime._devWeeklyBars, read by injectWeeklyBar() in 07).
        const barsSelect = document.createElement('select');
        barsSelect.style.cssText = selectStyle;
        barsSelect.innerHTML = '<option value="">Weekly bars: Real</option><option value="off">Weekly bars: Diamond uncharged</option><option value="on">Weekly bars: Diamond charged</option><option value="mix">Weekly bars: Diamond 1-4 + charged</option><option value="all">Weekly bars: Every tube, 2 uncharged + 2 charged</option>';
        barsSelect.value = runtime._devWeeklyBars || '';
        barsSelect.addEventListener('change', () => {
            runtime._devWeeklyBars = barsSelect.value || null;
            if (dom.panel) renderPanelContent();
        });
        const barsRow = buildRow([barsSelect]);

        return buildDevSection('Calendar Preview', [newNoteRow, seasonRow, barsRow]);
    }

    // ─── Messages Preview section ───────────────────────────────────────────
    // Check now ignores the 0/12 TCT schedule. Version and Installed fake the targeting inputs
    // (runtime._devMsgVersion, _devMsgFirstSeen, read by getEligibleMessages() in 07); blank = real.
    function buildMessagesPreviewSection() {
        const checkRow = buildRow([
            buildDevButton('Check Now', () => checkMessages(true), smallBtn),
            buildDevButton('Reset Seen', () => {
                const st = loadMessageState();
                st.seenTs = 0;
                saveMessageState(st);
                refreshMessageUI();
            }, smallBtn),
            buildDevButton('Fresh Install', () => {
                localStorage.removeItem(KEYS.MESSAGES);
                loadMessageState();
                scheduleMessageCheck();
                refreshMessageUI();
                Log.info('[dev] Messages state reset as a new install');
            }, smallBtn)
        ]);

        const verInput = document.createElement('input');
        verInput.type = 'text';
        verInput.placeholder = SCRIPT_VERSION;
        verInput.title = 'Script version to target as (blank = real)';
        verInput.style.cssText = inputStyle + 'flex:1;width:auto;min-width:0;';
        verInput.value = runtime._devMsgVersion || '';
        const seenInput = document.createElement('input');
        seenInput.type = 'text';
        seenInput.placeholder = 'Installed YYYY-MM-DD';
        seenInput.title = 'First-run date to target as, UTC (blank = real)';
        seenInput.style.cssText = inputStyle + 'flex:1.4;width:auto;min-width:0;';
        seenInput.value = runtime._devMsgFirstSeen ? new Date(runtime._devMsgFirstSeen).toISOString().slice(0, 10) : '';
        const apply = () => {
            runtime._devMsgVersion = verInput.value.trim() || null;
            const t = Date.parse(seenInput.value.trim());
            runtime._devMsgFirstSeen = Number.isFinite(t) ? t : null;
            if (!runtime._devMsgFirstSeen) seenInput.value = '';
            refreshMessageUI();
        };
        verInput.addEventListener('change', apply);
        seenInput.addEventListener('change', apply);
        const fakeRow = buildRow([verInput, seenInput]);

        const info = document.createElement('div');
        info.style.cssText = 'color:#aaa;font-family:sans-serif;font-size:10px;line-height:1.4;white-space:pre-line;';
        refreshers.push(() => {
            const st = loadMessageState();
            const fmt = ms => ms ? new Date(ms).toISOString().slice(0, 16).replace('T', ' ') + ' TCT' : '-';
            const shown = getEligibleMessages(st).length - 1;
            const listed = st.manifest && Array.isArray(st.manifest.messages) ? st.manifest.messages.length : 0;
            setTextIfChanged(info, `Next check: ${fmt(st.nextCheck)}\nLast check: ${fmt(st.lastCheck)}\nShown ${shown} of ${listed} listed · ${hasUnreadMessage(st) ? 'unread' : 'read'}${isScriptRetired(st) ? ' · RETIRED' : ''}`);
        });

        return buildDevSection('Messages Preview', [checkRow, fakeRow, info]);
    }

    // ─── Rank Preview section (ranks, plaque steps, popups) ────────────────
    // Ranks I–XV run atrophy-major: I–V are A0's five bands, VI–X A1's, XI–XV A2's.
    const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'];

    function buildRankPreviewSection() {
        let start = 0;
        const bands = LEVEL_TITLE_BANDS.map(band => {
            const b = { start, max: band.max };
            start = band.max + 1;
            return b;
        });
        // Jumping to a band also fires that band's rank popup (forced, so an already-seen one still
        // shows) — the real one comes off the level sequence, this is just for looking at it.
        const rankBtns = ROMAN.map((numeral, r) => {
            const atrophy = Math.floor(r / bands.length),
                band = r % bands.length;
            const btn = buildDevButton(numeral, () => {
                jumpToLevel(atrophy, bands[band].start);
                emitReward({ kind: 'rank', id: `rank:${atrophy}:${band}`, atrophy, band, label: LEVEL_TITLE_BANDS[band].titles[atrophy] }, true);
            }, smallBtn);
            btn.title = `${LEVEL_TITLE_BANDS[band].titles[atrophy]} · A${atrophy} Lv ${bands[band].start}–${bands[band].max}`;
            return { btn, atrophy, band };
        });

        // Snaps straight to A2 Lv 100: jumpToLevel() renders the bars instantly and sets _lastLevelExp,
        // so no level sequence (and none of its popups) runs.
        const brickedBtn = buildDevButton('Fully Bricked', () => jumpToLevel(2, LEVEL_CAP), smallBtn + 'padding:6px 3px;font-weight:bold;');

        refreshers.push(() => {
            const p = shownProgress();
            const bricked = isFullyBricked(p.atrophy, p.level);
            rankBtns.forEach(({ btn, atrophy, band }) => {
                const b = bands[band];
                setActive(btn, !bricked && atrophy === p.atrophy && p.level >= (band === 0 ? -Infinity : b.start) && p.level <= b.max);
            });
            setActive(brickedBtn, bricked);
        });

        const rankRows = [0, 5, 10].map(i => buildRow(rankBtns.slice(i, i + 5).map(r => r.btn)));
        return buildDevSection('Rank Preview', [...rankRows, buildRow([brickedBtn]), ...buildPlaqueControls()]);
    }

    // ─── Title Preview section (stat-title board testing) ───────────────────
    // A fully unlocked copy of the titles page's star board. Picks follow the real two-click rule
    // (handleTitleStarPick(), 07-section-vi-ui.js): the first click is the adjective and parks in
    // runtime._titlePick, so the real card shows its one-word preview; the second is the noun and
    // commits the pair to runtime._devTitleOverride (read by getLiveStatTitleSelection() behind
    // runtime.devMode) instead of the player's saved title.
    const ROLE_BG = {
        '': '#333',
        secondary: '#00838f',
        primary: ACTIVE_BG,
        both: `linear-gradient(135deg,#00838f 50%,${ACTIVE_BG} 50%)`
    };

    function buildTitlePreviewSection() {
        function refreshTitleUI() {
            if (typeof refreshStatTitleUI === 'function') refreshStatTitleUI();
        }

        const cells = [];
        const pick = (stat, phase) => {
            const pending = runtime._titlePick;
            if (!pending) {
                runtime._titlePick = { stat, phase };
            } else {
                runtime._devTitleOverride = { primary: { stat, phase }, secondary: pending };
                runtime._titlePick = null;
            }
            refreshTitleUI();
            renderBoard();
        };

        // str+def over spd+dex puts str/spd in the left column and def/dex in the right, like the page.
        const board = document.createElement('div');
        board.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:3px 6px;';
        STAT_KEYS.forEach(stat => {
            const block = document.createElement('div');
            block.style.cssText = 'display:flex;flex-direction:column;gap:2px;min-width:0;';
            const label = document.createElement('div');
            label.textContent = achStatFull(stat);
            label.style.cssText = 'color:#aaa;font-family:sans-serif;font-size:9px;font-weight:bold;text-align:center;';
            block.appendChild(label);
            [0, 5].forEach(offset => {
                block.appendChild(buildRow(STAT_TITLE_THRESHOLDS.slice(offset, offset + 5).map((_, i) => {
                    const phase = offset + i;
                    const words = STAT_TITLE_WORDS[stat][phase];
                    const cell = buildDevButton(String(phase + 1), () => pick(stat, phase), 'flex:1;min-width:0;padding:3px 0;font-size:9px;border-radius:2px;');
                    cell.title = `${words.adj} • ${words.noun} · Tier ${phase + 1}`;
                    cells.push({ cell, stat, phase });
                    return cell;
                }), 'gap:2px;'));
            });
            board.appendChild(block);
        });

        const status = document.createElement('div');
        status.style.cssText = 'font-family:sans-serif;font-size:10px;text-align:center;min-height:12px;';

        function renderBoard() {
            const sel = getLiveStatTitleSelection();
            const pending = runtime._titlePick;
            cells.forEach(c => {
                const role = achTitleStarRole(sel, pending, c.stat, c.phase);
                if (c.cell._bbglRole === role) return;
                c.cell._bbglRole = role;
                c.cell.style.background = ROLE_BG[role];
            });
            let text;
            if (pending) {
                const w = statTitleWord(pending.stat, pending.phase);
                text = w ? `${w.adj} …` : '…';
            } else {
                const parts = composeStatTitleParts(sel);
                text = parts ? parts.map(p => p.text).join(' ') : 'Unequipped';
            }
            const on = !!runtime._devTitleOverride;
            setTextIfChanged(status, on ? text : `${text} (real)`);
            status.style.color = on ? '#ce93d8' : '#777';
        }
        refreshers.push(renderBoard);

        const actionRow = buildRow([
            // The title a player sees before any stat has unlocked a word.
            buildDevButton('Fresh Meat', () => {
                runtime._titlePick = null;
                runtime._devTitleOverride = { placeholder: true, primary: null, secondary: null };
                refreshTitleUI();
                renderBoard();
            }, smallBtn),
            buildDevButton('Real Title', () => {
                runtime._titlePick = null;
                runtime._devTitleOverride = null;
                refreshTitleUI();
                renderBoard();
            }, smallBtn + 'background:#5a1a1a;border-color:#833;')
        ]);

        // Trace progress: puts every emblem's progress trace at one value (runtime._devTracePct, read by
        // achTitleStarHTML() behind runtime.devMode). Off returns each emblem to its real progress.
        const traceVal = document.createElement('span');
        traceVal.style.cssText = 'width:34px;text-align:right;color:#ccc;font-family:sans-serif;font-size:10px;';
        const traceRange = document.createElement('input');
        traceRange.type = 'range';
        traceRange.min = '0';
        traceRange.max = '100';
        traceRange.value = String(runtime._devTracePct ?? 50);
        traceRange.style.cssText = 'flex:1;min-width:0;';
        // A full rebuild, not refreshStatTitleUI(): its in-place pick patch keeps the old star markup.
        const rebuildTitles = () => {
            if (runtime._achPage === 0 && typeof achRefreshPageDom === 'function') achRefreshPageDom();
            else refreshTitleUI();
        };
        const syncTraceLabel = () => setTextIfChanged(traceVal, runtime._devTracePct == null ? 'off' : `${runtime._devTracePct}%`);
        traceRange.addEventListener('input', () => {
            const had = runtime._devTracePct != null;
            runtime._devTracePct = Number(traceRange.value);
            const stars = document.querySelectorAll('.bbgl-title-star');
            // Locked emblems with no progress have no trace path yet, so the first move rebuilds the
            // board; after that only the fill var changes.
            if (!had || ![...stars].every(st => st.querySelector('.bbgl-emblem-trace'))) rebuildTitles();
            else stars.forEach(st => st.style.setProperty('--star-fill', (runtime._devTracePct / 100).toFixed(3)));
            syncTraceLabel();
        });
        const traceLabel = document.createElement('span');
        traceLabel.textContent = 'Trace';
        traceLabel.style.cssText = 'color:#aaa;font-family:sans-serif;font-size:10px;';
        const traceRow = buildRow([
            traceLabel,
            traceRange,
            traceVal,
            buildDevButton('Off', () => {
                runtime._devTracePct = null;
                rebuildTitles();
                syncTraceLabel();
            }, 'padding:2px 6px;font-size:10px;')
        ], 'align-items:center;gap:4px;');
        syncTraceLabel();

        return buildDevSection('Title Preview', [board, status, actionRow, traceRow]);
    }

    // ─── Plaque controls (part of Rank Preview) ─────────────────────────────
    // Progressive plaque step (runtime._devPlaqueStage, read by getLivePlaqueStage(),
    // 07-section-vi-ui.js). "Live" follows the real unlock count.
    function buildPlaqueControls() {
        const refresh = () => {
            if (typeof refreshStatTitleUI === 'function') refreshStatTitleUI();
        };
        const stageOptions = PLAQUE_STEPS.map((_, s) => [String(s), `Step ${s}`]);
        const stageSelect = buildSelect([['', 'Live'], ...stageOptions]);
        // The level EXP a player would have on reaching step s at the least energy: titles unlocked one
        // stat at a time in rotation, trained at 1500 E a day (computeDailyLevelExp(1500) per 1500 E).
        const stageExp = s => {
            if (s <= 0) return 0;
            const k = Math.floor((s - 1) / 4), j = s - 4 * k;
            const e = j * STAT_TITLE_THRESHOLDS[k] + (4 - j) * (k > 0 ? STAT_TITLE_THRESHOLDS[k - 1] : 0);
            return Math.round(e * computeDailyLevelExp(1500, true) / 1500);
        };
        // The picked step is kept in localStorage (outside the bbgl_ namespace), so a page load reopens on it.
        const STAGE_KEY = 'bbgldev_plaque_step';
        const setStage = s => {
            runtime._devPlaqueStage = s;
            try { if (s === null) localStorage.removeItem(STAGE_KEY); else localStorage.setItem(STAGE_KEY, String(s)); } catch (e) { }
            stageSelect.value = s === null ? '' : String(s);
            // The rank readouts follow the step, so each step shows beside its likely emblem.
            if (s === null) delete runtime._rankDisplayExp;
            else runtime._rankDisplayExp = stageExp(s);
            refresh();
            if (typeof refreshRankDisplays === 'function') refreshRankDisplays();
        };
        stageSelect.addEventListener('change', () => setStage(stageSelect.value === '' ? null : parseInt(stageSelect.value, 10)));
        const stageStep = dir => {
            const cur = Number.isFinite(runtime._devPlaqueStage) ? runtime._devPlaqueStage : getLivePlaqueStage();
            setStage(Math.max(0, Math.min(PLAQUE_STEPS.length - 1, cur + dir)));
        };
        const stepRow = buildRow([
            buildDevButton('◀', () => stageStep(-1), smallBtn + 'flex:0 0 20px;'),
            stageSelect,
            buildDevButton('▶', () => stageStep(1), smallBtn + 'flex:0 0 20px;'),
            buildDevButton('Live', () => setStage(null), smallBtn + 'flex:0 0 34px;')
        ], 'margin-top:3px;');
        stageSelect.title = 'Plaque step';
        {
            let saved = null;
            try { saved = localStorage.getItem(STAGE_KEY); } catch (e) { }
            const n = saved === null ? NaN : parseInt(saved, 10);
            if (Number.isFinite(n) && n >= 0 && n < PLAQUE_STEPS.length) setTimeout(() => setStage(n), 0);
        }

        // Reward popups, fired straight at the queue with force so an already-seen one still
        // shows (emitReward(), 07-section-vi-ui.js). The real ones come off the level sequences;
        // these are just for looking at them.
        const popupBtns = [
            ['Rank', { kind: 'rank', id: 'dev:rank', atrophy: 0, band: 2, label: 'Hand-Stroked Clay' }],
            ['Title', { kind: 'title', id: 'dev:title', label: 'The Dripping Wet Colossus' }],
            ['Atrophy', { kind: 'atrophy', id: 'dev:atrophy', from: 0, to: 1 }],
            ['Atrophy 2', { kind: 'atrophy', id: 'dev:atrophy2', from: 1, to: 2 }],
            ['Bricked', { kind: 'bricked', id: 'dev:bricked' }]
        ].map(([label, evt]) => buildDevButton(label, async () => {
            // Fresh docs first, so the preview shows the current copy at any level.
            localStorage.removeItem(KEYS.LEVEL_DOCS);
            await prefetchLevelDocs(99);
            emitReward(evt, true);
        }, smallBtn));
        popupBtns.forEach(b => { b.title = 'Show this popup'; });

        // Forgets every popup already shown, so the real ones fire again on the next climb.
        const resetBtn = buildDevButton('Reset Popup Memory', () => clearRewardMemory(null), smallBtn);

        return [stepRow, buildRow(popupBtns), buildRow([resetBtn])];
    }

    // ─── Books section (Library layout testing) ────────────────────────────
    // Sets runtime._devBookOverride, returned by DataController.getBookData() behind runtime.devMode,
    // in the same shape computeBookData() produces.
    //   clip  — every book read with the longest realistic numbers, for overflow/clipping
    //   mixed — a spread of read/reading/unread with approx/partial flags, for state styling
    // memPage: which Library page Memories' repeated book lands on — 1 repeats Get Hard Or Go Home,
    // 2 the first Energy book (each gets a Memories row), 3 the first untracked book (no row; the two
    // checklist entries are tinted instead).
    function buildFakeBookData(mode, memPage = 1) {
        const HUGE = 987654321987.65;
        const DAY = 86400;
        const now = Math.floor(Date.now() / 1000);
        const val = i => mode === 'clip' ? HUGE : Math.round(5000 + ((i * 7919) % 97) * 51337);
        const books = {};
        Object.keys(BOOK_META).map(Number).forEach((id, i) => {
            const meta = BOOK_META[id];
            const state = mode === 'clip' ? 'read' : ['read', meta.readPeriod ? 'reading' : 'read', 'unread'][i % 3];
            if (state === 'unread') {
                books[id] = { state };
                return;
            }
            const entry = { state, start: now - 40 * DAY, end: state === 'read' ? now - 9 * DAY : null };
            const v = val(i);
            if (meta.training === 'stat') {
                if (state === 'read') entry.gain = v;
            } else if (meta.training === 'gym' && meta.stat) {
                entry.stats = { [meta.stat]: v, tot: v };
                entry.extra = { [meta.stat]: r2(v * .3 / 1.3), tot: r2(v * .3 / 1.3) };
            } else if (meta.training && meta.training !== 'repeat') {
                entry.stats = { str: v, def: v, spd: v, dex: v, tot: r2(v * 4) };
                if (meta.training === 'gym') {
                    const x = r2(v * .2 / 1.2);
                    entry.extra = { str: x, def: x, spd: x, dex: x, tot: r2(x * 4) };
                }
            }
            if (mode === 'mixed') {
                entry.uncertain = i % 4 === 1;
                entry.partial = i % 5 === 2;
            }
            books[id] = entry;
        });
        if (memPage === 3) {
            const other = Object.keys(BOOK_META).map(Number).find(id => !BOOK_META[id].training);
            books[MEMORIES_BOOK] = { state: 'read', start: now - 20 * DAY, end: now + 11 * DAY, repeats: other };
            if (!books[other] || books[other].state === 'unread') books[other] = { state: 'read', start: now - 60 * DAY, end: now - 29 * DAY };
            return { books, memories: null };
        }
        const repeats = TRAINING_BOOKS.find(id => memPage === 2 ? BOOK_META[id].training === 'energy' : (BOOK_META[id].training === 'gym' && !BOOK_META[id].stat));
        books[MEMORIES_BOOK] = { state: 'read', start: now - 20 * DAY, end: now + 11 * DAY, repeats };
        const mv = val(3);
        const memories = repeats == null ? null : {
            repeats,
            start: now - 20 * DAY,
            end: now + 11 * DAY,
            partial: false,
            stats: { str: mv, def: mv, spd: mv, dex: mv, tot: r2(mv * 4) }
        };
        if (memories && BOOK_META[repeats].training === 'gym') {
            const x = r2(mv * .2 / 1.2);
            memories.extra = { str: x, def: x, spd: x, dex: x, tot: r2(x * 4) };
        }
        return { books, memories };
    }

    // The picked mode and Memories page are kept in localStorage (outside the bbgl_ namespace), so
    // they survive page loads and widget rebuilds; leaving dev mode or clicking the active mode clears them.
    const BOOKS_DEV_KEY = 'bbgldev_books';
    let clearBooksPreview = null;

    function buildBooksSection() {
        let mode = null;
        let memPage = 1;
        try {
            const saved = JSON.parse(localStorage.getItem(BOOKS_DEV_KEY));
            if (saved && (saved.mode === 'clip' || saved.mode === 'mixed')) mode = saved.mode;
            if (saved && [1, 2, 3].includes(saved.memPage)) memPage = saved.memPage;
        } catch (e) { }
        const openPage = p => {
            if (!dom.topPanel || !dom.topPanel.classList.contains('viewing-library')) toggleLibraryView();
            gotoLibraryPage(p);
        };
        const modes = [['clip', 'Max Clip'], ['mixed', 'Mixed'], [null, 'Real']];
        let modeBtns = [], memBtns = [];
        const apply = () => {
            runtime._devBookOverride = mode ? buildFakeBookData(mode, memPage) : null;
            try {
                if (mode) localStorage.setItem(BOOKS_DEV_KEY, JSON.stringify({ mode, memPage }));
                else localStorage.removeItem(BOOKS_DEV_KEY);
            } catch (e) { }
            modeBtns.forEach((b, i) => setActive(b, modes[i][0] === mode));
            memBtns.forEach((b, i) => setActive(b, !!mode && i + 1 === memPage));
            if (dom.topPanel && dom.topPanel.classList.contains('viewing-library')) renderLibrary();
        };
        modeBtns = modes.map(([m, label]) => buildDevButton(label, () => {
            mode = (m && m === mode) ? null : m;
            apply();
        }, smallBtn));

        const pageBtns = [0, 1, 2, 3].map(p => buildDevButton(`Page ${p + 1}`, () => openPage(p), smallBtn));

        // Memories' row follows the book it repeats: these switch which page it lands on (starting
        // Max Clip if fake data is off) and jump there.
        memBtns = [1, 2, 3].map(p => buildDevButton(`Mem → P${p}`, () => {
            memPage = p;
            if (!mode) mode = 'clip';
            apply();
            openPage(p - 1);
        }, smallBtn));
        clearBooksPreview = () => {
            mode = null;
            apply();
        };
        if (mode) setTimeout(apply, 0);
        else modeBtns.forEach((b, i) => setActive(b, modes[i][0] === mode));

        return buildDevSection('Books', [buildRow(modeBtns), buildRow(pageBtns), buildRow(memBtns)]);
    }

    // ─── Backfill section (automatic backfill testing) ─────────────────────
    // Overrides live in localStorage under a key outside the bbgl_ namespace, so they survive page
    // loads (the scan resumes on every one), reach every tab, and outlive Clear Log and harness
    // resets. Production reads them only behind runtime.devMode: _devBackfillCap,
    // _devBackfillCooldownMs, _devBackfillThrottleMs, _devBackfillErrorWindowMs, _devMergeCrash,
    // _devForceNoWebLocks, and _devTakeBackfillFail() for the next forced failure.
    const BF_DEV_KEY = 'bbgldev_backfill';
    const BF_LEASE_KEY = 'bbgl_bf_lease';
    const BF_FAIL_KINDS = ['net', 'http', 'code5', 'code8', 'code14', 'key2', 'key16', 'key18', 'unknown'];

    function loadBfDev() {
        try { return JSON.parse(localStorage.getItem(BF_DEV_KEY)) || {}; } catch (e) { return {}; }
    }

    function applyBfDev(o) {
        const num = v => (Number.isFinite(v) && v > 0) ? v : null;
        runtime._devBackfillCap = num(o.cap);
        runtime._devBackfillCooldownMs = num(o.cooldownMs);
        runtime._devBackfillThrottleMs = num(o.throttleMs);
        runtime._devBackfillErrorWindowMs = num(o.errorWindowMs);
        runtime._devMergeCrash = (o.mergeCrash === 'beforeTx' || o.mergeCrash === 'afterTx') ? o.mergeCrash : null;
        runtime._devForceNoWebLocks = !!o.noWebLocks;
    }

    function saveBfDev(o) {
        if (Object.keys(o).length) localStorage.setItem(BF_DEV_KEY, JSON.stringify(o));
        else localStorage.removeItem(BF_DEV_KEY);
        applyBfDev(o);
    }

    // The count is persisted, so a forced failure stays armed across the page loads it spans.
    runtime._devTakeBackfillFail = () => {
        const o = loadBfDev();
        if (!o.fail || !(o.fail.count > 0)) return null;
        const kind = o.fail.kind;
        o.fail.count--;
        if (o.fail.count <= 0) delete o.fail;
        saveBfDev(o);
        return kind;
    };

    // One-shot, so the merge that crashed can be redone on the next page load.
    runtime._devTakeMergeCrash = () => {
        const o = loadBfDev();
        const mode = o.mergeCrash;
        if (mode !== 'beforeTx' && mode !== 'afterTx') return null;
        delete o.mergeCrash;
        saveBfDev(o);
        return mode;
    };

    applyBfDev(loadBfDev());
    window.addEventListener('storage', e => {
        if (e.key === BF_DEV_KEY) applyBfDev(loadBfDev());
    });

    // Reads the backfill stores straight from IndexedDB; they don't exist until Phase 2's DB upgrade.
    async function bfReadStore(store, key) {
        const db = await DBManager._ensureDb();
        if (!db || !db.objectStoreNames.contains(store)) return undefined;
        return new Promise((resolve, reject) => {
            const os = db.transaction(store, 'readonly').objectStore(store);
            const req = key === undefined ? os.getAll() : os.get(key);
            // A missing record reads as undefined too; keep undefined to mean "no such store".
            req.onsuccess = () => resolve(req.result === undefined ? null : req.result);
            req.onerror = () => reject(req.error);
        });
    }

    async function bfState() {
        const s = await bfReadStore('backfill', 'state');
        return s === undefined ? 'backfill store not created yet' : (s || null);
    }

    async function bfNotices() {
        const n = await bfReadStore('backfill', 'notices');
        return n === undefined ? 'backfill store not created yet' : (n || null);
    }

    async function bfInbox() {
        const rows = await bfReadStore('inbox');
        if (rows === undefined) return 'inbox store not created yet';
        const iso = ts => ts === null ? null : new Date(ts * 1000).toISOString();
        const byGroup = {};
        rows.forEach(r => {
            const g = byGroup[r.group || '?'] || (byGroup[r.group || '?'] = { count: 0, oldest: null, newest: null });
            g.count++;
            if (g.oldest === null || r.ts < g.oldest) g.oldest = r.ts;
            if (g.newest === null || r.ts > g.newest) g.newest = r.ts;
        });
        Object.values(byGroup).forEach(g => {
            g.oldestDate = iso(g.oldest);
            g.newestDate = iso(g.newest);
        });
        return { total: rows.length, byGroup };
    }

    // Creates a test state if no log has been started (what startLog() will do), then starts the scan.
    async function bfStart() {
        let st = await DBManager.getBackfillState();
        if (!st) {
            st = newBackfillState('initialize');
            await DBManager.resetBackfill(st, {});
            announceBackfillState();
        }
        const blocked = backfillBlockReason(st, await readStoredMeta());
        if (blocked) return `not started: ${blocked}`;
        if (runtime.bfScanning || runtime.bfWaitingLock) return 'already running or queued';
        runBackfill();
        return 'started';
    }

    async function bfReset() {
        const db = await DBManager._ensureDb();
        if (!db) return 'no database';
        const stores = ['backfill', 'inbox'].filter(s => db.objectStoreNames.contains(s));
        localStorage.removeItem(BF_LEASE_KEY);
        if (!stores.length) return 'backfill stores not created yet';
        await new Promise((resolve, reject) => {
            const tx = db.transaction(stores, 'readwrite');
            stores.forEach(s => tx.objectStore(s).clear());
            tx.oncomplete = resolve;
            tx.onerror = () => reject(tx.error);
        });
        return `cleared ${stores.join(' + ')}`;
    }

    function bfOverrides() {
        return { ...loadBfDev(), webLocks: !!navigator.locks };
    }

    // ─── Backfill Preview section ───────────────────────────────────────────
    // Start runs a scan that ends itself (End Backfill's build) once BF_PREVIEW_ROWS lines are used.
    // The cap input is the real cap override and comes with a 2 min cooldown; the Cooldown button
    // forces that cooldown on or lifts it. stopAt is saved with the other overrides, so a scan that
    // spans page loads still stops on time.
    const BF_PREVIEW_ROWS = 2000;
    const BF_PREVIEW_COOLDOWN_MS = 120000;

    let bfStopping = false;
    async function bfWatchStop() {
        const o = loadBfDev();
        if (!o.stopAt || bfStopping) return;
        const st = await DBManager.getBackfillState();
        if (!st || st.status !== 'scanning' || (st.rowsUsed || 0) < o.stopAt) return;
        bfStopping = true;
        try {
            delete o.stopAt;
            saveBfDev(o);
            Log.info(`[dev] backfill preview: ${st.rowsUsed} rows used, ending`);
            await endBackfill();
        } finally {
            bfStopping = false;
        }
    }
    setInterval(() => { if (runtime.devMode) bfWatchStop().catch(() => {}); }, 1000);

    async function bfPreviewStart() {
        const o = loadBfDev();
        o.stopAt = BF_PREVIEW_ROWS;
        saveBfDev(o);
        const st = await DBManager.getBackfillState();
        if (st && st.status === 'stopped') {
            await resumeStoppedBackfill();
            return 'resumed';
        }
        return bfStart();
    }

    async function bfSetCooldown(on) {
        const st = await DBManager.getBackfillState();
        if (!st) return 'no log started';
        const patch = on ? { status: 'cooldown', cooldownUntil: Date.now() + BF_PREVIEW_COOLDOWN_MS }
            : { status: 'scanning', cooldownUntil: 0, rowsUsed: 0 };
        if (!await DBManager.inboxCommitPage(st.runId, null, [], patch)) return 'run changed';
        if (on) {
            // Stops the scanning tab before its next call, like Pause.
            handleBackfillMessage({ type: 'bf:pause' });
            _syncChannel.postMessage({ type: 'bf:pause', from: _TAB_ID });
        }
        announceBackfillState();
        if (!on) maybeStartBackfill();
        return on ? 'cooldown on (2 min)' : 'cooldown off';
    }

    function buildBackfillPreviewSection() {
        const status = document.createElement('div');
        status.style.cssText = 'font-family:sans-serif;font-size:9px;color:#ce93d8;text-align:center;min-height:11px;';
        const report = p => Promise.resolve(p).then(r => {
            status.textContent = String(r);
            console.log('[dev] backfill', r);
        }).catch(e => { status.textContent = String(e); });

        const startBtn = buildDevButton(`Start (${BF_PREVIEW_ROWS} rows)`, () => report(bfPreviewStart()), smallBtn);

        const capLabel = document.createElement('span');
        capLabel.textContent = 'Cap';
        capLabel.style.cssText = 'color:#aaa;font-family:sans-serif;font-size:10px;';
        const capInput = document.createElement('input');
        capInput.type = 'number';
        capInput.min = '0';
        capInput.placeholder = 'off';
        capInput.title = 'Line cap per window (real: 44,000); reaching it starts a 2 min cooldown';
        capInput.style.cssText = inputStyle + 'flex:1;min-width:0;';
        capInput.addEventListener('change', () => {
            const o = loadBfDev();
            const v = parseInt(capInput.value, 10);
            if (Number.isFinite(v) && v > 0) {
                o.cap = v;
                o.cooldownMs = BF_PREVIEW_COOLDOWN_MS;
            } else {
                delete o.cap;
                delete o.cooldownMs;
            }
            saveBfDev(o);
            capInput.blur();
        });

        let cooling = false;
        const coolBtn = buildDevButton('Cooldown', () => report(bfSetCooldown(!cooling)), smallBtn + 'flex:0 0 64px;');
        coolBtn.title = 'Toggle a 2 min cooldown';

        refreshers.push(() => {
            const st = runtime.bfState;
            cooling = !!st && st.status === 'cooldown' && Date.now() < st.cooldownUntil;
            setActive(coolBtn, cooling);
            if (document.activeElement === capInput) return;
            const v = loadBfDev().cap;
            const shown = v ? String(v) : '';
            if (capInput.value !== shown) capInput.value = shown;
        });

        // Overlay previews swap in a fake runtime.bfState and redraw; "Real" re-reads the stored
        // state. Any real scan update (refreshBackfillUI) also ends a preview.
        const previewOverlay = (lastError, paused) => {
            if (dom.settingsView && dom.settingsView.classList.contains('active-view')) switchView('ledger');
            runtime.bfState = Object.assign(newBackfillState('initialize'), { lastError, paused: !!paused });
            if (!runtime.bfInboxCount) runtime.bfInboxCount = 4200;
            const old = document.getElementById('bbgl-scan-overlay');
            if (old) old.remove();
            renderBackfillOverlay();
        };
        const overlayRow = buildRow([
            buildDevButton('Working', () => previewOverlay(null), smallBtn),
            buildDevButton('Net', () => previewOverlay({ kind: 'connection', code: 'net', at: Date.now() }), smallBtn),
            buildDevButton('Key', () => previewOverlay({ kind: 'key', code: 18, at: Date.now() }), smallBtn),
            buildDevButton('Pause', () => previewOverlay(null, true), smallBtn),
            buildDevButton('Real', () => {
                const old = document.getElementById('bbgl-scan-overlay');
                if (old) old.remove();
                refreshBackfillUI();
            }, smallBtn + 'background:#5a1a1a;border-color:#833;')
        ]);
        overlayRow.title = 'Overlay preview';

        return buildDevSection('Backfill Preview', [buildRow([startBtn]), buildRow([capLabel, capInput, coolBtn]), overlayRow, status]);
    }

    // ─── Config section (sidebar notif, factory reset) ─────────────────────
    function buildConfigSection() {
        const notifBtn = buildDevButton('Sidebar Notif', () => {
            const ids = [SB_DESKTOP.id, SB_MOBILE.id, SB_FLYOUT.id];
            const anyActive = ids.some(id => {
                const el = document.getElementById(id);
                return el && el.classList.contains('bbgl-sb-notif');
            });
            syncChangelogNotif(!anyActive);
        }, smallBtn);
        // A closed panel opens straight onto the welcome view: restoreInternalState() reads subView.
        const welcomeBtn = buildDevButton('Welcome', () => {
            const p = document.getElementById('bbgl-panel');
            if ((!p || p.style.display === 'none' || !p.style.display) && !window.location.hash.includes('gymlog')) {
                viewState.subView = 'welcome';
                togglePanel();
            } else switchView('welcome');
        }, smallBtn);
        const factoryResetBtn = buildDevButton('FACTORY RESET', () => {
            devFactoryReset();
        }, smallBtn + 'background:#5a1a1a;border-color:#833;');
        return buildDevSection('Config', [buildRow([notifBtn, welcomeBtn]), buildRow([factoryResetBtn])]);
    }

    async function devFactoryReset() {
        if (confirm("⚠️ DEV FACTORY RESET ⚠️\n\nThis will completely wipe ALL data, settings, API keys, and cache. The script will emulate a completely fresh install.\n\nProceed?")) {
            await DBManager.clearStorage();
            localStorage.clear();
            const devMode = sessionStorage.getItem(KEYS.DEV_MODE);
            sessionStorage.clear();
            if (devMode) sessionStorage.setItem(KEYS.DEV_MODE, devMode);
            window.location.reload();
        }
    }

    // ─── Console overlay ────────────────────────────────────────────────────
    const _bbglRedactConfig = () => {
        const c = { ...userConfig };
        if (c.apiKey) c.apiKey = c.apiKey.length >= 4 ? '***' + c.apiKey.slice(-4) : '***';
        return c;
    };

    function getBBGLState() {
        return {
            view: { ...viewState },
            calendar: { ...calendarState },
            runtime: {
                devMode: runtime.devMode,
                demoMode: runtime.demoMode,
                isSyncing: runtime.isSyncing,
                apiCallTotal: runtime.apiCallTotal,
                domObsArmed: runtime._domObsArmed === true
            }
        };
    }
    function getBBGLConfig() {
        return _bbglRedactConfig();
    }
    function getBBGLHistory() {
        const h = getActiveHistory();
        return h ? {
            meta: h.meta,
            today: h.today,
            historyCount: (h.history || []).length,
            firstDate: (h.history && h.history[0]) ? h.history[0].date : null,
            lastDate: (h.history && h.history.length) ? h.history[h.history.length - 1].date : null
        } : null;
    }
    function getBBGLCachePeek() {
        return {
            timeline: !!DataController._cache.timeline,
            slices: Object.keys(DataController._cache.slices || {}).length,
            dateMap: !!DataController._cache.dateMap,
            rateArr: !!DataController._cache.rateArr,
            stickerMap: !!DataController._cache.stickerMap,
            unlockedCount: DataController._cache.unlockedCount
        };
    }

    const BBGL_COMMANDS = [
        { label: 'State', command: 'BBGL.state()', description: 'View / calendar / runtime snapshot', run: getBBGLState },
        { label: 'Config', command: 'BBGL.config()', description: 'User config (API key redacted)', run: getBBGLConfig },
        { label: 'History', command: 'BBGL.history()', description: 'Active history meta + count + date range', run: getBBGLHistory },
        { label: 'Cache Peek', command: 'BBGL.cache.peek()', description: 'Which derived caches are populated', run: getBBGLCachePeek },
        { label: 'BF Overrides', command: 'BBGL.backfill.overrides()', description: 'Active backfill dev overrides (also .state() .inbox() .notices() .start() .reset(), async)', run: bfOverrides },
        { label: 'Help', command: 'BBGL.help()', description: 'This table', run: () => BBGL_COMMANDS.map(({ command, description }) => ({ command, description })) }
    ];

    window.BBGL = Object.freeze({
        version: SCRIPT_VERSION,
        state: getBBGLState,
        config: getBBGLConfig,
        history: getBBGLHistory,
        cache: Object.freeze({ peek: getBBGLCachePeek }),
        backfill: Object.freeze({ state: bfState, inbox: bfInbox, notices: bfNotices, start: bfStart, reset: bfReset, overrides: bfOverrides }),
        help: () => {
            console.table(BBGL_COMMANDS.map(({ command, description }) => ({ command, description }))
                .concat([{ command: 'devmode("on"|"off")', description: 'Toggle dev mode (enables Perf marks + dev UI)' }]));
        }
    });

    window.devmode = (val) => setDevMode(val === 'on' || val === true);

    let consoleOverlay = null;
    let consoleOutput = null;

    function buildConsoleOverlay() {
        const overlay = document.createElement('div');
        overlay.style.cssText = 'position:fixed;top:100px;left:260px;background:#1a1a1a;border:1px solid #555;padding:10px;z-index:1000006;border-radius:6px;display:none;flex-direction:column;gap:8px;box-shadow:0 4px 12px rgba(0,0,0,0.5);width:280px;';

        const closeBtn = document.createElement('button');
        closeBtn.textContent = '✕';
        closeBtn.style.cssText = 'position:absolute;top:4px;right:4px;background:transparent;color:#aaa;border:none;cursor:pointer;font-size:12px;line-height:1;padding:2px 4px;';
        closeBtn.onclick = () => { overlay.style.display = 'none'; };
        overlay.appendChild(closeBtn);

        const title = document.createElement('div');
        title.textContent = 'BBGL Console';
        title.style.cssText = 'color:#fff;font-family:sans-serif;font-size:12px;font-weight:bold;text-align:center;margin-bottom:4px;cursor:move;user-select:none;';
        overlay.appendChild(title);
        makeDraggable(overlay, title);

        const btnRow = document.createElement('div');
        btnRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;';
        BBGL_COMMANDS.forEach(cmd => {
            btnRow.appendChild(buildDevButton(cmd.label, () => {
                let result;
                try {
                    result = cmd.run();
                } catch (e) {
                    result = { error: String(e) };
                }
                consoleOutput.textContent = JSON.stringify(result, null, 2);
            }, 'flex:1 1 auto;font-size:11px;padding:6px 4px;'));
        });
        overlay.appendChild(btnRow);

        consoleOutput = document.createElement('pre');
        consoleOutput.style.cssText = 'color:#0f0;background:#000;border:1px solid #444;border-radius:4px;padding:6px;font-family:monospace;font-size:11px;max-height:240px;overflow:auto;margin:0;white-space:pre-wrap;word-break:break-all;';
        consoleOutput.textContent = '(click a command)';
        overlay.appendChild(consoleOutput);

        document.body.appendChild(overlay);
        return overlay;
    }

    // ─── Dragging ───────────────────────────────────────────────────────────
    // Drags `el` by `handle`, kept fully on screen. Pass storageKey to remember the spot this session.
    function makeDraggable(el, handle, storageKey) {
        const clamp = (left, top) => [
            Math.max(0, Math.min(window.innerWidth - el.offsetWidth, left)),
            Math.max(0, Math.min(window.innerHeight - Math.min(el.offsetHeight, 40), top))
        ];
        const place = (left, top) => {
            el.style.left = left + 'px';
            el.style.top = top + 'px';
        };
        if (storageKey) {
            try {
                const saved = JSON.parse(sessionStorage.getItem(storageKey));
                if (saved && Number.isFinite(saved.left) && Number.isFinite(saved.top)) place(saved.left, saved.top);
            } catch (e) { /* ignore bad saved position */ }
        }
        handle.addEventListener('mousedown', e => {
            if (e.button !== 0) return;
            e.preventDefault();
            const rect = el.getBoundingClientRect();
            const dx = e.clientX - rect.left;
            const dy = e.clientY - rect.top;
            const onMove = ev => place(...clamp(ev.clientX - dx, ev.clientY - dy));
            const onUp = () => {
                document.removeEventListener('mousemove', onMove);
                document.removeEventListener('mouseup', onUp);
                if (storageKey) sessionStorage.setItem(storageKey, JSON.stringify({ left: parseInt(el.style.left, 10), top: parseInt(el.style.top, 10) }));
            };
            document.addEventListener('mousemove', onMove);
            document.addEventListener('mouseup', onUp);
        });
    }

    // ─── Widget assembly ────────────────────────────────────────────────────
    function buildWidget() {
        const w = document.createElement('div');
        // resize:both gives it a drag corner; the size is kept for the session like the position.
        w.style.cssText = 'position:fixed;top:40px;left:8px;width:250px;min-width:200px;min-height:120px;background:#222;border:1px solid #555;padding:6px 0 0;z-index:1000006;border-radius:5px;display:none;flex-direction:column;gap:2px;box-shadow:0 4px 12px rgba(0,0,0,0.5);max-width:calc(100vw - 16px);max-height:calc(100vh - 16px);overflow:auto;resize:both;box-sizing:border-box;';
        try {
            const size = JSON.parse(sessionStorage.getItem(SIZE_KEY));
            if (size && size.w > 0 && size.h > 0) {
                w.style.width = size.w + 'px';
                w.style.height = size.h + 'px';
            }
        } catch (e) { /* ignore bad saved size */ }
        w.addEventListener('mouseup', () => {
            if (!w.style.height && !w.style.width) return;
            sessionStorage.setItem(SIZE_KEY, JSON.stringify({ w: w.offsetWidth, h: w.offsetHeight }));
        });

        const closeBtn = document.createElement('button');
        closeBtn.textContent = '✕';
        closeBtn.title = 'Turn off dev mode';
        closeBtn.style.cssText = 'position:absolute;top:4px;right:4px;background:transparent;color:#aaa;border:none;cursor:pointer;font-size:12px;line-height:1;padding:2px 4px;';
        closeBtn.onclick = () => setDevMode(false);
        w.appendChild(closeBtn);

        const minBtn = document.createElement('button');
        minBtn.textContent = '–';
        minBtn.title = 'Minimize (dev mode stays on)';
        minBtn.style.cssText = 'position:absolute;top:4px;right:22px;background:transparent;color:#aaa;border:none;cursor:pointer;font-size:12px;font-weight:bold;line-height:1;padding:2px 4px;';
        minBtn.onclick = () => setMinimized(true);
        w.appendChild(minBtn);

        const title = document.createElement('div');
        title.textContent = '⠿ BBGL Dev';
        title.title = 'Drag to move';
        title.style.cssText = 'color:#fff;font-family:sans-serif;font-size:11px;font-weight:bold;text-align:center;cursor:move;user-select:none;';
        w.appendChild(title);
        w.appendChild(buildApiCounter());

        consoleOverlay = buildConsoleOverlay();
        const consoleBtn = buildDevButton('Console', () => {
            consoleOverlay.style.display = consoleOverlay.style.display === 'none' ? 'flex' : 'none';
        }, 'position:absolute;top:4px;left:6px;padding:1px 5px;font-size:9px;');
        w.appendChild(consoleBtn);

        [
            buildLevelPreviewSection(),
            buildCalendarPreviewSection(),
            buildMessagesPreviewSection(),
            buildRankPreviewSection(),
            buildTitlePreviewSection(),
            buildBooksSection(),
            buildBackfillPreviewSection(),
            buildConfigSection()
        ].forEach(s => w.appendChild(s));

        document.body.appendChild(w);
        makeDraggable(w, title, POS_KEY);
        return w;
    }

    function buildToggleButton() {
        const btn = document.createElement('button');
        btn.textContent = 'DEV';
        btn.title = 'Toggle BBGL dev mode';
        btn.style.cssText = 'position:fixed;top:8px;left:8px;background:#444;color:#fff;border:1px solid #666;padding:4px 8px;border-radius:4px;cursor:pointer;font-family:sans-serif;font-size:11px;font-weight:bold;z-index:1000006;';
        // While minimized, DEV restores the widget instead of turning dev mode off.
        btn.onclick = () => {
            if (runtime.devMode && minimized) setMinimized(false);
            else setDevMode(!runtime.devMode);
        };
        document.body.appendChild(btn);
        return btn;
    }

    window.initDevTools = function initDevTools() {
        toggleBtn = buildToggleButton();
        widgetEl = buildWidget();
        renderDevToggleUI();
    };
})();
