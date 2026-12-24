// Tallene i «Gaven eller banken». Brukes av serveren, TV-en, mobilen og 3D-scenen, så alle er enige.
export const VERDIER = [-500, 10, 50, 100, 200, 300, 500, 700, 900, 1200, 1800, 3000]; // de seks første er røde, de seks siste er gylne
export const BOLK = [3, 3, 2, 2]; // så mange små gaver åpnes før banken ringer
export const FAKTOR = [.5, .65, .8, .95]; // andelen av snittet banken byr
export const SLINGRING = .1, RAUS = 1.35, MINST = 30;
// Lengden på delene, i millisekunder. velg og tilbud slutter så snart alle er ferdige.
export const T = { intro: 5600, velg: 6000, velgMin: 600, rull: 1150, apnet: 1900, stor: 2700, ring: 2300, tilbud: 7000, siste: 8000, tilbudMin: 1500, svar: 2100, gikk: 2900, rest: 330, sluttrull: 2900, slutt: 3300 };
export const TAK = 106e3; // så lenge kan leken vare. Er folk trege, blir ventetidene kortere
// Når i introen de ulike tingene skjer
export const INTRO = { tavle: 300, hver: 95, rulett: 1650, hopp: 3050, voks: 3750 };
export const lav = v => v <= 300;
export const TIPP = 50; // de på benken kan tippe hva som ligger i den store. Riktig svar gir så mye for hver verdi som var igjen, så alle tipp er like lure. Ryker verdien, kan man tippe på nytt
export const ROP = ['Ta pengene!', 'Stå på!', 'Hihi!', 'Nam, kakao!']; // det folk på benken kan rope
