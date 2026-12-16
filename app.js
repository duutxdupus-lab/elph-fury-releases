(() => {
  'use strict';

  const REPO = 'duutxdupus-lab/elph-fury-releases';
  const links = Array.from(document.querySelectorAll('a.dl[data-platform]'));
  const statusEl = document.getElementById('latest');

  // Match the button to the visitor's device (arrow cursor on desktop, gold border on mobile).
  const ua = navigator.userAgent || '';
  let platform = '';
  if (/Android/i.test(ua)) platform = 'android';
  else if (/Windows/i.test(ua)) platform = 'windows';
  else if (/Linux|X11|CrOS/i.test(ua)) platform = 'linux';

  if (platform) {
    const match = links.find((el) => el.dataset.platform === platform);
    if (match) match.classList.add('is-suggested');
  }

  // Links already point to /releases/latest/download/<asset>, so they always fetch
  // the newest release even without JavaScript. This refreshes them and shows the version.
  fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
    headers: { Accept: 'application/vnd.github+json' },
  })
    .then((res) => (res.ok ? res.json() : Promise.reject(new Error('bad status'))))
    .then((release) => {
      if (statusEl && typeof release.tag_name === 'string' && /^v?\d[\d.]*[\w.-]*$/.test(release.tag_name)) {
        statusEl.textContent = `Latest release: ${release.tag_name}`;
      }
      if (!Array.isArray(release.assets)) return;
      const prefix = `https://github.com/${REPO}/releases/download/`;
      for (const asset of release.assets) {
        if (typeof asset.name !== 'string' || typeof asset.browser_download_url !== 'string') continue;
        if (!asset.browser_download_url.startsWith(prefix)) continue;
        for (const el of links) {
          if (el.dataset.asset === asset.name) el.href = asset.browser_download_url;
        }
      }
    })
    .catch(() => {
      // Keep the static latest-download links and default status text.
    });
})();
