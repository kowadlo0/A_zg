import {OSM_BORDER_2015, OSM_BORDER_PRE2015} from './zielonaGoraExactBorders';

export interface LatLngPoint {
  lat: number;
  lng: number;
}

export interface PopulationDataPoint {
  year: number;
  population: number;
  note?: string;
}

export interface CityDistrictLabel {
  id: string;
  name: string;
  addedYear: number;
  lat: number;
  lng: number;
}

export interface MedievalFortificationPoint {
  id: string;
  name: string;
  historicName: string;
  kind: 'brama' | 'mur' | 'baszta';
  yearBuilt: number;
  note: string;
  lat: number;
  lng: number;
}

export interface HistoricalBoundaryStage {
  id: string;
  startYear: number;
  endYear: number;
  label: string;
  shortLabel: string;
  areaKm2: number;
  areaNote: string;
  description: string;
  keyExpansion: string;
  precisionLabel: string;
  strokeColor: string;
  fillColor: string;
  recommendedZoom: number;
  center: LatLngPoint;
  polygon: LatLngPoint[];
}

/**
 * Exact medieval city wall circuit (1483–1487) traced directly along real archaeological
 * wall remnants (Kuria Diecezjalna, ul. Lisowskiego, behind Konkatedra św. Jadwigi),
 * Wieża Łaziebna (Brama Nowa), Brama Górna (ul. Sobieskiego), and Brama Dolna (ul. Żeromskiego).
 * Area inside the walled circuit: ~0.09 km² (ok. 9 ha).
 */
export const MEDIEVAL_CITY_WALLS_1487: LatLngPoint[] = [
  {lat: 51.93969, lng: 15.50499}, // Zachowany mur przy Kurii Diecezjalnej (północ)
  {lat: 51.93969, lng: 15.50555}, // Ciąg muru za pl. Powstańców Wlkp.
  {lat: 51.93956, lng: 15.50632}, // Rejon Bramy Dolnej (ul. Żeromskiego / trakt na Głogów)
  {lat: 51.93905, lng: 15.50712}, // Północno-wschodni narożnik za Konkatedrą
  {lat: 51.93840, lng: 15.50724}, // Zachowany fragment muru wschodniego (ul. Kościelna)
  {lat: 51.93773, lng: 15.50635}, // Wieża Łaziebna / Brama Nowa (1487, pl. Pocztowy)
  {lat: 51.93748, lng: 15.50548}, // Południowy ciąg muru (ul. Pod Filarami / Krawiecka)
  {lat: 51.93759, lng: 15.50386}, // Zachowany fragment muru południowo-zachodniego
  {lat: 51.93782, lng: 15.50342}, // Brama Górna (ul. Sobieskiego / trakt na Krosno Odrz.)
  {lat: 51.93855, lng: 15.50358}, // Zachodni ciąg muru (ul. Lisowskiego)
  {lat: 51.93926, lng: 15.50383}, // Narożnik północno-zachodni (ul. Mickiewicza / Lisowskiego)
  {lat: 51.93962, lng: 15.50445}, // Połączenie z murem przy Kurii
];

/** Exact medieval gates & surviving wall segments on the 1487 fortification ring */
export const MEDIEVAL_FORTIFICATION_POINTS: MedievalFortificationPoint[] = [
  {
    id: 'brama-gorna',
    name: 'Brama Górna',
    historicName: 'Obertor',
    kind: 'brama',
    yearBuilt: 1323,
    note: 'Zachodnia brama przy wylocie ul. Sobieskiego — trakt w kierunku Krosna Odrzańskiego.',
    lat: 51.93782,
    lng: 15.50342,
  },
  {
    id: 'brama-dolna',
    name: 'Brama Dolna',
    historicName: 'Niedertor',
    kind: 'brama',
    yearBuilt: 1323,
    note: 'Północna brama w ciągu ul. Żeromskiego — trakt handlowy na Głogów i Sulechów.',
    lat: 51.93956,
    lng: 15.50632,
  },
  {
    id: 'brama-nowa',
    name: 'Brama Nowa (Wieża Łaziebna)',
    historicName: 'Neutor / Hungerturm',
    kind: 'baszta',
    yearBuilt: 1487,
    note: 'Jedyna w pełni zachowana wieża bramna z 1487 r. przy pl. Pocztowym.',
    lat: 51.93773,
    lng: 15.50635,
  },
  {
    id: 'mur-kuria',
    name: 'Relikt muru (Kuria)',
    historicName: 'Stadtmauer',
    kind: 'mur',
    yearBuilt: 1487,
    note: 'Zachowany ceglano-kamienny odcinek północnego muru obronnego przy pl. Powstańców Wlkp.',
    lat: 51.93969,
    lng: 15.50518,
  },
  {
    id: 'mur-koscielna',
    name: 'Relikt muru (ul. Kościelna)',
    historicName: 'Stadtmauer / Furta kościelna',
    kind: 'mur',
    yearBuilt: 1487,
    note: 'Odcinek wschodnich obwarowań w sąsiedztwie Konkatedry św. Jadwigi Śląskiej.',
    lat: 51.93838,
    lng: 15.50720,
  },
];

