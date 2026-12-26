export type LandmarkCategory = 'winiarstwo' | 'architektura' | 'przemysl' | 'kultura';

export interface LandmarkMilestone {
  year: number;
  title: string;
  description: string;
}

export interface VerifiedPhoto {
  src: string;
  shortTabLabel: string;
  yearLabel: string;
  caption: string;
  author: string;
  license: string;
  sourceUrl: string;
}

export interface VisualComparison {
  /** Chronologically ordered verified documentary photographs (oldest -> newest) */
  photos: VerifiedPhoto[];
  archiveSearchUrl: string;
  zbcArchiveUrl?: string;
  archiveNote?: string;
}

export interface HistoricalLandmark {
  id: string;
  catalogCode: string;
  pinNumber: string;
  namePl: string;
  nameHistoric: string;
  placesQuery: string;
  fallbackPlacesQuery: string;
  yearBuilt: number;
  category: LandmarkCategory;
  shortSubtitle: string;
  formerRole: string;
  currentRole: string;
  whatSurvived: string;
  storyThen: string;
  storyNow: string;
  visual: VisualComparison;
  milestones: LandmarkMilestone[];
  /** Relative cartographic fallback coordinate (0..100%) used only when Maps API is unavailable */
  fallbackGridPos: {x: number; y: number};
}

export interface HistoricalEpoch {
  id: string;
  year: number;
  endYear: number;
  label: string;
  cityName: string;
  territoryNote: string;
  summary: string;
  keyFact: string;
}

export interface PlaceNameEntry {
  id: string;
  historicName: string;
  polishName: string;
  kind: 'plac-zabytek' | 'ulica' | 'przemysl-kultura';
  changeYear: number;
  note: string;
  linkedLandmarkId?: string;
}

export const CATEGORY_LABELS: Record<LandmarkCategory | 'all', string> = {
  all: 'Wszystkie',
  winiarstwo: 'Winiarstwo',
  architektura: 'Architektura',
  przemysl: 'Przemysł',
  kultura: 'Kultura',
};

export const HISTORICAL_EPOCHS: HistoricalEpoch[] = [
  {
    id: 'osada',
    year: 1222,
    endYear: 1322,
    label: 'Średniowieczna osada',
    cityName: 'Grünberg / Thalloris',
    territoryNote: 'Osada w dolinie potoku Złota Łącza, pierwsze winnice (1314)',
    summary:
      'Tradycyjna data położenia kamienia węgielnego pod osadę. Na słonecznych stokach Wału Zielonogórskiego osadnicy zakładają pierwsze uprawy winorośli — pierwsza pisemna wzmianka pochodzi z 1314 roku.',
    keyFact: 'Ok. 1294 r. powstaje najstarsza świątynia miasta — kościół św. Jadwigi.',
  },
  {
    id: 'lokacja',
    year: 1323,
    endYear: 1486,
    label: 'Prawa miejskie',
    cityName: 'Grünberg (Księstwo Głogowskie)',
    territoryNote: 'Wytyczenie siatki Starego Rynku i ulic wychodzących z narożników',
    summary:
      'Książę głogowski Henryk IV Wierny nadaje miastu pełne prawa miejskie. Kształtuje się szachownicowy układ starówki z centralnym rynkiem, ratuszem oraz drogami kupieckimi.',
    keyFact: 'Od 1335 r. miasto wraz z księstwem wchodzi w orbitę Korony Czeskiej.',
  },
  {
    id: 'mury',
    year: 1487,
    endYear: 1739,
    label: 'Mury obronne i sukiennictwo',
    cityName: 'Grünberg in Schlesien',
    territoryNote: 'Pierścień murów miejskich z bramami i Wieżą Łazienną',
    summary:
      'Miasto otacza się ceglanym pierścieniem obronnym, którego symbolem staje się Wieża Łazienna. Przywilej króla Aleksandra Jagiellończyka z 1504 r. otwiera zielonogórskim sukiennikom handel w całej Polsce.',
    keyFact: 'W XVIII w. wokół miasta działa już kilkaset domków winiarskich.',
  },
  {
    id: 'prusy',
    year: 1740,
    endYear: 1817,
    label: 'Era Prus i rozkwit manufaktur',
    cityName: 'Grünberg in Schlesien',
    territoryNote: 'Zabudowa przedmieść wzdłuż dróg wyjazdowych i rozbudowa winnic',
    summary:
      'Po wojnach śląskich miasto przechodzi pod panowanie Królestwa Prus. Obok tradycyjnego winiarstwa dynamicznie rozwija się tkactwo wełniane oraz klasycystyczna zabudowa kamienic rynkowych.',
    keyFact: 'W 1746 r. powstaje szachulcowy kościół „Ogród Chrystusa” (dziś MB Częstochowskiej).',
  },
  {
    id: 'winiarstwo',
    year: 1818,
    endYear: 1870,
    label: 'Złoty wiek winiarstwa',
    cityName: 'Grünberg in Schlesien',
    territoryNote: 'Ponad 700 domków winiarskich na wzgórzach wokół starówki',
    summary:
      'Na Winnym Wzgórzu powstaje ceglany domek winiarski Augusta Gremplera (1818). W 1826 r. wytwórnia Gremplera rozpoczyna produkcję pierwszego w Niemczech wina musującego metodą klasyczną.',
    keyFact: 'W 1860 r. na Wzgórzu Braniborskim staje Wieża Braniborska z panoramą winnic.',
  },
  {
    id: 'przemysl',
    year: 1871,
    endYear: 1930,
    label: 'Kolej i wielkie fabryki',
    cityName: 'Grünberg in Schlesien',
    territoryNote: 'Ekspansja północno-wschodnia ku linii kolejowej i dzielnicom fabrycznym',
    summary:
      'Otwarcie linii kolejowej i dworca w 1871 r. przyspiesza rewolucję przemysłową. Powstaje fabryka mostów i wagonów Beuchelt & Co. (1876) oraz potężna przędzalnia wełny (późniejsza Polska Wełna).',
    keyFact: 'Konstrukcje z Grünbergu trafiają m.in. na wrocławski Most Grunwaldzki.',
  },
  {
    id: 'modernizm',
    year: 1931,
    endYear: 1944,
    label: 'Modernistyczny Grünberg',
    cityName: 'Grünberg in Schlesien',
    territoryNote: 'Nowe gmachy użyteczności publicznej i reprezentacyjne aleje',
    summary:
      'Miasto wkracza w modernizm — w 1931 r. przy obecnej al. Niepodległości zostaje otwarty nowoczesny gmach Stadttheater (dzisiejszego Teatru Lubuskiego), a dawne przedmieścia zamieniają się w eleganckie kwartały.',
    keyFact: 'W 1945 r. miasto uniknie poważnych zniszczeń wojennych.',
  },
  {
    id: 'przelom1945',
    year: 1945,
    endYear: 1972,
    label: 'Przełom 1945 i stolica województwa',
    cityName: 'Zielona Góra',
    territoryNote: 'Polonizacja nazw ulic, powstanie województwa zielonogórskiego (1950)',
    summary:
      'W czerwcu 1945 r. administrację przejmują władze polskie. Grünberg staje się Zieloną Górą. Zachowana w całości starówka zyskuje nowych mieszkańców, a od 1950 r. ranga miasta wojewódzkiego napędza rozbudowę.',
    keyFact: 'Fabryka Beuchelta odradza się jako Zastal, a w 1961 r. na Winnym Wzgórzu powstaje pierwsza Palmiarnia.',
  },
  {
    id: 'prl',
    year: 1973,
    endYear: 2014,
    label: 'Amfiteatr, osiedla i reforma 1999',
    cityName: 'Zielona Góra',
    territoryNote: 'Wielkie osiedla mieszkaniowe (Piastowskie, Pomorskie), od 1999 stolica woj. lubuskiego',
    summary:
      'W 1973 r. w sercu Parku Winnego otwiera się Amfiteatr — scena wielkich koncertów i festiwali. Po 1989 r. dawne zakłady przemysłowe (jak Polska Wełna) zmieniają funkcję, a w 2001 r. powstaje Uniwersytet Zielonogórski.',
    keyFact: 'Od 1999 r. Zielona Góra jest siedzibą sejmiku i marszałka województwa lubuskiego.',
  },
  {
    id: 'wspolczesnosc',
    year: 2015,
    endYear: 2026,
    label: 'Wielka Zielona Góra',
    cityName: 'Zielona Góra',
    territoryNote: 'Połączenie z gminą wiejską (1 I 2015) — ponad 278 km² powierzchni',
    summary:
      'Historyczne połączenie miasta z otaczającą gminą wiejską powiększa Zieloną Górę niemal pięciokrotnie — w granicach miasta znajdują się m.in. Zatonie z odnowionym pałacem księżnej Doroty oraz dawne podmiejskie wsie winiarskie.',
    keyFact: 'Jedno z największych powierzchniowo miast w Polsce (ponad 278 km²).',
  },
];

