// Spørsmålene et rom har brukt, huskes med et avtrykk av teksten og ikke med plassen i lista. Da kan listene endres uten at noe gammelt kommer igjen.
// Avtrykkene er 5000 eller mer. Lavere tall er den gamle måten, plassen i lista, og de blir oversatt når de leses.
export const avtrykk = t => { let h = 2166136261; for (const c of String(t)) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; return 5000 + h % 990000; };
