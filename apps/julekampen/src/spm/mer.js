// Påfyll til bankene i innhold.js. Ett spørsmål per linje, feltene skilt med |. Alt er faktasjekket før det kom inn her.
const les = t => t.trim().split('\n').filter(Boolean).map(l => l.split('|'));

// påstand | s (sant) eller t (tull) | forklaring
export const SANT = les(``).map(([p, s, f]) => [p, s === 's', f]);

// spørsmål | svar | enhet (tom for årstall)
export const NAERMEST = les(``).map(([q, n, e]) => [q, +n, e]);

// spørsmål | fire svar. Ingen er riktige
export const FLERTALL = les(``);

// setning med ____ | sannheten | svar som er for nær ; | husets bløffer ;
export const BLOFF = les(``).map(([t, s, n, h]) => [t, s, n.split(';').filter(Boolean), h.split(';').filter(Boolean)]);

// spørsmål | riktig | feil | feil | feil | forklaring
export const FINALE = les(``);
