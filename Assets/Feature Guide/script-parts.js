// Preview only. The guide's behaviour, settings controls and sticker viewer live in the script
// (07 mountFeatureGuide); this lifts them, with their CSS, out of the dev build the harness serves,
// so the page always runs what the script does.
(async () => {
    const edit = new URLSearchParams(location.search).has('edit');
    try {
        const src = await (await fetch('/BBGLDev.js', { cache: 'no-store' })).text();
        const cut = (from, to) => {
            const a = src.indexOf(from), b = src.indexOf(to, a + from.length);
            if (a < 0 || b < 0) throw new Error('missing ' + (a < 0 ? from : to));
            return src.slice(a, b);
        };
        const css = cut('const CSS_STYLES = `', '\n`;').slice(20).replace(/\$\{[^}]*\}/g, '#6a1b9a');
        const code = cut('function localZoneShortName(', 'function syncSiblingSelect(') + cut('const _brandAnchors =', 'function stopItemViewer(')
            + cut('function mountFeatureGuide(', 'async function openFeatureGuideModal(');
        const paste = cut('PASTE: `', '`,').slice(8);
        const parts = new Function('ICONS', 'userConfig', 'Log', 'CSS_STYLES', code + '\nreturn { fillSettingDemos, fillStickerDemos, guideControlCSS, mountFeatureGuide };')({ PASTE: paste }, { dayStartMode: 'utc' }, { debug() {} }, css);
        // Edit mode saves the page as it stands, so nothing is drawn there.
        if (!edit) {
            const style = document.createElement('style');
            style.textContent = parts.guideControlCSS();
            // First, so the page's own rules win ties, as they do in the script.
            document.head.prepend(style);
            parts.fillSettingDemos(document);
            parts.fillStickerDemos(document);
        }
        const guide = parts.mountFeatureGuide(document, { edit });
        if (!edit) document.addEventListener('keydown', e => { if (e.key === 'Escape') guide.back(); });
    } catch (e) { console.warn('script-parts:', e); }
})();
