import type { Stadium } from '../types';

export interface AwayInfo {
  opening: string;
  parkingName: string;
  parkingAddress: string;
  parkingFee: string;
  standingPrice: string;
  seatingPrice: string;
  note?: string;
}

/**
 * Curated real-world away-fan info (verified via official club fan guides).
 * Ticket prices vary by match category / season and are marked as approximate guides.
 */
export const AWAY_INFO: Record<string, AwayInfo> = {
  // ─── 2. BUNDESLIGA (18/18) ────────────────────────────────────────────────
  fcm: {
    opening: '120 Min. vor Anpfiff',
    parkingName: 'Gästeparkplatz P7 & P8',
    parkingAddress: 'Am Hammelberg / Gübser Weg, 39114 Magdeburg',
    parkingFee: 'ca. 5 €',
    standingPrice: 'ca. 16–18 €',
    seatingPrice: 'ca. 28–38 €',
    note: 'Zufahrt über Gübser Weg (nicht über den Heimbereich).',
  },
  sgd: {
    opening: '120 Min. vor Anpfiff',
    parkingName: 'Kaufpark Dresden / Ammonstraße (Shuttle)',
    parkingAddress: 'Dohnaer Straße 246, 01239 Dresden',
    parkingFee: 'variiert / teils frei',
    standingPrice: 'ca. 16–19 €',
    seatingPrice: 'ca. 30–42 €',
    note: 'Direkt am Stadion kaum Gästeparkplätze – Spieltags-Shuttle beachten.',
  },
  h96: {
    opening: '120 Min. vor Anpfiff',
    parkingName: 'Komatsu-Parkplatz (PKW) / F.-W.-Fricke-Weg (Busse)',
    parkingAddress: 'Marianne-Baecker-Allee, 30449 Hannover',
    parkingFee: 'teils frei / variiert',
    standingPrice: 'ca. 16–19 €',
    seatingPrice: 'ca. 28–40 €',
    note: 'Ca. 30 Min. Fußweg zum Gästeblock.',
  },
  ebs: {
    opening: '90–120 Min. vor Anpfiff',
    parkingName: 'Straßenverkehrsabteilung (Shuttle)',
    parkingAddress: 'Porschestraße 9, 38112 Braunschweig',
    parkingFee: 'frei',
    standingPrice: 'ca. 16–19 €',
    seatingPrice: 'ca. 28–40 €',
    note: 'Kostenloser Shuttle direkt zum Gästebereich; Busse an P4.',
  },
  bsc: {
    opening: '90–120 Min. vor Anpfiff',
    parkingName: 'Parkplatz PO7',
    parkingAddress: 'Passenheimer Straße 32, 14053 Berlin',
    parkingFee: 'ca. 10 €',
    standingPrice: 'k. A. (Sitzplatz-Arena)',
    seatingPrice: 'ca. 18–35 €',
    note: 'Fanbusse parken an der Jesse-Owens-Allee.',
  },
  fck: {
    opening: '120 Min. vor Anpfiff',
    parkingName: 'Messeplatz',
    parkingAddress: 'Entersweilerstraße 1, 67657 Kaiserslautern',
    parkingFee: 'variiert',
    standingPrice: 'ca. 16–19 €',
    seatingPrice: 'ca. 28–42 €',
    note: 'Ca. 2 km Fußweg hoch zum Betzenberg; Ausweichparkplatz P+R Schweinsdell.',
  },
  fcn: {
    opening: '120 Min. vor Anpfiff',
    parkingName: 'Große Straße',
    parkingAddress: 'Max-Morlock-Platz 1, 90471 Nürnberg',
    parkingFee: 'variiert',
    standingPrice: 'ca. 15–18 €',
    seatingPrice: 'ca. 26–38 €',
    note: 'Beschilderung „Gäste / Große Straße“ folgen (ca. 10–15 Min. Fußweg).',
  },
  ksc: {
    opening: '120 Min. vor Anpfiff',
    parkingName: 'Gästeparkplatz P5',
    parkingAddress: 'Adenauerring 17, 76131 Karlsruhe',
    parkingFee: 'variiert',
    standingPrice: 'ca. 15–18 €',
    seatingPrice: 'ca. 28–40 €',
    note: 'Zufahrt für Gäste über Mühlburger Tor.',
  },
  boc: {
    opening: '90–120 Min. vor Anpfiff',
    parkingName: 'Parkhaus Stadionring',
    parkingAddress: 'Stadionring 26, 44791 Bochum',
    parkingFee: 'variiert',
    standingPrice: 'ca. 16–19 €',
    seatingPrice: 'ca. 30–42 €',
    note: 'Busse & 9-Sitzer parken direkt neben dem Parkhaus.',
  },
  ksv: {
    opening: '90–120 Min. vor Anpfiff',
    parkingName: 'Shuttle-Gästeparkplatz',
    parkingAddress: 'Olshausenstraße 75, 24118 Kiel',
    parkingFee: 'variiert',
    standingPrice: 'ca. 15–18 €',
    seatingPrice: 'ca. 28–40 €',
    note: 'Bus-Shuttle zum Gästeblock (Umbau-Hinweise beachten).',
  },
  dsc: {
    opening: '90–120 Min. vor Anpfiff',
    parkingName: 'Parkhaus Universität Bielefeld',
    parkingAddress: 'Universitätsstraße 23, 33615 Bielefeld',
    parkingFee: 'variiert',
    standingPrice: 'ca. 15–18 €',
    seatingPrice: 'ca. 26–38 €',
    note: 'Ca. 15 Min. Fußweg oder Stadtbahn Linie 4.',
  },
  svd: {
    opening: '90–120 Min. vor Anpfiff',
    parkingName: 'Parkhaus P4 (TU Darmstadt)',
    parkingAddress: 'Eugen-Kogon-Straße, 64287 Darmstadt',
    parkingFee: 'variiert',
    standingPrice: 'ca. 15–18 €',
    seatingPrice: 'ca. 28–40 €',
    note: 'Busse parken an P5 / Böllenfalltorweg.',
  },
  sgf: {
    opening: '90–120 Min. vor Anpfiff',
    parkingName: 'Gästeparkplatz IKEA-Gelände',
    parkingAddress: 'Hans-Vogel-Straße 110, 90765 Fürth',
    parkingFee: 'variiert',
    standingPrice: 'ca. 15–18 €',
    seatingPrice: 'ca. 26–36 €',
    note: 'Fanbusse direkt am Gästeeingang (Flurstraße 75).',
  },
  osn: {
    opening: '90–120 Min. vor Anpfiff',
    parkingName: 'Oststraße (Gästebereich)',
    parkingAddress: 'Oststraße, 49084 Osnabrück',
    parkingFee: 'variiert',
    standingPrice: 'ca. 15–18 €',
    seatingPrice: 'ca. 25–36 €',
    note: 'Anfahrt über A33, Ausfahrt Osnabrück-Lüstringen.',
  },
  fce: {
    opening: '90–120 Min. vor Anpfiff',
    parkingName: 'Alte Chemiefabrik',
    parkingAddress: 'Parzellenstraße, 03050 Cottbus',
    parkingFee: 'variiert',
    standingPrice: 'ca. 14–17 €',
    seatingPrice: 'ca. 24–34 €',
    note: 'Busse direkt am Stadtring beim Gästeeingang.',
  },
  wob: {
    opening: '120 Min. vor Anpfiff',
    parkingName: 'Allerpark P3–P6',
    parkingAddress: 'In den Allerwiesen 1, 38446 Wolfsburg',
    parkingFee: 'variiert',
    standingPrice: 'ca. 15–18 €',
    seatingPrice: 'ca. 25–42 €',
    note: 'Gästebusparkplätze direkt an der Arena.',
  },
  fch: {
    opening: '90–120 Min. vor Anpfiff',
    parkingName: 'Sportanlagen SV Mergelstetten',
    parkingAddress: 'In der Schwende 6, 89522 Heidenheim',
    parkingFee: 'variiert',
    standingPrice: 'ca. 15–18 €',
    seatingPrice: 'ca. 26–38 €',
    note: 'Ca. 10–15 Min. Fußweg; Busse am Heerackerweg 23.',
  },
  fcsp: {
    opening: '90 Min. vor Anpfiff',
    parkingName: 'Kein eigener Gästeparkplatz',
    parkingAddress: 'Glacischaussee, 20359 Hamburg',
    parkingFee: 'Parkhaus / variiert',
    standingPrice: 'ca. 15–18 €',
    seatingPrice: 'ca. 28–42 €',
    note: 'Empfehlung: U3 bis Feldstraße.',
  },

  // ─── 1. BUNDESLIGA (Auswahl verifizierter Top-Arenen) ─────────────────────
  s04: {
    opening: '120 Min. vor Anpfiff',
    parkingName: 'Parkplatz E (PKW) / Gelsenwasser (Bus)',
    parkingAddress: 'Berni-Klodt-Weg, 45891 Gelsenkirchen',
    parkingFee: 'variiert',
    standingPrice: 'ca. 16–20 €',
    seatingPrice: 'ca. 32–48 €',
  },
  bvb: {
    opening: '120 Min. vor Anpfiff',
    parkingName: 'Parkplatz E3',
    parkingAddress: 'Victor-Toyka-Straße, 44139 Dortmund',
    parkingFee: 'Vorab-Ticket (Dopark)',
    standingPrice: 'ca. 18–20 €',
    seatingPrice: 'ca. 35–55 €',
  },
  hsv: {
    opening: '120 Min. vor Anpfiff',
    parkingName: 'Trabrennbahn Bahrenfeld',
    parkingAddress: 'Luruper Chaussee 30, 22761 Hamburg',
    parkingFee: 'variiert',
    standingPrice: 'ca. 16–20 €',
    seatingPrice: 'ca. 30–48 €',
  },
  koe: {
    opening: '120 Min. vor Anpfiff',
    parkingName: 'Gästeparkplatz P4',
    parkingAddress: 'Aachener Straße 800, 50933 Köln',
    parkingFee: 'variiert',
    standingPrice: 'ca. 16–19 €',
    seatingPrice: 'ca. 32–48 €',
    note: 'Zufahrt über A1-Ausfahrt 103 Köln-Lövenich.',
  },
  fcb: {
    opening: '120 Min. vor Anpfiff',
    parkingName: 'Parkhaus Nord-West',
    parkingAddress: 'Franz-Beckenbauer-Platz 5, 80939 München',
    parkingFee: 'ca. 12–15 €',
    standingPrice: 'ca. 15–18 €',
    seatingPrice: 'ca. 35–55 €',
    note: 'A9 Fröttmaning-Süd / A99 Fröttmaning-Nord.',
  },

  // ─── 3. LIGA (Auswahl verifizierter Fan-Guides) ───────────────────────────
  'fch-hansa': {
    opening: '90–120 Min. vor Anpfiff',
    parkingName: 'Shuttle-Parkplatz (je Spiel)',
    parkingAddress: 'Schillingallee 51, 18057 Rostock',
    parkingFee: 'variiert',
    standingPrice: 'ca. 14–17 €',
    seatingPrice: 'ca. 24–35 €',
    note: 'Direkt am Stadion keine Gäste-PKW-Plätze.',
  },
  rwe: {
    opening: '90–120 Min. vor Anpfiff',
    parkingName: 'Industriegebiet / Sulterkamp (Busse)',
    parkingAddress: 'Sulterkamp, 45356 Essen',
    parkingFee: 'variiert',
    standingPrice: 'ca. 14–17 €',
    seatingPrice: 'ca. 24–34 €',
  },
  f95: {
    opening: '120 Min. vor Anpfiff',
    parkingName: 'Messe-Parkplatz P2',
    parkingAddress: 'Stockumer Höfe, 40474 Düsseldorf',
    parkingFee: 'variiert',
    standingPrice: 'ca. 15–18 €',
    seatingPrice: 'ca. 26–40 €',
  },
  aac: {
    opening: '90–120 Min. vor Anpfiff',
    parkingName: 'Parkplatz P1 / Areal D',
    parkingAddress: 'Soerser Weg 117, 52070 Aachen',
    parkingFee: 'variiert',
    standingPrice: 'ca. 14–17 €',
    seatingPrice: 'ca. 24–34 €',
  },
  scp06: {
    opening: '90–120 Min. vor Anpfiff',
    parkingName: 'Parkplatz P4 (Berg Fidel)',
    parkingAddress: 'Am Berg Fidel 51, 48153 Münster',
    parkingFee: 'variiert',
    standingPrice: 'ca. 14–17 €',
    seatingPrice: 'ca. 24–34 €',
  },
  msv: {
    opening: '90–120 Min. vor Anpfiff',
    parkingName: 'Bertaallee / P1',
    parkingAddress: 'Bertaallee, 47055 Duisburg',
    parkingFee: 'variiert',
    standingPrice: 'ca. 14–17 €',
    seatingPrice: 'ca. 24–34 €',
  },
};

export function getAwayInfo(stadium: Stadium): AwayInfo {
  const found = AWAY_INFO[stadium.id];
  if (found) return found;
  return {
    opening: 'k. A. (üblich: 90–120 Min.)',
    parkingName: 'k. A.',
    parkingAddress: `${stadium.name}, ${stadium.city}`,
    parkingFee: 'k. A.',
    standingPrice: 'k. A.',
    seatingPrice: 'k. A.',
  };
}

export function getMapsSearchUrl(address: string): string {
  return `https://maps.apple.com/?q=${encodeURIComponent(address)}`;
}