/** Historical course of Złota Łącza stream flowing past Stary Rynek and Konkatedra (used on 1487 schematic) */
export const ZLOTA_LACZA_OLD_COURSE: LatLngPoint[] = [
  {lat: 51.9362, lng: 15.5066},
  {lat: 51.9374, lng: 15.5064},
  {lat: 51.9384, lng: 15.5061},
  {lat: 51.9394, lng: 15.5061},
  {lat: 51.9404, lng: 15.5055},
];

export const POPULATION_TIMELINE: PopulationDataPoint[] = [
  {year: 1222, population: 350, note: 'Tradycyjna data założenia osady w dolinie Złotej Łączy'},
  {year: 1323, population: 850, note: 'Nadanie praw miejskich przez księcia głogowskiego Henryka IV'},
  {year: 1487, population: 2400, note: 'Ukończenie ceglano-kamiennych murów miejskich i Wieży Łaziebnej'},
  {year: 1600, population: 4100, note: 'Rozkwit sukiennictwa i handlu winem z Koroną Polską'},
  {year: 1740, population: 4700, note: 'Przejście miasta pod panowanie Królestwa Prus'},
  {year: 1787, population: 6300, note: 'Rozwój manufaktur sukienniczych na przedmieściach'},
  {year: 1818, population: 9100, note: 'Budowa Domku Winiarskiego Gremplera na Winnym Wzgórzu'},
  {year: 1849, population: 10560},
  {year: 1871, population: 11735, note: 'Otwarcie linii kolejowej i dworca Bahnhof Grünberg'},
  {year: 1885, population: 14396},
  {year: 1900, population: 20983, note: 'Przekroczenie 20 tys. mieszkańców — rozkwit fabryk'},
  {year: 1910, population: 23168},
  {year: 1925, population: 24898},
  {year: 1939, population: 26076, note: 'Maksimum demograficzne przedwojennego Grünbergu'},
  {year: 1946, population: 15738, note: 'Pierwszy powojenny spis powszechny po wymianie ludności'},
  {year: 1950, population: 31634, note: 'Awans na stolicę województwa zielonogórskiego'},
  {year: 1960, population: 54291, note: 'Dynamiczny napływ mieszkańców i rozbudowa przemysłu'},
  {year: 1970, population: 73485, note: 'Po przyłączeniu Chynowa i Jędrzychowa (1961–1962)'},
  {year: 1975, population: 84200, note: 'Budowa wielkich osiedli mieszkaniowych'},
  {year: 1980, population: 101091, note: 'Przekroczenie progu 100 tysięcy mieszkańców'},
  {year: 1990, population: 114126},
  {year: 2000, population: 118987, note: 'Siedziba sejmiku i marszałka woj. lubuskiego (od 1999 r.)'},
  {year: 2014, population: 118920, note: 'Stan tuż przed połączeniem z gminą wiejską'},
  {year: 2015, population: 138711, note: 'Połączenie z gminą wiejską (+17 sołectw, +20 tys. mieszkańców)'},
  {year: 2020, population: 140892, note: 'Historyczne maksimum liczby mieszkańców (GUS)'},
  {year: 2024, population: 138932, note: 'Dane statystyczne GUS'},
  {year: 2026, population: 138500, note: 'Szacunek współczesny'},
];

