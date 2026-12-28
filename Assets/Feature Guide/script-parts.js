// Preview only, not needed once the guide opens inside the script. Lifts the script's own settings
// controls and sticker viewer, with their CSS, out of the dev build the harness serves, and fills the
// page's [data-setting] and [data-sticker-viewer] elements with them.
(async () => {
    // Edit mode saves the page as it stands, so nothing is drawn there.
    if (new URLSearchParams(location.search).has('edit')) return;
    try {
        const src = await (await fetch('/BBGLDev.js', { cache: 'no-store' })).text();
        const cut = (from, to) => {
            const a = src.indexOf(from), b = src.indexOf(to, a + from.length);
            if (a < 0 || b < 0) throw new Error('missing ' + (a < 0 ? from : to));
            return src.slice(a, b);
        };
        const style = document.createElement('style');
        style.textContent = (cut('.bbgl-prefs-tab-title {', '.bbgl-settings-body .bbgl-btn-grid {') + cut('.viewer-window {', '#bbgl-panel.bbgl-mode-page #bbgl-item-viewer {')).replace(/\$\{[^}]*\}/g, '#6a1b9a');
        // First, so the page's own rules win ties, as they will in the script.
        document.head.prepend(style);
        const code = cut('function localZoneShortName(', 'function syncSiblingSelect(') + cut('const _brandAnchors =', 'function stopItemViewer(');
        const paste = cut('PASTE: `', '`,').slice(8);
        const parts = new Function('ICONS', 'userConfig', 'Log', code + '\nreturn { fillSettingDemos, fillStickerDemos };')({ PASTE: paste }, { dayStartMode: 'utc' }, { debug() {} });
        parts.fillSettingDemos(document);
        parts.fillStickerDemos(document);
    } catch (e) { console.warn('script-parts:', e); }
})();
