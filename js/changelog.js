export const UPDATE_LOGS = [
  {
    version: 'v1.0.5',
    date: '2026-12-15',
    title:
      'Public Release Hardening, 100-Node Constellation Migration & 6 AI Co-Designer Labs',
    changes: [
      'Guaranteed zero-lockup startup by binding all HUD controls, Cmd/Ctrl + K command search, drawers, and modals before initiating the protected 60 FPS render loop.',
      'Added automatic legacy vault migration that detects empty or pre-v1.0.4 localStorage caches (< 10 nodes or missing 5-joint spine arrays) and seamlessly populates the full 100-node dendritic constellation.',
      'Added 6 specialized 1-click AI Co-Designer generators (Full Game Assignment, In-Game Quiz & Vocab System, Procedural 3D / Hardware Model, Educational CTF & Crypto Lab, Google Apps Script Lab, and Grading Rubric & Starter Code) with built-in offline synthesis and BYOK support.'
    ]
  },
  {
    version: 'v1.0.4',
    date: '2026-12-15',
    title:
      'Neural Arborization Physics, True Saturated Colors & Inertial Camera Glide',
    changes: [
      'Replaced additive white-out compositing with source-over rendering and dark obsidian backing halos (rgba(0, 0, 0, 0.85)) so Cyan, Violet, Indigo, Rose, Emerald, and Amber branches stay rich and distinct without blowing out to white.',
      'Upgraded connections to 5-joint Verlet/spring worm spine chains with Spatial Hash Grid (120px cells) line-to-line and line-to-node 22px exclusion hitboxes, hard-shell 46px node spacing across wide tier radii (240/460/680/900px), deterministic Catmull-Rom dendritic sub-twigs, and screen-space label collision relaxation.',
      'Added 1:1 zero-latency camera dragging with exponential momentum glide (0.90 decay), taut 0.42 spring node drag tethers with manual-only pinning, and dynamic velocity-proportional motion blur trails.'
    ]
  },
  {
    version: 'v1.0.3',
    date: '2026-12-15',
    title: '6-Trunk Dendritic Renderer, Manual-Only Pinning & Educator Bridge',
    changes: [
      'Upgraded 2D canvas to a pure #000000 pitch-black void with an ultra-subtle micro-dot grid and a 6-trunk bioluminescent dendritic nerve-tree (NW Violet, NE Indigo, W Rose, SW Emerald, S Cyan, SE Amber) tapering to glowing capillaries with photon flow.',
      'Enforced manual-only node pinning so dragging moves nodes temporarily and releases smoothly on mouseup, while zoom-responsive label fading eliminates overlapping text.',
      'Added 1-click Master Context export, direct Anthropic Claude & Google Gemini BYOK presets, and educator curriculum generators.'
    ]
  },
  {
    version: 'v1.0.2',
    date: '2026-12-15',
    title: 'White-on-Black Engineering HUD & Security Hardening',
    changes: [
      'Refactored HUD bars, drawers, and modals into a pure white-on-black monochrome engineering interface with crisp 14px SVG line icons.',
      'Upgraded canvas void to pure #000000 with an ultra-clean hairline dot grid to maximize bioluminescent node contrast.',
      'Hardened XSS-safe Markdown preview sanitization and added LOCAL-FIRST • ZERO-TELEMETRY status indicator.'
    ]
  }
];

export const CURRENT_VERSION = 'v1.0.5';

