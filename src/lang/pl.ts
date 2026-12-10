/** Polish: every sentence of words.ts, plus the few labels the child's screen and the tour show. */
import type { BaseId } from '../words';

export const lines: Record<BaseId, string> = {
  welcome: 'Cześć! To są twoje kamyki. Zagramy?',

  'start.line': 'W rzędzie każdy kolor jest jeden raz. Jednego brakuje. Którego?',
  'start.square': 'W każdym rzędzie i w każdej wieży każdy kolor jest jeden raz.',
  'start.rooms4': 'Teraz są też pokoje. W każdym pokoju każdy kolor też jest jeden raz.',
  'start.rooms6': 'Sześć kolorów, sześć pokoi.',
  'start.garden': 'Duży ogród. Dziewięć kolorów, dziewięć pokoi, po dziewięć kamyków każdego koloru.',
  'start.other.1': 'Oto nowy ogród.',
  'start.other.2': 'Jeszcze jeden ogród.',
  'start.other.3': 'Popatrz, nowy ogród.',

  'how.pick': 'Najpierw weź kamyk z dołu.',
  'how.put': 'Teraz połóż go w dołku.',

  'idea.room': 'Popatrz na ten pokój. Gdzie można położyć ten kamyk? Został dla niego tylko jeden dołek.',
  'idea.row': 'Popatrz na ten rząd. Gdzie można położyć ten kamyk? Został dla niego tylko jeden dołek.',
  'idea.tower': 'Popatrz na tę wieżę. Gdzie można położyć ten kamyk? Został dla niego tylko jeden dołek.',
  'idea.well': 'Popatrz na ten dołek. W jego rzędzie, wieży i pokoju są wszystkie kolory oprócz jednego.',

  'praise.missing.1': 'Udało ci się znaleźć, kogo brakowało.',
  'praise.missing.2': 'Tak. Właśnie tego brakowało.',
  'praise.room.1': 'Cały pokój sprawdzony.',
  'praise.room.2': 'W pokoju było tylko jedno miejsce. Udało ci się je znaleźć.',
  'praise.line.1': 'Cała linia sprawdzona.',
  'praise.line.2': 'Zostało tylko jedno miejsce. I to jest właśnie ono.',
  'praise.well.1': 'Do tego dołka pasował tylko jeden kolor.',
  'praise.well.2': 'Rząd, wieża i pokój: wszystko sprawdzone.',

  'no.row': 'Popatrz. Ten kolor już mieszka w tym rzędzie.',
  'no.tower': 'Popatrz. Ten kolor już mieszka w tej wieży.',
  'no.room': 'Popatrz. Ten kolor już mieszka w tym pokoju.',
  'no.other': 'Pasowałby tu, ale ten dołek jest potrzebny innemu kolorowi. Popatrz jeszcze raz.',

  'look.row': 'Popatrz na ten rząd.',
  'look.tower': 'Popatrz na tę wieżę.',
  'look.room': 'Popatrz na ten pokój.',
  'look.line': 'Popatrz na kamyki w kupkach na dole, jeden po drugim. Którego z nich brakuje w ogrodzie?',

  'done.1': 'Ogród jest pełny!',
  'done.2': 'Gotowe. Każdy kamyk jest w domu.',
  'quick.1': 'Tak!',
  'quick.2': 'Dobrze!',
  'quick.3': 'Udało się!',
  'again.slip': 'Zróbmy jeszcze jeden taki.',
  'again.one': 'Bez pomyłek! Jeszcze jeden taki i przejdziesz na następny kamień.',
  'again.two': 'Bez pomyłek! Jeszcze dwa i przejdziesz na następny kamień.',
  'again.more': 'Bez pomyłek! Jeszcze kilka i przejdziesz na następny kamień.',
  stone: 'Udało ci się przejść na następny kamień! Popatrz, ile drogi już za tobą.',
  'last.stone': 'Ostatni kamień na ścieżce! To prawdziwe sudoku i rozwiązujesz je samodzielnie. Możemy grać w prawdziwe sudoku, jak długo zechcesz.',
  chapter: 'Czeka na nas nowy ogród. Ale najpierw trochę magii kamyków.',
  magic: 'Magia! Te dwa kolory wszędzie zamieniają się miejscami. Czy ogród dalej jest dobry? Tak, jest!',
  'look-back': 'Pamiętasz? Twój pierwszy ogród. Trzy kamyki. A popatrz, gdzie jesteś teraz!',
  'old-game': 'Zagrajmy w starą grę, tak dla zabawy.',
  'back-on-track': 'Dobrze. A teraz wracamy do nowej.',
  'pace.ask': 'Czy moje tempo ci pasuje? Czy prowadzę cię za szybko? A może za wolno? Dotknij żółwia, żeby iść wolniej, zająca, żeby iść szybciej, albo ptaszka, jeśli jest w sam raz.',
  'pace.slower': 'To będziemy iść wolniej. Każdy ogród zostanie z nami trochę dłużej.',
  'pace.faster': 'To będziemy iść trochę szybciej.',
  'pace.right': 'Dobrze. Idziemy dalej tak samo.',
  'slow.down': 'Starasz się wypełnić ogród jak najszybciej. Popatrz: w klasie jest dużo dzieci i nauczyciel musi poświęcić trochę uwagi każdemu dziecku. Nawet twoi rodzice mają dużo do zrobienia i nie mogą być z tobą cały czas. A ja mam całą cierpliwość świata. Wcale cię nie oceniam, a już na pewno nie za szybkość. Nie spiesz się. Nazywaj kamyki ich kolorami. Staraj się zawsze spojrzeć jeszcze raz.',
  'slow.short': 'Nie spiesz się. Spójrz jeszcze raz.',
  'term.hidden': 'Miłośnicy sudoku mówią na to „ukryta jedynka”.',
  'term.naked': 'Miłośnicy sudoku mówią na to „naga jedynka”.',

  'who.ask': 'Kto dziś gra? Znajdź siebie i dotknij.',
  'met.before': 'Chyba już się znamy. Gramy dalej od miejsca, gdzie była przerwa.',
  'remember.ask': 'Czy mogę cię zapamiętać? Zachowam twoje imię, powiedziane twoim głosem, a jeśli chcesz, także zdjęcie. Dotknij „tak” albo „nie”.',
  'remember.no': 'To niczego nie zobaczę, niczego nie usłyszę i niczego nie zapamiętam. Następnym razem znowu zapytam, jak masz na imię, a ty nie musisz odpowiadać.',
  'name.ask': 'To powiedz mi, jak masz na imię. Mów, kiedy kamyk świeci.',
  'name.check': 'Czy tak masz na imię? Dotknij „tak” albo „nie”.',
  'name.again': 'Spróbujmy jeszcze raz. Powiedz mi, jak masz na imię.',
  'name.nomic': 'Tutaj moje uszy nie działają.',
  'picture.ask': 'Czy zrobić ci zdjęcie, żeby następnym razem łatwo było ci siebie znaleźć? Dotknij „tak” albo „nie”.',
  'picture.smile': 'Spójrz w kamerę. Trzy, dwa, jeden.',
  'picture.check': 'Podoba ci się to zdjęcie? Dotknij „tak” albo „nie”.',
  'pebble.ask': 'W takim razie wybierz swój własny kamyk. Będzie twoim znakiem.',
  'greet.morning': 'Dzień dobry!',
  'greet.afternoon': 'Dzień dobry!',
  'greet.evening': 'Dobry wieczór!',
  'greet.hello': 'Cześć!',
  'name.remind': 'Przypomnisz mi, jak masz na imię? Znajdź siebie i dotknij.',
  'back.again': 'O, jesteś. Gramy dalej.',
  'guest.on': 'Grajmy dalej w ogrodzie, który tu jest.',
  'guest.warn': 'Grasz jako gość, więc nie zachowuję twojego ogrodu. Jeśli chcesz, mogę cię teraz zapamiętać: dotknij plusa. Albo dotknij gościa i graj dalej. Kiedy odejdziesz, ten ogród zostanie zapomniany.',
  'nice.meet': 'Miło cię poznać!',

  'tour.intro': 'To jest spacer po całym ogrodzie. Potrwa mniej więcej cztery minuty. Po prostu patrz.',
  'tour.missing': 'Najpierw: kogo brakuje? W linii każdy kolor mieszka tylko raz, więc ostatni pusty dołek jest łatwy. Miłośnicy sudoku mówią na to „full house”.',
  'tour.square': 'Potem rzędy i wieże naraz. Czasem kolor ma w rzędzie tylko jedno wolne miejsce. To jest „ukryta jedynka”.',
  'tour.rooms': 'Potem pokoje. Jeden kolor, jeden pokój i tylko jeden wolny dołek dla niego: ukryta jedynka w pokoju.',
  'tour.naked': 'Potem najtrudniejszy pomysł: dołek, w którego rzędzie, wieży i pokoju są już wszystkie kolory oprócz jednego. To jest „naga jedynka”.',
  'tour.garden': 'A na końcu prawdziwe sudoku: dziewięć kolorów, dziewięć pokoi, osiemdziesiąt jeden kamyków.',
  'tour.magic': 'Magia kamyków: zamień wszędzie dwa kolory miejscami, a ogród dalej jest dobry. Matematycy nazywają taką zmianę symetrią.',
  'tour.rules': 'Pod tym wszystkim są tylko cztery zasady: w każdym dołku jest jeden kamyk, a każdy kolor mieszka tylko raz w każdym rzędzie, w każdej wieży i w każdym pokoju.',
  'tour.csp': 'Łamigłówka zbudowana z takich zasad to problem spełniania ograniczeń. Komputer może zamienić duży ogród w siedemset dwadzieścia dziewięć pytań „tak czy nie” i dać je solverowi SAT.',
  'tour.count': 'Felgenhauer i Jarvis policzyli wszystkie pełne duże ogrody: jest ich prawie siedem tysięcy miliardów miliardów. Potem Russell i Jarvis odkryli, że jeśli pominąć symetrie, zostaje około pięciu i pół miliarda naprawdę różnych.',
  'tour.end': 'To był spacer po ogrodzie. Teraz wiesz już trochę o wzorach, zasadach, symetrii i liczeniu. Zagramy?',

  next: 'Dotknij dużego kamyka, kiedy zechcesz iść dalej.',
  sleepy: 'Kamyki są już śpiące. Zagramy znowu jutro.',
  'sleepy.later': 'Kamyki chcą teraz odpocząć. Możemy zagrać jeszcze później.',
  'rest.over': 'Kamyki już odpoczęły. Zagramy?',
  'rest.ask': 'Jeśli twoi dorośli się zgodzą.',
};