export const HISTORICAL_LANDMARKS: HistoricalLandmark[] = [
  {
    id: 'stary-rynek',
    catalogCode: 'KAT. ZG-01',
    pinNumber: '01',
    namePl: 'Stary Rynek i Ratusz',
    nameHistoric: 'Ring & Rathaus Grünberg',
    placesQuery: 'Ratusz Stary Rynek, Zielona Góra',
    fallbackPlacesQuery: 'Stary Rynek 1, Zielona Góra',
    yearBuilt: 1323,
    category: 'architektura',
    shortSubtitle: 'Średniowieczne serce miasta o zachowanej siatce ulic',
    formerRole: 'Plac targowy sukienników, siedziba rady miejskiej, waga i kramy kupieckie',
    currentRole: 'Reprezentacyjny deptak miejski, Informacja Turystyczna i centrum wydarzeń Winobrania',
    whatSurvived: 'Gotyckie piwnice i rdzeń ratusza, historyczny obrys placu oraz pierzeje XVIII–XIX-wiecznych kamienic',
    storyThen:
      'Wytyczony wraz z lokacją miejską w 1323 r. Ring był centrum handlu suknem i winem. Przez stulecia rynek trawiły pożary, lecz po każdej odbudowie ratusz zyskiwał coraz bardziej reprezentacyjną formę — od gotyku przez barok po klasycyzm XIX wieku.',
    storyNow:
      'Ponieważ Zielona Góra uniknęła zniszczeń w 1945 r., Stary Rynek zachował autentyczną skalę i układ dawnych uliczek wychodzących z narożników. Dawny bruk dla dorożek zamienił się w tętniący życiem deptak z ogródkami i figurkami Bachusików.',
    visual: {
      photos: [
        {
          src: '/src/assets/photos/grunberg_pre1945.jpg',
          shortTabLabel: 'Przed 1945',
          yearLabel: 'Przed 1945 · Grünberg',
          caption: 'Historyczna pocztówka Grünberg i. Schles. — z lewej wieża Ratusza, z prawej Konkatedra i winnice.',
          author: 'Biblioteka Narodowa / Polona',
          license: 'Domena publiczna',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Grunberg_i._Schles._przed_1945_(70893521).jpg',
        },
        {
          src: '/src/assets/photos/rynek_1992.jpg',
          shortTabLabel: '1992',
          yearLabel: '23.06.1992 · Stary Rynek',
          caption: 'Stary Rynek i Deptak w Zielonej Górze w czerwcu 1992 r. (przed współczesną rewitalizacją).',
          author: 'MOs810',
          license: 'CC BY-SA 4.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Zielona_Gora_Rynek,_23.6.1992.jpg',
        },
        {
          src: '/src/assets/photos/ratusz_2020.jpg',
          shortTabLabel: '2020',
          yearLabel: '2020 · Ratusz i Rynek',
          caption: 'Ratusz i Stary Rynek w Zielonej Górze (widok z 2020 r.).',
          author: 'Leszko20',
          license: 'CC BY-SA 4.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Ratusz_i_Stary_Rynek_w_Zielonej_G%C3%B3rze.jpg',
        },
        {
          src: '/src/assets/photos/ratusz_2024.jpg',
          shortTabLabel: '2024',
          yearLabel: '2024 · panorama Rynku',
          caption: 'Odnowiona bryła Ratusza na tle wieży kościoła MB Częstochowskiej (maj 2024 r.).',
          author: 'Leszko20',
          license: 'CC BY 4.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:RatuszZG.jpg',
        },
      ],
      archiveSearchUrl: 'https://fotopolska.eu/Zielona_Gora/b17420,Ratusz.html',
      zbcArchiveUrl: 'https://zbc.uz.zgora.pl/',
    },
    milestones: [
      {
        year: 1323,
        title: 'Wytyczenie placu rynkowego',
        description: 'Lokacja miasta przez księcia Henryka IV ustanawia centralny plac z pierwszym drewnianym ratuszem.',
      },
      {
        year: 1740,
        title: 'Przebudowa w epoce pruskiej',
        description: 'Ratusz i okoliczne kamienice kupieckie otrzymują murowane, klasycyzujące elewacje.',
      },
      {
        year: 1945,
        title: 'Ocalona starówka',
        description: 'W przeciwieństwie do wielu miast regionu, zabudowa Starego Rynku przetrwała II wojnę światową bez zniszczeń.',
      },
      {
        year: 2015,
        title: 'Deptak i szlak Bachusików',
        description: 'Rynek wraz z ul. Żeromskiego i Kupiecką pełni funkcję salonu miasta i centrum corocznego Winobrania.',
      },
    ],
    fallbackGridPos: {x: 48, y: 49},
  },
  {
    id: 'palmiarnia',
    catalogCode: 'KAT. ZG-02',
    pinNumber: '02',
    namePl: 'Palmiarnia i Domek Winiarski',
    nameHistoric: 'Weinbergshaus Grempler (Wzgórze Winne)',
    placesQuery: 'Palmiarnia Zielonogórska, Wrocławska 12A, Zielona Góra',
    fallbackPlacesQuery: 'Wrocławska 12A, Zielona Góra',
    yearBuilt: 1818,
    category: 'winiarstwo',
    shortSubtitle: 'Od ceglanej tłoczni wina po szklaną ikonę Winnego Wzgórza',
    formerRole: 'Ceglany domek winiarski i letnia winiarnia z tarasową winnicą Augusta Gremplera',
    currentRole: 'Palmiarnia z egzotyczną roślinnością, restauracja panoramiczna i jedyna w Polsce miejska winnica',
    whatSurvived: 'Oryginalny ceglany domek winiarski z 1818 r., wkomponowany w nowoczesną przeszkloną bryłę',
    storyThen:
      'W 1818 r. na słonecznym zboczu wzniesiono ceglany domek winiarski (Weinbergshaus) należący do rodziny Gremplerów — pionierów produkcji wina musującego z 1826 r. Otaczały go rzędy winorośli schodzące tarasami w stronę miasta.',
    storyNow:
      'W 1961 r. do zabytkowego domku dobudowano pierwszą szklarnię dla egzotycznych palm, a w 2008 r. kompleks przebudowano w monumentalną, nowoczesną Palmiarnię. Na stokach wokół budynku ponownie rosną krzewy winorośli.',
    visual: {
      photos: [
        {
          src: '/src/assets/photos/grunberg_pre1945.jpg',
          shortTabLabel: 'Przed 1945',
          yearLabel: 'Przed 1945 · winnice',
          caption: 'Przedwojenna pocztówka ze stokami winnic na Winnym Wzgórzu (przed budową Palmiarni w 1961 r.).',
          author: 'Biblioteka Narodowa / Polona',
          license: 'Domena publiczna',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Grunberg_i._Schles._przed_1945_(70893521).jpg',
        },
        {
          src: '/src/assets/photos/palmiarnia_2006.jpg',
          shortTabLabel: '2006 (PRL)',
          yearLabel: '2006 · dawna Palmiarnia',
          caption: 'Stara bryła Palmiarni z 1961 r. za zabytkowym Domkiem Winiarskim z 1818 r. (przed przebudową 2008).',
          author: 'Tomenes',
          license: 'CC BY 2.5',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:ZG-Palmiarnia_Zielonog%C3%B3rska.JPG',
        },
        {
          src: '/src/assets/photos/palmiarnia_2008.jpg',
          shortTabLabel: '2008 (nowa)',
          yearLabel: '2008 · nowy pawilon',
          caption: 'Świeżo ukończony przeszklony pawilon wejściowy i fontanna z globusem (maj 2008 r.).',
          author: 'Tb808',
          license: 'CC BY-SA 3.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Palmkg21.jpg',
        },
        {
          src: '/src/assets/photos/palmiarnia_2012.jpg',
          shortTabLabel: '2012',
          yearLabel: '2012 · z Domkiem 1818',
          caption: 'Szklana bryła Palmiarni otaczająca historyczny ceglany Domek Winiarski z 1818 r.',
          author: 'Pluszooowa',
          license: 'CC BY-SA 3.0 pl',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Palmiarnia(2).JPG',
        },
      ],
      archiveSearchUrl: 'https://fotopolska.eu/Zielona_Gora/b17431,Palmiarnia_Zielonogorska.html',
      zbcArchiveUrl: 'https://zbc.uz.zgora.pl/',
    },
    milestones: [
      {
        year: 1818,
        title: 'Budowa Domku Winiarskiego',
        description: 'Na szczycie Winnego Wzgórza powstaje ceglany domek winiarski z tarasowymi uprawami.',
      },
      {
        year: 1826,
        title: 'Narodziny wina musującego',
        description: 'Firma Grempler & Co. uruchamia pionierską produkcję wina musującego metodą klasyczną.',
      },
      {
        year: 1961,
        title: 'Otwarcie pierwszej Palmiarni',
        description: 'Do XIX-wiecznego domku winiarskiego zostaje dobudowana palmiarnia z kolekcją roślin tropikalnych.',
      },
      {
        year: 2008,
        title: 'Nowoczesna przebudowa i odtworzenie winnicy',
        description: 'Powstaje współczesna szklana konstrukcja oraz odnowiona miejska winnica na stokach parku.',
      },
    ],
    fallbackGridPos: {x: 61, y: 60},
  },
  {
    id: 'wieza-lazienna',
    catalogCode: 'KAT. ZG-03',
    pinNumber: '03',
    namePl: 'Wieża Łazienna (Głodowa)',
    nameHistoric: 'Hungerturm (Bastei am Badetor)',
    placesQuery: 'Wieża Łazienna, Zielona Góra',
    fallbackPlacesQuery: 'plac Pocztowy, Zielona Góra',
    yearBuilt: 1487,
    category: 'architektura',
    shortSubtitle: 'Ostatni zachowany w całości strażnik średniowiecznych murów',
    formerRole: 'Gotycka baszta obronna przy Bramie Łaziennej, później miejskie więzienie i loch głodowy',
    currentRole: 'Zabytek klasy zerowej na historycznym trakcie spacerowym przy starówce',
    whatSurvived: 'Kompletna XV-wieczna bryła z czerwonej cegły oraz charakterystyczny barokowy hełm z latarnią',
    storyThen:
      'Wzniesiona około 1487 r. stanowiła część systemu średniowiecznych fortyfikacji miejskich. Gdy w XVIII i XIX wieku rozebrano resztę murów obronnych, baszta przetrwała jako dawny areszt miejski (Hungerturm), górując nad wąską uliczką rzemieślników.',
    storyNow:
      'Jest jedynym tak dobrze zachowanym reliktem dawnych obwarowań Zielonej Góry. Odrestaurowana cegła i spatynowany miedziany hełm tworzą dziś jeden z najbardziej rozpoznawalnych kadrów starego miasta.',
    visual: {
      photos: [
        {
          src: '/src/assets/photos/wieza_2006.jpg',
          shortTabLabel: '2006',
          yearLabel: '2006 · przed renowacją',
          caption: 'Wieża Łaziebna i sąsiednia kamienica w październiku 2006 r. przed odnowieniem elewacji i deptaka.',
          author: 'Wikimedia Commons',
          license: 'CC BY-SA 3.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lazienna.JPG',
        },
        {
          src: '/src/assets/photos/wieza_2012.jpg',
          shortTabLabel: '2012',
          yearLabel: '2012 · po renowacji',
          caption: 'Odrestaurowana Wieża Łazienna (Głodowa) z XV w. — w głębi widoczna wieża zielonogórskiego Ratusza.',
          author: 'Grunberger',
          license: 'CC BY-SA 3.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Zielona_G%C3%B3ra_-_Wie%C5%BCa_G%C5%82odowa.jpg',
        },
      ],
      archiveSearchUrl: 'https://fotopolska.eu/Zielona_Gora/b17418,Wieza_Lazienna.html',
      zbcArchiveUrl: 'https://zbc.uz.zgora.pl/',
    },
    milestones: [
      {
        year: 1487,
        title: 'Wzniesienie baszty obronnej',
        description: 'Budowa ceglanej wieży strzegącej wjazdu od strony dawnej łaźni miejskiej.',
      },
      {
        year: 1740,
        title: 'Zmiana funkcji na więzienną',
        description: 'Wraz z utratą znaczenia militarnego obiekt zaczyna służyć jako więzienie miejskie (Hungerturm).',
      },
      {
        year: 1871,
        title: 'Ocalenie po rozbiórce murów',
        description: 'Podczas XIX-wiecznej rozbudowy miasta baszta zostaje zachowana jako pamiątka dawnych fortyfikacji.',
      },
      {
        year: 1945,
        title: 'Polska nazwa: Wieża Łazienna',
        description: 'Obiekt staje się jednym z głównych symboli historycznego centrum Zielonej Góry.',
      },
    ],
    fallbackGridPos: {x: 42, y: 45},
  },
  {
    id: 'konkatedra',
    catalogCode: 'KAT. ZG-04',
    pinNumber: '04',
    namePl: 'Konkatedra św. Jadwigi Śląskiej',
    nameHistoric: 'Stadtpfarrkirche St. Hedwig',
    placesQuery: 'Konkatedra św. Jadwigi Śląskiej, Zielona Góra',
    fallbackPlacesQuery: 'Mickiewicza 14, Zielona Góra',
    yearBuilt: 1294,
    category: 'architektura',
    shortSubtitle: 'Najstarsza zachowana świątynia Zielonej Góry z końca XIII wieku',
    formerRole: 'Fara miejska ufundowana przez księcia Konrada I głogowskiego',
    currentRole: 'Konkatedra diecezji zielonogórsko-gorzowskiej (od 1992 r.)',
    whatSurvived: 'Najstarsze gotyckie mury prezbiterium z XIII w. oraz monumentalna sylweta z charakterystyczną wieżą',
    storyThen:
      'Ukończona w 1294 r. świątynia przez ponad siedem wieków była świadkiem pożarów, reformacji i kolejnych przebudów gotyckich oraz klasycystycznych. Z jej wieży rozciągał się widok na otaczające miasto winnice.',
    storyNow:
      'Najstarszy zabytek architektury w mieście, łączący elementy gotyku, baroku i klasycyzmu. Od 1992 r. pełni zaszczytną funkcję konkatedry i stanowi główny punkt orientacyjny w panoramie starówki.',
    visual: {
      photos: [
        {
          src: '/src/assets/photos/konkatedra_1992.jpg',
          shortTabLabel: '1992',
          yearLabel: '23.06.1992 · archiwum',
          caption: 'Konkatedra św. Jadwigi 23 czerwca 1992 r. — w roku ustanowienia diecezji (widok od dawnego ZCMB).',
          author: 'MOs810',
          license: 'CC BY-SA 4.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Zielona_Gora_ZCMB_23.6.1992.jpg',
        },
        {
          src: '/src/assets/photos/konkatedra_ext.jpg',
          shortTabLabel: '2007',
          yearLabel: '2007 · po renowacji',
          caption: 'Gotyckie ceglane prezbiterium i odnowiona wieża Konkatedry św. Jadwigi Śląskiej.',
          author: 'Staszek99',
          license: 'Domena publiczna',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Saint_Hedwig_Cathedral_in_Zielona_G%C3%B3ra.jpg',
        },
      ],
      archiveSearchUrl: 'https://fotopolska.eu/Zielona_Gora/b17424,Konkatedra_sw_Jadwigi.html',
      zbcArchiveUrl: 'https://zbc.uz.zgora.pl/',
    },
    milestones: [
      {
        year: 1294,
        title: 'Ukończenie pierwszej świątyni',
        description: 'Fundacja księcia Konrada I głogowskiego ustanawia najstarszy murowany zabytek miasta.',
      },
      {
        year: 1740,
        title: 'Klasycystyczne przekształcenia',
        description: 'Po kolejnych pożarach kościół przechodzi rozległe renowacje i modernizację wieży.',
      },
      {
        year: 1992,
        title: 'Podniesienie do rangi konkatedry',
        description: 'Świątynia staje się konkatedrą nowej diecezji zielonogórsko-gorzowskiej.',
      },
    ],
    fallbackGridPos: {x: 54, y: 54},
  },
  {
    id: 'dworzec',
    catalogCode: 'KAT. ZG-05',
    pinNumber: '05',
    namePl: 'Dworzec Zielona Góra Główna',
    nameHistoric: 'Bahnhof Grünberg in Schlesien',
    placesQuery: 'Zielona Góra Główna dworzec kolejowy',
    fallbackPlacesQuery: 'Dworcowa 32, Zielona Góra',
    yearBuilt: 1871,
    category: 'przemysl',
    shortSubtitle: 'Brama rewolucji przemysłowej i połączenie ze światem od 1871 r.',
    formerRole: 'Ceglany dworzec kolei wrocławsko-szczecińskiej obsługujący eksport wina i wyrobów z fabryk',
    currentRole: 'Nowoczesny węzeł kolejowy Zielona Góra Główna z zachowanym historycznym gmachem',
    whatSurvived: 'Historyczna bryła budynku dworcowego z XIX w. oraz układ linii kolejowej z 1871 r.',
    storyThen:
      'Doprowadzenie linii kolejowej w 1871 r. zmieniło Grünberg z prowincjonalnego miasteczka w silny ośrodek przemysłowy. Przez stację wywożono tysiące butelek wina musującego Gremplera, sukno i stalowe konstrukcje mostowe.',
    storyNow:
      'Gruntownie zmodernizowany kompleks stacyjny łączy XIX-wieczną architekturę kolejową ze współczesną infrastrukturą pasażerską i centrum przesiadkowym dla rozległej, powiększonej w 2015 r. Zielonej Góry.',
    visual: {
      photos: [
        {
          src: '/src/assets/photos/dworzec_1871.jpg',
          shortTabLabel: 'ok. 1871',
          yearLabel: 'ok. 1871 · Bahnhof Grünberg',
          caption: 'Historyczny ceglany budynek dworca Bahnhof Grünberg z dorożkami przed wejściem (schyłek XIX w.).',
          author: 'Archiwum pocztówkowe',
          license: 'Domena publiczna',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Grunberg_ok1871.jpg',
        },
        {
          src: '/src/assets/photos/dworzec_1970s.jpg',
          shortTabLabel: 'Lata 70.',
          yearLabel: 'Lata 70. XX w. · Dworzec PKP',
          caption: 'Modernistyczny budynek Dworca PKP w Zielonej Górze w latach 70. XX w. (taksówki Warszawa i Fiat 125p).',
          author: 'Archiwum (Wikimedia Commons)',
          license: 'Domena publiczna',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Dworzec_70.jpg',
        },
        {
          src: '/src/assets/photos/dworzec_2020.jpg',
          shortTabLabel: '2020',
          yearLabel: '2020 · po modernizacji',
          caption: 'Ten sam budynek dworca Zielona Góra Główna z identycznego ujęcia po gruntownej przebudowie.',
          author: 'Mohylek',
          license: 'CC BY-SA 4.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Dworzec_kolejowy_zg.jpg',
        },
      ],
      archiveSearchUrl: 'https://fotopolska.eu/Zielona_Gora/b17456,Dworzec_kolejowy_Zielona_Gora_Glowna.html',
      zbcArchiveUrl: 'https://zbc.uz.zgora.pl/',
    },
    milestones: [
      {
        year: 1871,
        title: 'Pierwszy pociąg w Grünbergu',
        description: 'Otwarcie linii kolejowej uruchamia gwałtowny rozwój przemysłu i handlu.',
      },
      {
        year: 1945,
        title: 'Stacja przyjazdu powojennych osadników',
        description: 'Przez dworzec przybywają pierwsi polscy mieszkańcy budujący powojenną Zieloną Górę.',
      },
      {
        year: 2015,
        title: 'Modernizacja węzła kolejowego',
        description: 'Przebudowa peronów i otoczenia tworzy główny punkt komunikacyjny regionu.',
      },
    ],
    fallbackGridPos: {x: 56, y: 24},
  },
  {
    id: 'polska-welna',
    catalogCode: 'KAT. ZG-06',
    pinNumber: '06',
    namePl: 'Dawna „Polska Wełna” (Focus Mall)',
    nameHistoric: 'Englische Wollwaren-Manufaktur / DWM',
    placesQuery: 'Focus Mall Zielona Góra, Wrocławska 17',
    fallbackPlacesQuery: 'Wrocławska 17, Zielona Góra',
    yearBuilt: 1884,
    category: 'przemysl',
    shortSubtitle: 'Od potężnej przędzalni wełny do rewitalizacji postindustrialnej',
    formerRole: 'Gigantyczne zakłady włókiennicze zatrudniające tysiące tkaczy (przed 1945 DWM, po 1945 Polska Wełna)',
    currentRole: 'Zrewitalizowana przestrzeń handlowo-kulturalna z zachowaną ceglaną architekturą fabryczną',
    whatSurvived: 'Zabytkowe hale ceglane z charakterystycznymi szczytami, wieżami i kominem fabrycznym',
    storyThen:
      'Utworzone pod koniec XIX w. zakłady włókiennicze były jednym z filarów gospodarki Grünbergu. Po 1945 r. jako Zakłady Przemysłu Wełnianego „Polska Wełna” stanowiły ikonę robotniczej Zielonej Góry przez kolejne pół wieku.',
    storyNow:
      'Po upadku przemysłu włókienniczego na przełomie XX i XXI wieku historyczne hale nie zostały całkowicie wyburzone — wkomponowano je w współczesny kompleks miejski, tworząc wyrazisty przykład adaptacji dziedzictwa przemysłowego.',
    visual: {
      photos: [
        {
          src: '/src/assets/photos/polska_welna_1949.jpg',
          shortTabLabel: '1949 (J. Bułhak)',
          yearLabel: '1949 · fot. Jan Bułhak',
          caption: 'Fabryka tkacka „Polska Wełna” z bliźniaczymi wieżami i kominem widziana z winnicy miejskiej w 1949 r.',
          author: 'Jan Bułhak (Biblioteka Narodowa / Polona)',
          license: 'Domena publiczna',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Zielona_Gora,_fabryka_tkacka_z_winnicy_miejskiej_1949_(39503420).jpg',
        },
        {
          src: '/src/assets/photos/polska_welna_2006.jpg',
          shortTabLabel: '2006',
          yearLabel: '2006 · przed przebudową',
          caption: 'Opuszczone hale i wieże dawnych Zakładów Przemysłu Wełnianego „Polska Wełna” (2006 r.).',
          author: 'Mohylek',
          license: 'CC BY-SA 3.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Polskawelna.jpg',
        },
        {
          src: '/src/assets/photos/polska_welna_2013.jpg',
          shortTabLabel: '2013',
          yearLabel: '2013 · Focus Park',
          caption: 'Zrewitalizowany kompleks handlowy z zachowanym ceglanym kominem i historyczną wieżą fabryczną.',
          author: 'Asiasmok',
          license: 'CC BY-SA 3.0 pl',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Polska_We%C5%82na,_ob._Focus.jpg',
        },
      ],
      archiveSearchUrl: 'https://fotopolska.eu/Zielona_Gora/b17452,Polska_Welna.html',
      zbcArchiveUrl: 'https://zbc.uz.zgora.pl/',
    },
    milestones: [
      {
        year: 1884,
        title: 'Powstanie manufaktury wełnianej',
        description: 'Budowa nowoczesnych hal przędzalniczych z czerwonej cegły przy drodze wrocławskiej.',
      },
      {
        year: 1945,
        title: 'Narodziny „Polskiej Wełny”',
        description: 'Uruchomienie powojennej produkcji tkanin wełnianych — jednego z największych pracodawców w mieście.',
      },
      {
        year: 2008,
        title: 'Drugie życie zabytkowych hal',
        description: 'Adaptacja poprzemysłowych murów na współczesną galerię miejską i przestrzeń spotkań.',
      },
    ],
    fallbackGridPos: {x: 68, y: 70},
  },
  {
    id: 'teatr-lubuski',
    catalogCode: 'KAT. ZG-07',
    pinNumber: '07',
    namePl: 'Teatr Lubuski im. L. Kruczkowskiego',
    nameHistoric: 'Stadttheater Grünberg',
    placesQuery: 'Lubuski Teatr, al. Niepodległości 3/5, Zielona Góra',
    fallbackPlacesQuery: 'aleja Niepodległości 3, Zielona Góra',
    yearBuilt: 1931,
    category: 'kultura',
    shortSubtitle: 'Modernistyczny gmach kultury na styku dwóch epok',
    formerRole: 'Teatr Miejski (Stadttheater) — modernistyczna scena międzywojennego Grünbergu',
    currentRole: 'Główny teatr dramatyczny województwa lubuskiego z kameralną i dużą sceną',
    whatSurvived: 'Modernistyczna bryła z 1931 r., reprezentacyjna fasada i oryginalna funkcja teatralna',
    storyThen:
      'Otwarty w 1931 r. gmach Stadttheater był manifestem nowoczesnej architektury międzywojennej. Prosta, elegancka bryła zastąpiła dawne skromniejsze sale widowiskowe i przyciągała publiczność z całego powiatu.',
    storyNow:
      'Od lat 50. działa jako stała polska scena zawodowa — Lubuski Teatr. Gmach przy reprezentacyjnej al. Niepodległości zachował swój międzywojenny charakter, wzbogacony współcześnie o nowoczesne zaplecze i scenę lalkową.',
    visual: {
      photos: [
        {
          src: '/src/assets/photos/teatr_2008.jpg',
          shortTabLabel: '2008',
          yearLabel: '2008 · Teatr Lubuski',
          caption: 'Modernistyczna fasada Lubuskiego Teatru z 1931 r. przy al. Niepodległości 3/5.',
          author: 'Tb808',
          license: 'CC BY-SA 3.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Zielona_G%C3%B3ra_al._Niepodleg%C5%82o%C5%9Bci_3-5,_Teatr_Lubuski.jpg',
        },
      ],
      archiveSearchUrl: 'https://fotopolska.eu/Zielona_Gora/b17429,Lubuski_Teatr.html',
      zbcArchiveUrl: 'https://zbc.uz.zgora.pl/',
      archiveNote:
        'Przedwojenne zdjęcia Stadttheater (1931) nie są udostępnione na wolnej licencji w Wikimedia Commons — znajdziesz je na Fotopolsce i w ZBC lub możesz dodać własne skany do osi zdjęć.',
    },
    milestones: [
      {
        year: 1931,
        title: 'Inauguracja Stadttheater',
        description: 'Otwarcie modernistycznego gmachu teatru miejskiego przy reprezentacyjnej alei.',
      },
      {
        year: 1951,
        title: 'Stała polska scena teatralna',
        description: 'Rozpoczęcie działalności Państwowego Teatru Ziemi Lubuskiej w nowej stolicy województwa.',
      },
      {
        year: 2015,
        title: 'Modernizacja scen i zaplecza',
        description: 'Teatr łączy tradycję międzywojennego modernizmu ze współczesnym repertuarem.',
      },
    ],
    fallbackGridPos: {x: 34, y: 40},
  },
  {
    id: 'amfiteatr',
    catalogCode: 'KAT. ZG-08',
    pinNumber: '08',
    namePl: 'Amfiteatr im. Anny German',
    nameHistoric: 'Park Winny / Amfiteatr (PRL)',
    placesQuery: 'Amfiteatr im. Anny German, Festiwalowa 3, Zielona Góra',
    fallbackPlacesQuery: 'Festiwalowa 3, Zielona Góra',
    yearBuilt: 1973,
    category: 'kultura',
    shortSubtitle: 'Legendarna scena festiwalowa i kabaretowa w zielonej niecce',
    formerRole: 'Główna arena Krajowego Festiwalu Piosenki Radzieckiej w latach 70. i 80.',
    currentRole: 'Miejsce wielkich koncertów, nocy kabaretowych i wydarzeń kulturalnych miasta',
    whatSurvived: 'Charakterystyczne naturalne ukształtowanie amfiteatralne w zieleni i zadaszona muszla sceniczna',
    storyThen:
      'Zbudowany w 1973 r. w malowniczym zagłębieniu Wzgórz Piastowskich stał się jedną z najsłynniejszych scen estradowych PRL-u. Transmisje telewizyjne z zielonogórskiego Amfiteatru oglądała cała Polska.',
    storyNow:
      'Po gruntownej przebudowie obiekt nosi imię Anny German i jest wizytówką Zielonej Góry jako stolicy polskiego kabaretu oraz letnich koncertów plenerowych.',
    visual: {
      photos: [
        {
          src: '/src/assets/photos/amfiteatr_2008.jpg',
          shortTabLabel: '2008',
          yearLabel: '2008 · przed renowacją',
          caption: 'Amfiteatr w marcu 2008 r. — pierwotna konstrukcja widowni i sceny z okresu PRL przed modernizacją.',
          author: 'Tb808',
          license: 'CC BY-SA 4.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Zielona_G%C3%B3ra,_Amfiteatr.jpg',
        },
        {
          src: '/src/assets/photos/amfiteatr_2021.jpg',
          shortTabLabel: '2021',
          yearLabel: '2021 · widok współczesny',
          caption: 'Amfiteatr im. Anny German z identycznego punktu obserwacyjnego w lipcu 2021 r.',
          author: 'LZG',
          license: 'CC BY-SA 4.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Amfiteatr_Zielona_G%C3%B3ra.jpg',
        },
      ],
      archiveSearchUrl: 'https://fotopolska.eu/Zielona_Gora/b17440,Amfiteatr_im_Anny_German.html',
      zbcArchiveUrl: 'https://zbc.uz.zgora.pl/',
    },
    milestones: [
      {
        year: 1973,
        title: 'Budowa i otwarcie Amfiteatru',
        description: 'Oddanie do użytku wielkiej sceny plenerowej w naturalnej niecce leśnej.',
      },
      {
        year: 1989,
        title: 'Nowa era: kabaret i muzyka',
        description: 'Po transformacji ustrojowej Amfiteatr staje się domem Zielonogórskiego Zagłębia Kabaretowego.',
      },
      {
        year: 2015,
        title: 'Patronat Anny German i nowoczesna scena',
        description: 'Odnowiona widownia gości najważniejsze letnie festiwale i wydarzenia Winobrania.',
      },
    ],
    fallbackGridPos: {x: 24, y: 74},
  },
  {
    id: 'kosciol-mb-czestochowskiej',
    catalogCode: 'KAT. ZG-09',
    pinNumber: '09',
    namePl: 'Kościół MB Częstochowskiej',
    nameHistoric: 'Evangelische Kirche „Zum Garten Christi”',
    placesQuery: 'Kościół Matki Bożej Częstochowskiej, Kasprowicza, Zielona Góra',
    fallbackPlacesQuery: 'plac Powstańców Wielkopolskich, Zielona Góra',
    yearBuilt: 1746,
    category: 'architektura',
    shortSubtitle: 'Unikatowy XVIII-wieczny kościół szachulcowy „Ogród Chrystusa”',
    formerRole: 'Ewangelicki dom modlitwy wzniesiony w konstrukcji szachulcowej po przejęciu Śląska przez Prusy',
    currentRole: 'Zabytkowa świątynia rzymskokatolicka z barokowym ołtarzem i dwupiętrowymi emporami',
    whatSurvived: 'Oryginalna drewniano-gliniana konstrukcja ryglowa (szachulec) z lat 1746–1748 i drewniane balkony',
    storyThen:
      'Po wydaniu zgody króla Fryderyka II na budowę ewangelickiego domu modlitwy mieszkańcy Grünbergu wznieśli w latach 1746–1748 przestronną świątynię szachulcową na planie krzyża greckiego, nazwaną „Ogrodem Chrystusa”. W 1828 r. dobudowano murowaną wieżę z zegarem.',
    storyNow:
      'Jeden z najcenniejszych zabytków drewniano-szachulcowych na Ziemi Lubuskiej. Zamyka malowniczą perspektywę ul. Żeromskiego i Starego Rynku, zachwycając kontrastem ciemnych belek, białego tynku i czerwonej dachówki.',
    visual: {
      photos: [
        {
          src: '/src/assets/photos/mbcz_2006.jpg',
          shortTabLabel: '2006 (elewacja)',
          yearLabel: '2006 · konstrukcja szachulcowa',
          caption: 'Charakterystyczna XVIII-wieczna elewacja szachulcowa i klasycystyczna wieża z 1828 r.',
          author: 'Mohylek',
          license: 'CC BY-SA 3.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Our_Lady_of_Cz%C4%99stochowa_church_in_Zielona_G%C3%B3ra,_Poland.jpg',
        },
        {
          src: '/src/assets/photos/mbcz_2022.jpg',
          shortTabLabel: '2022 (wnętrze)',
          yearLabel: '2022 · wnętrze z emporami',
          caption: 'Wnętrze dawnego zboru z oryginalnymi dwukondygnacyjnymi drewnianymi emporami i barokowym ołtarzem.',
          author: 'LSH',
          license: 'CC BY-SA 4.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:ZG_ko%C5%9Bci%C3%B3%C5%82_MBCz%C4%99stochowskiej.jpg',
        },
      ],
      archiveSearchUrl: 'https://fotopolska.eu/Zielona_Gora/b17425,Kosciol_Matki_Bozej_Czestochowskiej.html',
      zbcArchiveUrl: 'https://zbc.uz.zgora.pl/',
    },
    milestones: [
      {
        year: 1746,
        title: 'Budowa kościoła „Zum Garten Christi”',
        description: 'Wzniesienie ewangelickiego domu modlitwy w konstrukcji ryglowej (szachulcowej) poza dawnym murem.',
      },
      {
        year: 1828,
        title: 'Dobudowa murowanej wieży',
        description: 'Świątynia zyskuje smukłą klasycystyczną wieżę widoczną dziś ze Starego Rynku.',
      },
      {
        year: 1945,
        title: 'Nowe wezwanie: MB Częstochowskiej',
        description: 'Po II wojnie światowej świątynia zostaje poświęcona jako kościół katolicki.',
      },
    ],
    fallbackGridPos: {x: 44, y: 55},
  },
  {
    id: 'muzeum-ziemi-lubuskiej',
    catalogCode: 'KAT. ZG-10',
    pinNumber: '10',
    namePl: 'Muzeum Ziemi Lubuskiej (Muzeum Wina)',
    nameHistoric: 'Kreishaus Grünberg (Starostwo Powiatowe)',
    placesQuery: 'Muzeum Ziemi Lubuskiej, al. Niepodległości 15, Zielona Góra',
    fallbackPlacesQuery: 'aleja Niepodległości 15, Zielona Góra',
    yearBuilt: 1890,
    category: 'winiarstwo',
    shortSubtitle: 'Dawne Starostwo Powiatowe — dziś jedyne w Polsce Muzeum Wina',
    formerRole: 'Neoklasycystyczna siedziba pruskiego Starostwa Powiatowego (Kreishaus) przy reprezentacyjnej alei',
    currentRole: 'Główne muzeum historyczne regionu z unikatowym Muzeum Wina, Muzeum Dawnych Tortur i galeriami sztuki',
    whatSurvived: 'XIX-wieczny gmach główny z reprezentacyjnym ryzalitem i historycznymi salami wystawowymi',
    storyThen:
      'Zbudowany w 1890 r. jako gmach powiatowej administracji (Kreishaus) wyznaczał zachodni kierunek eleganckiej rozbudowy Grünbergu. Po II wojnie światowej w jego murach zgromadzono najcenniejsze zabytki winiarskie, archiwalia i plany dawnego miasta.',
    storyNow:
      'Rozbudowane współcześnie o nowoczesne skrzydło muzeum mieści jedyne w Polsce Muzeum Wina z zabytkowymi prasami winiarskimi, beczkami i kolekcją szkła — kluczowe miejsce do poznania winiarskiego dziedzictwa Zielonej Góry.',
    visual: {
      photos: [
        {
          src: '/src/assets/photos/mzl_2011.jpg',
          shortTabLabel: '2011',
          yearLabel: '2011 · gmach Muzeum (1890)',
          caption: 'Historyczna fasada dawnego Starostwa Powiatowego (Kreishaus) przy al. Niepodległości 15.',
          author: 'Jordan Adamek',
          license: 'CC BY-SA 3.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Zielona_G%C3%B3ra,_Al._Niepodleg%C5%82o%C5%9Bci_15_(1).jpg',
        },
      ],
      archiveSearchUrl: 'https://fotopolska.eu/Zielona_Gora/b17435,Muzeum_Ziemi_Lubuskiej.html',
      zbcArchiveUrl: 'https://zbc.uz.zgora.pl/',
      archiveNote:
        'Starsze widoki dawnego Kreishausu znajdziesz na Fotopolsce i w Zielonogórskiej Bibliotece Cyfrowej — możesz też wczytać własne skany bezpośrednio na tę kartę.',
    },
    milestones: [
      {
        year: 1890,
        title: 'Otwarcie gmachu Kreishaus',
        description: 'Siedziba władz powiatu zielonogórskiego przy obecnej al. Niepodległości.',
      },
      {
        year: 1945,
        title: 'Narodziny polskiego muzeum',
        description: 'Przejęcie zbiorów dawnego Heimatmuseum i utworzenie placówki dokumentującej dzieje regionu.',
      },
      {
        year: 2020,
        title: 'Nowoczesna rozbudowa Muzeum Wina',
        description: 'Otwarcie nowego skrzydła wystawienniczego ze stałą ekspozycją tradycji winiarskich.',
      },
    ],
    fallbackGridPos: {x: 31, y: 47},
  },
  {
    id: 'filharmonia',
    catalogCode: 'KAT. ZG-11',
    pinNumber: '11',
    namePl: 'Filharmonia Zielonogórska',
    nameHistoric: 'Gewerbevereinshaus (Dom Towarzystwa Rzemieślniczego)',
    placesQuery: 'Filharmonia Zielonogórska, plac Powstańców Wielkopolskich 10',
    fallbackPlacesQuery: 'plac Powstańców Wielkopolskich 10, Zielona Góra',
    yearBuilt: 1900,
    category: 'kultura',
    shortSubtitle: 'Od XIX-wiecznego Domu Rzemieślników po świątynię muzyki symfonicznej',
    formerRole: 'Reprezentacyjna sala koncertowa i balowa Towarzystwa Rzemieślniczego (Gewerbeverein) z 1900 r.',
    currentRole: 'Siedziba Filharmonii Zielonogórskiej im. Tadeusza Bairda z nowoczesną salą MCM',
    whatSurvived: 'Zabytkowa secesyjno-eklektyczna bryła z mansardowym dachem i historyczna sala koncertowa',
    storyThen:
      'Wzniesiony na przełomie XIX i XX wieku na północnym skraju dawnych murów miejskich gmach był największą salą koncertową i spotkań stowarzyszeń Grünbergu. Po wojnie już w 1956 r. zainaugurowała tu działalność Zielonogórska Orkiestra Symfoniczna.',
    storyNow:
      'Po rozbudowie o nowoczesne Międzynarodowe Centrum Muzyczne „Wschód-Zachód” obiekt łączy historyczną fasadę z 1900 r. z akustyczną salą koncertową goszczącą orkiestry z całej Europy.',
    visual: {
      photos: [
        {
          src: '/src/assets/photos/filharmonia_2006.jpg',
          shortTabLabel: '2006',
          yearLabel: '2006 · 50-lecie Filharmonii',
          caption: 'Koncert plenerowy z okazji 50-lecia Filharmonii przed historycznym gmachem z 1900 r.',
          author: 'Mohylek',
          license: 'CC BY-SA 3.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Zielona_G%C3%B3ra,_Filharmonia_(2).jpg',
        },
      ],
      archiveSearchUrl: 'https://fotopolska.eu/Zielona_Gora/b17433,Filharmonia_Zielonogorska.html',
      zbcArchiveUrl: 'https://zbc.uz.zgora.pl/',
      archiveNote:
        'Archiwalne pocztówki dawnego Gewerbevereinshaus (1900) dostępne są w zasobach Fotopolski i ZBC — możesz wczytać je lokalnie, aby porównać z 2006 r.',
    },
    milestones: [
      {
        year: 1900,
        title: 'Otwarcie Domu Towarzystwa Rzemieślniczego',
        description: 'Powstaje główna sala koncertowo-widowiskowa przy dawnym placu na północ od starówki.',
      },
      {
        year: 1956,
        title: 'Inauguracja orkiestry symfonicznej',
        description: 'Gmach staje się stałą siedzibą zielonogórskich symfoników, a od 1974 r. Filharmonii.',
      },
      {
        year: 2004,
        title: 'Otwarcie nowej sali koncertowej',
        description: 'Dobudowa nowoczesnego skrzydła Międzynarodowego Centrum Muzycznego.',
      },
    ],
    fallbackGridPos: {x: 47, y: 39},
  },
  {
    id: 'kosciol-zbawiciela',
    catalogCode: 'KAT. ZG-12',
    pinNumber: '12',
    namePl: 'Kościół Najświętszego Zbawiciela',
    nameHistoric: 'Erlöserkirche (Kościół Zbawiciela)',
    placesQuery: 'Kościół Najświętszego Zbawiciela, Zielona Góra',
    fallbackPlacesQuery: 'aleja Niepodległości 28, Zielona Góra',
    yearBuilt: 1917,
    category: 'architektura',
    shortSubtitle: 'Monumentalna wieża z 1917 r. wyznaczająca zachodnią oś miasta',
    formerRole: 'Drugi wielki kościół ewangelicki rozrastającego się na zachód przemysłowego Grünbergu',
    currentRole: 'Parafia pw. Najświętszego Zbawiciela z charakterystyczną modernistyczno-neobarokową wieżą',
    whatSurvived: 'Oryginalna bryła z 1917 r., zegarowa wieża oraz historyczne założenie skweru przy al. Niepodległości',
    storyThen:
      'Gwałtowny wzrost liczby mieszkańców Grünbergu na początku XX wieku sprawił, że dawny kościół szachulcowy przestał wystarczać. W latach 1915–1917 wzniesiono monumentalną świątynię Erlöserkirche w stylu wczesnego modernizmu inspirowanego barokiem.',
    storyNow:
      'Wysoka, smukła wieża z miedzianym hełmem pozostaje dominantą zachodniego odcinka al. Niepodległości i placu Bohaterów, świadcząc o rozmachu urbanistycznym miasta sprzed stu lat.',
    visual: {
      photos: [
        {
          src: '/src/assets/photos/zbawiciela_2007.jpg',
          shortTabLabel: '2007 (wieża)',
          yearLabel: '2007 · bryła i wieża (1917)',
          caption: 'Monumentalna wieża kościoła Najświętszego Zbawiciela (dawniej Erlöserkirche) przy al. Niepodległości.',
          author: 'Mohylek',
          license: 'CC BY-SA 4.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Zbawiciela_zgora.jpg',
        },
        {
          src: '/src/assets/photos/zbawiciela_2020.jpg',
          shortTabLabel: '2020 (wnętrze)',
          yearLabel: '2020 · wnętrze nawy',
          caption: 'Wnętrze świątyni z modernistyczną kolumnadą i prezbiterium (listopad 2020 r.).',
          author: 'LSH',
          license: 'CC BY-SA 4.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Ko%C5%9Bci%C3%B3%C5%82_Naj%C5%9Bwi%C4%99tszego_Zbawiciela_w_Zielonej_G%C3%B3rze.jpg',
        },
      ],
      archiveSearchUrl: 'https://fotopolska.eu/Zielona_Gora/b17426,Kosciol_Najswietszego_Zbawiciela.html',
      zbcArchiveUrl: 'https://zbc.uz.zgora.pl/',
    },
    milestones: [
      {
        year: 1917,
        title: 'Poświęcenie Erlöserkirche',
        description: 'Ukończenie budowy świątyni dla dynamicznie rozrastających się zachodnich kwartałów miasta.',
      },
      {
        year: 1945,
        title: 'Przejęcie przez polską parafię',
        description: 'Kościół przetrwał wojnę bez uszkodzeń i stał się jedną z głównych parafii Zielonej Góry.',
      },
    ],
    fallbackGridPos: {x: 23, y: 50},
  },
  {
    id: 'wieza-braniborska',
    catalogCode: 'KAT. ZG-13',
    pinNumber: '13',
    namePl: 'Wieża Braniborska (Obserwatorium)',
    nameHistoric: 'Bismarckturm / Meiseberg-Turm',
    placesQuery: 'Wieża Braniborska, Lubuska 2, Zielona Góra',
    fallbackPlacesQuery: 'Lubuska 2, Zielona Góra',
    yearBuilt: 1860,
    category: 'winiarstwo',
    shortSubtitle: 'Winiarska wieża widokowa z 1860 r., dziś obserwatorium astronomiczne',
    formerRole: 'Popularna wieża widokowa z winiarnią na Wzgórzu Braniborskim (202 m n.p.m.)',
    currentRole: 'Obserwatorium Astronomiczne Uniwersytetu Zielonogórskiego z kopułą teleskopu',
    whatSurvived: 'XIX-wieczna murowana wieża widokowa i pawilon tarasowy na szczycie wzgórza',
    storyThen:
      'Wzniesiona w latach 1859–1860 z inicjatywy zielonogórskiego towarzystwa upiększania miasta służyła mieszkańcom jako punkt widokowy z gospodą winiarską na wschodnim krańcu ówczesnego Grünbergu. Z tarasu podziwiano morze winnic otaczających miasto.',
    storyNow:
      'Od lat 80. XX wieku zwieńczona kopułą astronomiczną wieża służy badaniom nieba i popularyzacji astronomii przez Uniwersytet Zielonogórski, pozostając jednym z najbardziej malowniczych zabytków wschodniej części miasta.',
    visual: {
      photos: [
        {
          src: '/src/assets/photos/braniborska_2006.jpg',
          shortTabLabel: '2006',
          yearLabel: '2006 · Wieża Braniborska',
          caption: 'XIX-wieczna Wieża Braniborska (1860) z kopułą obserwatorium astronomicznego przy ul. Lubuskiej 2.',
          author: 'Tomenes',
          license: 'CC BY 2.5',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:ZG-Wie%C5%BCa_Braniborska.JPG',
        },
      ],
      archiveSearchUrl: 'https://fotopolska.eu/Zielona_Gora/b17439,Wieza_Braniborska.html',
      zbcArchiveUrl: 'https://zbc.uz.zgora.pl/',
      archiveNote:
        'Przedwojenne pocztówki Bismarckturm z tarasem winiarskim dostępne są na Fotopolsce i w ZBC — wczytaj lokalny skan, by zestawić je z widokiem obserwatorium.',
    },
    milestones: [
      {
        year: 1860,
        title: 'Otwarcie wieży widokowej i winiarni',
        description: 'Na Wzgórzu Braniborskim powstaje popularny cel spacerów mieszkańców Grünbergu.',
      },
      {
        year: 1989,
        title: 'Przekształcenie w obserwatorium astronomiczne',
        description: 'Na szczycie wieży zamontowano obrotową kopułę i teleskop Uniwersytetu Zielonogórskiego.',
      },
    ],
    fallbackGridPos: {x: 82, y: 44},
  },
  {
    id: 'zastal',
    catalogCode: 'KAT. ZG-14',
    pinNumber: '14',
    namePl: 'Zastal (dawna fabryka Beuchelt & Co.)',
    nameHistoric: 'Brückenbau- und Waggonfabrik Beuchelt & Co.',
    placesQuery: 'Zastal, Sulechowska 4A, Zielona Góra',
    fallbackPlacesQuery: 'Sulechowska 4A, Zielona Góra',
    yearBuilt: 1876,
    category: 'przemysl',
    shortSubtitle: 'Kolebka zielonogórskiego przemysłu mostowego i kolejowego',
    formerRole: 'Słynna w Europie fabryka konstrukcji stalowych, mostów i wagonów kolejowych Georga Beuchelta',
    currentRole: 'Historyczny kwartał przemysłowo-usługowy przy ul. Sulechowskiej na północy miasta',
    whatSurvived: 'Układ dawnych hal fabrycznych, bocznice kolejowe oraz powojenny biurowiec Zastalu',
    storyThen:
      'Założona w 1876 r. przez Georga Beuchelta i Alberta Ribbecka fabryka wykorzystała bliskość linii kolejowej z 1871 r. Jej inżynierowie zbudowali m.in. konstrukcję wrocławskiego Mostu Grunwaldzkiego oraz tysiące wagonów kolejowych.',
    storyNow:
      'Po 1945 r. jako Zaodrzańskie Zakłady Przemysłu Metalowego „Zastal” była największym pracodawcą powojennej Zielonej Góry. Dziś teren dawnej fabryki dokumentuje przemysłowy rozmach północnej części miasta.',
    visual: {
      photos: [
        {
          src: '/src/assets/photos/zastal_2013.jpg',
          shortTabLabel: '2013',
          yearLabel: '2013 · biurowiec Zastal',
          caption: 'Charakterystyczny budynek z logotypem ZASTAL przy ul. Sulechowskiej w północnej strefie przemysłowej.',
          author: 'Emptywords',
          license: 'CC BY-SA 3.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Zastal_siedziba.jpg',
        },
      ],
      archiveSearchUrl: 'https://fotopolska.eu/Zielona_Gora/b17458,Zastal.html',
      zbcArchiveUrl: 'https://zbc.uz.zgora.pl/',
      archiveNote:
        'Historyczne zdjęcia hal Beuchelt & Co. z przełomu XIX i XX w. znajdziesz w archiwum Fotopolska i ZBC — możesz też dodać własny skan do porównania.',
    },
    milestones: [
      {
        year: 1876,
        title: 'Założenie firmy Beuchelt & Co.',
        description: 'Start fabryki mostów i wagonów kolejowych w pobliżu dworca.',
      },
      {
        year: 1910,
        title: 'Budowa Mostu Grunwaldzkiego we Wrocławiu',
        description: 'Zielonogórscy konstruktorzy i robotnicy tworzą jedną z ikon inżynierii Śląska.',
      },
      {
        year: 1945,
        title: 'Powojenny Zastal',
        description: 'Uruchomienie produkcji wagonów kolejowych — symbol przemysłowej Zielonej Góry w PRL.',
      },
    ],
    fallbackGridPos: {x: 64, y: 15},
  },
  {
    id: 'palac-zatonie',
    catalogCode: 'KAT. ZG-15',
    pinNumber: '15',
    namePl: 'Pałac w Zatoniu (Księżnej Doroty)',
    nameHistoric: 'Schloss Günthersdorf (Zatonie)',
    placesQuery: 'Ruiny Pałacu w Zatoniu, Zielona Góra',
    fallbackPlacesQuery: 'Księżnej Doroty, Zatonie, Zielona Góra',
    yearBuilt: 1685,
    category: 'architektura',
    shortSubtitle: 'Książęca rezydencja w południowej Zielonej Górze (Nowe Miasto od 2015 r.)',
    formerRole: 'Barokowy dwór, przebudowany w 1842 r. na klasycystyczny pałac księżnej Doroty de Talleyrand-Périgord',
    currentRole: 'Zrewitalizowane w 2020 r. malownicze ruiny pałacu, oranżeria i 52-hektarowy park krajobrazowy',
    whatSurvived: 'Kompletne mury obwodowe z czterokolumnowym portykiem, herbem, oranżerią i historycznym parkiem',
    storyThen:
      'Wzniesiony w latach 1685–1689 barokowy dwór przeżył swój złoty wiek w latach 40. XIX w., gdy księżna Dorota de Talleyrand-Périgord nadała mu klasycystyczną formę i założyła słynny park krajobrazowy z oranżerią. Spalony przez żołnierzy Armii Czerwonej w 1945 r., przez dekady popadał w ruinę.',
    storyNow:
      'Po połączeniu miasta z gminą w 2015 r. Zatonie stało się południową dzielnicą Zielonej Góry. Dzięki kompleksowej rewitalizacji ukończonej w 2020 r. zabezpieczone ruiny z fontanną, kawiarnią w oranżerii i parkiem są dziś jedną z największych atrakcji miasta.',
    visual: {
      photos: [
        {
          src: '/src/assets/photos/zatonie_1860.jpg',
          shortTabLabel: 'ok. 1860',
          yearLabel: 'ok. 1860 · rys. A. Duncker',
          caption: 'Pałac w Zatoniu (Schloss Günthersdorf) w czasach świetności z oranżerią i ogrodem różanym.',
          author: 'Alexander Duncker (Sammlung Duncker)',
          license: 'Domena publiczna',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Schloss_Guenthersdorf_Sammlung_Duncker.jpg',
        },
        {
          src: '/src/assets/photos/zatonie_2006.jpg',
          shortTabLabel: '2006 (ruina)',
          yearLabel: '2006 · przed rewitalizacją',
          caption: 'Zarośnięte ruiny pałacu i pusta niecka fontanny przed renowacją (wrzesień 2006 r.).',
          author: 'Skarabeusz',
          license: 'CC BY-SA 3.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Zatonie_palac.jpg',
        },
        {
          src: '/src/assets/photos/zatonie_2023_ext.jpg',
          shortTabLabel: '2023 (fasada)',
          yearLabel: '2023 · po rewitalizacji',
          caption: 'To samo ujęcie fasady z portykiem i uruchomioną fontanną po rewitalizacji 2020 r.',
          author: 'Marek Mróz',
          license: 'CC BY-SA 4.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:2023-08_Zielona_G%C3%B3ra_-_Pa%C5%82ac_Zatonie_(23).jpg',
        },
        {
          src: '/src/assets/photos/zatonie_2023.jpg',
          shortTabLabel: '2023 (wnętrze)',
          yearLabel: '2023 · zabezpieczone mury',
          caption: 'Odnowione ceglane wnętrze zabezpieczonej trwałej ruiny pałacu (sierpień 2023 r.).',
          author: 'Marek Mróz',
          license: 'CC BY-SA 4.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:2023-08_Zielona_G%C3%B3ra_-_Pa%C5%82ac_Zatonie_(10).jpg',
        },
      ],
      archiveSearchUrl: 'https://fotopolska.eu/Zielona_Gora/b17496,Palac_Zatonie.html',
      zbcArchiveUrl: 'https://zbc.uz.zgora.pl/',
    },
    milestones: [
      {
        year: 1685,
        title: 'Budowa barokowego dworu',
        description: 'Baltazar von Unruh wznosi w Zatoniu (Günthersdorf) rodową rezydencję.',
      },
      {
        year: 1842,
        title: 'Przebudowa księżnej Doroty',
        description: 'Księżna Dorota de Talleyrand-Périgord przekształca dwór w klasycystyczny pałac z oranżerią i parkiem.',
      },
      {
        year: 1945,
        title: 'Spalenie pałacu',
        description: 'Pożar pod koniec wojny obraca wnętrza w ruinę — zachowują się ceglane mury i portyk.',
      },
      {
        year: 2015,
        title: 'Zatonie w granicach Zielonej Góry i rewitalizacja',
        description: 'Włączenie do miasta (2015) otwiera drogę do wielkiej rewitalizacji parku i ruin (2020).',
      },
    ],
    fallbackGridPos: {x: 66, y: 90},
  },
];

