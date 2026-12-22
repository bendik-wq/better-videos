// Premiene nissen kan dele ut. De fire første bygger på det som har skjedd i showet, resten finnes alltid.
const nb = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
export const T = { intro: 1700, virvel: 2100, vis: 2500, slutt: 900 }; // ms
export const DEL = T.virvel + T.vis;
export const KAT = {
  kjeltring: { navn: 'Kjeltringprisen', hvorfor: v => `Stjal ${nb(v)} poeng fra de andre` },
  pech: { navn: 'Pechfuglen', hvorfor: v => `Mistet ${nb(v)} poeng underveis` },
  lyn: { navn: 'Lynet', hvorfor: v => v === 1 ? 'Raskest av alle én gang' : `Raskest av alle ${v} ganger` },
  bok: { navn: 'Bokormen', hvorfor: v => v === 1 ? 'Ett riktig svar, flest av alle' : `${v} riktige svar, flest av alle` },
  bunn: { navn: 'Bunnsolid', hvorfor: () => 'Nederst på lista, men like blid' },
  nesten: { navn: 'Nestenprisen', hvorfor: () => 'Nest øverst på lista. Så nær!' },
  midt: { navn: 'Midt på treet', hvorfor: () => 'Midt på lista, og helt fornøyd' },
  flaks: { navn: 'Flaksprisen', hvorfor: () => 'Trukket opp av nisselua' },
};
