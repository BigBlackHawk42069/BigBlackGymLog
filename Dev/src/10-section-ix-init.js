    /**
     *  [SECTION IX] THE MOTIVATION (Init & Event Handling)
     *  ========================================================================
     *  A clean, pure, and sober reason to keep it all going.
     *  Like church, but without the Priest.
     */

    function handleGymClick(e) {
        const b = e.target.closest('button');
        if (!b) return;
        const l = b.getAttribute('aria-label');
        if (!l) return;
        let id = null;
        if (l === 'Train strength') id = 5300;
        else if (l === 'Train defense') id = 5301;
        else if (l === 'Train speed') id = 5302;
        else if (l === 'Train dexterity') id = 5303;
        if (id) {
            // A pending flag, not per-stat: TRAIN always fetches all 4 stats now, so clicking two
            // different stats in the same window is still just one call once the debounce settles.
            // The flag survives past this click (localStorage, not sessionStorage) so the next
            // panel/gym-log open — even after closing the browser entirely — knows a full reconcile
            // (items/battlestats/OD/SE) is still owed, however long that ends up being. Holds the
            // press time: heartbeatTick waits until 15s after the last press.
            localStorage.setItem(KEYS.PENDING_SYNC, String(Date.now()));
            if (runtime.trainDebouncer) clearTimeout(runtime.trainDebouncer);
            runtime.trainDebouncer = setTimeout(() => {
                runtime.trainDebouncer = null;
                // heartbeatTick() (05-section-iv-data.js) waits on this so its silent sync can't merge
                // these train logs first and snap the bars past the level-up animation.
                runtime.trainSyncInFlight = true;
                universalFetch('TRAIN', { animate: true }).finally(() => {
                    runtime.trainSyncInFlight = false;
                });
            }, 1000);
        }
    }

    function setBestGym(v) {
        userConfig.bestGym = v;
        saveConfig();
        const a = document.getElementById('set-bestgym-toggle');
        if (a) a.checked = v;
        const b = document.getElementById('bbgl-bestgym-input');
        if (b) b.checked = v;
        syncBestGymOptions();
    }

    // Greys out BB Best Gym's sub-options while it's off; their row tooltips still show.
    function syncBestGymOptions() {
        ['set-bestgym-spec-toggle', 'set-bestgym-unpurch-toggle'].forEach(id => {
            const el = document.getElementById(id);
            if (!el) return;
            el.disabled = !userConfig.bestGym;
            const row = el.closest('.bbgl-setting-row');
            if (row) row.classList.toggle('bbgl-row-disabled', !userConfig.bestGym);
        });
    }

    function updateCellSelection(newLabel) {
        const c = dom.calContainer;
        if (!c) return;
        c.querySelectorAll('.bbgl-day-cell.is-viewing').forEach(el => {
            el.classList.remove('is-viewing');
            if (!el.matches(':hover')) el.classList.remove('shimmer-active');
        });
        c.querySelectorAll('.bbgl-weekly-track.is-viewing').forEach(el => el.classList.remove('is-viewing'));
        if (!newLabel) {
            const today = document.getElementById('active-date-today');
            if (today) {
                today.classList.add('is-viewing');
                if (today._buildShine) today._buildShine();
            }
            return;
        }
        const dC = c.querySelector(`.bbgl-day-cell[data-date="${newLabel}"]`);
        if (dC) {
            dC.classList.add('is-viewing');
            if (userConfig.animations && !dC.classList.contains('shimmer-active')) dC.classList.add('shimmer-active');
            if (dC._buildShine) dC._buildShine();
            return;
        }
        const track = c.querySelector(`.bbgl-weekly-track[data-label="${newLabel}"]`);
        if (track) track.classList.add('is-viewing');
    }

    function openHistory(d, l) {
        if (runtime.isViewAnimating) {
            dom.ledgerView.classList.remove('bbgl-crt-out', 'bbgl-crt-in');
            runtime.isViewAnimating = false;
        }
        viewState.activeViewLabel = l;
        saveViewState();
        if (calendarState.selectedLabel === l && !dom.topPanel.classList.contains('viewing-graph')) return;
        runtime.isViewAnimating = true;
        calendarState.selectedData = d;
        calendarState.selectedLabel = l;
        const mBtn = document.getElementById('month-stats-btn');
        const yBtn = document.getElementById('year-stats-btn');
        const aBtn = document.getElementById('all-time-btn');
        if (mBtn) mBtn.classList.toggle('active', l === CONSTANTS.MONTHS[calendarState.month]);
        if (yBtn) yBtn.classList.toggle('active', l === String(calendarState.year));
        if (aBtn) aBtn.classList.toggle('active', l === 'All-Time');
        closeItemViewer();
        updateCellSelection(l);
        const tp = dom.topPanel;
        if (tp.classList.contains('viewing-stickers')) {
            switchView('ledger');
            setTimeout(() => {
                renderStats(d, l);
            }, 300);
            return;
        }
        if (tp.classList.contains('viewing-graph')) {
            GraphController.autoSelectStats();
            GraphController.draw();
            const de = dom.dateLabel;
            if (de) de.innerText = Formatter.datePretty(l) || l;
            runtime.isViewAnimating = false;
        } else {
            if (viewState.achEnhPeriodMode && tp.classList.contains('viewing-ledger-stats')) {
                achRefreshPageDom();
                runtime.isViewAnimating = false;
                return;
            }
            const el = dom.ledgerView;
            if (userConfig.animations) {
                el.classList.add('bbgl-crt-out');
                setTimeout(() => {
                    el.classList.remove('bbgl-crt-out');
                    renderStats(d, l);
                    el.classList.add('bbgl-crt-in');
                    setTimeout(() => {
                        el.classList.remove('bbgl-crt-in');
                        runtime.isViewAnimating = false;
                    }, 300);
                }, 280);
            } else {
                renderStats(d, l);
                runtime.isViewAnimating = false;
            }
        }
    }

    function closeHistory(e) {
        if (e) e.stopPropagation();
        if (!calendarState.selectedData) return;
        if (runtime.isViewAnimating) {
            dom.ledgerView.classList.remove('bbgl-crt-out', 'bbgl-crt-in');
            runtime.isViewAnimating = false;
        }
        viewState.activeViewLabel = null;
        saveViewState();
        runtime.isViewAnimating = true;
        calendarState.selectedData = null;
        calendarState.selectedLabel = null;
        updateCellSelection(null);
        const tp = dom.topPanel,
            ts = Formatter.dateLogical();
        if (tp.classList.contains('viewing-graph')) {
            GraphController.autoSelectStats();
            GraphController.draw();
            const de = dom.dateLabel;
            if (de) de.innerText = Formatter.datePretty(ts) || ts;
            runtime.isViewAnimating = false;
        } else if (tp.classList.contains('viewing-stickers')) runtime.isViewAnimating = false;
        else {
            const el = dom.ledgerView;
            if (userConfig.animations) {
                el.classList.add('bbgl-crt-out');
                setTimeout(() => {
                    el.classList.remove('bbgl-crt-out');
                    renderStats(getActiveHistory().today, ts);
                    el.classList.add('bbgl-crt-in');
                    setTimeout(() => {
                        el.classList.remove('bbgl-crt-in');
                        runtime.isViewAnimating = false;
                    }, 300);
                }, 280);
            } else {
                renderStats(getActiveHistory().today, ts);
                runtime.isViewAnimating = false;
            }
        }
    }

    // Flyout error gate. Torn's Fly-Out Sidebar opens on a rightward swipe anywhere, which is also how
    // our paged areas go back a page. Torn skips any touch under a `data-prevent-flyout-swipe="true"`
    // ancestor (checked via closest() on each touchstart), so each paged area carries it only while
    // its current page has a page to its left; everywhere else the flyout works as normal. A
    // right-swipe that pages back lifts that area's gate for FLYOUT_PASS_MS, so a quick second swipe
    // reaches Torn as if it had just missed the first; after that the gate returns if the new page
    // can still go left.
    const FLYOUT_GATE_ATTR = 'data-prevent-flyout-swipe';
    const FLYOUT_PASS_MS = 800;
    const SWIPE_GATES = {
        calendar: { id: 'swipe-area', canGoLeft: () => true },
        stickers: { id: 'bbgl-sticker-container', canGoLeft: () => runtime.currentStickerPage > STICKER_SPONSOR_PAGE },
        library: { id: 'bbgl-library-container', canGoLeft: () => (viewState.libraryPage || 0) > 0 }
    };
    const _flyoutPassTimers = {};

    // Called by each area's render (renderStickers, achRefreshPageDom, renderLibrary) with its page
    // state already set, and when a pass window ends. Writes only when an area's gate flips.
    function refreshSwipeGates() {
        Object.keys(SWIPE_GATES).forEach(key => {
            const el = document.getElementById(SWIPE_GATES[key].id);
            if (!el) return;
            const on = !_flyoutPassTimers[key] && SWIPE_GATES[key].canGoLeft();
            if (el.hasAttribute(FLYOUT_GATE_ATTR) === on) return;
            if (on) el.setAttribute(FLYOUT_GATE_ATTR, 'true');
            else el.removeAttribute(FLYOUT_GATE_ATTR);
        });
    }

    function openFlyoutPass(key) {
        clearTimeout(_flyoutPassTimers[key]);
        _flyoutPassTimers[key] = setTimeout(() => {
            _flyoutPassTimers[key] = null;
            refreshSwipeGates();
        }, FLYOUT_PASS_MS);
        refreshSwipeGates();
    }

    function changeMonth(d) {
        const c = dom.calContainer;
        if (!c) return;
        let m = calendarState.month + d,
            y = calendarState.year;
        if (m > 11) {
            m = 0;
            y++;
        }
        if (m < 0) {
            m = 11;
            y--;
        }
        if (!userConfig.animations) {
            calendarState.month = m;
            calendarState.year = y;
            viewState.calYear = y;
            viewState.calMonth = m;
            saveViewState();
            renderPanelContent();
            return;
        }
        // Header background only slides when the season it depicts is actually about to change
        // (seasonalHeaderImg(old) !== seasonalHeaderImg(m)) - stepping within the same
        // season leaves it static, matching how it only changes at season boundaries at all.
        const hb = dom.headerBg;
        const headerChanging = hb && seasonalHeaderImg(calendarState.month) !== seasonalHeaderImg(m);
        Perf.start('changeMonth:ghost');
        slideOutGhost(c, 'bbgl-cal-ghost', d);
        if (headerChanging) slideOutGhost(hb, 'bbgl-header-bg-ghost', d, true);
        Perf.end('changeMonth:ghost');

        calendarState.month = m;
        calendarState.year = y;
        viewState.calYear = y;
        viewState.calMonth = m;
        Perf.wrap('saveViewState', saveViewState);
        c.style.willChange = 'transform';
        renderPanelContent();
        slideIn(c, d);
        if (headerChanging) {
            hb.style.willChange = 'transform';
            slideIn(hb, d);
        }
        Perf.layout('changeMonth:layout');
    }

    // Month-change slide, shared by the calendar grid and the seasonal header: a clone of the
    // outgoing element slides out (and removes itself) while the live element, re-rendered in place,
    // slides in from the other side.
    function slideOutGhost(el, ghostClass, d, clearId = false) {
        el.parentElement.querySelectorAll('.' + ghostClass).forEach(g => g.remove());
        const ghost = el.cloneNode(true);
        if (clearId) ghost.id = '';
        ghost.className += ' ' + ghostClass;
        ghost.style.animation = d > 0 ? 'bbgl-slide-out-l 0.3s ease forwards' : 'bbgl-slide-out-r 0.3s ease forwards';
        el.parentElement.appendChild(ghost);
        const removeGhost = () => {
            if (ghost.parentElement) ghost.remove();
        };
        ghost.addEventListener('animationend', removeGhost, {
            once: true
        });
        const ghostTimer = setTimeout(removeGhost, 400);
        ghost.addEventListener('animationend', () => clearTimeout(ghostTimer), {
            once: true
        });
    }

    function slideIn(el, d) {
        el.style.animation = d > 0 ? 'bbgl-slide-in-r 0.3s ease forwards' : 'bbgl-slide-in-l 0.3s ease forwards';
        el.addEventListener('animationend', () => {
            el.style.animation = '';
            el.style.willChange = 'auto';
        }, {
            once: true
        });
    }

    // Steps one page in either direction. Bounds are enforced HERE, not at the call sites, so
    // every control (arrows, dots, swipe) agrees on where the range starts and stops. Callers just
    // say which way they want to go; gotoStickerPage() (09-section-viii-stickers.js) owns the
    // actual clamp + state write + render, so this only adds the slide animation around it.
    function changeStickerPage(d) {
        const target = Math.max(STICKER_SPONSOR_PAGE, Math.min(runtime.currentStickerPage + d, stickerPageCount() - 1));
        if (target === runtime.currentStickerPage) return;
        if (!userConfig.animations) {
            gotoStickerPage(target);
            return;
        }
        const oldActive = (runtime.currentStickerPage === STICKER_SPONSOR_PAGE) ? document.getElementById('bbgl-sponsor-grid') : dom.stickerGrid,
            bg = dom.stickerGridBg;
        if (oldActive) {
            const ghost = oldActive.cloneNode(true);
            ghost.style.pointerEvents = 'none';
            ghost.style.position = 'absolute';
            ghost.style.top = '0';
            ghost.style.left = '0';
            ghost.style.width = '100%';
            ghost.style.animation = d > 0 ? 'bbgl-slide-out-l 0.3s ease forwards' : 'bbgl-slide-out-r 0.3s ease forwards';
            oldActive.parentElement.appendChild(ghost);
            const removeGhost = () => {
                if (ghost.parentElement) ghost.remove();
            };
            ghost.addEventListener('animationend', removeGhost, {
                once: true
            });
            const ghostTimer = setTimeout(removeGhost, 400);
            ghost.addEventListener('animationend', () => clearTimeout(ghostTimer), {
                once: true
            });
        }
        if (bg) {
            const bgGhost = bg.cloneNode(true);
            bgGhost.style.pointerEvents = 'none';
            bgGhost.style.position = 'absolute';
            bgGhost.style.top = '0';
            bgGhost.style.left = '0';
            bgGhost.style.width = '100%';
            bgGhost.style.animation = d > 0 ? 'bbgl-slide-out-l 0.3s ease forwards' : 'bbgl-slide-out-r 0.3s ease forwards';
            bg.parentElement.appendChild(bgGhost);
            const removeBgGhost = () => {
                if (bgGhost.parentElement) bgGhost.remove();
            };
            bgGhost.addEventListener('animationend', removeBgGhost, {
                once: true
            });
            const bgGhostTimer = setTimeout(removeBgGhost, 400);
            bgGhost.addEventListener('animationend', () => clearTimeout(bgGhostTimer), {
                once: true
            });
        }
        gotoStickerPage(target);
        const newActive = (runtime.currentStickerPage === STICKER_SPONSOR_PAGE) ? document.getElementById('bbgl-sponsor-grid') : dom.stickerGrid;
        if (newActive) {
            newActive.style.animation = d > 0 ? 'bbgl-slide-in-r 0.3s ease forwards' : 'bbgl-slide-in-l 0.3s ease forwards';
            newActive.addEventListener('animationend', () => newActive.style.animation = '', {
                once: true
            });
        }
        if (bg) {
            bg.style.animation = d > 0 ? 'bbgl-slide-in-r 0.3s ease forwards' : 'bbgl-slide-in-l 0.3s ease forwards';
            bg.addEventListener('animationend', () => bg.style.animation = '', {
                once: true
            });
        }
    }

    function closeDropdown(d) {
        d.classList.remove('show');
        d.style.position = '';
        d.style.top = '';
        d.style.left = '';
        d.style.zIndex = '';
    }

    function openDropdown(d, trigger) {
        // #bbgl-panel sets container-type, and intermediate ancestors use
        // transform — any of these makes itself the containing block for a
        // position:fixed child, so viewport coords don't apply. Park the menu
        // at 0,0 to discover the containing block's origin, then offset the
        // trigger's viewport rect into that coordinate space.
        d.style.position = 'fixed';
        d.style.top = '0px';
        d.style.left = '0px';
        d.style.zIndex = '9999999';
        d.classList.add('show');
        const origin = d.getBoundingClientRect();
        const r = trigger.getBoundingClientRect();
        d.style.top = (r.bottom - origin.top + 2) + 'px';
        d.style.left = (r.left - origin.left) + 'px';
    }

    function toggleMonthDropdown() {
        const d = dom.monthDropdown;
        closeDropdown(dom.yearDropdown);
        d.innerHTML = '';
        CONSTANTS.MONTHS_SHORT.forEach((m, i) => {
            const x = document.createElement('div');
            x.className = `drop-item ${i === calendarState.month ? 'active' : ''}`;
            x.textContent = m;
            x.onclick = () => {
                calendarState.month = i;
                d.querySelectorAll('.drop-item').forEach(el => el.classList.remove('active'));
                x.classList.add('active');
                closeDropdown(d);
                renderPanelContent();
            };
            d.appendChild(x);
        });
        if (d.classList.contains('show')) closeDropdown(d);
        else openDropdown(d, dom.monthTrigger);
    }

    function toggleYearDropdown() {
        const d = dom.yearDropdown;
        closeDropdown(dom.monthDropdown);
        d.innerHTML = '';
        const s = getActiveHistory(),
            ys = new Set();
        s.history.forEach(z => ys.add(parseInt(z.date.split('-')[0])));
        if (s.today.date) ys.add(parseInt(s.today.date.split('-')[0]));
        Array.from(ys).sort().reverse().forEach(y => {
            const x = document.createElement('div');
            x.className = `drop-item ${y === calendarState.year ? 'active' : ''}`;
            x.textContent = y;
            x.onclick = () => {
                calendarState.year = y;
                d.querySelectorAll('.drop-item').forEach(el => el.classList.remove('active'));
                x.classList.add('active');
                closeDropdown(d);
                renderPanelContent();
            };
            d.appendChild(x);
        });
        if (d.classList.contains('show')) closeDropdown(d);
        else openDropdown(d, dom.yearTrigger);
    }

    function calcAllTimeStats() {
        const sl = DataController.getSlice('ALL', 'All-Time');
        openHistory(sl, 'All-Time');
    }

    function calcPeriodStats(t) {
        const lbl = (t === 'month') ? CONSTANTS.MONTHS[calendarState.month] : String(calendarState.year),
            m = (t === 'month') ? 'MONTH' : 'YEAR',
            sl = DataController.getSlice(m, lbl, calendarState.year);
        openHistory(sl, lbl);
    }

    function checkViewRouting() {
        const pm = window.location.hash.includes('gymlog');
        syncSidebarState();
        if (pm) {
            // A View button pressed with no panel open sends a new tab here to land on the titles page.
            if (window.location.hash === '#gymlog-ranks') {
                viewState.subView = 'achievements';
                history.replaceState(null, '', '/calendar.php#gymlog');
            }
            document.title = "Gym Log | TORN";
            document.body.classList.add('bbgl-page-mode-active');
            renderPageMode();
            if (localStorage.getItem(KEYS.CHANGELOG_NOTIF) === '1') {
                localStorage.setItem(KEYS.CHANGELOG_VER, SCRIPT_VERSION);
                localStorage.removeItem(KEYS.CHANGELOG_NOTIF);
                syncChangelogNotif(false);
                setTimeout(() => openChangelogModal(), 400);
            }
        } else {
            document.body.classList.remove('bbgl-page-mode-active');
            document.querySelectorAll('.bbgl-sticky-host').forEach(e => e.classList.remove('bbgl-sticky-host'));
            const cw = document.querySelector('.content-wrapper'),
                pc = document.getElementById('bbgl-page-container');
            if (cw && pc) pc.remove();
            if (viewState.isOpen) {
                const lp = dom.panel;
                if (lp && lp.classList.contains('bbgl-mode-page')) {
                    lp.remove();
                    dom.panel = null;
                }
                togglePanel(false);
            } else {
                // Left the Gym Log page with no floating panel to return to: the script is off screen.
                exitDemo(null);
                viewState.subView = 'ledger';
                viewState.activeItemId = null;
                viewState.activeViewLabel = null;
                calendarState.selectedData = null;
                calendarState.selectedLabel = null;
            }
        }
        updateFooterTooltip();
    }

    function renderPageMode() {
        const H = `<div class="bbgl-native-header"><div class="bbgl-native-title"><span style="margin-left:8px;">Big Black Gym Log</span></div><div class="bbgl-native-links"><div id="bbgl-page-demo-exit" class="bbgl-native-link" style="display:${runtime.demoMode ? 'flex' : 'none'};"><span class="bbgl-demo-x-label">Demo</span>${ICONS.CLOSE}</div><div id="bbgl-page-msg" class="bbgl-native-link bbgl-native-mail" title="Messages">${MAIL_GLYPH}</div><div class="bbgl-native-sep"></div><div id="bbgl-page-settings" class="bbgl-native-link" title="Settings"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L3.16 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.58 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.08-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg></div></div></div>`,
            cw = document.querySelector('.content-wrapper');
        if (!cw) return;
        window.scrollTo(0, 0);
        const pp = dom.panel;
        if (pp && !pp.classList.contains('bbgl-mode-page')) {
            pp.remove();
            dom.panel = null;
        }
        if (document.getElementById('bbgl-page-container')) return unblockPageSticky();
        cw.innerHTML = '';
        const pc = document.createElement('div');
        pc.id = 'bbgl-page-container';
        pc.innerHTML = H;
        const sb = pc.querySelector('#bbgl-page-settings');
        if (sb) sb.onclick = toggleSettingsView;
        const mb = pc.querySelector('#bbgl-page-msg');
        if (mb) mb.onclick = toggleMessages;
        const p = document.createElement('div');
        p.id = 'bbgl-panel';
        p.className = 'bbgl-mode-page';
        p.innerHTML = getDashboardHTML();
        pc.appendChild(p);
        cw.appendChild(pc);
        setupEventListeners(p);
        const pdeb = pc.querySelector('#bbgl-page-demo-exit');
        const demoBar = p.querySelector('#bbgl-demo-exit');
        if (pdeb && demoBar) pdeb.onclick = (e) => {
            e.stopPropagation();
            demoBar.onclick(e);
        };
        // restoreInternalState() renders the calendar and the restored view; a second render here only
        // repeated that work.
        restoreInternalState();
        if (dom.topPanel.classList.contains('viewing-graph')) setTimeout(GraphController.draw, 100);
        unblockPageSticky();
        trackPageHead(pc);
    }

    // #bbgl-top-panel's sticky top sits under page mode's sticky title/settings bar, so it needs the
    // bar's height (--bbgl-page-head-h: height + bottom margin). That follows the bar's font clamps, so
    // a ResizeObserver keeps it current. The bar is only filled while stuck: a sentinel sits at its
    // in-flow top edge, and once that scrolls above the viewport the bar has left its natural spot and
    // is pinned (.bbgl-head-stuck). On the Sticker Book the whole container sticks, so the sentinel
    // stays in view and the bar stays unfilled - nothing scrolls under it there. The container is
    // rebuilt on every entry to page mode, so the previous observers are dropped first.
    let pageHeadRO = null, pageHeadIO = null;
    function trackPageHead(pc) {
        const head = pc.querySelector('.bbgl-native-header');
        if (!head) return;
        const sentinel = document.createElement('div');
        sentinel.className = 'bbgl-head-sentinel';
        pc.insertBefore(sentinel, head);
        if (pageHeadIO) pageHeadIO.disconnect();
        // The bar sticks --bbgl-page-head-top below the viewport edge, so the root is inset by the same.
        const inset = parseFloat(getComputedStyle(pc).getPropertyValue('--bbgl-page-head-top')) || 0;
        pageHeadIO = new IntersectionObserver(([en]) => {
            head.classList.toggle('bbgl-head-stuck', !en.isIntersecting && en.boundingClientRect.top < inset);
        }, { rootMargin: `-${inset}px 0px 0px 0px` });
        pageHeadIO.observe(sentinel);
        if (pageHeadRO) pageHeadRO.disconnect();
        pageHeadRO = new ResizeObserver(() => {
            const mb = parseFloat(getComputedStyle(head).marginBottom) || 0;
            pc.style.setProperty('--bbgl-page-head-h', (head.offsetHeight + mb) + 'px');
        });
        pageHeadRO.observe(head);
    }

    // Page mode's #bbgl-top-panel is position:sticky against the page scroll, and sticky binds to the
    // nearest ancestor whose overflow isn't visible/clip - even one that never actually scrolls. Torn's
    // wrappers above .content-wrapper can be that ancestor, which pins the top panel to a box that
    // doesn't move. Any such ancestor that isn't really scrolling gets .bbgl-sticky-host (overflow:clip:
    // the same trim, no scroll container); a real scroller is left alone since sticky works inside it.
    // Cleared again by checkViewRouting() on the way out of page mode.
    function unblockPageSticky() {
        const tp = document.querySelector('#bbgl-panel.bbgl-mode-page #bbgl-top-panel');
        if (!tp) return;
        for (let e = tp.parentElement; e && e !== document.documentElement; e = e.parentElement) {
            const s = getComputedStyle(e);
            if (/^(visible|clip)$/.test(s.overflowY) && /^(visible|clip)$/.test(s.overflowX)) continue;
            if (e.scrollHeight > e.clientHeight + 1) continue;
            e.classList.add('bbgl-sticky-host');
        }
    }

    function togglePanel(click = false) {
        if (window.location.hash.includes('gymlog')) return;
        let p = document.getElementById('bbgl-panel');
        const b = dom.gymTab;
        if (click && p && p.style.display !== 'none') {
            closePanel();
            return;
        }
        if (!p) {
            Perf.start('openPanel:build');
            p = document.createElement('div');
            p.id = 'bbgl-panel';
            if (viewState.expanded) p.classList.add('bbgl-expanded');
            else p.classList.add('bbgl-compact');
            p.innerHTML = getDashboardHTML();
            document.body.appendChild(p);
            setupEventListeners(p);
            Perf.end('openPanel:build');
        }
        if (p.style.display === 'none' || !p.style.display) {
            Perf.wrap('openPanel:restore', restoreInternalState);
            p.style.opacity = '0';
            p.style.display = 'flex';
            Perf.wrap('openPanel:handleLayout', handleLayout);
            Perf.start('openPanel:layout');
            void p.offsetWidth;
            Perf.end('openPanel:layout');
            updateTransformOrigin();
            if (b) b.classList.add('bbgl-tab-active');
            p.classList.remove('bbgl-animate-vanish', 'bbgl-animate-pop');
            if (userConfig.animations) {
                void p.offsetWidth;
                p.classList.add('bbgl-animate-pop');
            }
            p.style.opacity = '';
            if (click) {
                viewState.isOpen = true;
                saveViewState();
            }
        } else if (click) closePanel();
    }

    function restoreInternalState() {
        if (viewState.calYear && viewState.calMonth !== undefined && viewState.calMonth !== null) {
            calendarState.year = viewState.calYear;
            calendarState.month = viewState.calMonth;
        }
        if (viewState.currentStickerPage !== undefined) runtime.currentStickerPage = viewState.currentStickerPage;
        if (viewState.graphMode) graphState.mode = (viewState.graphMode === 'gains' ? 'values' : viewState.graphMode) || 'values';
        if (viewState.graphStats) graphState.activeStats = viewState.graphStats;
        GraphController.restoreUi();
        if (viewState.activeViewLabel) {
            const s = getActiveHistory();
            let td = null;
            if (/^\d{4}-\d{2}-\d{2}$/.test(viewState.activeViewLabel)) {
                td = s.history.find(d => d.date === viewState.activeViewLabel);
                if (!td && s.today.date === viewState.activeViewLabel) td = s.today;
                if (td) {
                    calendarState.selectedData = td;
                    calendarState.selectedLabel = viewState.activeViewLabel;
                    renderStats(td, viewState.activeViewLabel);
                }
            } else {
                const mn = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
                if (mn.includes(viewState.activeViewLabel)) calcPeriodStats('month');
                else if (/^\d{4}$/.test(viewState.activeViewLabel)) calcPeriodStats('year');
                else if (viewState.activeViewLabel === 'All-Time') calcAllTimeStats();
            }
        }
        renderPanelContent();
        const _hasData = _historyCache && (_historyCache.history.length > 0 || (_historyCache.meta && _historyCache.meta.logStartDate));
        if (viewState.subView === 'settings') switchView('settings', true);
        else if (viewState.subView === 'welcome' || (!runtime.demoMode && !_hasData && !localStorage.getItem('bbgl_initialized'))) switchView('welcome', true);
        else if (viewState.subView === 'stats') switchView('stats', true, true);
        else if (viewState.subView === 'graph') {
            switchView('graph', true);
            setTimeout(() => window.requestAnimationFrame(() => GraphController.draw()), 350);
        } else if (viewState.subView === 'stickers') {
            if (!runtime.stickerData || runtime.stickerData.length === 0) loadStickerData();
            let ti = Number(viewState.activeItemId);
            if (!ti || ti < 1) {
                ti = 1;
                viewState.activeItemId = 1;
                saveViewState();
            }
            switchView('stickers', true);
        } else if (viewState.subView === 'achievements') {
            switchView('achievements', true);
        } else if (viewState.subView === 'library') {
            switchView('library', true);
        } else switchView('ledger', true, true); // the calendar was just rendered above
        if (!runtime._achCache) scheduleAchievementsPrewarm();
    }

    // Top-panel views, each shown by a `viewing-<name>` class on #bbgl-top-panel (the ledger is the
    // absence of all of them). Listed in the order they're checked when reading the current view.
    const TOP_PANEL_VIEWS = ['graph', 'stickers', 'achievements', 'library'];
    // viewing-ledger-stats is the Stats view (the stat pages). It isn't listed above because it shares
    // the Ledger's layout and rail, so topPanelView() reads it as no view, like the Ledger; use
    // currentTopView() for the name. Cleared with the view classes on every switch.
    const TOP_PANEL_VIEW_CLASSES = TOP_PANEL_VIEWS.map(v => 'viewing-' + v).concat('viewing-ledger-stats');

    // Views that grow #bbgl-top-panel over the calendar (resizeLibraryPanel()).
    const FULL_PANEL_VIEWS = new Set(['library', 'achievements']);

    function isFullPanelView(tp) {
        return tp.classList.contains('viewing-library') || tp.classList.contains('viewing-achievements');
    }

    function topPanelView(tp) {
        return TOP_PANEL_VIEWS.find(v => tp.classList.contains('viewing-' + v)) || null;
    }

    function currentTopView(tp) {
        return topPanelView(tp) || (tp.classList.contains('viewing-ledger-stats') ? 'stats' : 'ledger');
    }

    // calendarFresh: the caller rendered the calendar immediately before this call (restoreInternalState()
    // does, for every view), so switching to the ledger doesn't need to render it again. A calendar
    // left stale behind the Library is still caught up below either way.
    function switchView(tgt, inst = false, calendarFresh = false) {
        // A Library resize still running would leave its deferred render pending; settle it first
        // so the current view below is read from its finished state.
        finishLibraryResize();
        const tp = dom.topPanel,
            bp = dom.bottomPanel,
            sp = dom.settingsView,
            vp = dom.itemViewer,
            wv = dom.welcomeView;
        let cm = 'ledger';
        if (wv && wv.classList.contains('active-view')) cm = 'welcome';
        else if (sp.classList.contains('active-view')) cm = 'settings';
        else cm = currentTopView(tp);
        if (cm === tgt && !inst) return;
        if (cm === 'achievements' && tgt !== 'achievements') resetTitlesPageAnimationClock();
        if (cm === 'stickers' && tgt !== 'stickers' && !inst) {
            runtime.currentStickerPage = 0;
            viewState.currentStickerPage = 0;
        }
        viewState.subView = tgt;
        saveViewState();
        runtime.currentOpenedItemId = null;
        if (runtime.viewerLoopId) {
            cancelAnimationFrame(runtime.viewerLoopId);
            runtime.viewerLoopId = null;
        }
        const gel = (m) => {
                if (m === 'settings') return sp;
                if (m === 'welcome') return wv;
                if (m === 'graph') return dom.graphContainer;
                if (m === 'stickers') return dom.stickerContainer;
                if (m === 'achievements') return dom.titlesContainer;
                if (m === 'library') return dom.libraryContainer;
                if (m === 'stats') return dom.ledgerStats;
                return dom.ledgerView;
            },
            cel = gel(cm),
            nel = gel(tgt);
        const restoreBottomPanel = () => {
            // No stylesheet rule hides #bbgl-bottom-panel (its base rule is display:flex), so clearing
            // the inline value is enough. It used to read getComputedStyle() back to check, which forced
            // a full style pass mid-switch (7-20ms) for an answer that is always flex.
            bp.style.removeProperty('display');
            // Page mode's sticker viewer only hid it (see openItemViewer()); the full-panel views
            // manage its visibility themselves.
            if (!fullTgt) bp.style.visibility = '';
            vp.classList.remove('active');
            vp.style.setProperty('display', 'none', 'important');
        };
        // Animated switches into or out of the Library resize the top panel while the view is
        // blinked off (between the old view's CRT-out and the new one's CRT-in), with the views
        // inside hidden by bbgl-lib-resizing. app() then snaps the already-finished size.
        const fullCm = FULL_PANEL_VIEWS.has(cm),
            fullTgt = FULL_PANEL_VIEWS.has(tgt);
        // Only the Library animates its size; the Achievements page and the sticker book are
        // separate pages and snap.
        const libResize = !inst && userConfig.animations && fullCm !== fullTgt &&
            (cm === 'library' || tgt === 'library') && tgt !== 'stickers' &&
            !['settings', 'welcome'].includes(cm) && !['settings', 'welcome'].includes(tgt);
        const afterLibResize = (then) => {
            if (!libResize) return then();
            const opening = fullTgt;
            if (opening) restoreBottomPanel();
            else {
                if (dom.libraryContainer) dom.libraryContainer.innerHTML = '';
                // Keeps the destination's toolbar icon lit while no view class is on the panel.
                tp.dataset.navTarget = tgt;
            }
            resizeLibraryPanel(opening, true, () => {
                delete tp.dataset.navTarget;
                then();
            });
            if (opening) {
                tp.classList.remove(...TOP_PANEL_VIEW_CLASSES);
                tp.classList.add('viewing-' + tgt);
            } else tp.classList.remove('viewing-library', 'viewing-achievements');
        };
        // Timed as switchView:<target>, with the style/layout it queues as switchView:<target>:layout.
        const app = () => {
            Perf.wrap('switchView:' + tgt, appBody);
            Perf.layout('switchView:' + tgt + ':layout');
        };
        const appBody = () => {
            // Leaving the Library: size it back down before the class comes off. An animated switch
            // already did that in afterLibResize() and has settled by now, so only the paths without
            // it (instant, animations off, to/from settings) resize here.
            if (fullCm && !fullTgt && !libResize) resizeLibraryPanel(false, false);
            // Like the stickerbook, the Library reopens on its first page.
            if (cm === 'library' && tgt !== 'library' && !inst) viewState.libraryPage = 0;
            tp.classList.remove(...TOP_PANEL_VIEW_CLASSES);
            sp.classList.remove('active-view');
            if (wv) wv.classList.remove('active-view');
            tp.style.display = 'flex';
            if (!(tgt === 'stickers' && viewState.activeItemId)) Perf.wrap('switchView:restoreBottomPanel', restoreBottomPanel);
            if (tgt === 'welcome') {
                if (wv) {
                    wv.innerHTML = getWelcomeHTML();
                    populateWelcomeContent(wv);
                    wv.classList.add('active-view');
                    const cwb = wv.querySelector('.close-settings-btn');
                    if (cwb) cwb.onclick = (e) => {
                        if (e) e.stopPropagation();
                        switchView('ledger');
                    };
                    const iak = wv.querySelector('#init-api-key');
                    if (iak) iak.value = userConfig.apiKey || '';
                    const iwp = wv.querySelector('#init-api-paste');
                    if (iwp && iak) iwp.onclick = async () => {
                        try {
                            const t = await navigator.clipboard.readText();
                            if (t) iak.value = t.trim();
                        } catch (e) {
                            bbglError(MSG_CLIPBOARD_DENIED);
                        }
                    };
                    const idaySel = wv.querySelector('#init-day-start');
                    if (idaySel) {
                        idaySel.value = userConfig.dayStartMode;
                        idaySel.onchange = () => onChangeDayStart(idaySel.value);
                    }
                    const iweekSel = wv.querySelector('#init-week-start');
                    if (iweekSel) {
                        iweekSel.value = userConfig.weekStartMode;
                        iweekSel.onchange = () => onChangeWeekStart(iweekSel.value);
                    }
                    const ipb = wv.querySelector('#init-privacy-btn');
                    if (ipb) ipb.onclick = function() {
                        this.blur();
                        openPrivacyModal();
                    };
                    const isb = wv.querySelector('#init-start-btn');
                    if (isb && iak) isb.onclick = async function() {
                        this.blur();
                        const v = iak.value.trim();
                        if (!/^[a-zA-Z0-9]{16}$/.test(v)) {
                            bbglError(MSG_KEY_FORMAT_INVALID);
                            return;
                        }
                        isb.style.color = '#69f0ae';
                        isb.innerText = 'VERIFYING...';
                        isb.disabled = true;
                        try {
                            const res = await fetch(`https://api.torn.com/user/?selections=battlestats,log&log=5300&key=${v}`),
                                data = await res.json();
                            if (data.error) {
                                if (applyKeyRejection(data.error.code, v) === 'removed') iak.value = '';
                                bbglError(`Key Verification Failed: ${tornKeyErrorText(data)}`);
                                isb.style.color = '';
                                isb.innerText = 'INITIALIZE LOG';
                                isb.disabled = false;
                                return;
                            }
                            setApiKey(v);
                            if (!runtime.wasVersionWiped) localStorage.setItem(KEYS.CHANGELOG_VER, SCRIPT_VERSION);
                            localStorage.setItem('bbgl_initialized', '1');
                            refreshInitLock();
                            calendarState.selectedData = null;
                            calendarState.selectedLabel = Formatter.dateLogical();
                            viewState.activeViewLabel = null;
                            // An imported log is already built, so it only needs a sync; starting
                            // over would rescan it. Otherwise straight into the log with the
                            // backfill overlay, and the first sync stamps the reward start date.
                            if ((await DBManager.getBackfillState())?.status === 'complete') {
                                switchView('ledger');
                                syncWithFeedback('FULL_SYNC');
                            } else startLog({ newRewardDate: true });
                        } catch (e) {
                            bbglError(MSG_KEY_NETWORK_ERROR);
                            isb.style.color = '';
                            isb.innerText = 'INITIALIZE LOG';
                            isb.disabled = false;
                        }
                    };
                    const cb = wv.querySelector('#init-create-api-btn');
                    if (cb) cb.onclick = function() {
                        this.blur();
                        window.open(`https://www.torn.com/preferences.php#tab=api?step=addNewKey&user=basic,battlestats,log&faction=rankedwars&logIds=${API_KEY_LOG_IDS.join(',')}&title=BigBlackGymLog`, '_blank');
                    };
                    const rib = wv.querySelector('#init-returning-import-btn'),
                        rif = wv.querySelector('#init-import-file');
                    if (rib && rif) rib.onclick = function() {
                        this.blur();
                        rif.click();
                    };
                    if (rif) rif.onchange = (e) => {
                        const f = e.target.files[0];
                        if (f) importDataFromWelcome(f);
                    };
                    const idb = wv.querySelector('#init-demo-btn');
                    if (idb) idb.onclick = function() {
                        this.blur();
                        enterDemo('welcome');
                    };
                    refreshInitLock();
                }
                tp.style.display = 'none';
                bp.style.display = 'none';
            } else if (tgt === 'settings') {
                sp.classList.add('active-view');
                tp.style.display = 'none';
                bp.style.display = 'none';
                const ki = document.getElementById('set-api-key');
                if (ki) ki.value = userConfig.apiKey || '';
                syncLocSegments();
                refreshDemoMasks();
            } else if (tgt === 'graph') {
                tp.classList.add('viewing-graph');
                GraphController.autoSelectStats();
                GraphController.restoreUi();
                GraphController.draw();
                updateLedgerRail();
                requestAnimationFrame(() => requestAnimationFrame(() => {
                    if (dom.topPanel && dom.topPanel.classList.contains('viewing-graph')) GraphController.draw();
                }));
            } else if (tgt === 'stickers') {
                tp.classList.add('viewing-stickers');
                if (dom.stickerBg) dom.stickerBg.classList.add('bbgl-bg-loaded');
                renderStickers();
                // The viewer replaces the calendar in the same step the sticker book appears;
                // opening it on a later timer left the calendar showing under the sticker book.
                if (viewState.activeItemId) {
                    if (!runtime.stickerData.length) loadStickerData();
                    const it = runtime.stickerData.find(x => x.id === Number(viewState.activeItemId));
                    if (it) openItemViewer(it, false);
                }
            } else if (tgt === 'achievements') {
                if (!fullCm) resizeLibraryPanel(true, false);
                tp.classList.add('viewing-achievements');
                if (dom.achBg) dom.achBg.classList.add('bbgl-bg-loaded');
                renderAchievements();
            } else if (tgt === 'library') {
                // Measured after the bottom panel's display is restored above, before the class
                // that grows the top panel over it.
                if (!fullCm) resizeLibraryPanel(true, false);
                tp.classList.add('viewing-library');
                renderLibrary();
            } else if (tgt === 'ledger' || tgt === 'stats') {
                // On a stat page, renderPanelContent() draws it too (it follows viewing-ledger-stats).
                const stats = tgt === 'stats';
                if (stats) tp.classList.add('viewing-ledger-stats');
                if (!calendarFresh) renderPanelContent();
                else if (stats) renderAchievements();
                updateLedgerRail();
            }
            // Calendar renders are skipped while the Library covers it; catch up on the way out.
            if (runtime._calendarStale && tgt !== 'library') renderPanelContent();
            // Re-apply the scan mask for the newly active view (settings gets the "unavailable"
            // variant; other views get the full scan state machine).
            Perf.wrap('switchView:scanOverlay', renderBackfillOverlay);
        };
        if (inst) {
            app();
            return;
        }
        // Views with their own background layer (no CRT glass) fade in with it instead of
        // blinking on; the view being left still blinks off.
        const BG_VIEWS = new Set(['stickers', 'achievements']);
        if (runtime.isViewAnimating) {
            cel.classList.remove('bbgl-crt-out', 'bbgl-crt-in');
            nel.classList.remove('bbgl-crt-out', 'bbgl-crt-in');
            runtime.isViewAnimating = false;
        }
        runtime.isViewAnimating = true;
        if (!userConfig.animations) {
            app();
            runtime.isViewAnimating = false;
        } else if (cm === 'settings') {
            app();
            nel.classList.add('bbgl-crt-in');
            setTimeout(() => {
                nel.classList.remove('bbgl-crt-in');
                Perf.layout('switchView:settle');
                runtime.isViewAnimating = false;
            }, 300);
        } else if (tgt === 'settings') {
            cel.classList.add('bbgl-crt-out');
            setTimeout(() => {
                cel.classList.remove('bbgl-crt-out');
                app();
                runtime.isViewAnimating = false;
            }, 280);
        } else if (BG_VIEWS.has(tgt) && BG_VIEWS.has(cm)) {
            afterLibResize(() => {
                app();
                runtime.isViewAnimating = false;
            });
        } else if (BG_VIEWS.has(tgt)) {
            cel.classList.add('bbgl-crt-out');
            setTimeout(() => {
                cel.classList.remove('bbgl-crt-out');
                afterLibResize(() => {
                    app();
                    runtime.isViewAnimating = false;
                });
            }, 280);
        } else if (BG_VIEWS.has(cm)) {
            afterLibResize(() => {
                nel.classList.add('bbgl-crt-in');
                app();
                setTimeout(() => {
                    nel.classList.remove('bbgl-crt-in');
                    Perf.layout('switchView:settle');
                    runtime.isViewAnimating = false;
                }, 300);
            });
        } else {
            cel.classList.add('bbgl-crt-out');
            setTimeout(() => {
                cel.classList.remove('bbgl-crt-out');
                afterLibResize(() => {
                    nel.classList.add('bbgl-crt-in');
                    app();
                    setTimeout(() => {
                        nel.classList.remove('bbgl-crt-in');
                        Perf.layout('switchView:settle');
                        runtime.isViewAnimating = false;
                    }, 300);
                });
            }, 280);
        }
    }

    // Leaves Demo. target: the view to land on; 'auto' = the log while the backfill overlay is
    // still pending, else Settings (the welcome screen if not initialized); null = leave the view
    // alone (the panel is closing or the script is off screen).
    function exitDemo(target = 'auto') {
        if (!runtime.demoMode) return;
        localStorage.removeItem(KEYS.DEMO);
        runtime.demoMode = false;
        runtime.demoHistory = null;
        runtime.stickerData = [];
        _historyCache = null;
        DataController.invalidate();
        DBManager.loadHistory().then(loaded => {
            DataController.hydrate(loaded);
            if (userConfig.apiKey) {
                startBackgroundSync();
            }
        }).catch(e => {
            if (userConfig.apiKey) {
                startBackgroundSync();
            }
        }).finally(() => {
            snapLevelBar();
            // Anything the backfill merged during Demo is in the reloaded history; the overlay
            // and any pending notice come back here.
            refreshBackfillUI();
        });
        calendarState.selectedData = null;
        calendarState.selectedLabel = Formatter.dateLogical();
        viewState.activeViewLabel = null;
        document.querySelectorAll('#bbgl-demo-exit, #bbgl-demo-exit-btn, #bbgl-page-demo-exit').forEach(el => { el.style.display = 'none'; });
        if (window.TooltipController) window.TooltipController.hide();
        refreshInitLock();
        refreshDemoMasks();
        if (runtime.realReturnView) {
            runtime.returnView = runtime.realReturnView;
            runtime.realReturnView = null;
        }
        if (target === null || !dom.panel) return;
        if (localStorage.getItem('bbgl_initialized')) {
            switchView(target === 'auto' ? (backfillOverlayPending() ? 'ledger' : 'settings') : target);
        } else switchView('welcome', true);
    }

    function closePanel(e) {
        if (e) e.stopPropagation();
        if (runtime.isClosing) return;
        closeLevelCard(true);
        const p = dom.panel,
            b = dom.gymTab;
        if (!p) return;
        Perf.start('closePanel');
        runtime.isClosing = true;
        // Demo ends once the script is off screen.
        exitDemo(null);
        viewState.isOpen = false;
        viewState.subView = 'ledger';
        viewState.statsPage = 0;
        viewState.activeViewLabel = null;
        viewState.achEnhPeriodMode = false;
        viewState.graphStats = undefined;
        viewState.graphMode = undefined;
        runtime.currentStickerPage = 0;
        viewState.currentStickerPage = 0;
        const _n = TimeManager.now();
        viewState.calYear = _n.year;
        viewState.calMonth = _n.month;
        saveViewState();
        const sp = dom.settingsView,
            tp = dom.topPanel,
            bp = dom.bottomPanel,
            wv = dom.welcomeView;
        if (sp) sp.classList.remove('active-view');
        if (wv) wv.classList.remove('active-view');
        if (tp) {
            tp.style.display = 'flex';
            resetTitlesPageAnimationClock();
            tp.classList.remove(...TOP_PANEL_VIEW_CLASSES);
        }
        if (bp) {
            bp.style.display = 'flex';
            bp.style.visibility = '';
        }
        clearTimeout(runtime._libraryTimer);
        runtime._libSettle = null;
        p.classList.remove('bbgl-lib-anim', 'bbgl-lib-resizing');
        if (tp) delete tp.dataset.navTarget;
        closeItemViewer(false);
        calendarState.year = viewState.calYear;
        calendarState.month = viewState.calMonth;
        calendarState.selectedData = null;
        calendarState.selectedLabel = null;
        // No re-render here: the reset month only needs to be on screen by the next open, and
        // restoreInternalState() renders it then. Rendering now cost 3-5ms on the close click just to
        // swap the month under the vanish animation.
        if (b) b.classList.remove('bbgl-tab-active');
        updateTransformOrigin();
        p.classList.remove('bbgl-animate-pop');
        Perf.end('closePanel');
        Perf.layout('closePanel:layout');
        if (userConfig.animations) {
            p.classList.add('bbgl-animate-vanish');
            setTimeout(() => {
                p.style.display = 'none';
                p.classList.remove('bbgl-animate-vanish');
                runtime.isClosing = false;
                handleLayout();
            }, 300);
        } else {
            p.style.display = 'none';
            runtime.isClosing = false;
            handleLayout();
        }
    }

    // Already on the Ledger's graph page, the icon goes back to its first page.
    function toggleLedgerView() {
        switchView('ledger');
        saveViewState();
    }

    // Already on the Stats view, the icon goes back to its first page.
    function toggleStatsView() {
        if (dom.topPanel && currentTopView(dom.topPanel) === 'stats' && !dom.settingsView.classList.contains('active-view') &&
            !(dom.welcomeView && dom.welcomeView.classList.contains('active-view'))) gotoLedgerPage(0);
        else switchView('stats');
        saveViewState();
    }

    // The rail's sections: the Ledger (page 0 and the graph) and the Stats view.
    function onRailSection(tp) {
        const v = topPanelView(tp);
        return !v || v === 'graph';
    }

    // The rail (arrows + dots) and its vertical paging, on the Ledger and the Stats view: a vertical
    // swipe or wheel over the content steps one page, and is always the rail's (no pass-through at the first
    // or last page; that exists for horizontal swipes only, for Torn's sidebar). A swipe that ends
    // while a hold-to-scrub is running (the graph's, or the tooltip scrub) doesn't page. Anywhere
    // else the gesture is left alone. One page per wheel gesture: the gesture ends after
    // WHEEL_IDLE_MS without wheel events.
    function bindLedgerPaging(root) {
        const tp = root.querySelector('#bbgl-top-panel'),
            rail = root.querySelector('#bbgl-ledger-rail');
        if (!tp || !rail) return;
        // The pointer can be on a graph point or stat row as its page leaves, so its tooltip goes too.
        const step = (dir) => {
            if (gotoLedgerPage(railState().cur + dir)) TooltipController.hide();
        };
        const prev = rail.querySelector('.bbgl-ach-prev'),
            next = rail.querySelector('.bbgl-ach-next');
        if (prev) prev.onclick = (e) => {
            e.stopPropagation();
            step(-1);
        };
        if (next) next.onclick = (e) => {
            e.stopPropagation();
            step(1);
        };
        updateLedgerRail();
        // The whole top panel below the toolbar, not just the page elements: a CRT blink squashes
        // the page mid-change, and a quick second swipe lands on the panel behind it.
        const inLedger = (t) => onRailSection(tp) && !!(t && t.closest && t.closest('#bbgl-top-panel') && !t.closest('#bbgl-toolbar'));
        const WHEEL_IDLE_MS = 200,
            WHEEL_STEP = 30;
        let wheelHeld = false,
            wheelAcc = 0,
            wheelTimer = null;
        tp.addEventListener('wheel', (e) => {
            if (e.ctrlKey || !inLedger(e.target) || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
            const dir = e.deltaY > 0 ? 1 : -1;
            e.preventDefault();
            clearTimeout(wheelTimer);
            wheelTimer = setTimeout(() => {
                wheelHeld = false;
                wheelAcc = 0;
            }, WHEEL_IDLE_MS);
            if (wheelHeld) return;
            wheelAcc += e.deltaMode ? dir * WHEEL_STEP : e.deltaY;
            if (Math.abs(wheelAcc) < WHEEL_STEP) return;
            wheelHeld = true;
            step(dir);
        }, {
            passive: false
        });
        // Decided on the first few px of travel: vertical takes the gesture (preventDefault stops
        // the page scrolling under it); anything else is left to the browser.
        let tx = 0,
            ty = 0,
            tMode = 'off';
        tp.addEventListener('touchstart', (e) => {
            tMode = e.touches.length === 1 && inLedger(e.target) ? null : 'off';
            if (tMode === 'off') return;
            tx = e.touches[0].clientX;
            ty = e.touches[0].clientY;
        }, {
            passive: true
        });
        tp.addEventListener('touchmove', (e) => {
            if (tMode === 'off') return;
            const dx = e.touches[0].clientX - tx,
                dy = e.touches[0].clientY - ty;
            if (tMode === null) {
                if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
                tMode = Math.abs(dy) > Math.abs(dx) ? 'page' : 'off';
            }
            if (tMode === 'page' && e.cancelable) e.preventDefault();
        }, {
            passive: false
        });
        tp.addEventListener('touchend', (e) => {
            const mode = tMode;
            tMode = 'off';
            if (mode !== 'page' || window._bbglScrubbing || graphState.touchHeld) return;
            const dy = e.changedTouches[0].clientY - ty;
            if (Math.abs(dy) > 30) step(dy < 0 ? 1 : -1);
        }, {
            passive: true
        });
    }

    // Steps the rail's section to page p with the same CRT blink as a view switch. On the Ledger,
    // page 1 is the graph view, so stepping there is a view switch. The Stats view's pages all draw
    // into #bbgl-ledger-stats. Returns whether a page change is happening.
    function gotoLedgerPage(p) {
        const tp = dom.topPanel;
        if (!tp || !onRailSection(tp)) return false;
        const { count, cur } = railState(),
            target = Math.max(0, Math.min(count - 1, p));
        if (target === cur || runtime._achAnimating || runtime.isViewAnimating) return false;
        if (!tp.classList.contains('viewing-ledger-stats')) {
            switchView(target === 1 ? 'graph' : 'ledger');
            return true;
        }
        const el = dom.ledgerStats;
        const apply = () => {
            viewState.statsPage = target;
            saveViewState();
            // A view switch that landed mid-blink owns the panel now; the page is just saved.
            if (!tp.classList.contains('viewing-ledger-stats')) return;
            renderAchievements();
            updateLedgerRail();
            scheduleLedgerFit();
        };
        if (!userConfig.animations) {
            apply();
            return true;
        }
        runtime._achAnimating = true;
        el.classList.add('bbgl-crt-out');
        setTimeout(() => {
            el.classList.remove('bbgl-crt-out');
            apply();
            el.classList.add('bbgl-crt-in');
            setTimeout(() => {
                el.classList.remove('bbgl-crt-in');
                runtime._achAnimating = false;
            }, 300);
        }, 280);
        return true;
    }

    function toggleStickerView() {
        viewState.activeItemId = 1;
        // Already on the sticker book, switchView() is a no-op; the icon still returns to the first sticker.
        if (topPanelView(dom.topPanel) === 'stickers') {
            if (!runtime.stickerData.length) loadStickerData();
            const it = runtime.stickerData.find(x => x.id === 1);
            if (it) openItemViewer(it, true);
        } else switchView('stickers');
        saveViewState();
    }

    function toggleAchievementsView() {
        switchView('achievements');
        saveViewState();
    }

    function toggleLibraryView() {
        switchView('library');
        saveViewState();
    }

    // The Library grows #bbgl-top-panel over the whole panel (see .viewing-library in the styles).
    // --bbgl-lib-extra is the bottom panel's height, which page mode adds to the top panel and
    // cancels with a matching negative margin so the page never changes height. Once covered, the
    // bottom panel stops painting; it is made visible again before any shrink starts.
    // While animating, bbgl-lib-resizing hides the top panel's contents (all but the toolbar) so the
    // height transition never re-lays-out or repaints them; onSettled draws the destination view
    // once the panel has finished resizing.
    function resizeLibraryPanel(opening, animate, onSettled) {
        Perf.wrap('resizeLibraryPanel', () => resizeLibraryPanelBody(opening, animate, onSettled));
    }

    function resizeLibraryPanelBody(opening, animate, onSettled) {
        const p = dom.panel,
            bp = dom.bottomPanel;
        if (!p || !bp) {
            if (onSettled) onSettled();
            return;
        }
        clearTimeout(runtime._libraryTimer);
        runtime._libSettle = null;
        bp.style.visibility = '';
        p.style.setProperty('--bbgl-lib-extra', bp.offsetHeight + 'px');
        p.classList.toggle('bbgl-lib-anim', animate);
        p.classList.toggle('bbgl-lib-resizing', animate);
        const settle = () => {
            clearTimeout(runtime._libraryTimer);
            runtime._libSettle = null;
            p.classList.remove('bbgl-lib-anim', 'bbgl-lib-resizing');
            if (opening && dom.topPanel && isFullPanelView(dom.topPanel)) bp.style.visibility = 'hidden';
            if (onSettled) onSettled();
        };
        runtime._libSettle = settle;
        runtime._libraryTimer = setTimeout(settle, animate ? 380 : 0);
    }

    // Runs a pending Library resize's settle step immediately.
    function finishLibraryResize() {
        if (runtime._libSettle) runtime._libSettle();
    }

    function toggleSettingsView(e) {
        if (e) e.stopPropagation();
        closeMessages();
        const sp = dom.settingsView,
            tp = dom.topPanel,
            vp = dom.itemViewer;
        if (sp.classList.contains('active-view')) {
            let t = runtime.returnView || 'ledger';
            if (t === 'viewer') {
                switchView('stickers');
                viewState.subView = 'stickers';
            } else {
                switchView(t);
                viewState.subView = t;
            }
        } else {
            if (vp && vp.classList.contains('active')) runtime.returnView = 'viewer';
            else runtime.returnView = currentTopView(tp);
            switchView('settings');
            viewState.subView = 'settings';
        }
        saveViewState();
    }

    function updateTransformOrigin() {
        const p = dom.panel,
            b = dom.gymTab;
        if (!p || !b) {
            runtime.transformOriginRetries = 0;
            return;
        }
        const pr = p.getBoundingClientRect(),
            br = b.getBoundingClientRect();
        if (pr.width === 0 || pr.height === 0) {
            runtime.transformOriginRetries = (runtime.transformOriginRetries || 0) + 1;
            if (runtime.transformOriginRetries > 30) {
                runtime.transformOriginRetries = 0;
                return;
            }
            window.requestAnimationFrame(updateTransformOrigin);
            return;
        }
        runtime.transformOriginRetries = 0;
        const cx = br.left + (br.width / 2),
            cy = br.top + (br.height / 2);
        p.style.transformOrigin = `${cx - pr.left}px ${cy - pr.top}px`;
    }

    /* ─── Backfill overlay, notices and Settings buttons ───────────────────────
       All driven by the stored scan state (DBManager.getBackfillState), cached in runtime.bfState
       so the overlay can redraw synchronously from render paths (switchView). refreshBackfillUI()
       re-reads it; it runs on boot, on scan state changes here (announceBackfillState) and in other
       tabs (bf:state), on cross-tab history updates, and when a tab becomes visible. */
    let _bfRefreshing = null;
    let _bfRefreshAgain = false;
    let _bfOverlayKey = null;

    function refreshBackfillUI() {
        if (_bfRefreshing) {
            _bfRefreshAgain = true;
            return _bfRefreshing;
        }
        _bfRefreshing = (async () => {
            try {
                do {
                    _bfRefreshAgain = false;
                    runtime.bfState = await DBManager.getBackfillState();
                    if (backfillOverlayPending()) runtime.bfInboxCount = await DBManager.inboxCount();
                    renderBackfillOverlay();
                    renderBackfillSettings();
                    await checkBackfillNotices(runtime.bfState);
                } while (_bfRefreshAgain);
            } catch (e) {
                Log.warn('Backfill UI refresh failed', e);
            } finally {
                _bfRefreshing = null;
            }
        })();
        return _bfRefreshing;
    }

    // Shown from Initialize/Refill until the first merge puts data in the calendar, in every tab.
    // Never in Demo, and not in Settings, where the API key may need fixing.
    function renderBackfillOverlay() {
        const existing = document.getElementById('bbgl-scan-overlay');
        const st = runtime.bfState;
        const inSettings = dom.settingsView && dom.settingsView.classList.contains('active-view');
        const show = !runtime.demoMode && !inSettings && backfillOverlayPending();
        if (!show) {
            if (existing) existing.remove();
            _bfOverlayKey = null;
            return;
        }
        const host = document.querySelector('#bbgl-content-wrapper');
        if (!host) return;
        const key = st.paused ? 'user-paused' : (st.lastError ? `paused-${st.lastError.kind}` : 'working');
        if (existing && _bfOverlayKey === key) return;
        _bfOverlayKey = key;
        const el = existing || document.createElement('div');
        el.id = 'bbgl-scan-overlay';
        el.classList.toggle('bbgl-scan-paused', key !== 'working');
        el.innerHTML = buildBackfillOverlayHTML(st);
        if (!existing) host.appendChild(el);
        const demo = el.querySelector('#bbgl-scan-demo-btn');
        if (demo) demo.onclick = function() {
            this.blur();
            enterDemo('overlay');
        };
        const toggle = el.querySelector('.bbgl-scan-toggle');
        if (toggle) toggle.onclick = e => {
            e.preventDefault();
            setBackfillPaused(toggle.dataset.act === 'pause');
        };
        const stop = el.querySelector('.bbgl-scan-stop');
        if (stop) stop.onclick = async e => {
            e.preventDefault();
            // Pauses at once (in case it's urgent); closing the pop-up carries on as if nothing
            // happened, unless the player had already paused it themselves.
            const wasPaused = !!(runtime.bfState && runtime.bfState.paused);
            if (!wasPaused) await setBackfillPaused(true);
            const floor = await backfillStopFloor();
            openBackfillNotice('stopConfirm', runtime.bfState, { date: floor ? formatNoticeDate(floor) : 'today' }, {
                close: () => { if (!wasPaused) setBackfillPaused(false); },
                end: () => endBackfill()
            });
        };
        bindGymLogSettingsLinks(el);
        positionBackfillOverlay(el);
    }

    // "Gym Log's Settings" links in the backfill copy open the script's own Settings in whichever
    // mode it's showing (page or floating panel), opening the floating panel if it's closed.
    function bindGymLogSettingsLinks(root, before) {
        root.querySelectorAll('.bbgl-gl-settings-link').forEach(a => {
            a.onclick = e => {
                e.preventDefault();
                if (before) before();
                openGymLogSettings();
            };
        });
    }

    // Also points them at Create API Key: in the floating panel Settings opens scrolled to the
    // bottom so it's on screen, and the button flashes for ~2s. The delay lets the view switch
    // (or the panel build) finish first.
    function openGymLogSettings() {
        const shown = dom.panel && dom.panel.style.display !== 'none';
        if (shown) switchView('settings');
        else {
            viewState.subView = 'settings';
            togglePanel();
        }
        setTimeout(() => {
            const sv = dom.settingsView;
            if (!sv) return;
            if (dom.panel && !dom.panel.classList.contains('bbgl-mode-page')) {
                const area = sv.querySelector('.bbgl-settings-scroll-area');
                if (area) area.scrollTop = area.scrollHeight;
            }
            const btn = sv.querySelector('#create-api-btn');
            if (!btn) return;
            clearInterval(runtime._createKeyFlash);
            let ticks = 0;
            btn.classList.add('bbgl-btn-flash-on');
            runtime._createKeyFlash = setInterval(() => {
                if (++ticks >= 8) {
                    clearInterval(runtime._createKeyFlash);
                    btn.classList.remove('bbgl-btn-flash-on');
                    return;
                }
                btn.classList.toggle('bbgl-btn-flash-on');
            }, 250);
        }, 450);
    }

    // The Gym Log page is taller than the screen, so centering in the whole overlay would put the
    // copy below the fold. Center it in the part of the overlay on screen when drawn; it then stays
    // put while the page scrolls. The other panel modes fit on screen and center with CSS.
    function positionBackfillOverlay(el) {
        const inner = el.querySelector('.bbgl-scan-inner');
        if (!inner) return;
        inner.style.marginTop = '';
        if (!dom.panel || !dom.panel.classList.contains('bbgl-mode-page')) return;
        const box = el.getBoundingClientRect();
        const top = Math.max(box.top, 0),
            bottom = Math.min(box.bottom, window.innerHeight);
        const h = inner.offsetHeight;
        const want = (top + bottom) / 2 - h / 2 - box.top;
        inner.style.marginTop = `${Math.max(24, Math.min(want, box.height - h - 24))}px`;
    }

    // Live count under the spinner: the scanning tab calls this after each page and sends it to
    // the other tabs (bf:progress).
    function updateBackfillCount(n) {
        runtime.bfInboxCount = n;
        const el = document.getElementById('bbgl-scan-count');
        if (el) el.textContent = backfillCountText(n);
    }

    // Leaving Demo lands back on the log while the overlay still has to show there.
    function backfillOverlayPending() {
        const st = runtime.bfState;
        return !!st && !st.firstMergeDone && st.status === 'scanning';
    }

    // Settings while a log is being built. Actively scanning (including paused on an error): the
    // Data Management and API Access sections and General's log rows are masked and Resync is hidden; on a
    // key error API Access opens so the key can be fixed. During a cap cooldown nothing is masked
    // but Clear Log stays hidden until the log is complete (clearing then would throw away the
    // partial log and restart against Torn's still-spent daily limit). With no log started (after
    // a clear) the button reads REFILL LOG. The demo masks share these hosts, so both apply here.
    function renderBackfillSettings() {
        const sv = dom.settingsView;
        if (!sv) return;
        const st = runtime.bfState;
        const scanning = !!st && st.status === 'scanning';
        const keyPaused = scanning && !!st.lastError && st.lastError.kind === 'key';
        sv.querySelectorAll('.bbgl-demo-maskable, [data-bf-mask]').forEach(host => {
            const demoOn = !!runtime.demoMode && host.classList.contains('bbgl-demo-maskable');
            const key = host.dataset.bfMask;
            const bfOn = !!key && scanning && !(key === 'api' && keyPaused);
            host.classList.toggle('bbgl-mask-active', demoOn || bfOn);
            if (demoOn) host.setAttribute('data-mask-text', DEMO_MASK_TEXT);
            else if (bfOn) host.setAttribute('data-mask-text', BACKFILL_MASK_TEXT);
        });
        const rsb = sv.querySelector('#resync-btn');
        if (rsb) rsb.style.display = scanning ? 'none' : '';
        const clb = sv.querySelector('#clear-btn');
        if (clb) {
            const refill = !st;
            // Shown again once complete, or after End Backfill (with Resume Backfill under it).
            const hide = !!st && st.status !== 'complete' && st.status !== 'stopped';
            clb.textContent = refill ? 'REFILL LOG' : 'CLEAR LOG';
            clb.classList.toggle('bbgl-btn-red', !refill);
            clb.classList.toggle('bbgl-btn-purple', refill);
            clb.style.display = hide ? 'none' : 'block';
            // Export/Import sit on top of Clear Log as one stack; without it they need their own
            // bottom corners and edge.
            [['#export-btn', '5px 0 0 0', '5px 0 0 5px'], ['#import-btn', '0 5px 0 0', '0 5px 5px 0']].forEach(([sel, joined, alone]) => {
                const b = sv.querySelector(sel);
                if (!b) return;
                b.style.borderRadius = hide ? alone : joined;
                b.style.borderBottom = hide ? '' : 'none';
            });
            const grid = clb.previousElementSibling;
            if (grid && grid.classList.contains('bbgl-btn-grid')) grid.style.marginBottom = hide ? '8px' : '';
            // Resume Backfill only exists after the player ended the backfill; clearing the log
            // removes the state, so it goes away and Refill Log takes over.
            const rbb = sv.querySelector('#resume-bf-btn');
            const resumable = !!st && st.status === 'stopped';
            if (rbb) rbb.style.display = resumable ? 'block' : 'none';
            // '' would delete the 8px from the inline margin shorthand, not restore it.
            clb.style.marginBottom = resumable ? '0' : '8px';
            clb.style.borderBottomLeftRadius = resumable ? '0' : '';
            clb.style.borderBottomRightRadius = resumable ? '0' : '';
        }
    }

    function formatNoticeDate(ts) {
        const [y, m, d] = Formatter.dateLogical(ts * 1000).split('-').map(Number);
        return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
    }

    function noticeDayWord(ms) {
        const day = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
        const diff = Math.round((day(ms) - day(Date.now())) / 86400000);
        if (diff <= 0) return 'today';
        if (diff === 1) return 'tomorrow';
        return 'on ' + new Date(ms).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
    }

    // Each notice shows once (notices record what was seen, per epoch), in whichever tab is visible,
    // and on the next visit if it was missed. One modal at a time; a blocked one is picked up on the
    // next refresh.
    async function checkBackfillNotices(st) {
        if (!st || document.visibilityState !== 'visible') return;
        if (document.querySelector('.bbgl-modal-overlay')) return;
        const seen = await DBManager.getNotices();
        if (st.status === 'complete') {
            if (seen.completionSeen) return;
            // A cap notice still pending is superseded by completion.
            await DBManager.setNotices({ completionSeen: true, seenCapEpoch: st.capEpoch || 0, seenErrorEpoch: st.errorEpoch || 0 });
            openBackfillNotice('complete', st);
            return;
        }
        if ((st.capEpoch || 0) > seen.seenCapEpoch) {
            await DBManager.setNotices({ seenCapEpoch: st.capEpoch });
            // Only worth showing while the wait is still on; a resumed scan makes it stale.
            if (st.status === 'cooldown' && Date.now() < st.cooldownUntil) {
                const meta = await readStoredMeta();
                openBackfillNotice('cap', st, {
                    date: meta && meta.logStartDate ? formatNoticeDate(meta.logStartDate) : 'an earlier date',
                    time: new Date(st.cooldownUntil).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
                    dayWord: noticeDayWord(st.cooldownUntil)
                });
                return;
            }
        }
        if (st.lastError && (st.errorEpoch || 0) > seen.seenErrorEpoch) {
            await DBManager.setNotices({ seenErrorEpoch: st.errorEpoch });
            if (st.lastError.kind === 'key') openBackfillNotice('errorKey', st);
            else openBackfillNotice('errorConnection', st, { reason: backfillErrorReason(st.lastError.code) });
        }
    }

    // Idle/syncing/done are separate spans inside the button (see buildResyncBtn) rather than a
    // literal text swap, since the idle label itself has to keep responding to compact/expanded
    // mode via CSS (view-std/view-exp) even while this function is driving it.
    function setResyncBtnState(btn, state) {
        const idle = btn.querySelector('.bbgl-rs-idle'),
            syncing = btn.querySelector('.bbgl-rs-sync'),
            done = btn.querySelector('.bbgl-rs-done');
        if (idle) idle.style.display = state === 'idle' ? '' : 'none';
        if (syncing) syncing.style.display = state === 'syncing' ? '' : 'none';
        if (done) done.style.display = state === 'done' ? '' : 'none';
    }

    function setupEventListeners(root) {
        cacheDOM(root);
        const get = (id) => root.querySelector('#' + id);
        const hb = get('bbgl-header-bar');
        if (hb) hb.onclick = (e) => {
            if (e.target.closest('.bbgl-custom-icon') || e.target.closest('#bbgl-demo-exit-btn') || e.target.closest('#bbgl-pop-btn') || e.target.closest('#bbgl-demo-exit')) return;
            closePanel();
        };
        const atBtn = get('all-time-btn');
        if (atBtn) atBtn.onclick = (e) => {
            e.stopPropagation();
            calcAllTimeStats();
        };
        const cb = get('bbgl-close-btn');
        if (cb) cb.onclick = () => closePanel();
        const sb = get('bbgl-settings-btn');
        if (sb) sb.onclick = toggleSettingsView;
        const mb = get('bbgl-msg-btn');
        if (mb) mb.onclick = toggleMessages;
        refreshMessageUI();
        const csb = root.querySelector('#bbgl-settings-view .close-settings-btn');
        if (csb) csb.onclick = toggleSettingsView;
        const debBtn = get('bbgl-demo-exit-btn'),
            deb = get('bbgl-demo-exit');
        if (deb) deb.onclick = (e) => {
            e.stopPropagation();
            exitDemo();
        };
        if (debBtn) debBtn.onclick = deb ? deb.onclick : null;
        const pb = get('bbgl-pop-btn');
        if (pb) pb.onclick = (e) => {
            e.stopPropagation();
            if (dom.panel.classList.contains('bbgl-mode-page')) return;
            const p = dom.panel;
            // Compact <-> expanded snaps instantly, no animation: every --bbgl-dock-t size inside the panel
            // reads the panel's width, so any animated resize re-laid-out the whole panel every frame.
            viewState.expanded = !viewState.expanded;
            if (viewState.expanded) {
                p.classList.add('bbgl-expanded');
                p.classList.remove('bbgl-compact');
                pb.innerHTML = ICONS.COMPRESS;
            } else {
                p.classList.remove('bbgl-expanded');
                p.classList.add('bbgl-compact');
                pb.innerHTML = ICONS.POPOUT;
            }
            saveViewState();
            handleLayout();
            renderPanelContent();
            if (dom.topPanel.classList.contains('viewing-graph')) GraphController.draw();
        };
        const lt = get('bbgl-ledger-toggle');
        if (lt) lt.onclick = toggleLedgerView;
        const cpb = dom.copyBtn;
        if (cpb) cpb.onclick = (e) => {
            e.stopPropagation();
            let txt, flash;
            if (dom.topPanel.classList.contains('viewing-library')) {
                const c = dom.libraryContainer, map = runtime._libCopy;
                if (!c || !map) return;
                const groups = Array.from(c.querySelectorAll('.bbgl-lib-group[data-lib-copy]'));
                const parts = groups.map(g => map[g.getAttribute('data-lib-copy')]).filter(Boolean);
                if (!parts.length) return;
                const head = parts[0].slice(0, parts[0].indexOf('\n') + 1);
                txt = head + parts.map(p => p.slice(head.length)).join('\n\n');
                flash = groups.flatMap(g => [g, ...(g.getAttribute('data-lib-flash') || '').split(' ').filter(Boolean).map(k => c.querySelector(`[data-lib-copy="${k}"]`))]).filter(Boolean);
            } else if (dom.topPanel.classList.contains('viewing-ledger-stats')) {
                const out = achPageCopyText(document.getElementById('bbgl-ledger-stats') || dom.topPanel);
                if (!out) return;
                txt = out.txt;
                flash = out.flashEl;
            } else {
                const cs = runtime.currentStats;
                if (!cs) return;
                txt = buildSessionText(cs.sl, cs.s, ['str', 'def', 'spd', 'dex']);
                flash = dom.ledgerView ? Array.from(dom.ledgerView.querySelectorAll('.stat-column')) : [];
            }
            navigator.clipboard.writeText(txt).then(() => {
                if (flash.length) flashCopied(flash);
                const oH = cpb.innerHTML, oC = cpb.style.color;
                cpb.innerHTML = ICONS.CHECK;
                cpb.style.color = '#69f0ae';
                cpb.style.opacity = '1';
                setTimeout(() => {
                    cpb.innerHTML = oH;
                    cpb.style.color = oC;
                    cpb.style.opacity = '';
                }, 1000);
            });
        };

        // Delegated click on the ledger view: clicking a stat label copies that stat's data.
        if (dom.ledgerView) {
            dom.ledgerView.addEventListener('click', (e) => {
                const label = e.target.closest('.bbgl-copy-label');
                if (!label) return;
                const col = label.closest('.stat-column');
                if (!col) return;
                const k = col.getAttribute('data-copy-stat');
                if (!k) return;
                const cs = runtime.currentStats;
                if (!cs) return;
                const { sl, s } = cs;
                if (!s[k]) return;
                const txt = buildSessionText(sl, s, [k]);
                navigator.clipboard.writeText(txt).then(() => flashCopied(col));
            });
        }
        const stt = get('bbgl-stats-toggle');
        if (stt) stt.onclick = toggleStatsView;
        const act = get('bbgl-achievements-toggle');
        if (act) act.onclick = toggleAchievementsView;
        const lib = get('bbgl-library-toggle');
        if (lib) lib.onclick = toggleLibraryView;
        const libPrev = get('lib-mini-prev-btn'),
            libNext = get('lib-mini-next-btn');
        if (libPrev) libPrev.onclick = (e) => {
            e.stopPropagation();
            gotoLibraryPage((viewState.libraryPage || 0) - 1);
        };
        if (libNext) libNext.onclick = (e) => {
            e.stopPropagation();
            gotoLibraryPage((viewState.libraryPage || 0) + 1);
        };
        // Page mode's calendar height follows the panel width, so keep the Library's page-mode
        // offset in step with it while the Library is open.
        // --bbgl-cal-h is the page-mode sticker viewer's height.
        if (window.ResizeObserver && dom.bottomPanel) new ResizeObserver(() => {
            const h = dom.bottomPanel.offsetHeight;
            if (h > 0) dom.panel.style.setProperty('--bbgl-cal-h', h + 'px');
            if (dom.topPanel && isFullPanelView(dom.topPanel)) dom.panel.style.setProperty('--bbgl-lib-extra', dom.bottomPanel.offsetHeight + 'px');
        }).observe(dom.bottomPanel);
        const st = get('bbgl-sticker-toggle');
        if (st) st.onclick = toggleStickerView;
        // Big edge arrows, plus the mini prev/next flanking the pagination dots
        // (#bbgl-sticker-pagination-bar) — a second, smaller control for the same action. No bounds
        // guard needed here; changeStickerPage() above handles clamping.
        const sp = get('sticker-prev-btn'),
            sn = get('sticker-next-btn'),
            smp = get('sticker-mini-prev-btn'),
            smn = get('sticker-mini-next-btn');
        const stickerStep = d => (e) => {
            e.stopPropagation();
            changeStickerPage(d);
        };
        if (sp) sp.onclick = stickerStep(-1);
        if (sn) sn.onclick = stickerStep(1);
        if (smp) smp.onclick = stickerStep(-1);
        if (smn) smn.onclick = stickerStep(1);
        const pm = get('prev-month-btn');
        if (pm) pm.onclick = () => changeMonth(-1);
        const nm = get('next-month-btn');
        if (nm) nm.onclick = () => changeMonth(1);
        bindNoteTools(root);
        const mt = get('month-trigger');
        if (mt) mt.onclick = (e) => {
            e.stopPropagation();
            toggleMonthDropdown();
        };
        const yt = get('year-trigger');
        if (yt) yt.onclick = (e) => {
            e.stopPropagation();
            toggleYearDropdown();
        };
        const ms = get('month-stats-btn');
        if (ms) ms.onclick = (e) => {
            e.stopPropagation();
            calcPeriodStats('month');
        };
        const ys = get('year-stats-btn');
        if (ys) ys.onclick = (e) => {
            e.stopPropagation();
            calcPeriodStats('year');
        };
        const agt = get('set-bestgym-toggle');
        if (agt) {
            agt.checked = userConfig.bestGym;
            agt.onchange = () => setBestGym(agt.checked);
        }
        const ags = get('set-bestgym-spec-toggle');
        if (ags) {
            ags.checked = userConfig.bestGymSpecialist;
            ags.onchange = () => {
                userConfig.bestGymSpecialist = ags.checked;
                saveConfig();
            };
        }
        const agu = get('set-bestgym-unpurch-toggle');
        if (agu) {
            agu.checked = userConfig.bestGymUnpurchased;
            agu.onchange = () => {
                userConfig.bestGymUnpurchased = agu.checked;
                saveConfig();
            };
        }
        syncBestGymOptions();
        const ls = get('set-loc-seg');
        if (ls) {
            syncLocSegments();
            ls.onclick = (e) => {
                const b = e.target.closest('.bbgl-seg-opt');
                if (b && b.dataset.val !== userConfig.buttonLocation) onChangeLoc(b.dataset.val);
            };
        }
        const ds = get('set-day-start');
        if (ds) {
            ds.value = userConfig.dayStartMode;
            ds.onchange = () => onChangeDayStart(ds.value);
        }
        const ws = get('set-week-start');
        if (ws) {
            ws.value = userConfig.weekStartMode;
            ws.onchange = () => onChangeWeekStart(ws.value);
        }
        const ai = get('set-api-key'),
            ap = get('set-api-paste');
        if (ap && ai) ap.onclick = async () => {
            try {
                const t = await navigator.clipboard.readText();
                if (t) ai.value = t.trim();
            } catch (e) {
                bbglError(MSG_CLIPBOARD_DENIED);
            }
        };
        const ub = get('updt-settings-btn');
        if (ub && ai) ub.onclick = async function() {
            this.blur();
            const v = ai.value.trim();
            if (!/^[a-zA-Z0-9]{16}$/.test(v)) {
                bbglError(MSG_KEY_FORMAT_INVALID);
                return;
            }
            const ot = ub.innerText;
            ub.innerText = "VERIFYING...";
            try {
                const res = await fetch(`https://api.torn.com/user/?selections=battlestats,log&log=5300&key=${v}`),
                    data = await res.json();
                if (data.error) {
                    if (applyKeyRejection(data.error.code, v) === 'removed') ai.value = '';
                    bbglError(`Key Verification Failed: ${tornKeyErrorText(data)}`);
                    ub.innerText = ot;
                    return;
                }
                // Also lifts a block from a rejected key, so a paused backfill tries again now (even
                // if it's the same key, re-enabled on Torn's side).
                setApiKey(v);
                maybeStartBackfill();
                ub.style.transition = "all 0.2s";
                ub.style.color = "#69f0ae";
                ub.style.borderColor = "#69f0ae";
                ub.innerText = "KEY SAVED";
                if (ub.dataset.timer) clearTimeout(ub.dataset.timer);
                ub.dataset.timer = setTimeout(() => {
                    ub.style.color = "";
                    ub.style.borderColor = "";
                    ub.innerText = ot;
                }, 2000);
            } catch (e) {
                bbglError(MSG_KEY_NETWORK_ERROR);
                ub.innerText = ot;
            }
        };
        const cab = get('clear-api-btn');
        if (cab && ai) cab.onclick = function() {
            this.blur();
            setApiKey('');
            ai.value = '';
            localStorage.removeItem(KEYS.LAST_SYNC);
            localStorage.removeItem(KEYS.PENDING_SYNC);
            sessionStorage.removeItem(KEYS.SESSION_CACHE);
            const ot = cab.innerText;
            cab.innerText = "WIPED";
            setTimeout(() => {
                cab.innerText = ot;
            }, 2000);
        };
        const crb = get('create-api-btn');
        if (crb) crb.onclick = function() {
            this.blur();
            window.open(`https://www.torn.com/preferences.php#tab=api?step=addNewKey&user=basic,battlestats,log&faction=rankedwars&logIds=${API_KEY_LOG_IDS.join(',')}&title=BigBlackGymLog`, '_blank');
        };
        const rb = get('refresh-log-btn');
        if (rb) rb.onclick = function() {
            this.blur();
            if (checkRefreshCooldown(this)) return;
            syncWithFeedback('FULL_SYNC');
        };
        const rsb = get('resync-btn');
        if (rsb) rsb.onclick = async function() {
            this.blur();
            setResyncBtnState(rsb, 'syncing');
            await syncWithFeedback('FULL_SYNC');
            setResyncBtnState(rsb, 'done');
            if (rsb.dataset.timerId) clearTimeout(rsb.dataset.timerId);
            rsb.dataset.timerId = setTimeout(() => setResyncBtnState(rsb, 'idle'), 2000);
        };
        const eb = get('export-btn');
        if (eb) eb.onclick = function() {
            this.blur();
            exportData();
        };
        const ib = get('import-btn');
        if (ib) ib.onclick = function() {
            this.blur();
            get('import-file').click();
        };
        const iF = get('import-file');
        if (iF) iF.onchange = (e) => importData(e.target.files[0]);
        // Sets the Clear/Refill label and the Export/Import lock for the current scan state.
        refreshBackfillUI();
        const rbb = get('resume-bf-btn');
        if (rbb) rbb.onclick = function() {
            this.blur();
            resumeStoppedBackfill();
        };
        const clb = get('clear-btn');
        if (clb) clb.onclick = async function() {
            this.blur();
            // No started log (right after Clear Log) means this is Refill Log: same scan as
            // Initialize, keeping the reward start date, stickers and notes.
            if (await DBManager.getBackfillState()) clearData();
            else startLog({ newRewardDate: false });
        };
        const pdb = get('settings-privacy-btn');
        if (pdb) pdb.onclick = function() {
            this.blur();
            openPrivacyModal();
        };
        const cl = get('settings-changelog-btn');
        if (cl) cl.onclick = function() {
            this.blur();
            openChangelogModal();
        };
        const sdemo = get('settings-demo-btn');
        if (sdemo) sdemo.onclick = function() {
            this.blur();
            if (runtime.demoMode) {
                const deb = document.getElementById('bbgl-demo-exit');
                if (deb) deb.click();
            } else {
                enterDemoFromSettings();
            }
        };
        const fgb = get('feature-guide-btn');
        if (fgb) fgb.onclick = function() {
            this.blur();
            openFeatureGuideModal();
        };
        // Horizontal paging swipe: past `threshold` px and clearly more horizontal than vertical.
        // onSwipe gets dx (negative = leftward = next page).
        const bindHorizontalSwipe = (el, threshold, onSwipe) => {
            if (!el) return;
            let x0 = 0,
                y0 = 0;
            el.addEventListener('touchstart', (e) => {
                x0 = e.touches[0].clientX;
                y0 = e.touches[0].clientY;
            }, {
                passive: true
            });
            el.addEventListener('touchend', (e) => {
                if (window._bbglScrubbing) return;
                const dx = e.changedTouches[0].clientX - x0,
                    dy = e.changedTouches[0].clientY - y0;
                if (Math.abs(dx) > threshold && Math.abs(dx) > Math.abs(dy) * 1.5) onSwipe(dx);
            }, {
                passive: true
            });
        };
        bindHorizontalSwipe(get('swipe-area'), 50, dx => {
            changeMonth(dx < 0 ? 1 : -1);
            if (dx > 0) openFlyoutPass('calendar');
        });
        bindHorizontalSwipe(get('bbgl-sticker-container'), 40, dx => {
            const beforePage = runtime.currentStickerPage;
            changeStickerPage(dx < 0 ? 1 : -1);
            if (dx > 0 && runtime.currentStickerPage !== beforePage) openFlyoutPass('stickers');
        });
        bindHorizontalSwipe(get('bbgl-library-container'), 40, dx => {
            const changing = gotoLibraryPage((viewState.libraryPage || 0) + (dx < 0 ? 1 : -1));
            if (dx > 0 && changing) openFlyoutPass('library');
        });
        refreshSwipeGates();
        GraphController.setupControls();
        setupStickerGrid();
        refreshInitLock();
        bindLedgerPaging(root);
        // Set up once here, not per achievements/stickers DOM rebuild — #bbgl-top-panel and the
        // toolbar icons it watches are never destroyed, unlike the titles page (see
        // observeTitleBlockFrames() for the contrasting per-rebuild case). Keeps whichever
        // pagination cluster is active (#bbgl-sticker-pagination-bar or #bbgl-lib-pagination-bar) centred
        // against the SVG icon toolbar as the panel resizes or changes mode — see
        // layoutToolbarPaginationPosition()/observeToolbarPaginationPosition()
        // (07-section-vi-ui.js).
        observeToolbarPaginationPosition();
        // Titles page: title-star picks (tap or click) and the custom title's reset arrow.
        const titlesEl = get('bbgl-titles-container');
        if (titlesEl) {
            let _achX = 0,
                _achY = 0,
                _achTouchStar = null;
            // Native hit-testing can choose the crown above a shared row edge. Resolve from the
            // square geometry instead, preferring the locked crown when the point is exactly on
            // that edge so its progress tooltip remains reachable.
            const titleStarAtPoint = (x, y) => {
                let match = null;
                for (const star of titlesEl.querySelectorAll('.bbgl-title-star')) {
                    const r = star.getBoundingClientRect();
                    if (x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
                    if (star.classList.contains('is-locked')) return star;
                    match = star;
                }
                return match;
            };
            titlesEl.addEventListener('touchstart', (e) => {
                _achX = e.touches[0].clientX;
                _achY = e.touches[0].clientY;
                _achTouchStar = titleStarAtPoint(_achX, _achY);
            }, {
                passive: true
            });
            titlesEl.addEventListener('touchend', (e) => {
                if (window._bbglScrubbing) return;
                const touch = e.changedTouches[0],
                    dx = touch.clientX - _achX,
                    dy = touch.clientY - _achY;
                // Crown interaction on touch must not wait for the browser's synthetic click: the
                // document-level tooltip handler processes this same gesture and mobile browsers
                // can retarget/delay that click. Require a true tap (<=10px travel) that starts and
                // finishes inside the exact same square crown box, then handle both outcomes here:
                // unlocked selects the title word; locked shows its progress tooltip.
                const releaseStar = titleStarAtPoint(touch.clientX, touch.clientY);
                if (Math.hypot(dx, dy) <= 10 && releaseStar && releaseStar === _achTouchStar) {
                    if (e.cancelable) e.preventDefault();
                    e._bbglTitleStarHandled = true;
                    if (releaseStar.classList.contains('is-unlocked')) {
                        TooltipController.hide();
                        handleTitleStarPick(releaseStar);
                    } else {
                        const html = TooltipController.htmlFor(releaseStar),
                            text = releaseStar.getAttribute('data-tooltip');
                        TooltipController.currentTarget = releaseStar;
                        if (html || text) TooltipController.show(html || '<div style="text-align:center; color:#ddd;">' + text + '</div>', releaseStar.getBoundingClientRect());
                    }
                }
                _achTouchStar = null;
            }, {
                passive: false
            });
            titlesEl.addEventListener('click', (e) => {
                // Titles page (page 0). Picking is two clicks straight on the stars — first word,
                // then second — with no intermediate menu.
                const star = e.target.closest('.bbgl-title-star.is-unlocked');
                if (star) {
                    e.stopPropagation();
                    handleTitleStarPick(star);
                    return;
                }
                // Reset arrow beside the title — drops the hand-picked pair and goes back to the
                // automatic one. Only rendered while a custom pick exists.
                const titleReset = e.target.closest('[data-title-reset]');
                if (titleReset) {
                    e.stopPropagation();
                    clearTitlePick();
                    setStatTitleMode('earned');
                    refreshStatTitleUI();
                    return;
                }
            });
        }
        // Ledger stat pages: click-to-copy and the Endocrine Enhancers period switch.
        const ledgerStats = get('bbgl-ledger-stats');
        if (ledgerStats) {
            ledgerStats.addEventListener('click', (e) => {
                const swOpt = e.target.closest('.bbgl-enh-sw-opt');
                if (swOpt) {
                    const toSelected = swOpt.dataset.mode === 'selected';
                    if (toSelected !== !!viewState.achEnhPeriodMode) {
                        viewState.achEnhPeriodMode = toSelected;
                        saveViewState();
                        achRefreshPageDom();
                    }
                    return;
                }
                const colHeader = e.target.closest('.bbgl-ach-col-copy');
                if (colHeader) {
                    handleAchCopy(colHeader);
                    return;
                }
                const statCell = e.target.closest('.bbgl-ach-stat-cell');
                if (statCell) {
                    handleAchCopy(statCell);
                    return;
                }
                const group = e.target.closest('.bbgl-ach-hh-group');
                if (group) {
                    handleAchCopy(group);
                    return;
                }
                const row = e.target.closest('.bbgl-ach-section-title, .bbgl-ach-subsection-title, .bbgl-ach-row');
                if (row) handleAchCopy(row);
            });
        }
    }

    function handleStorageEvent(e) {
        if (e.key === KEYS.STATE) {
            try {
                const ns = JSON.parse(e.newValue);
                if (!ns) return;
                runtime.isSyncing = true;
                const openC = ns.isOpen !== viewState.isOpen,
                    viewC = ns.subView !== viewState.subView,
                    expandedC = ns.expanded !== viewState.expanded,
                    stickerPC = ns.currentStickerPage !== viewState.currentStickerPage,
                    labelC = ns.activeViewLabel !== viewState.activeViewLabel,
                    calC = (ns.calMonth !== viewState.calMonth || ns.calYear !== viewState.calYear),
                    itemC = ns.activeItemId !== viewState.activeItemId,
                    gMC = ns.graphMode !== viewState.graphMode,
                    gSC = JSON.stringify(ns.graphStats) !== JSON.stringify(viewState.graphStats);
                viewState = ns;
                const p = dom.panel;
                if (!p) {
                    runtime.isSyncing = false;
                    return;
                }
                if (!openC && !viewC && !expandedC && !stickerPC && !labelC && !calC && !itemC && !gMC && !gSC) {
                    runtime.isSyncing = false;
                    return;
                }
                if (!p.classList.contains('bbgl-mode-page') && openC) {
                    if (ns.isOpen && p.style.display === 'none') togglePanel(false);
                    else if (!ns.isOpen && p.style.display !== 'none') closePanel(null);
                }
                if (viewC) switchView(ns.subView);
                if (stickerPC) {
                    runtime.currentStickerPage = ns.currentStickerPage || 0;
                    if (ns.subView === 'stickers') renderStickers();
                }
                if (gMC || gSC) {
                    if (ns.graphMode) graphState.mode = (ns.graphMode === 'gains' ? 'values' : ns.graphMode) || 'values';
                    if (ns.graphStats) graphState.activeStats = ns.graphStats;
                    GraphController.restoreUi();
                    if (ns.subView === 'graph') window.requestAnimationFrame(GraphController.draw);
                }
                if (labelC) {
                    if (ns.activeViewLabel) {
                        const s = getActiveHistory();
                        let td = null;
                        if (/^\d{4}-\d{2}-\d{2}$/.test(ns.activeViewLabel)) {
                            td = s.history.find(d => d.date === ns.activeViewLabel);
                            if (!td && s.today.date === ns.activeViewLabel) td = s.today;
                            if (td) {
                                calendarState.selectedData = td;
                                calendarState.selectedLabel = ns.activeViewLabel;
                                if (ns.subView === 'graph') {
                                    GraphController.draw();
                                    const de = dom.dateLabel;
                                    if (de) de.innerText = Formatter.datePretty(ns.activeViewLabel);
                                } else renderStats(td, ns.activeViewLabel);
                            }
                        } else {
                            calendarState.selectedLabel = ns.activeViewLabel;
                            const type = ns.activeViewLabel === 'All-Time' ? 'ALL' : (/^\d{4}$/.test(ns.activeViewLabel) ? 'YEAR' : 'MONTH'),
                                sl = DataController.getSlice(type, ns.activeViewLabel, calendarState.year);
                            calendarState.selectedData = sl;
                            if (ns.subView === 'graph') GraphController.draw();
                            else renderStats(sl, ns.activeViewLabel);
                        }
                    } else {
                        calendarState.selectedData = null;
                        calendarState.selectedLabel = null;
                        const ts = Formatter.dateLogical();
                        if (ns.subView === 'graph') {
                            GraphController.draw();
                            const de = dom.dateLabel;
                            if (de) de.innerText = Formatter.datePretty(ts);
                        } else renderStats(getActiveHistory().today, ts);
                    }
                    renderPanelContent();
                } else if (calC) {
                    if (ns.calYear) calendarState.year = ns.calYear;
                    if (ns.calMonth !== undefined && ns.calMonth !== null) calendarState.month = ns.calMonth;
                    renderPanelContent();
                }
                if (!p.classList.contains('bbgl-mode-page')) {
                    if (expandedC) {
                        if (ns.expanded) { p.classList.add('bbgl-expanded'); p.classList.remove('bbgl-compact'); }
                        else { p.classList.remove('bbgl-expanded'); p.classList.add('bbgl-compact'); }
                        const pb = dom.popBtn;
                        if (pb) pb.innerHTML = ns.expanded ? ICONS.COMPRESS : ICONS.POPOUT;
                    }
                    if (expandedC) handleLayout();
                }
                if (ns.subView === 'stickers' || ns.subView === 'viewer') {
                    const ti = ns.activeItemId ? Number(ns.activeItemId) : null;
                    if (ti && ti !== runtime.currentOpenedItemId) {
                        if (!runtime.stickerData.length) loadStickerData();
                        const i = runtime.stickerData.find(x => x.id === ti);
                        if (i) {
                            const delay = (viewC && userConfig.animations) ? 400 : 0;
                            if (delay) setTimeout(() => openItemViewer(i, false), delay);
                            else openItemViewer(i, false);
                        }
                    } else if (!ti && runtime.currentOpenedItemId !== null) closeItemViewer(false);
                }
            } catch (err) {
                Log.warn('Sync error', err);
            } finally {
                runtime.isSyncing = false;
            }
        } else if (e.key === KEYS.CONFIG) {
            // Another tab registered, cleared or removed the API key.
            userConfig.apiKey = storedApiKey();
        } else if (e.key === KEYS.LAST_SYNC) _syncChannel.onmessage({
            data: {
                from: 'storage_event'
            }
        });
        else if (e.key === KEYS.DEMO) {
            if (e.newValue === '1') {
                if (!runtime.demoMode) enterDemo('external');
            } else if (runtime.demoMode) {
                const deb = dom.panel ? dom.panel.querySelector('#bbgl-demo-exit') : null;
                if (deb) deb.click();
            }
        }
    }
    async function init() {
        Perf.start('init');
        Perf.wrap('init:styles', injectStyles);
        const _seenVer = localStorage.getItem(KEYS.CHANGELOG_VER);
        if (SCRIPT_VERSION && typeof SCRIPT_VERSION === 'string') {
            if (!_seenVer) {
                localStorage.setItem(KEYS.CHANGELOG_VER, SCRIPT_VERSION);
            } else if (_seenVer !== SCRIPT_VERSION) {
                localStorage.setItem(KEYS.CHANGELOG_NOTIF, '1');
            }
        }
        // Demo only carries over a page load while the script is on screen (the floating panel
        // reopening, or the Gym Log page); otherwise it ends here.
        if (runtime.demoMode && !viewState.isOpen && !window.location.hash.includes('gymlog')) {
            localStorage.removeItem(KEYS.DEMO);
            runtime.demoMode = false;
        }
        if (!runtime.demoMode) {
            // Testing-phase reset lever (see WIPE_BELOW_VERSION in 02-section-i-constants.js).
            // Fresh installs (_seenVer null) are never wiped — there's nothing to wipe yet.
            if (_seenVer && compareVersions(_seenVer, WIPE_BELOW_VERSION) < 0) {
                await factoryReset();
            }
            try {
                await DBManager.initDB();
                const _rewardGateSeen = localStorage.getItem(KEYS.REWARD_GATE_VER);
                if (_seenVer && REWARD_GATE_BELOW_VERSION !== '0.0.0' &&
                    compareVersions(_seenVer, REWARD_GATE_BELOW_VERSION) < 0 &&
                    _rewardGateSeen !== REWARD_GATE_BELOW_VERSION) {
                    if (await DBManager.resetRewardStartDate()) {
                        localStorage.setItem(KEYS.REWARD_GATE_VER, REWARD_GATE_BELOW_VERSION);
                    }
                }
                // Fast boot: load pre-built day objects directly (no series flatten, no
                // _rebuildFromSeries, no session serialization) so every page navigation stays
                // light regardless of how large the backfilled history is.
                Perf.start('init:loadHistory');
                const loaded = await DBManager.loadHistory();
                Perf.end('init:loadHistory');
                Perf.wrap('init:hydrate', () => DataController.hydrate(loaded));
                refreshBackfillUI();
                if (loaded && ((_historyCache.history.length > 0) || (_historyCache.meta && _historyCache.meta.logStartDate)) && !localStorage.getItem('bbgl_initialized'))localStorage.setItem('bbgl_initialized', '1');
            } catch (e) {
                Log.warn('IndexedDB boot failed, continuing with empty state', e);
            }
        }
        // Outside the Demo check: the backfill keeps running during Demo (it only uses tornGet and
        // the inbox, and its merge doesn't load into the demo view).
        startBackfillTriggers();
        window.addEventListener('storage', handleStorageEvent);
        window.addEventListener('hashchange', checkViewRouting);
        window.addEventListener('popstate', checkViewRouting);
        window.addEventListener('resize', () => {
            _topCeilingCache = null;
        });
        window.addEventListener('bbgl:dataUpdated', (e) => {
            // Must run BEFORE renderPanelContent() below: a real Train click's animated
            // update needs to claim runtime._isAnimatingLevel synchronously here so that
            // renderPanelContent()'s own (always-silent) trailing updateLevelBar() call
            // sees the guard set and backs off instead of snapping the bar before the
            // animation has a chance to play.
            updateLevelBar(e.detail && e.detail.silent);
            // renderPanelContent() rebuilds the whole visible month's DOM (day cells, weekly
            // capsule bars, stickers) — real work with zero benefit if the panel isn't even on
            // screen (e.g. the conditional background heartbeat firing while collapsed/closed).
            // Mirrors the same guard the cross-tab sync handler already uses.
            if (dom.panel && dom.panel.style.display !== 'none') renderPanelContent();
            refreshBackfillUI();
        });
        Perf.wrap('init:levelBar', () => updateLevelBar()); // initialize _lastLevelExp before first interaction
        let _domRaf = null;
        const domObs = new MutationObserver(function onDomMutationBatch(muts) {
            // Computed at most once per batch, shared with the layout lifecycle handler below.
            let own = null;
            const isOwn = () => own === null ? (own = _bbglMutationsAreOwn(muts)) : own;
            // Changes confined to BBGL's own tooltip/panel can't be Torn moving anything we inject
            // into — see _bbglMutationsAreOwn() (07-section-vi-ui.js).
            if (!_domRaf && !isOwn()) {
                _domRaf = requestAnimationFrame(function onDomMutationFrame() {
                    _domRaf = null;
                    handleDomMutation();
                });
            }
            // attachLayoutObservers() (07-section-vi-ui.js) installs this and swaps it on re-arm.
            if (runtime._layoutLifecycle) runtime._layoutLifecycle(muts, isOwn);
        });
        runtime.domObs = domObs;
        runtime._domObsArmed = true;
        domObs.observe(document.body, {
            childList: true,
            subtree: true
        });
        Perf.wrap('init:layoutObservers', attachLayoutObservers);
        // SPA-navigation safety net: Torn's pushState-based nav rebuilds chat/footer regions faster
        // than the body-subtree observer can re-add our injected tab. Re-running handleDomMutation
        // a few times across the transition window re-anchors it against the rebuilt notes button;
        // each call fast-paths out when nothing's changed, so steady state stays lightweight.
        const _bbglRecheckNav = () => {
            [150, 600, 1500].forEach(ms => setTimeout(() => {
                try { handleDomMutation(); } catch (e) {}
            }, ms));
        };
        ['pushState', 'replaceState'].forEach(name => {
            const orig = history[name];
            if (typeof orig !== 'function' || orig._bbglWrapped) return;
            const wrapped = function() {
                const r = orig.apply(this, arguments);
                _bbglRecheckNav();
                return r;
            };
            wrapped._bbglWrapped = true;
            history[name] = wrapped;
        });
        calendarState.selectedLabel = Formatter.dateLogical();
        if (typeof window.initDevTools === 'function') Perf.wrap('init:devTools', window.initDevTools);
        startMessageChecks();
        if (!runtime.demoMode) {
            startBackgroundSync();
        }
        TooltipController.init();
        let tRaf = null,
            tSup = 0;
        const _onMouseMove = (e) => {
            if (tRaf || Date.now() < tSup) return;
            tRaf = requestAnimationFrame(() => {
                TooltipController.handleHover(e);
                tRaf = null;
            });
        };
        let _mouseMoveBound = true;
        document.addEventListener('mousemove', _onMouseMove);
        let _tX = 0,
            _tY = 0,
            _tTimer = null,
            _scrubMode = false,
            _scrubMoveBound = null,
            _toolbarTipTimer = null;
        const _TOOLBAR_TOGGLE_IDS = new Set(['bbgl-ledger-toggle', 'bbgl-stats-toggle', 'bbgl-achievements-toggle', 'bbgl-library-toggle', 'bbgl-sticker-toggle']);
        // Anything that acts on tap keeps its plain-text tooltip for tap-and-hold only (the 400ms
        // timer in touchstart); a tap tooltip would just pop up over whatever the tap did.
        const _isTapAction = (target, tipEl) => !!target.closest('button, a[href], input, select, textarea, [role="button"]') ||
            getComputedStyle(tipEl).cursor === 'pointer';
        const _onScrubMove = (e) => {
            if (!_scrubMode) return;
            if (e.cancelable) e.preventDefault();
            const touch = e.touches[0];
            const el = document.elementFromPoint(touch.clientX, touch.clientY);
            const t = TooltipController.resolve(el);
            const _sh = TooltipController.htmlFor(t),
                _st = t ? t.getAttribute('data-tooltip') : null;
            if (t && (_sh || _st)) {
                if (TooltipController.currentTarget !== t) {
                    if (TooltipController.currentTarget) {
                        TooltipController.currentTarget.classList.remove('is-scrub-hovered');
                        if (TooltipController.currentTarget.classList.contains('bbgl-day-cell') && !TooltipController.currentTarget.classList.contains('is-viewing')) TooltipController.currentTarget.classList.remove('shimmer-active');
                    }
                    TooltipController.currentTarget = t;
                    t.classList.add('is-scrub-hovered');
                    if (t.classList.contains('bbgl-day-cell') && userConfig.animations) {
                        t.classList.add('shimmer-active');
                        if (t._buildShine) t._buildShine();
                    }
                    TooltipController.show(_sh || '<div style="text-align:center; color:#ddd;">' + _st + '</div>', t.getBoundingClientRect());
                }
            } else {
                if (TooltipController.currentTarget) {
                    TooltipController.currentTarget.classList.remove('is-scrub-hovered');
                    if (TooltipController.currentTarget.classList.contains('bbgl-day-cell') && !TooltipController.currentTarget.classList.contains('is-viewing')) TooltipController.currentTarget.classList.remove('shimmer-active');
                    TooltipController.hide();
                }
            }
        };
        const _enterScrub = () => {
            if (_scrubMoveBound) return;
            _scrubMoveBound = _onScrubMove;
            document.addEventListener('touchmove', _scrubMoveBound, {
                passive: false
            });
        };
        const _exitScrub = () => {
            if (!_scrubMoveBound) return;
            document.removeEventListener('touchmove', _scrubMoveBound, {
                passive: false
            });
            _scrubMoveBound = null;
        };
        document.addEventListener('touchstart', (e) => {
            if (!document.body.classList.contains('is-touch-device')) {
                document.body.classList.add('is-touch-device');
                if (_mouseMoveBound) {
                    document.removeEventListener('mousemove', _onMouseMove);
                    _mouseMoveBound = false;
                }
            }
            _tX = e.touches[0].clientX;
            _tY = e.touches[0].clientY;
            _scrubMode = false;
            window._bbglScrubbing = false;
            const t = TooltipController.resolve(e.target);
            const _panel = dom.panel || document.getElementById('bbgl-page-container');
            if (_panel && _panel.contains(e.target)) {
                _tTimer = setTimeout(() => {
                    _scrubMode = true;
                    window._bbglScrubbing = true;
                    _enterScrub();
                    if (t) {
                        TooltipController.currentTarget = t;
                        t.classList.add('is-scrub-hovered');
                        if (t.classList.contains('bbgl-day-cell') && userConfig.animations) {
                            t.classList.add('shimmer-active');
                            if (t._buildShine) t._buildShine();
                        }
                        const _th = TooltipController.htmlFor(t),
                            _tt = t.getAttribute('data-tooltip');
                        if (_th || _tt) TooltipController.show(_th || '<div style="text-align:center; color:#ddd;">' + _tt + '</div>', t.getBoundingClientRect());
                    }
                }, 400);
            }
        }, {
            passive: true
        });
        document.addEventListener('touchmove', (e) => {
            if (_scrubMode) return;
            if (_tTimer) {
                const dx = e.touches[0].clientX - _tX,
                    dy = e.touches[0].clientY - _tY;
                if (Math.sqrt(dx * dx + dy * dy) > 10) {
                    clearTimeout(_tTimer);
                    _tTimer = null;
                }
            }
        }, {
            passive: true
        });
        document.addEventListener('touchend', (e) => {
            if (_tTimer) {
                clearTimeout(_tTimer);
                _tTimer = null;
            }
            if (_scrubMode) {
                if (e.cancelable) e.preventDefault();
                if (TooltipController.currentTarget) {
                    TooltipController.currentTarget.classList.remove('is-scrub-hovered');
                    if (TooltipController.currentTarget.classList.contains('bbgl-day-cell') && !TooltipController.currentTarget.classList.contains('is-viewing')) TooltipController.currentTarget.classList.remove('shimmer-active');
                    TooltipController.hide();
                }
                _scrubMode = false;
                window._bbglScrubbing = false;
                _exitScrub();
                tSup = Date.now() + 500;
                return;
            }
            _exitScrub();
            // The achievements container already committed this crown tap directly. Its
            // preventDefault() suppressed the synthetic click; skip tooltip toggling against the
            // now-rebuilt (detached) crown node while still letting this handler clear its timer.
            if (e._bbglTitleStarHandled) {
                tSup = Date.now() + 500;
                return;
            }
            const dx = e.changedTouches[0].clientX - _tX,
                dy = e.changedTouches[0].clientY - _tY;
            if (Math.sqrt(dx * dx + dy * dy) > 10) {
                if (TooltipController.currentTarget) TooltipController.hide();
                tSup = Date.now() + 500;
                return;
            }
            const t = TooltipController.resolve(e.target);
            // The footer tab performs an immediate action on tap (opens the panel), so it
            // shouldn't participate in the tap-to-show/tap-to-hide tooltip toggle below —
            // its tooltip should only ever appear on real :hover. Exception: in page mode
            // togglePanel() is a no-op (see the location.hash guard), so tapping does nothing —
            // it needs the same brief tap tooltip as the toolbar toggles below to tell the
            // user why, since touch devices have no :hover to fall back on.
            if (t && (_TOOLBAR_TOGGLE_IDS.has(t.id) || (t.id === 'bbgl-gym-tab' && document.body.classList.contains('bbgl-page-mode-active')))) {
                // These switch views on tap (like the footer tab), but unlike the footer tab
                // they're tapped repeatedly in a row while browsing views, so a brief 1s
                // auto-dismissing tooltip (rather than none at all) confirms what was just
                // tapped without lingering indefinitely like the generic toggle below.
                if (_toolbarTipTimer) {
                    clearTimeout(_toolbarTipTimer);
                    _toolbarTipTimer = null;
                }
                const txt = t.getAttribute('data-tooltip'),
                    h = TooltipController.htmlFor(t);
                if (h || txt) {
                    TooltipController.currentTarget = t;
                    TooltipController.show(h || '<div style="text-align:center; color:#ddd;">' + txt + '</div>', t.getBoundingClientRect());
                    _toolbarTipTimer = setTimeout(() => {
                        _toolbarTipTimer = null;
                        if (TooltipController.currentTarget === t) TooltipController.hide();
                    }, 500);
                }
            } else if (t && t.id !== 'bbgl-gym-tab') {
                // Presence test only — this branch never renders the HTML, it just suppresses the
                // tap tooltip for elements that have one. Materializing a deferred day-cell
                // tooltip here would build markup that's immediately discarded.
                const h = TooltipController.hasHtml(t),
                    txt = t.getAttribute('data-tooltip');
                if (h && (t.classList.contains('bbgl-setting-row') || t.classList.contains('bbgl-bestgym-tip'))) {
                    // Settings rows and the gym page's BB Best Gym label: a tap on the label or empty
                    // space toggles the tooltip; a tap on the control just works the control.
                    if (TooltipController.currentTarget === t || e.target.closest('.bbgl-switch, .bbgl-seg, select, input, button')) TooltipController.hide();
                    else TooltipController.showFor(t);
                } else if (h) {
                    if (TooltipController.currentTarget === t) TooltipController.hide();
                } else if (txt) {
                    if (TooltipController.currentTarget === t || _isTapAction(e.target, t)) TooltipController.hide();
                    else {
                        TooltipController.currentTarget = t;
                        TooltipController.show('<div style="text-align:center; color:#ddd;">' + txt + '</div>', t.getBoundingClientRect());
                    }
                }
            } else if (TooltipController.currentTarget) TooltipController.hide();
            tSup = Date.now() + 500;
        }, {
            passive: false
        });
        document.addEventListener('click', function(e) {
            if (e.target.closest('#bbgl-gym-tab')) {
                e.preventDefault();
                e.stopPropagation();
                togglePanel(true);
                return;
            }
            if (BestGymController.handleTrainClick(e)) return;
            handleGymClick(e);
        }, true);
        Perf.wrap('init:domMutation', handleDomMutation);
        if (localStorage.getItem(KEYS.CHANGELOG_NOTIF) === '1') syncChangelogNotif(true);
        Perf.wrap('init:route', checkViewRouting);
        if (!window.location.hash.includes('gymlog')) Perf.wrap('init:handleLayout', handleLayout);
        Perf.layout('init:layout');
        Log.boot();
        Perf.end('init');
    }

    function installDomHooks() {
        injectStyles();
        const _oI = Node.prototype.insertBefore,
            _oA = Node.prototype.appendChild;
        let _hA = true,
            _navGymDone = false,
            _notesBtnDone = false,
            _uninstallTimer = null,
            _loadHandler = null;
        const needsNavGym = () => userConfig.buttonLocation === 'sidebar' || userConfig.buttonLocation === 'both';
        const needsNotesBtn = () => userConfig.buttonLocation === 'notes' || userConfig.buttonLocation === 'both';

        function forceUninstall() {
            if (!_hA) return;
            Node.prototype.insertBefore = _oI;
            Node.prototype.appendChild = _oA;
            _hA = false;
            if (_uninstallTimer) {
                clearTimeout(_uninstallTimer);
                _uninstallTimer = null;
            }
            if (_loadHandler) {
                window.removeEventListener('load', _loadHandler);
                _loadHandler = null;
            }
        }

        function maybeUninstall() {
            const navOk = !needsNavGym() || _navGymDone;
            const notesOk = !needsNotesBtn() || _notesBtnDone;
            if (navOk && notesOk) forceUninstall();
        }

        function handleNavGym() {
            if (_navGymDone) return;
            _navGymDone = true;
            if (needsNavGym()) Promise.resolve().then(() => {
                if (!document.getElementById(SB_MOBILE.id)) injectSidebarButton(SB_MOBILE, true);
                if (!document.getElementById(SB_DESKTOP.id)) injectSidebarButton(SB_DESKTOP, false);
            });
            maybeUninstall();
        }

        function handleNotesBtn(el) {
            if (_notesBtnDone) return;
            _notesBtnDone = true;
            if (needsNotesBtn()) Promise.resolve().then(() => injectFooterButton(el));
            maybeUninstall();
        }

        function check(n) {
            if (!_hA || !n || n.nodeType !== 1) return;
            try {
                const wantNav = needsNavGym() && !_navGymDone,
                    wantNotes = needsNotesBtn() && !_notesBtnDone;
                if (!wantNav && !wantNotes) return;
                if (wantNav && (n.id === 'nav-gym' || n.id === 'nav-calendar')) handleNavGym();
                if (wantNotes && n.id === 'notes_panel_button') handleNotesBtn(n);
                if (!n.firstElementChild) return;
                const stillWantNav = needsNavGym() && !_navGymDone,
                    stillWantNotes = needsNotesBtn() && !_notesBtnDone;
                if (!stillWantNav && !stillWantNotes) return;
                if (n.id && !n.id.startsWith('nav-') && n.id !== 'sidebar') return;
                const sel = (stillWantNav && stillWantNotes) ? '#nav-gym, #nav-calendar, #notes_panel_button' : stillWantNav ? '#nav-gym, #nav-calendar' : '#notes_panel_button';
                const hit = n.querySelector(sel);
                if (!hit) return;
                if (hit.id === 'nav-gym' || hit.id === 'nav-calendar') handleNavGym();
                else if (hit.id === 'notes_panel_button') handleNotesBtn(hit);
            } catch (e) {}
        }
        Node.prototype.insertBefore = function(n, r) {
            const res = _oI.call(this, n, r);
            check(n);
            return res;
        };
        Node.prototype.appendChild = function(n) {
            const res = _oA.call(this, n);
            check(n);
            return res;
        };
        const startCountdown = () => {
            if (_uninstallTimer) return;
            _uninstallTimer = setTimeout(forceUninstall, 1000);
        };
        if (document.readyState === 'complete') startCountdown();
        else {
            _loadHandler = () => startCountdown();
            window.addEventListener('load', _loadHandler, {
                once: true
            });
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => {
                    setTimeout(() => {
                        if (_hA) forceUninstall();
                    }, 3000);
                }, {
                    once: true
                });
            } else {
                setTimeout(() => {
                    if (_hA) forceUninstall();
                }, 3000);
            }
        }
    }
    installDomHooks();
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
