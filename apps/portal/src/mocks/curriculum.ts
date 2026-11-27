import type { EventPageDetails } from '@events/contract/event-page';

type Curriculum = NonNullable<EventPageDetails['curriculum']>;

/** Prototype: Powiązanie z podstawą programową of every sample school event, keyed by event id; only MSW knows it. */
export const SAMPLE_CURRICULUM: Readonly<Record<string, Curriculum>> = {
  'wro-school-concert': {
    area: 'Muzyka',
    grades: 'Przedszkole, klasy 1–6',
    description: 'Słuchanie muzyki, rozpoznawanie instrumentów, elementy muzyki: tempo, dynamika, rytm.',
  },
  'krk-school-history': {
    area: 'Historia, WOS',
    grades: 'Klasy 4–8, szkoły ponadpodstawowe',
    description: 'Dzieje Żydów w Polsce, wielokulturowość dawnej Rzeczypospolitej, dziedzictwo kulturowe miasta.',
  },
  'wro-school-museum': {
    area: 'Plastyka, historia',
    grades: 'Klasy 4–8',
    description: 'Sztuka średniowiecza: rzeźba, malarstwo tablicowe, opis i analiza dzieła sztuki.',
  },
  'wro-school-science': {
    area: 'Przyroda',
    grades: 'Klasy 4–6',
    description: 'Właściwości substancji, zjawiska elektryczne i magnetyczne, prowadzenie obserwacji i doświadczeń.',
  },
  'wro-school-ceramics': {
    area: 'Edukacja plastyczna i techniczna',
    grades: 'Klasy 1–6',
    description: 'Wypowiedź plastyczna w formie przestrzennej, praca z gliną, bezpieczne posługiwanie się narzędziami.',
  },
  'wro-school-organ': {
    area: 'Muzyka, fizyka',
    grades: 'Klasy 4–8',
    description: 'Budowa i brzmienie instrumentów, powstawanie dźwięku, wysokość i barwa dźwięku.',
  },
  'wro-school-walk': {
    area: 'Historia, geografia',
    grades: 'Klasy 1–8',
    description: 'Mała ojczyzna, zabytki i dzieje Wrocławia, orientacja w terenie z planem miasta.',
  },
  'gdn-school-port': {
    area: 'Geografia, historia',
    grades: 'Klasy 7–8, szkoły ponadpodstawowe',
    description: 'Transport morski i gospodarka morska Polski, dzieje Gdańska jako miasta portowego.',
  },
  'poz-school-photo': {
    area: 'Plastyka, informatyka',
    grades: 'Klasy 7–8',
    description: 'Kompozycja i światło w fotografii, obróbka zdjęć cyfrowych, prawa autorskie do obrazów.',
  },
  'wro-school-theatre': {
    area: 'Wychowanie przedszkolne',
    grades: 'Przedszkole',
    description: 'Słuchanie i rozumienie opowieści, rozwijanie mowy, udział w formach teatralnych.',
  },
  'wro-school-botany': {
    area: 'Przyroda, biologia',
    grades: 'Przedszkole, klasy 1–6',
    description: 'Rośliny i zwierzęta nad rzeką, rozpoznawanie gatunków, obserwacje przyrodnicze w terenie.',
  },
  'krk-school-maths': {
    area: 'Edukacja matematyczna',
    grades: 'Klasy 1–6',
    description: 'Liczenie, dodawanie i odejmowanie w grze, strategia i rozumowanie, prawdopodobieństwo w rzucie kostką.',
  },
  'gdn-school-physics': {
    area: 'Fizyka',
    grades: 'Klasy 7–8, szkoły ponadpodstawowe',
    description: 'Ruch falowy, fale mechaniczne i dźwiękowe, częstotliwość i amplituda.',
  },
  'gdn-school-film': {
    area: 'Historia, WOS',
    grades: 'Szkoły ponadpodstawowe',
    description: 'Gdańsk w XX wieku: Wolne Miasto, wybuch II wojny światowej, Sierpień 1980 i Solidarność.',
  },
  'wro-school-sports': {
    area: 'Wychowanie fizyczne',
    grades: 'Klasy 1–8',
    description: 'Gry zespołowe, zasady fair play, aktywność fizyczna dla zdrowia.',
  },
  'wro-school-coding': {
    area: 'Informatyka, matematyka',
    grades: 'Klasy 4–8, szkoły ponadpodstawowe',
    description: 'Algorytmy i programowanie, sterowanie robotem, rozwiązywanie problemów krok po kroku.',
  },
  'poz-school-writing': {
    area: 'Język polski',
    grades: 'Klasy 7–8, szkoły ponadpodstawowe',
    description: 'Tworzenie wypowiedzi pisemnych, środki stylistyczne, praca z tekstem poetyckim.',
  },
  'wro-school-chemistry': {
    area: 'Chemia',
    grades: 'Klasy 7–8, szkoły ponadpodstawowe',
    description: 'Reakcje chemiczne i ich objawy, bezpieczna praca z odczynnikami, wskaźniki kwasowo-zasadowe.',
  },
  'krk-school-english': {
    area: 'Język angielski, historia',
    grades: 'Klasy 4–8',
    description: 'Słownictwo z zakresu miasta i zabytków, rozumienie ze słuchu, krótkie wypowiedzi ustne.',
  },
  'wro-school-astronomy': {
    area: 'Edukacja przyrodnicza',
    grades: 'Przedszkole, klasy 1–3',
    description: 'Słońce, Księżyc i gwiazdy, następstwo dnia i nocy, pory roku.',
  },
  'krk-school-legends': {
    area: 'Edukacja polonistyczna',
    grades: 'Przedszkole, klasy 1–3',
    description: 'Legendy polskie, słuchanie i opowiadanie, rozpoznawanie bohaterów i wydarzeń.',
  },
  'wro-school-choir': {
    area: 'Muzyka',
    grades: 'Klasy 4–8',
    description: 'Śpiew zespołowy, emisja głosu, wykonywanie pieśni wielogłosowych.',
  },
  'gdn-school-amber': {
    area: 'Geografia, chemia',
    grades: 'Klasy 4–8',
    description: 'Powstawanie bursztynu, zasoby naturalne wybrzeża Bałtyku, właściwości substancji organicznych.',
  },
  'wro-school-bridges': {
    area: 'Edukacja techniczna, geografia',
    grades: 'Klasy 1–6',
    description: 'Konstrukcje i ich wytrzymałość, rzeki i wyspy miasta, orientacja w terenie.',
  },
  'poz-school-comics': {
    area: 'Plastyka, język polski',
    grades: 'Klasy 4–8',
    description: 'Opowiadanie historii obrazem, kompozycja kadru, tworzenie dialogów.',
  },
  'krk-school-debate': {
    area: 'WOS, język polski',
    grades: 'Szkoły ponadpodstawowe',
    description: 'Argumentacja i retoryka, zasady dyskusji, formułowanie i obrona stanowiska.',
  },
  'wro-school-recycling': {
    area: 'Edukacja przyrodnicza i techniczna',
    grades: 'Klasy 1–6',
    description: 'Ochrona środowiska, segregacja odpadów, ponowne wykorzystanie materiałów.',
  },
  'gdn-school-sea': {
    area: 'Biologia, geografia',
    grades: 'Klasy 4–8, szkoły ponadpodstawowe',
    description: 'Ekosystem Morza Bałtyckiego, organizmy morskie, zagrożenia i ochrona przyrody.',
  },
  'poz-school-poetry': {
    area: 'Język polski',
    grades: 'Klasy 7–8, szkoły ponadpodstawowe',
    description: 'Interpretacja głosowa tekstu, rytm i rym, publiczne wystąpienie.',
  },
  'wro-school-zoo': {
    area: 'Edukacja przyrodnicza',
    grades: 'Przedszkole, klasy 1–3',
    description: 'Zwierzęta z różnych stron świata, ich wygląd, środowisko życia i potrzeby.',
  },
  'krk-school-concert': {
    area: 'Muzyka',
    grades: 'Klasy 4–8',
    description: 'Słuchanie muzyki na żywo, formy muzyczne, kultura zachowania na koncercie.',
  },
  'kob-school-farm': {
    area: 'Edukacja przyrodnicza',
    grades: 'Przedszkole, klasy 1–3',
    description: 'Poznawanie zwierząt i roślin w gospodarstwie, zmiany w przyrodzie w różnych porach roku.',
  },
  'dlu-school-forest': {
    area: 'Przyroda, biologia',
    grades: 'Klasy 1–6',
    description: 'Las jako ekosystem, rozpoznawanie drzew i krzewów, ochrona przyrody.',
  },
  'sob-school-sleza': {
    area: 'Historia, geografia',
    grades: 'Klasy 4–8, szkoły ponadpodstawowe',
    description: 'Pradzieje Śląska, kult słowiański na Ślęży, rzeźba terenu i skały.',
  },
  'sie-school-energy': {
    area: 'Fizyka, technika',
    grades: 'Klasy 7–8, szkoły ponadpodstawowe',
    description: 'Wytwarzanie i przesyłanie energii elektrycznej, źródła energii, oszczędzanie energii.',
  },
};

/** Half of the sample school events suit groups with special needs. */
export const SAMPLE_SPECIAL_NEEDS: ReadonlySet<string> = new Set([
  'wro-school-concert',
  'wro-school-museum',
  'wro-school-ceramics',
  'wro-school-organ',
  'wro-school-theatre',
  'wro-school-botany',
  'krk-school-maths',
  'gdn-school-film',
  'wro-school-sports',
  'wro-school-astronomy',
  'krk-school-legends',
  'wro-school-choir',
  'poz-school-comics',
  'wro-school-recycling',
  'wro-school-zoo',
  'krk-school-concert',
  'kob-school-farm',
  'dlu-school-forest',
]);
