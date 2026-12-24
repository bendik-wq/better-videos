// Hver spiller får sin egen farge på vott og lyslenke, etter plassen i lista. Naboer får farger langt fra hverandre, så strekene er lette å følge.
const F = ['#ff4d5e', '#38c6ff', '#ffc02e', '#a879ff', '#4fe07a', '#ff7bd0', '#ff8a2b', '#4a7dff', '#c8f03c', '#e052ff', '#2ee6c4', '#ffd9a0', '#ff6f91', '#8fb4ff'];
export const FARGE = i => F[(i < 0 ? 0 : i) % F.length];