const TERMS_CONSENT_KEY = 'cxrpos_terms_accepted_v1';
const LAST_SEEN_VERSION_KEY = 'cxrpos_last_seen_version';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function initLegalAndChangelog() {
  const versionBadge = document.getElementById('versionBadge');
  const headerVersionPill = document.getElementById('headerVersionPill');
  const termsVersionBadge = document.getElementById('termsVersionBadge');
  const whatsNewFooterVersion = document.getElementById('whatsNewFooterVersion');

  const termsGateModal = document.getElementById('termsGateModal');
  const whatsNewModal = document.getElementById('whatsNewModal');
  const whatsNewTitle = document.getElementById('whatsNewTitle');
  const whatsNewList = document.getElementById('whatsNewList');
  const btnToggleHistory = document.getElementById('btnToggleHistory');
  const settingsConsentState = document.getElementById('settingsConsentState');

  let showingAllHistory = false;

  if (versionBadge) versionBadge.textContent = CURRENT_VERSION;
  if (headerVersionPill) headerVersionPill.textContent = CURRENT_VERSION;
  if (termsVersionBadge) termsVersionBadge.textContent = CURRENT_VERSION;
  if (whatsNewFooterVersion) {
    whatsNewFooterVersion.textContent = 'Release ' + CURRENT_VERSION;
  }

  function switchConsentTab(tabId) {
    document.querySelectorAll('#termsTabBar .seg-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.ctab === tabId);
    });
    document.querySelectorAll('.consent-section').forEach((sec) => {
      sec.classList.toggle('active', sec.id === 'csec-' + tabId);
    });
  }

  function updateConsentLabel() {
    if (!settingsConsentState) return;
    try {
      const raw = localStorage.getItem(TERMS_CONSENT_KEY);
      if (!raw) {
        settingsConsentState.textContent = 'Consent: Pending';
        return;
      }
      const parsed = JSON.parse(raw);
      settingsConsentState.textContent =
        parsed.mode === 'essential_only'
          ? 'Consent: Essential Storage Only'
          : 'Consent: Accepted (' + (parsed.acceptedAt || '').slice(0, 10) + ')';
    } catch {
      settingsConsentState.textContent = 'Consent: Active';
    }
  }

  function renderWhatsNew(fullHistory) {
    showingAllHistory = Boolean(fullHistory);
    if (!whatsNewTitle || !whatsNewList) return;

    const entries = fullHistory ? UPDATE_LOGS : [UPDATE_LOGS[0]];
    whatsNewTitle.textContent = fullHistory
      ? 'CXRPOS RELEASE HISTORY (' + UPDATE_LOGS.length + ')'
      : "WHAT'S NEW IN CXRPOS " + CURRENT_VERSION;

    whatsNewList.innerHTML = entries
      .map((entry) => {
        const items = (entry.changes || [])
          .map((line) => '<li>' + escapeHtml(line) + '</li>')
          .join('');
        return (
          '<div class="release-block">' +
          '<div class="row-between">' +
          '<span class="release-tag">' +
          escapeHtml(entry.version) +
          '</span>' +
          '<span style="font-family:\'JetBrains Mono\',monospace; font-size:11px; color:#a1a1aa;">' +
          escapeHtml(entry.date) +
          '</span>' +
          '</div>' +
          '<div style="font-family:\'Space Grotesk\',sans-serif; font-size:14px; font-weight:700; color:#ffffff;">' +
          escapeHtml(entry.title) +
          '</div>' +
          '<ul class="release-list">' +
          items +
          '</ul>' +
          '</div>'
        );
      })
      .join('');

    if (btnToggleHistory) {
      if (UPDATE_LOGS.length > 1) {
        btnToggleHistory.style.display = 'inline-block';
        btnToggleHistory.textContent = fullHistory
          ? 'Latest Release Only'
          : 'View Full History';
      } else {
        btnToggleHistory.style.display = 'none';
      }
    }
  }

  function openWhatsNew(fullHistory = false) {
    renderWhatsNew(fullHistory);
    whatsNewModal?.classList.add('open');
  }

  function closeWhatsNew() {
    whatsNewModal?.classList.remove('open');
    try {
      localStorage.setItem(LAST_SEEN_VERSION_KEY, CURRENT_VERSION);
    } catch {}
  }

  function checkUnseenVersion() {
    let seen = '';
    try {
      seen = localStorage.getItem(LAST_SEEN_VERSION_KEY) || '';
    } catch {}
    if (seen !== CURRENT_VERSION) {
      openWhatsNew(false);
    }
  }

  function saveConsent(mode) {
    let firstTime = false;
    try {
      firstTime = !localStorage.getItem(TERMS_CONSENT_KEY);
      localStorage.setItem(
        TERMS_CONSENT_KEY,
        JSON.stringify({
          mode,
          version: CURRENT_VERSION,
          acceptedAt: new Date().toISOString()
        })
      );
    } catch {}
    updateConsentLabel();
    termsGateModal?.classList.remove('open');
    if (firstTime) {
      checkUnseenVersion();
    }
  }

  document.querySelectorAll('#termsTabBar .seg-tab').forEach((btn) => {
    btn.addEventListener('click', () => switchConsentTab(btn.dataset.ctab));
  });

  document
    .getElementById('btnConsentAccept')
    ?.addEventListener('click', () => saveConsent('accepted'));
  document
    .getElementById('btnConsentEssential')
    ?.addEventListener('click', () => saveConsent('essential_only'));

  document
    .getElementById('btnOpenChangelog')
    ?.addEventListener('click', () => openWhatsNew(true));
  document
    .getElementById('versionBadge')
    ?.addEventListener('click', () => openWhatsNew(false));
  document
    .getElementById('btnCloseWhatsNew')
    ?.addEventListener('click', closeWhatsNew);
  whatsNewModal?.addEventListener('click', (e) => {
    if (e.target === whatsNewModal) closeWhatsNew();
  });
  btnToggleHistory?.addEventListener('click', () =>
    renderWhatsNew(!showingAllHistory)
  );

  updateConsentLabel();
  let hasConsent = false;
  try {
    hasConsent = Boolean(localStorage.getItem(TERMS_CONSENT_KEY));
  } catch {}

  if (!hasConsent) {
    switchConsentTab('overview');
    termsGateModal?.classList.add('open');
  } else {
    checkUnseenVersion();
  }

  return {
    openTermsModal: () => {
      switchConsentTab('overview');
      termsGateModal?.classList.add('open');
    },
    openWhatsNew,
    closeWhatsNew
  };
}

export default initLegalAndChangelog;