export const HISTORICAL_BOUNDARY_STAGES: HistoricalBoundaryStage[] = [
  {
    id: 'osada-lokacja',
    startYear: 1222,
    endYear: 1486,
    label: 'Średniowieczny rdzeń lokacyjny (wały i fosa)',
    shortLabel: 'Rdzeń lokacyjny',
    areaKm2: 0.08,
    areaNote: 'Ok. 0,08 km² (ok. 8 ha) zwartego układu staromiejskiego wokół Rynku i fary',
    description:
      'Pierwsza osada w dolinie Złotej Łączy i wytyczony w 1323 r. szachownicowy układ Starego Rynku. Granicę tworzyły ziemno-drewniane wały oraz fosa zasilana wodami potoku.',
    keyExpansion: 'Lokacja z 1323 r.: Stary Rynek, ulice narożne i fara św. Jadwigi.',
    precisionLabel: 'Rekonstrukcja na podstawie planu z 1400/1487 r.',
    strokeColor: '#7F1D2C',
    fillColor: 'rgba(127, 29, 44, 0.22)',
    recommendedZoom: 17,
    center: {lat: 51.9385, lng: 15.5054},
    polygon: [
      {lat: 51.93948, lng: 15.50485},
      {lat: 51.93945, lng: 15.50605},
      {lat: 51.93895, lng: 15.50695},
      {lat: 51.93818, lng: 15.50685},
      {lat: 51.93772, lng: 15.50605},
      {lat: 51.93762, lng: 15.50455},
      {lat: 51.93792, lng: 15.50385},
      {lat: 51.93885, lng: 15.50395},
    ],
  },
  {
    id: 'mury-obronne',
    startYear: 1487,
    endYear: 1739,
    label: 'Miasto w pierścieniu murów obronnych (1487)',
    shortLabel: 'Mury miejskie (1487)',
    areaKm2: 0.09,
    areaNote: 'Ok. 0,09 km² (ok. 9 ha) w dokładnym obrysie ceglano-kamiennych murów obronnych',
    description:
      'Obrys poprowadzony według zachowanych reliktów murów miejskich: wzdłuż ul. Lisowskiego, Kurii Diecezjalnej (pl. Powstańców Wlkp.), ul. Kościelnej, Wieży Łaziebnej (Brama Nowa) oraz ul. Pod Filarami i Sobieskiego (Brama Górna).',
    keyExpansion: 'Ceglany mur obronny z 3 bramami (Górną, Dolną i Nową z Wieżą Łaziebną).',
    precisionLabel: 'Dokładny przebieg według reliktów murów (OSM / zabytek.pl)',
    strokeColor: '#8B2635',
    fillColor: 'rgba(139, 38, 53, 0.22)',
    recommendedZoom: 17,
    center: {lat: 51.9385, lng: 15.5054},
    polygon: MEDIEVAL_CITY_WALLS_1487,
  },
  {
    id: 'przedmiescia-winiarskie',
    startYear: 1740,
    endYear: 1870,
    label: 'Przedmieścia winiarskie i era Prus',
    shortLabel: 'Przedmieścia winiarskie',
    areaKm2: 8.5,
    areaNote: 'Ok. 8,5 km² zabudowy miejskiej i przedmieść po rozbiórce murów obronnych',
    description:
      'Po rozebraniu średniowiecznych murów miasto rozlewa się wzdłuż traktów na Wrocław, Głogów i Krosno. Na stokach Winnego Wzgórza powstaje ponad 700 domków winiarskich, w tym słynny domek Gremplera (1818).',
    keyExpansion: 'Rozbiórka murów i wchłonięcie przedmieść oraz Winnego Wzgórza.',
    precisionLabel: 'Poglądowy obrys przedmieść XVIII–XIX w.',
    strokeColor: '#9A3412',
    fillColor: 'rgba(154, 52, 18, 0.16)',
    recommendedZoom: 14,
    center: {lat: 51.9375, lng: 15.5060},
    polygon: [
      {lat: 51.9495, lng: 15.4980},
      {lat: 51.9485, lng: 15.5165},
      {lat: 51.9420, lng: 15.5280},
      {lat: 51.9305, lng: 15.5260},
      {lat: 51.9245, lng: 15.5120},
      {lat: 51.9265, lng: 15.4920},
      {lat: 51.9360, lng: 15.4835},
      {lat: 51.9455, lng: 15.4870},
    ],
  },
  {
    id: 'przemyslowy-grunberg',
    startYear: 1871,
    endYear: 1944,
    label: 'Przemysłowy Grünberg (kolej i fabryki)',
    shortLabel: 'Przemysłowy Grünberg',
    areaKm2: 33.4,
    areaNote: 'Ok. 33,4 km² granic administracyjnych międzywojennego Grünbergu',
    description:
      'Linia kolejowa (1871) uruchamia północną ekspansję przemysłową (fabryka mostów Beuchelt & Co., wielkie przędzalnie wełny). Na zachodzie i południu wyrastają reprezentacyjne aleje i modernistyczny Stadttheater (1931).',
    keyExpansion: 'Rozwój ku dworcowi (1871), dzielnicom fabrycznym i al. Niepodległości.',
    precisionLabel: 'Poglądowy obrys międzywojennego Grünbergu',
    strokeColor: '#7F1D2C',
    fillColor: 'rgba(127, 29, 44, 0.15)',
    recommendedZoom: 13,
    center: {lat: 51.9370, lng: 15.5070},
    polygon: [
      {lat: 51.9595, lng: 15.4950},
      {lat: 51.9615, lng: 15.5240},
      {lat: 51.9520, lng: 15.5440},
      {lat: 51.9340, lng: 15.5480},
      {lat: 51.9165, lng: 15.5340},
      {lat: 51.9125, lng: 15.5020},
      {lat: 51.9210, lng: 15.4740},
      {lat: 51.9410, lng: 15.4660},
      {lat: 51.9540, lng: 15.4760},
    ],
  },
  {
    id: 'powojenna-stolica',
    startYear: 1945,
    endYear: 1960,
    label: 'Powojenna Zielona Góra i stolica województwa (1950)',
    shortLabel: 'Stolica woj. (1945–60)',
    areaKm2: 35.0,
    areaNote: 'Ok. 35,0 km² — powojenne granice przed przyłączeniem Chynowa i Jędrzychowa',
    description:
      'W 1945 r. miasto przechodzi pod administrację polską bez zniszczeń wojennych. Utworzenie województwa zielonogórskiego w 1950 r. ponad dwukrotnie zwiększa liczbę mieszkańców w ciągu dekady.',
    keyExpansion: 'Odbudowa przemysłu (Zastal, Polska Wełna) i status miasta wojewódzkiego.',
    precisionLabel: 'Poglądowy obrys przed poszerzeniem z 1961 r.',
    strokeColor: '#1B4D3E',
    fillColor: 'rgba(27, 77, 62, 0.14)',
    recommendedZoom: 13,
    center: {lat: 51.9365, lng: 15.5075},
    polygon: [
      {lat: 51.9615, lng: 15.4940},
      {lat: 51.9635, lng: 15.5250},
      {lat: 51.9535, lng: 15.5470},
      {lat: 51.9345, lng: 15.5520},
      {lat: 51.9150, lng: 15.5370},
      {lat: 51.9105, lng: 15.5010},
      {lat: 51.9200, lng: 15.4710},
      {lat: 51.9420, lng: 15.4640},
      {lat: 51.9560, lng: 15.4740},
    ],
  },
  {
    id: 'granice-1961-2014',
    startYear: 1961,
    endYear: 2014,
    label: 'Granice sprzed połączenia z gminą (58,3 km²)',
    shortLabel: 'Granice 1961–2014',
    areaKm2: 58.34,
    areaNote: '58,34 km² — dokładny historyczny obrys miasta po włączeniu Chynowa i Jędrzychowa (1961–1962)',
    description:
      'W granicach 58,34 km² miasto buduje wielkie osiedla mieszkaniowe (Piastowskie, Pomorskie, Śląskie, Zacisze), Amfiteatr (1973) oraz kampusy Uniwersytetu Zielonogórskiego. W 1980 r. przekracza 100 tys. mieszkańców.',
    keyExpansion: 'Przyłączenie Chynowa i Jędrzychowa oraz budowa wielkich osiedli mieszkaniowych.',
    precisionLabel: 'Dokładna granica administracyjna sprzed 2015 r. (OSM / PRG)',
    strokeColor: '#1B4D3E',
    fillColor: 'rgba(27, 77, 62, 0.15)',
    recommendedZoom: 12,
    center: {lat: 51.9360, lng: 15.5100},
    polygon: OSM_BORDER_PRE2015,
  },
  {
    id: 'wielka-zielona-gora',
    startYear: 2015,
    endYear: 2026,
    label: 'Wielka Zielona Góra (po połączeniu z gminą wiejską)',
    shortLabel: 'Wielka Zielona Góra',
    areaKm2: 278.32,
    areaNote: '278,32 km² — dokładna współczesna granica po włączeniu 17 sołectw (1 stycznia 2015 r.)',
    description:
      '1 stycznia 2015 r. miasto łączy się z otaczającą gminą wiejską Zielona Góra. W granicach administracyjnych znajduje się 17 dawnych sołectw (m.in. Przylep, Łężyca, Drzonków, Racula, Ochla, Zatonie, Stary i Nowy Kisielin).',
    keyExpansion: 'Włączenie 17 sołectw dawnej gminy wiejskiej — blisko 5-krotny wzrost obszaru.',
    precisionLabel: 'Dokładna oficjalna granica administracyjna (OSM / PRG)',
    strokeColor: '#7F1D2C',
    fillColor: 'rgba(127, 29, 44, 0.10)',
    recommendedZoom: 11,
    center: {lat: 51.9360, lng: 15.5150},
    polygon: OSM_BORDER_2015,
  },
];

