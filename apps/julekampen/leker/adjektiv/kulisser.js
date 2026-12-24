// Papirkulissene, tegnet med kode. Den flate utgaven bruker dem som bakgrunn, og boka i 3D klipper dem ut og reiser dem.
export function kulisse(c, sett, w, h) { c.fillStyle = { stue: '#ffd9a8', hytte: '#9ab6ff', scene: '#ff9a9a', vei: '#bfe6ff', rom: '#3b3380', kirke: '#e6d2ff' }[sett] || '#ffe9c4'; c.fillRect(0, 0, w, h); }
export function tingen() {}
