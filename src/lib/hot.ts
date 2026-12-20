/**
 * «Populært nå»: produkter mange ser etter akkurat nå (redaksjonell liste, oppdateres for hånd).
 * Brukes til å sortere kategorier og forsiden, og til å prioritere import fra Icecat. Ingen priser eller tall er oppdiktet.
 */
export const HOT: [string, RegExp, number][] = [
  ["skjermkort", /rtx 5070 ?ti\b/i, 10], ["skjermkort", /rtx 5080\b/i, 9], ["skjermkort", /rx 9070 ?xt\b/i, 9], ["skjermkort", /rtx 5070\b(?! ?ti)/i, 8],
  ["skjermkort", /rtx 5060 ?ti\b/i, 7], ["skjermkort", /rx 9060 ?xt\b/i, 7], ["skjermkort", /rtx 5090\b/i, 7], ["skjermkort", /rx 9070\b(?! ?xt)/i, 6], ["skjermkort", /arc b580/i, 5],
  ["prosessorer", /9800x3d/i, 10], ["prosessorer", /9950x3d/i, 8], ["prosessorer", /7800x3d/i, 8], ["prosessorer", /9600x\b|9700x\b/i, 6], ["prosessorer", /ultra 7 265k|ultra 9 285k|265kf/i, 6], ["prosessorer", /7600x?\b|5700x3d/i, 5],
  ["konsoller", /playstation 5 pro|ps5 pro/i, 10], ["konsoller", /switch 2/i, 10], ["konsoller", /playstation 5|ps5/i, 8], ["konsoller", /xbox series x/i, 7], ["konsoller", /rog (xbox )?ally|legion go|steam deck/i, 7], ["konsoller", /xbox series s/i, 6],
  ["kontrollere", /dualsense edge/i, 9], ["kontrollere", /dualsense/i, 8], ["kontrollere", /xbox (wireless|elite)/i, 7], ["kontrollere", /pro controller/i, 7],
  ["skjermer", /oled/i, 8], ["skjermer", /(360|480|500) ?hz/i, 7], ["skjermer", /240 ?hz/i, 6], ["skjermer", /odyssey|ultragear|rog swift|mpg|aorus/i, 5],
  ["gaming-laptop", /rtx 5080|rtx 5090/i, 8], ["gaming-laptop", /rtx 5070 ?ti/i, 9], ["gaming-laptop", /rtx 5070\b/i, 8], ["gaming-laptop", /rtx 5060/i, 7], ["gaming-laptop", /zephyrus|legion pro|strix scar|raider|predator helios/i, 6],
  ["gaming-pc", /rtx 5080|rtx 5070 ?ti/i, 9], ["gaming-pc", /9800x3d/i, 9], ["gaming-pc", /rtx 5070\b|rx 9070/i, 8], ["gaming-pc", /rtx 5060/i, 6],
  ["lagring", /990 pro|9100 pro/i, 9], ["lagring", /sn850x|sn8100|kc3000|fury renegade|t500|t705/i, 8], ["lagring", /2 ?tb/i, 5],
  ["headset", /cloud (iii|alpha|ii)/i, 9], ["headset", /cloud/i, 6], ["headset", /arctis|nova|blackshark|g pro|astro/i, 7], ["headset", /wireless|trådløs/i, 4],
  ["mus", /pulsefire haste|viper|superlight|harpe|keris/i, 9], ["mus", /wireless|trådløs/i, 5],
  ["tastatur", /alloy|azoth|falchion|huntsman|apex|\b75%|tkl/i, 7], ["tastatur", /wireless|trådløs/i, 4],
  ["gamingstoler", /secretlab|titan|noblechairs|ak racing/i, 7],
];

export function hotScore(p: { cat: string; name: string; sub?: string; brand?: string }) {
  const t = `${p.brand ?? ""} ${p.name} ${p.sub ?? ""}`;
  let s = 0;
  for (const [cat, re, w] of HOT) if (cat === p.cat && w > s && re.test(t)) s = w;
  // Selve produktet først, pakker med spill/tilbehør etter.
  if (s && /\s\+\s|bundle|\bpakke\b/i.test(p.name)) s = Math.max(1, s - 3);
  return s;
}

/** Brukes ved import: matcher et modellnavn fra Icecat-indeksen uansett kategori-filter for «gaming»-navn. */
export const HOT_IMPORT = /rtx 50[6-9]0|rx 90[67]0|9800x3d|9950x3d|7800x3d|playstation 5|ps5|switch 2|dualsense|xbox series|rog ally|legion go|oled|990 pro|9100 pro|sn850x|kc3000|fury renegade|cloud (iii|alpha)|pulsefire|alloy/i;