export const CITY_DISTRICT_LABELS: CityDistrictLabel[] = [
  {id: 'centrum', name: 'Stare Miasto', addedYear: 1323, lat: 51.9385, lng: 15.5054},
  {id: 'winne-wzgorze', name: 'Winne Wzgórze', addedYear: 1740, lat: 51.9325, lng: 15.5160},
  {id: 'chynow', name: 'Chynów', addedYear: 1961, lat: 51.9690, lng: 15.5150},
  {id: 'jedrzychow', name: 'Jędrzychów', addedYear: 1962, lat: 51.9055, lng: 15.5240},
  {id: 'pomorskie', name: 'Os. Pomorskie', addedYear: 1978, lat: 51.9380, lng: 15.5580},
  {id: 'zacisze', name: 'Zacisze', addedYear: 1985, lat: 51.9360, lng: 15.4620},
  {id: 'przylep', name: 'Przylep', addedYear: 2015, lat: 51.9760, lng: 15.4540},
  {id: 'lezyca', name: 'Łężyca', addedYear: 2015, lat: 51.9780, lng: 15.4900},
  {id: 'krepa', name: 'Krępa', addedYear: 2015, lat: 52.0120, lng: 15.5450},
  {id: 'zawada', name: 'Zawada', addedYear: 2015, lat: 51.9960, lng: 15.5760},
  {id: 'stary-kisielin', name: 'Stary Kisielin', addedYear: 2015, lat: 51.9460, lng: 15.6060},
  {id: 'nowy-kisielin', name: 'Nowy Kisielin', addedYear: 2015, lat: 51.9220, lng: 15.6050},
  {id: 'racula', name: 'Racula', addedYear: 2015, lat: 51.9060, lng: 15.5650},
  {id: 'drzonkow', name: 'Drzonków', addedYear: 2015, lat: 51.8900, lng: 15.5840},
  {id: 'zatonie', name: 'Zatonie', addedYear: 2015, lat: 51.8640, lng: 15.5580},
  {id: 'ochla', name: 'Ochla', addedYear: 2015, lat: 51.8970, lng: 15.4700},
  {id: 'jarogniewice', name: 'Jarogniewice', addedYear: 2015, lat: 51.8740, lng: 15.4740},
];

