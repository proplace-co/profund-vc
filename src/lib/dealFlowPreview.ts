const PROPLACE = 'https://proplace.co';
const PROFUND_TOKEN = 'ERMTuBeSbTA9CfFJ';

/** Same live source as the GP's cockpit, with the investor presentation.
 *  28/10 — the access service decides who reads: `guest=gp` (the GP's own link: every gesture
 *  of the file) or `guest=lp` (an investor: read and discuss), and `lpk` signs the reader's
 *  messages in the deal discussion. Both are carried over; anything else stays `lp`.
 *  05/11 — `sel` (la société du bouton de l'email) est transmis au cockpit, qui ouvre sa fiche
 *  (`?sel=`, nom exact).
 *  30/12 (Alexandre) — `ui: 'app'` : la dernière version du deal flow (la carte en fond), en marque
 *  blanche côté Proplace (`proplace/src/app/invite.ts`). Retour arrière : remettre `ui: 'v2'`.
 *  `lang` est dit en clair (le chemin seul ne suffit pas : une langue déjà choisie sur proplace.co
 *  l'emporterait) : anglais pour un LP, français pour le GP ; chacun peut en changer dans la page. */
export function dealFlowPreview(serverSrc?: string, sel?: string): string {
  let token = PROFUND_TOKEN;
  let guest = 'lp';
  let lpk = '';
  try {
    const source = new URL(serverSrc || '', PROPLACE);
    if (source.origin === PROPLACE || source.origin === 'https://www.proplace.co') {
      const sharedToken = source.pathname.match(/^\/cibles\/([a-zA-Z0-9_-]{16,})\/?$/)?.[1];
      token = source.searchParams.get('cb') || source.searchParams.get('token') || sharedToken || token;
      if (source.searchParams.get('guest') === 'gp') guest = 'gp';
      const key = source.searchParams.get('lpk') || '';
      if (/^[A-Za-z0-9_-]{16,64}$/.test(key)) lpk = key;
    }
  } catch { /* Keep the known ProFund source if the access service omits its URL. */ }
  const company = (sel || '').trim().slice(0, 160);

  const lang = guest === 'gp' ? 'fr' : 'en';
  const preview = new URL(lang === 'fr' ? '/fr/carte/' : '/carte/', PROPLACE);
  preview.search = new URLSearchParams({
    cb: token, embed: '1', chrome: '0', ui: 'app', guest, lang,
    ...(lpk ? { lpk } : {}),
    ...(company ? { sel: company } : {}),
  }).toString();
  return preview.href;
}