/** The five chapters, in order (source: 'Who is missing?', 'Little squares', 'Four rooms', 'Six rooms', 'The big garden'). */
export const chapters = ['Kogo brakuje?', 'Małe kwadraty', 'Cztery pokoje', 'Sześć pokoi', 'Duży ogród'];

/** The tour's eleven titles, in order. */
export const tourTitles = [
  'Spacer po ogrodzie',
  'Tu poznasz: kogo brakuje (full house)',
  'Tu poznasz: rzędy i wieże, ukryta jedynka',
  'Tu poznasz: pokoje, ukryta jedynka w pokoju',
  'Tu poznasz: naga jedynka',
  'Tu poznasz: prawdziwe sudoku',
  'Tu poznasz: symetria',
  'Pod maską: cztery zasady',
  'Pod maską: ograniczenia i SAT',
  'Liczymy wszystkie ogrody',
  'A teraz: graj!',
];

/** The tour's three figures: the four rules, constraints/SAT, the count. \n separates lines. */
export const tourFigures = {
  rules: 'jeden kamyk w dołku · każdy kolor raz w rzędzie · w wieży · w pokoju',
  csp: '81 dołków × 9 kolorów = 729 pytań „tak czy nie”\n4 zasady × 81 = 324 ograniczenia, każde spełnione dokładnie raz',
  count: '6 670 903 752 021 072 936 960 pełnych ogrodów (Felgenhauer i Jarvis, 2005)\n5 472 730 538 zasadniczo różnych (Russell i Jarvis, 2006)',
};