export function getBoundaryStageForYear(year: number): HistoricalBoundaryStage {
  for (let i = HISTORICAL_BOUNDARY_STAGES.length - 1; i >= 0; i--) {
    if (year >= HISTORICAL_BOUNDARY_STAGES[i].startYear) {
      return HISTORICAL_BOUNDARY_STAGES[i];
    }
  }
  return HISTORICAL_BOUNDARY_STAGES[0];
}

export function getInterpolatedPopulation(year: number): number {
  if (year <= POPULATION_TIMELINE[0].year) return POPULATION_TIMELINE[0].population;
  const last = POPULATION_TIMELINE[POPULATION_TIMELINE.length - 1];
  if (year >= last.year) return last.population;

  for (let i = 0; i < POPULATION_TIMELINE.length - 1; i++) {
    const a = POPULATION_TIMELINE[i];
    const b = POPULATION_TIMELINE[i + 1];
    if (year >= a.year && year <= b.year) {
      const t = (year - a.year) / (b.year - a.year);
      return Math.round(a.population + (b.population - a.population) * t);
    }
  }
  return last.population;
}

export function formatPolishNumber(value: number): string {
  return value.toLocaleString('pl-PL');
}

export function formatAreaKm2(area: number): string {
  return area < 10
    ? area.toLocaleString('pl-PL', {minimumFractionDigits: 2, maximumFractionDigits: 2})
    : area.toLocaleString('pl-PL', {minimumFractionDigits: 1, maximumFractionDigits: 1});
}
