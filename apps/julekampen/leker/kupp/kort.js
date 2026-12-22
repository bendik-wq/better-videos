// Trekkene i Julekuppet. Ren data, brukes av server, mobil og TV. m: trenger et offer. Rekkefølgen her er ikke viktig.
export const PST = { lomme: 8, stor: 20, bein: 15, kull: 12, robin: 10 };
export const magnetPst = n => Math.max(1, Math.min(8, Math.round(24 / Math.max(1, n - 1)))); // av hver av de andre
export const KORT = {
  lomme: { navn: 'Lommetyv', kort: 'Ta 8 % fra én', m: 1, lang: 'Du tar 8 % av poengene. Pass deg for vakthunden!' },
  hund: { navn: 'Vakthund', kort: 'Stopp tyver, og ta betalt', lang: 'Alle som prøver seg på deg, stoppes og må betale deg.' },
  stor: { navn: 'Storran', kort: 'Ta 20 % fra én', m: 1, lang: 'Du tar 20 % av poengene. Pass deg for vakthunden!' },
  bein: { navn: 'Kjøttbein', kort: 'Ta 15 %. Lurer hunden!', m: 1, lang: 'Du tar 15 %, selv om offeret har vakthund.' },
  bytte: { navn: 'Byttesekk', kort: 'Bytt poeng med en foran deg', m: 1, lang: 'Dere bytter poengsum når alt annet er gjort opp.' },
  magnet: { navn: 'Magnet', kort: 'Ta litt fra alle', lang: 'Du drar til deg litt fra alle de andre.' },
  robin: { navn: 'Robin Hood', kort: 'De øverste gir til de nederste', lang: 'De øverste gir 10 % hver, og de nederste deler. Du er en av dem!' },
  agent: { navn: 'Dobbeltagent', kort: 'Ta det en tyv stjeler', m: 1, lang: 'Pek ut en du tror stjeler. Da får du byttet!' },
  kull: { navn: 'Kullgave', kort: 'Én mister 12 %', m: 1, lang: 'Offeret mister 12 %, og ingen får det.' },
};
export const TELL = [.36, .74]; // når i en hendelse pengene skifter hender (andel av tiden). Likt på server, TV og mobil
