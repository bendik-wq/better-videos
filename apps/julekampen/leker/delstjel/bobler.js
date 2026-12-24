// Snakkeboblene. Bare nummeret sendes over nettet. Typene: l = løfte om å dele (kan brytes), t = trussel, m = mas, n = tull, k = det Kullnissen finner på.
// Høyst 24 tegn, så de er lette å lese fra sofaen. Nummerene er fast, så nye legges til slutt.
export const BOBLER = [
  ['Jeg lover å dele!', 'l'], ['Stol på meg!', 'l'], ['Æresord: Jeg deler!', 'l'], ['Del, så deler jeg!', 'l'], ['Halvparten hver, sant?', 'l'], ['Hånda på hjertet: Deler!', 'l'],
  ['Jeg tar alt!', 't'], ['Kista er min!', 't'], ['Jeg stjeler. Del, du!', 't'], ['Jeg er tyv i dag!', 't'], ['Vinke farvel til gullet?', 't'], ['Alt eller ingenting!', 't'],
  ['Husk at det er jul!', 'm'], ['Nissen følger med!', 'm'], ['Ikke lur meg nå!', 'm'], ['Tør du stole på meg?', 'm'], ['Du ser skyldig ut!', 'm'], ['Vi er jo venner!', 'm'], ['Tenk på julefreden!', 'm'], ['Hva velger du?', 'm'], ['Jeg ser det på deg!', 'm'],
  ['Kanskje. Kanskje ikke.', 'n'], ['Nå svetter jeg!', 'n'], ['Pepperkake, noen?', 'n'], ['Jeg lyver aldri. Nesten.', 'n'], ['Ho, ho, ho!', 'n'], ['Du har noe på nesa.', 'n'], ['Jeg gråter lett, altså.', 'n'],
  ['Stol på meg, hi hi!', 'k'], ['Kull er også en gave!', 'k'], ['Jeg er blitt snill nå!', 'k'], ['Del, du. Bare del!', 'k'], ['Jeg har rene hender!', 'k'], ['Kull eller gull, sa du?', 'k'],
];
export const lofte = i => BOBLER[i]?.[1] === 'l';
// Ryktet i andre omgang: hva motparten gjorde i den første. [tekst foran navnet, 1 = tyv]
export const RYKTE = [['Delte med', 0], ['Ble lurt av', 0], ['Stjal fra', 1], ['Prøvde å lure', 1], ['Brøt løftet til', 1]];
export const rykte = (min, din, lovet) => min === 'd' ? (din === 'd' ? 0 : 1) : lovet ? 4 : din === 'd' ? 2 : 3;