export const PLACE_NAME_GLOSSARY: PlaceNameEntry[] = [
  {
    id: 'gn-1',
    historicName: 'Grünberg in Schlesien',
    polishName: 'Zielona Góra',
    kind: 'plac-zabytek',
    changeYear: 1945,
    note: 'Dosłowne tłumaczenie nazwy od zielonych, pokrytych winnicami wzgórz (w dawnych kronikach łacińskich także Thalloris).',
  },
  {
    id: 'gn-2',
    historicName: 'Ring & Rathaus',
    polishName: 'Stary Rynek i Ratusz',
    kind: 'plac-zabytek',
    changeYear: 1945,
    note: 'Główny plac lokacyjny z 1323 roku z gotycko-klasycystycznym ratuszem pośrodku.',
    linkedLandmarkId: 'stary-rynek',
  },
  {
    id: 'gn-3',
    historicName: 'Hungerturm',
    polishName: 'Wieża Łazienna (Głodowa)',
    kind: 'plac-zabytek',
    changeYear: 1945,
    note: 'Dawna baszta obronna przy Bramie Łaziennej; niemiecka nazwa pochodziła od funkcji lochu więziennego.',
    linkedLandmarkId: 'wieza-lazienna',
  },
  {
    id: 'gn-4',
    historicName: 'Weinbergshaus (Grempler)',
    polishName: 'Domek Winiarski / Palmiarnia',
    kind: 'plac-zabytek',
    changeYear: 1945,
    note: 'Ceglany domek z 1818 r. na Winnym Wzgórzu, otoczony dziś szklaną konstrukcją Palmiarni.',
    linkedLandmarkId: 'palmiarnia',
  },
  {
    id: 'gn-5',
    historicName: 'Stadtpfarrkirche St. Hedwig',
    polishName: 'Konkatedra św. Jadwigi Śląskiej',
    kind: 'plac-zabytek',
    changeYear: 1945,
    note: 'Najstarszy kościół w mieście (1294 r.), od 1992 r. konkatedra diecezji.',
    linkedLandmarkId: 'konkatedra',
  },
  {
    id: 'gn-6',
    historicName: 'Zum Garten Christi',
    polishName: 'Kościół Matki Bożej Częstochowskiej',
    kind: 'plac-zabytek',
    changeYear: 1945,
    note: 'Szachulcowy kościół ewangelicki z 1746 r., po wojnie świątynia katolicka.',
    linkedLandmarkId: 'kosciol-mb-czestochowskiej',
  },
  {
    id: 'gn-7',
    historicName: 'Kreishaus Grünberg',
    polishName: 'Muzeum Ziemi Lubuskiej',
    kind: 'przemysl-kultura',
    changeYear: 1945,
    note: 'Dawne Starostwo Powiatowe z 1890 r. przy al. Niepodległości 15, dziś siedziba Muzeum Wina.',
    linkedLandmarkId: 'muzeum-ziemi-lubuskiej',
  },
  {
    id: 'gn-8',
    historicName: 'Gewerbevereinshaus',
    polishName: 'Filharmonia Zielonogórska',
    kind: 'przemysl-kultura',
    changeYear: 1945,
    note: 'Dawny Dom Towarzystwa Rzemieślniczego z 1900 r., od 1956 r. siedziba orkiestry symfonicznej.',
    linkedLandmarkId: 'filharmonia',
  },
  {
    id: 'gn-9',
    historicName: 'Erlöserkirche',
    polishName: 'Kościół Najświętszego Zbawiciela',
    kind: 'plac-zabytek',
    changeYear: 1945,
    note: 'Monumentalna świątynia z 1917 r. wyznaczająca zachodni kraniec al. Niepodległości.',
    linkedLandmarkId: 'kosciol-zbawiciela',
  },
  {
    id: 'gn-10',
    historicName: 'Bismarckturm (Meiseberg)',
    polishName: 'Wieża Braniborska',
    kind: 'plac-zabytek',
    changeYear: 1945,
    note: 'XIX-wieczna wieża widokowa i winiarnia (1860 r.) na Wzgórzu Braniborskim, dziś obserwatorium.',
    linkedLandmarkId: 'wieza-braniborska',
  },
  {
    id: 'gn-11',
    historicName: 'Schloss Günthersdorf',
    polishName: 'Pałac w Zatoniu',
    kind: 'plac-zabytek',
    changeYear: 1945,
    note: 'Klasycystyczna rezydencja księżnej Doroty z 1842 r.; od 2015 r. w granicach Zielonej Góry.',
    linkedLandmarkId: 'palac-zatonie',
  },
  {
    id: 'gn-12',
    historicName: 'Stadttheater Grünberg',
    polishName: 'Teatr Lubuski im. L. Kruczkowskiego',
    kind: 'przemysl-kultura',
    changeYear: 1945,
    note: 'Modernistyczny budynek teatralny z 1931 roku przy dzisiejszej al. Niepodległości.',
    linkedLandmarkId: 'teatr-lubuski',
  },
  {
    id: 'gn-13',
    historicName: 'Bahnhof Grünberg',
    polishName: 'Dworzec Zielona Góra Główna',
    kind: 'przemysl-kultura',
    changeYear: 1945,
    note: 'Stacja otwarta w 1871 r., kluczowa dla eksportu wina i rozwoju fabryk.',
    linkedLandmarkId: 'dworzec',
  },
  {
    id: 'gn-14',
    historicName: 'Beuchelt & Co.',
    polishName: 'Zastal (Fabryka Wagonów)',
    kind: 'przemysl-kultura',
    changeYear: 1945,
    note: 'Założona w 1876 r. słynna fabryka mostów i wagonów kolejowych, znacjonalizowana po wojnie jako Zastal.',
    linkedLandmarkId: 'zastal',
  },
  {
    id: 'gn-15',
    historicName: 'Englische Wollwaren-Manufaktur (DWM)',
    polishName: 'Polska Wełna (dziś Focus Mall)',
    kind: 'przemysl-kultura',
    changeYear: 1945,
    note: 'Wielkie zakłady włókiennicze przy ul. Wrocławskiej, przekształcone współcześnie w galerię handlową.',
    linkedLandmarkId: 'polska-welna',
  },
  {
    id: 'gn-16',
    historicName: 'Obertorstraße',
    polishName: 'ul. Kupiecka',
    kind: 'ulica',
    changeYear: 1945,
    note: 'Dawna ulica Bramy Górnej — dziś część reprezentacyjnego deptaka staromiejskiego.',
  },
  {
    id: 'gn-17',
    historicName: 'Niedertorstraße',
    polishName: 'ul. Stefana Żeromskiego',
    kind: 'ulica',
    changeYear: 1945,
    note: 'Dawna ulica Bramy Dolnej — główna oś spacerowa Zielonej Góry łącząca Stary Rynek z al. Niepodległości.',
  },
  {
    id: 'gn-18',
    historicName: 'Bahnhofstraße',
    polishName: 'ul. Bohaterów Westerplatte',
    kind: 'ulica',
    changeYear: 1945,
    note: 'Reprezentacyjna arteria wytyczona w XIX wieku, łącząca śródmieście z dworcem kolejowym z 1871 r.',
  },
];

export function getEpochForYear(year: number): HistoricalEpoch {
  for (let i = HISTORICAL_EPOCHS.length - 1; i >= 0; i--) {
    if (year >= HISTORICAL_EPOCHS[i].year) {
      return HISTORICAL_EPOCHS[i];
    }
  }
  return HISTORICAL_EPOCHS[0];
}

export function getLandmarkDisplayName(landmark: HistoricalLandmark, year: number): string {
  return year < 1945 ? landmark.nameHistoric : landmark.namePl;
}
