/**
 * words.ts
 *
 * Everything the child hears, as a fixed catalogue of sentences in English
 * and Russian. Fixed on purpose: every sentence can be recorded once by a
 * real voice (see the studio). The vanilla narrative never names a colour:
 * the pebble that matters glows, and that says which colour better than a
 * word can. The enriched narrative names them: a sentence may hold a colour
 * slot, {pebble} (or {Pebble} at the start of a sentence; {pebbles} for
 * several), filled with "the yellow pebble" in the sentence's language; such
 * a sentence is recorded whole, once for every colour.
 *
 * One plain fact a sentence, said slowly. The praise names what the child
 * did (looked at the whole room), never what the child is (clever).
 * Russian lines avoid gendered past-tense verbs, so they fit every child
 * and any speaker; so do the French, Polish and Spanish ones (lang/).
 *
 * Two narratives share one game. The vanilla one is the text below. The
 * enriched one (built with `--mode enriched`) replaces any sentence its
 * script gives a new text for, RECORDING_SCRIPT_text_versions_and_enrichment.md,
 * read by `npm run enriched` into narrative/enriched.json; every other
 * sentence stays as it is.
 */
import enrichedTexts from './narrative/enriched.json';
import { type PaletteName, palette } from './palette';
import * as es from './lang/es';
import * as fr from './lang/fr';
import * as pl from './lang/pl';
import * as zh from './lang/zh';

export type Lang = 'en' | 'ru' | 'fr' | 'pl' | 'es' | 'zh';

export const LANGS: { code: Lang; name: string; speech: string }[] = [
  { code: 'en', name: 'English', speech: 'en-GB' },
  { code: 'ru', name: 'Русский', speech: 'ru-RU' },
  { code: 'fr', name: 'Français', speech: 'fr-FR' },
  { code: 'pl', name: 'Polski', speech: 'pl-PL' },
  { code: 'es', name: 'Español', speech: 'es-ES' },
  { code: 'zh', name: '中文', speech: 'zh-CN' },
];

export type Narrative = 'vanilla' | 'enriched';
export const NARRATIVE: Narrative = import.meta.env?.MODE === 'enriched' ? 'enriched' : 'vanilla';

export interface Line {
  en: string;
  ru: string;
  /** When the child hears it: for whoever records it. */
  when: string;
}

export const LINES = {
  welcome: { when: 'The very first screen, after Play.', en: 'Hello! These are your pebbles. Shall we play?', ru: 'Привет! Это твои камешки. Поиграем?' },

  'start.line': { when: 'First puzzle of chapter 1: a line of pebbles.', en: 'Every colour once in the line. One is missing. Which one?', ru: 'В ряду каждый цвет по одному разу. Одного не хватает. Какого?' },
  'start.square': { when: 'First puzzle of chapter 2: a small square.', en: 'Every row and every tower holds each colour once.', ru: 'В каждом ряду и в каждой башне каждый цвет по одному разу.' },
  'start.rooms4': { when: 'The bed of four (a single room), and again the first 4×4 garden: rooms appear.', en: 'Now there are rooms. Every room holds each colour once, too.', ru: 'Теперь есть комнаты. В каждой комнате тоже каждый цвет по разу.' },
  'start.rooms6': { when: 'First puzzle of chapter 4.', en: 'Six colours, six rooms.', ru: 'Шесть цветов, шесть комнат.' },
  'start.garden': { when: 'First puzzle of chapter 5: the full 9×9.', en: 'The big garden. Nine colours, nine rooms, nine of each pebble.', ru: 'Большой сад. Девять цветов, девять комнат, по девять камешков.' },
  'start.other.1': { when: 'Any later puzzle.', en: 'Here is a new one.', ru: 'Вот новый.' },
  'start.other.2': { when: 'Any later puzzle.', en: 'Another garden.', ru: 'Ещё один сад.' },
  'start.other.3': { when: 'Any later puzzle.', en: 'Look, a new one.', ru: 'Смотри, новый.' },

  'how.pick': { when: 'The child tapped a well with no pebble in hand.', en: 'First pick a pebble from the bottom.', ru: 'Сначала возьми камешек снизу.' },
  'how.put': { when: 'The first pebble picked up in a session.', en: 'Now put it into a well.', ru: 'Теперь положи его в ямку.' },

  'idea.room': { when: 'A new idea: one colour, one room. The room and the pile glow.', en: 'Look at this room. Where can this pebble go? Only one well is left for it.', ru: 'Посмотри на эту комнату. Куда можно положить этот камешек? Для него осталась только одна ямка.' },
  'idea.row': { when: 'A new idea: one colour, one row.', en: 'Look at this row. Where can this pebble go? Only one well is left for it.', ru: 'Посмотри на этот ряд. Куда можно положить этот камешек? Для него осталась только одна ямка.' },
  'idea.tower': { when: 'A new idea: one colour, one tower (column).', en: 'Look at this tower. Where can this pebble go? Only one well is left for it.', ru: 'Посмотри на эту башню. Куда можно положить этот камешек? Для него осталась только одна ямка.' },
  'idea.well': { when: 'A new idea: one well sees every colour but one.', en: 'Look at this well. Its row, its tower and its room have every colour but one.', ru: 'Посмотри на эту ямку. В её ряду, башне и комнате есть все цвета, кроме одного.' },

  'praise.missing.1': { when: 'Right pebble, the last one of a row, tower or room.', en: 'You found who was missing.', ru: 'Вот кого не хватало.' },
  'praise.missing.2': { when: 'Same.', en: 'Yes. That one was missing.', ru: 'Да. Этого и не хватало.' },
  'praise.room.1': { when: 'Right pebble, found by asking a room.', en: 'You looked at the whole room.', ru: 'Вся комната проверена.' },
  'praise.room.2': { when: 'Same.', en: 'Only one place in the room. You found it.', ru: 'В комнате было только одно место. Вот оно.' },
  'praise.line.1': { when: 'Right pebble, found by asking a row or tower.', en: 'You checked the whole line.', ru: 'Весь ряд проверен.' },
  'praise.line.2': { when: 'Same.', en: 'Only one place left. You found it.', ru: 'Осталось только одно место. Вот оно.' },
  'praise.well.1': { when: 'Right pebble, the well could take only one colour.', en: 'That well could take only one colour.', ru: 'Этой ямке подходил только один цвет.' },
  'praise.well.2': { when: 'Same.', en: 'You looked at row, tower and room.', ru: 'И ряд, и башня, и комната проверены.' },

  'no.row': { when: 'Wrong pebble: the same colour is already in the row. That pebble glows.', en: 'Look. This colour already lives in this row.', ru: 'Смотри. Этот цвет уже живёт в этом ряду.' },
  'no.tower': { when: 'Wrong pebble: the same colour is already in the tower.', en: 'Look. This colour already lives in this tower.', ru: 'Смотри. Этот цвет уже живёт в этой башне.' },
  'no.room': { when: 'Wrong pebble: the same colour is already in the room.', en: 'Look. This colour already lives in this room.', ru: 'Смотри. Этот цвет уже живёт в этой комнате.' },
  'no.other': { when: 'Wrong pebble that breaks no rule yet, but another colour must go there.', en: 'It could fit, but another colour needs this well. Look again.', ru: 'Он бы поместился, но эта ямка нужна другому цвету. Посмотри ещё.' },

  'look.row': { when: 'The child is stuck: a row glows.', en: 'Look at this row.', ru: 'Посмотри на этот ряд.' },
  'look.tower': { when: 'The child is stuck: a tower glows.', en: 'Look at this tower.', ru: 'Посмотри на эту башню.' },
  'look.room': { when: 'The child is stuck: a room glows.', en: 'Look at this room.', ru: 'Посмотри на эту комнату.' },
  'look.line': { when: 'The child is stuck on a line: the piles at the bottom glow.', en: 'Look at the pebbles in the piles at the bottom, one by one. Which of them is missing in the garden?', ru: 'Посмотри на камешки внизу, по одному. Какого из них не хватает в саду?' },

  'done.1': { when: 'The garden is full.', en: 'The garden is full!', ru: 'Сад полон!' },
  'done.2': { when: 'Same.', en: 'All done. Every pebble is home.', ru: 'Готово. Все камешки дома.' },
  'quick.1': { when: 'The garden is full, and the child went on quickly twice in a row: a short word instead of the praise.', en: 'Yes!', ru: 'Да!' },
  'quick.2': { when: 'Same.', en: 'Good!', ru: 'Хорошо!' },
  'quick.3': { when: 'Same.', en: 'Done it!', ru: 'Получилось!' },
  'again.slip': { when: 'After a garden with slips: the same lesson again.', en: 'Let us do one more like this.', ru: 'Давай ещё один такой.' },
  'again.one': { when: 'Clean garden; one more clean one passes the lesson.', en: 'No slips! One more like that and you cross a stone.', ru: 'Без ошибок! Ещё один такой, и ты перейдёшь на новый камень.' },
  'again.two': { when: 'Clean garden; two more clean ones pass the lesson.', en: 'No slips! Two more and you cross a stone.', ru: 'Без ошибок! Ещё два, и ты перейдёшь на новый камень.' },
  'again.more': { when: 'Clean garden; three or more clean ones still pass the lesson (the child asked for a slower pace).', en: 'No slips! A few more like that and you cross a stone.', ru: 'Без ошибок! Ещё несколько таких, и ты перейдёшь на новый камень.' },
  stone: { when: 'A lesson is passed: a stepping stone lights up.', en: 'You crossed a stone! Look how far you have come.', ru: 'Новый камень на тропинке! Смотри, сколько уже пройдено.' },
  'last.stone': { when: 'The last lesson is mastered: the last stone lights up. After it, real Sudoku as long as the child likes.', en: 'You crossed the last stone! This is a real Sudoku, and you solve it on your own. We can play real Sudoku for as long as you like.', ru: 'Последний камень на тропинке! Это настоящее судоку, и оно тебе по силам. Будем играть в настоящее судоку сколько захочешь.' },
  chapter: { when: 'A chapter is finished.', en: 'A new garden is waiting. But first, some pebble magic.', ru: 'Нас ждёт новый сад. Но сначала немного волшебства.' },
  magic: { when: 'Two colours swap places everywhere on the board.', en: 'Magic! These two colours swap places everywhere. Is the garden still good? Yes, it is!', ru: 'Волшебство! Эти два цвета меняются местами. Сад всё ещё правильный? Да!' },
  'look-back': { when: 'Every fifth stone: the first garden of three pebbles is shown.', en: 'Remember this? Your very first garden. Three pebbles. Look at you now.', ru: 'Помнишь? Твой самый первый сад. Три камешка. А теперь посмотри!' },
  'old-game': { when: 'After two hard rounds: one easier lesson.', en: 'Let us play an old game, just for fun.', ru: 'Давай сыграем в старую игру, просто так.' },
  'back-on-track': { when: 'After the old game: back to the lesson.', en: 'Good. Now back to the new one.', ru: 'Хорошо. Теперь снова к новой.' },
  'pace.ask': { when: 'The child\'s play suggests the pace may not suit. A tortoise, a tick and a hare.', en: 'How is my pace? Am I walking you too fast? Maybe too slow? Tap the tortoise for slower, the hare for faster, or the tick if it is just right.', ru: 'Как тебе мой шаг? Я веду тебя слишком быстро? Или слишком медленно? Нажми на черепаху, чтобы идти медленнее, на зайца, чтобы быстрее, или на галочку, если в самый раз.' },
  'pace.slower': { when: 'The child tapped the tortoise.', en: 'Then we will walk more slowly. Each garden stays with us a little longer.', ru: 'Тогда пойдём медленнее. Каждый сад побудет с нами подольше.' },
  'pace.faster': { when: 'The child tapped the hare.', en: 'Then we will walk a little faster.', ru: 'Тогда пойдём чуть быстрее.' },
  'pace.right': { when: 'The child tapped the tick.', en: 'Good. We keep walking like this.', ru: 'Хорошо. Идём так же.' },
  'slow.down': { when: 'Many quick wrong tries in a row: the child is racing. The piles rest while this is said.', en: 'You are trying to fill the garden as fast as you can. Look, in a class there are a lot of children, and the teacher has to give some attention to every child. Even your parents have a lot to do and cannot be with you all the time. I have all the patience in the world. I am not grading you at all, least of all for speed. Take your time. Name the pebbles by their colours. Try to always take a second look.', ru: 'Ты стараешься заполнить сад как можно быстрее. Смотри: в классе много детей, и учителю нужно уделить внимание каждому. Даже у родителей много дел, и они не могут быть с тобой всё время. А у меня терпения сколько угодно. Я вовсе не ставлю тебе оценок, а за скорость тем более. Не торопись. Называй камешки по цветам. Всегда смотри ещё раз.' },
  'slow.short': { when: 'The child races again, later the same day.', en: 'Take your time. Take a second look.', ru: 'Не торопись. Посмотри ещё раз.' },
  'term.hidden': { when: 'Right after a hidden-single idea is first shown (room, row or tower).', en: 'Sudoku solvers call this a hidden single.', ru: 'Любители судоку называют это «скрытый одиночка».' },
  'term.naked': { when: 'Right after the naked-single idea is first shown.', en: 'Sudoku solvers call this a naked single.', ru: 'Любители судоку называют это «голый одиночка».' },

  'who.ask': { when: 'Meeting: the pictures of the children this game remembers are shown.', en: 'Who is playing today? Find yourself and tap.', ru: 'Кто сегодня играет? Найди себя и нажми.' },
  'met.before': { when: 'Meeting: after the child\'s own recorded name.', en: 'I think we have met before. Let us go on where we stopped.', ru: 'По-моему, мы уже знакомы. Продолжим с того места, где остановились.' },
  'remember.ask': { when: 'Meeting someone new. A yes pebble and a no pebble.', en: 'May I remember you? I would keep your name in your own voice, and a picture if you like. Tap yes or no.', ru: 'Можно мне тебя запомнить? Я сохраню твоё имя твоим голосом и, если хочешь, фотографию. Нажми «да» или «нет».' },
  'remember.no': { when: 'The child said no to being remembered.', en: 'Then I will be blind, deaf and forgetful. Next time I will ask your name again, and you do not have to answer.', ru: 'Тогда я ничего не увижу, не услышу и не запомню. В следующий раз я снова спрошу твоё имя, а ты можешь не отвечать.' },
  'name.ask': { when: 'The child is asked to say their name; a pebble glows while it listens.', en: 'Tell me your name, then. Speak while the pebble glows.', ru: 'Тогда скажи мне своё имя. Говори, пока камешек светится.' },
  'name.check': { when: 'After the child\'s name is played back in their own voice.', en: 'Is that your name? Tap yes or no.', ru: 'Это твоё имя? Нажми «да» или «нет».' },
  'name.again': { when: 'The name was not right: once more.', en: 'Let us try once more. Tell me your name.', ru: 'Давай ещё раз. Скажи своё имя.' },
  'name.nomic': { when: 'No microphone here.', en: 'My ears do not work here.', ru: 'Здесь мне ничего не слышно.' },
  'picture.ask': { when: 'Asking for a picture.', en: 'Shall I take a picture of you, so you can find yourself next time? Tap yes or no.', ru: 'Сфотографировать тебя, чтобы в следующий раз было легко себя найти? Нажми «да» или «нет».' },
  'picture.smile': { when: 'The camera is on.', en: 'Look at the camera. Three, two, one.', ru: 'Посмотри в камеру. Три, два, один.' },
  'picture.check': { when: 'The picture is shown.', en: 'Do you like this picture? Tap yes or no.', ru: 'Нравится фотография? Нажми «да» или «нет».' },
  'pebble.ask': { when: 'No picture: the child picks a pebble as their sign.', en: 'Then pick a pebble of your own. It will be your sign.', ru: 'Тогда выбери свой камешек. Это будет твой знак.' },
  'greet.morning': { when: 'Login: a child comes back, before noon.', en: 'Good morning!', ru: 'Доброе утро!' },
  'greet.afternoon': { when: 'Login: a child comes back, in the afternoon.', en: 'Good afternoon!', ru: 'Добрый день!' },
  'greet.evening': { when: 'Login: a child comes back, in the evening.', en: 'Good evening!', ru: 'Добрый вечер!' },
  'greet.hello': { when: 'Login: a child comes back, at night.', en: 'Hello!', ru: 'Привет!' },
  'name.remind': { when: 'Login: after the greeting; the faces of the remembered children are shown.', en: 'Can you remind me what your name is? Find yourself and tap.', ru: 'Напомни мне, как тебя зовут? Найди себя и нажми.' },
  'back.again': { when: 'Login: after the child\'s own recorded name, coming back the same day.', en: 'There you are. Let us go on.', ru: 'Вот и ты. Продолжим.' },
  'guest.on': { when: 'Login: a guest taps the guest face again within 15 minutes; the garden in play waits under the faces.', en: 'Let us go on with the garden that is here.', ru: 'Продолжим с садом, который здесь.' },
  'guest.warn': { when: 'Login: a guest was playing; said after the greeting, while the faces are shown.', en: 'You are playing as a guest, so I do not keep your garden. If you like, I can remember you now: tap the plus. Or tap the guest and go on. When you leave, this garden will be forgotten.', ru: 'Ты играешь как гость, поэтому я не храню твой сад. Если хочешь, я могу запомнить тебя прямо сейчас: нажми плюс. Или нажми на гостя и играй дальше. Когда ты уйдёшь, этот сад забудется.' },
  'nice.meet': { when: 'After the child\'s own recorded name, at the end of meeting.', en: 'Nice to meet you!', ru: 'Приятно познакомиться!' },

  'tour.intro': { when: 'Tour: the beginning.', en: 'This is a walk through the whole garden. It takes about four minutes. Just watch.', ru: 'Это прогулка по всему саду. Она займёт минуты четыре. Просто смотри.' },
  'tour.missing': { when: 'Tour: lines of pebbles fill up.', en: 'First: who is missing? Every colour lives once in a line, so the last empty well is easy. Sudoku solvers call it a full house.', ru: 'Сначала: кого не хватает? В ряду каждый цвет живёт по разу, поэтому последняя ямка — лёгкая. Любители судоку называют это «фулл-хаус».' },
  'tour.square': { when: 'Tour: the small square.', en: 'Then rows and towers at once. Sometimes a colour has only one place left in a row. That is a hidden single.', ru: 'Потом ряды и башни сразу. Иногда цвету остаётся только одно место в ряду. Это «скрытый одиночка».' },
  'tour.rooms': { when: 'Tour: four rooms.', en: 'Then rooms. One colour, one room, and only one free well for it: a hidden single in a room.', ru: 'Потом комнаты. Один цвет, одна комната и только одна свободная ямка для него: скрытый одиночка в комнате.' },
  'tour.naked': { when: 'Tour: six rooms.', en: 'Then the hardest idea: one well whose row, tower and room already hold every colour but one. That is a naked single.', ru: 'Потом самое трудное: ямка, у которой в ряду, башне и комнате уже есть все цвета, кроме одного. Это «голый одиночка».' },
  'tour.garden': { when: 'Tour: the big garden fills.', en: 'And at the end, a real Sudoku: nine colours, nine rooms, eighty-one pebbles.', ru: 'А в конце — настоящее судоку: девять цветов, девять комнат, восемьдесят один камешек.' },
  'tour.magic': { when: 'Tour: two colours swap places.', en: 'Pebble magic: swap two colours everywhere, and the garden is still right. Mathematicians call such a change a symmetry.', ru: 'Волшебство камешков: поменяй два цвета местами повсюду, и сад всё ещё правильный. Математики называют такое преобразование симметрией.' },
  'tour.rules': { when: 'Tour: a row, a tower and a room glow in turn.', en: 'Under it all there are only four rules: every well holds one pebble, and every colour lives once in each row, each tower and each room.', ru: 'Под всем этим всего четыре правила: в каждой ямке один камешек, и каждый цвет живёт по разу в каждом ряду, в каждой башне и в каждой комнате.' },
  'tour.csp': { when: 'Tour: 729 on the screen.', en: 'A puzzle made of rules like these is called a constraint satisfaction problem. A computer can turn the big garden into seven hundred and twenty-nine yes-or-no questions and give them to a SAT solver.', ru: 'Задача из таких правил называется задачей удовлетворения ограничений. Компьютер может превратить большой сад в семьсот двадцать девять вопросов «да или нет» и отдать их SAT-решателю.' },
  'tour.count': { when: 'Tour: the two big numbers on the screen.', en: 'Felgenhauer and Jarvis counted every full big garden: almost seven thousand billion billion. Russell and Jarvis then found that, leaving the symmetries out, about five and a half billion truly different ones remain.', ru: 'Фельгенхауэр и Джарвис сосчитали все полные большие сады: почти семь тысяч миллиардов миллиардов. Потом Рассел и Джарвис нашли, что без симметрий остаётся около пяти с половиной миллиардов по-настоящему разных.' },
  'tour.end': { when: 'Tour: the end.', en: 'That was the walk through the garden. Now you know a little about patterns, rules, symmetry and counting. Shall we play?', ru: 'Вот и вся прогулка по саду. Теперь ты знаешь немного об узорах, правилах, симметрии и счёте. Поиграем?' },

  next: { when: 'The big pebble to go on appears.', en: 'Tap the big pebble when you are ready.', ru: 'Нажми на большой камешек, и пойдём дальше.' },
  sleepy: { when: 'The day\'s session is over.', en: 'The pebbles are sleepy now. We will play again tomorrow.', ru: 'Камешки устали. Поиграем завтра.' },
  'sleepy.later': { when: 'A sitting is over, but there is time left today: a rest first.', en: 'The pebbles want a rest now. We can play again later.', ru: 'Камешки хотят отдохнуть. Поиграем попозже.' },
  'rest.over': { when: 'After the rest: the moon is tapped.', en: 'The pebbles have rested. Shall we play?', ru: 'Камешки отдохнули. Поиграем?' },
  'rest.ask': { when: 'After the goodbye, when a supervisor wants to be asked before the child plays again.', en: 'If your grown-ups say yes.', ru: 'Если взрослые разрешат.' },
} satisfies Record<string, Line>;

/**
 * Sentences only the enriched narrative says, in a language its script
 * gives a text for. Elsewhere the game says what the vanilla one does.
 */
export const ADDED = {
  'welcome.munsell': 'welcome, when the supervisor chose the Munsell pebbles.',
  'start.square.munsell': 'start.square, with the Munsell pebbles.',
  'start.bed': 'The bed of four: one room of the four colours on its own, after the line of four.',
  'start.bed.munsell': 'start.bed, with the Munsell pebbles.',
  'start.rooms4.munsell': 'start.rooms4, with the Munsell pebbles.',
  'start.rooms6.munsell': 'start.rooms6, with the Munsell pebbles.',
  'start.name.1': 'The first few puzzles of chapter 1 after its first: a line.',
  'start.name.2': 'The first few puzzles of chapter 2 after its first: the 3×3 pebble bed.',
  'start.name.3': 'The first few puzzles of chapter 3 after its first: 4×4, four beds.',
  'start.name.4': 'The first few puzzles of chapter 4 after its first: 6×6, six beds.',
  'start.name.5': 'The first few puzzles of chapter 5 after its first: the full 9×9.',
  'start.more.1': 'Any later puzzle of chapter 1, for variety.',
  'start.more.2': 'Any later puzzle of chapter 2, for variety.',
  'start.more.3': 'Any later puzzle of chapter 3, for variety.',
  'start.more.4': 'Any later puzzle of chapter 4, for variety.',
  'start.more.5': 'Any later puzzle of chapter 5, for variety.',
  'again.morning': 'After sleepy: the rest ends this morning.',
  'again.afternoon': 'After sleepy: the rest ends this afternoon.',
  'again.evening': 'After sleepy: the rest ends this evening, before the end of the playing day.',
  'again.tomorrow': 'After sleepy: no more playing today.',
  'start.line.munsell': 'start.line, with the Munsell pebbles.',
  'found': 'A line: the right pebble, the last one. {Pebble} is its colour.',
  'try.again': 'A line: the first wrong pebble in this garden.',
  'names.3': 'A line of three: the second wrong pebble in this garden, or the child is stuck. The colours are named from left to right.',
  'names.3.munsell': 'names.3, with the Munsell pebbles.',
  'names.4': 'Same, a line of four.',
  'names.4.munsell': 'names.4, with the Munsell pebbles.',
  'names.5': 'Same, a line of five.',
  'names.5.munsell': 'names.5, with the Munsell pebbles.',
  'names.6': 'Same, a line of six.',
  'names.6.munsell': 'names.6, with the Munsell pebbles.',
  'names.7': 'Same, a line of seven.',
  'names.7.munsell': 'names.7, with the Munsell pebbles.',
  'names.8': 'Same, a line of eight.',
  'names.8.munsell': 'names.8, with the Munsell pebbles.',
  'names.9': 'Same, a line of nine.',
  'names.9.munsell': 'names.9, with the Munsell pebbles.',
  'colours.4': 'The first line of four: a new colour.',
  'colours.4.munsell': 'colours.4, with the Munsell pebbles.',
  'colours.5': 'The first line of five: a new colour.',
  'colours.5.munsell': 'colours.5, with the Munsell pebbles.',
  'colours.6': 'The first line of six: a new colour.',
  'colours.6.munsell': 'colours.6, with the Munsell pebbles.',
  'colours.7': 'The first line of seven: a new colour.',
  'colours.7.munsell': 'colours.7, with the Munsell pebbles.',
  'colours.8': 'The first line of eight: a new colour.',
  'colours.8.munsell': 'colours.8, with the Munsell pebbles.',
  'colours.9': 'The first line of nine: a new colour.',
  'colours.9.munsell': 'colours.9, with the Munsell pebbles.',
  'start.garden.munsell': 'start.garden, with the Munsell pebbles.',
  'rule.yes': 'After "Do you remember the rule?" (6×6): the child tapped yes. The rule follows.',
  'rule.no': 'Same: the child tapped no. The rule follows.',
  'rule': 'The rule, after rule.yes or rule.no.',
  'stone.line.3': 'A stone crossed on a line of three.',
  'stone.line.4': 'A stone crossed on a line of four.',
  'stone.line.5': 'A stone crossed on a line of five.',
  'stone.line.6': 'A stone crossed on a line of six.',
  'stone.line.7': 'A stone crossed on a line of seven.',
  'stone.line.8': 'A stone crossed on a line of eight.',
  'stone.line.9': 'A stone crossed on a line of nine.',
  'stone.square': 'A stone crossed on the 3×3 pebble bed.',
  'stone.bed': 'A stone crossed on the bed of four.',
  'stone.rooms4.first': 'The first stone crossed in the 4×4 garden.',
  'stone.rooms4': 'A later stone crossed in the 4×4 garden.',
  'stone.rooms6': 'A stone crossed in the 6×6 garden.',
  'stone.garden': 'A stone crossed in the big garden.',
  'magic.line': 'Pebble magic on a line, at the end of the lines.',
  'look.last.row': 'The child is stuck: a row with one empty well glows.',
  'look.last.tower': 'The child is stuck: a column with one empty well glows.',
  'look.last.room': 'The child is stuck: a bed with one empty well glows.',
  'look.hidden.row': 'The child is stuck: a row glows, and the pebbles that keep {pebble} out of its other wells. The first two times in a garden; later look.row.',
  'look.hidden.tower': 'Same, a column.',
  'look.hidden.room': 'Same, a bed.',
  'no.but.row.tower': 'Wrong pebble: the colour is already in the row; the column still needs it. Row and column glow.',
  'no.but.row.room': 'Wrong pebble: the colour is already in the row; the bed still needs it.',
  'no.but.tower.row': 'Wrong pebble: the colour is already in the column; the row still needs it.',
  'no.but.tower.room': 'Wrong pebble: the colour is already in the column; the bed still needs it.',
  'no.but.room.row': 'Wrong pebble: the colour is already in the bed; the row still needs it.',
  'no.but.room.tower': 'Wrong pebble: the colour is already in the bed; the column still needs it.',
  'no.any.row': 'The same colour tried again in a row that already has it (second time in this garden).',
  'no.any.tower': 'Same, a column.',
  'no.any.room': 'Same, a bed.',
  'no.none.row': 'The same colour tried a third time in a row that already has it.',
  'no.none.tower': 'Same, a column.',
  'no.none.room': 'Same, a bed.',
  'praise.see': 'Right pebble in a well that could take only one colour, the first time in this lesson. Row, column and bed glow in turn.',
  'praise.fits': 'Same, the second time in this lesson.',
  'praise.yes': 'Same, any later time: short, for the flow.',
  'list.row': 'A well that could take only one colour, explained: the colours of its row are named next, one by one (list.on, list.end, list.one). Said the first two times on each kind of board, and whenever the child found the well after wrong tries.',
  'list.tower': 'Same, its column.',
  'list.room': 'Same, its bed.',
  'list.new.row': 'Before the column or the bed, the first time on each kind of board: only colours not yet named follow.',
  'list.new.tower': 'Same, when the row added no colour and the column was named.',
  'list.new.both': 'Same, before the bed, when the row and the column were named.',
  'list.on': 'A colour in such a list, more to come ("orange,"). The pebbles of that colour swell as it is said.',
  'list.end': 'The last colour of a list ("and black.").',
  'list.one': 'The only colour a row, column or bed adds ("red.").',
  'list.left': 'The end of the explanation: the one colour left. The pebble just put in swells.',
  'list.brilliant': 'After the very first explanation of all, once in the whole game.',
  'list.why': 'The well was found after wrong tries in it: a question, and the explanation answers it.',
  'why.hidden.row': 'A colour put in the one well of a row left for it, explained: the first two times on each kind of board, and after wrong tries. The row glows. The reasons follow (why.not.*), then why.here.',
  'why.hidden.tower': 'Same, a column.',
  'why.hidden.room': 'Same, a bed.',
  'why.not.row': 'One reason: the wells marked are shut to the colour by a pebble of it in their row; that pebble swells.',
  'why.not.tower': 'Same, in their column.',
  'why.not.room': 'Same, in their bed.',
  'why.here': 'The end: the one well left, where the pebble was put; it swells.',
} as const;

export type BaseId = keyof typeof LINES;
export type LineId = BaseId | keyof typeof ADDED;

export const BASE_IDS = Object.keys(LINES) as BaseId[];
export const LINE_IDS = [...BASE_IDS, ...Object.keys(ADDED)] as LineId[];

const added = (id: LineId): id is keyof typeof ADDED => id in ADDED;

/** When the child hears a sentence: for whoever records it. */
export function whenSaid(id: LineId): string {
  return added(id) ? ADDED[id] : LINES[id].when;
}

const OTHER = { fr, pl, es, zh };

/** The vanilla text, whatever narrative is built ('' for a sentence only the enriched one has). */
export function vanillaText(id: LineId, lang: Lang): string {
  if (added(id)) return '';
  return lang === 'en' || lang === 'ru' ? LINES[id][lang] : OTHER[lang].lines[id];
}

const ENRICHED = enrichedTexts as Partial<Record<Lang, Partial<Record<LineId, string>>>>;

/** The text of a sentence in either narrative (the studio records both). */
export function textIn(narrative: Narrative, id: LineId, lang: Lang): string {
  return (narrative === 'enriched' ? ENRICHED[lang]?.[id] : undefined) ?? vanillaText(id, lang);
}

export function text(id: LineId, lang: Lang): string {
  return textIn(NARRATIVE, id, lang);
}

/** Does the narrative being played have this sentence of its own in this language? */
export function has(id: LineId, lang: Lang): boolean {
  return NARRATIVE === 'enriched' && ENRICHED[lang]?.[id] !== undefined;
}

/** A sentence's version for the chosen pebbles, when it has one. */
export function forPalette(id: LineId, p: PaletteName, lang: Lang): LineId {
  const v = `${id}.munsell` as LineId;
  return p === 'munsell' && LINE_IDS.includes(v) && has(v, lang) ? v : id;
}

/** {pebble} / {Pebble}: one pebble of a colour; {pebbles} / {Pebbles} (or the English {Pebble}s): several. */
const SLOT = /\{([Pp])ebble(s?)\}(s?)/;
/** {colour}: a colour's name alone, as one of a list ("orange, yellow and black"). */
const NAME_SLOT = /\{colour\}/;
/** Where the colour comes in a text (the same place once it is filled in); 0 without one. */
export const slotAt = (t: string) => (SLOT.exec(t) ?? NAME_SLOT.exec(t))?.index ?? 0;
/** Whether a text has a colour slot. */
export const hasSlot = (t: string) => SLOT.test(t) || NAME_SLOT.test(t);

/**
 * A colour said inside a sentence, one and several, in each language: the
 * colour word agrees with the word for a pebble (камешек, kamyk, caillou,
 * piedrecita, 小石头). The forms are those a subject or a direct object takes,
 * and the translations put the slot only where such a form fits. Chinese marks
 * no number, so its one and several are the same.
 */
const COLOUR_PHRASES: Record<string, Partial<Record<Lang, [string, string]>>> = {
  orange: { ru: ['оранжевый камешек', 'оранжевые камешки'], pl: ['pomarańczowy kamyk', 'pomarańczowe kamyki'], fr: ['le caillou orange', 'les cailloux orange'], es: ['la piedrecita naranja', 'las piedrecitas naranja'], zh: ['橙色的小石头', '橙色的小石头'] },
  'sky blue': { ru: ['голубой камешек', 'голубые камешки'], pl: ['błękitny kamyk', 'błękitne kamyki'], fr: ['le caillou bleu ciel', 'les cailloux bleu ciel'], es: ['la piedrecita celeste', 'las piedrecitas celestes'], zh: ['天蓝色的小石头', '天蓝色的小石头'] },
  green: { ru: ['зелёный камешек', 'зелёные камешки'], pl: ['zielony kamyk', 'zielone kamyki'], fr: ['le caillou vert', 'les cailloux verts'], es: ['la piedrecita verde', 'las piedrecitas verdes'], zh: ['绿色的小石头', '绿色的小石头'] },
  yellow: { ru: ['жёлтый камешек', 'жёлтые камешки'], pl: ['żółty kamyk', 'żółte kamyki'], fr: ['le caillou jaune', 'les cailloux jaunes'], es: ['la piedrecita amarilla', 'las piedrecitas amarillas'], zh: ['黄色的小石头', '黄色的小石头'] },
  'dark blue': { ru: ['синий камешек', 'синие камешки'], pl: ['granatowy kamyk', 'granatowe kamyki'], fr: ['le caillou bleu foncé', 'les cailloux bleu foncé'], es: ['la piedrecita azul oscuro', 'las piedrecitas azul oscuro'], zh: ['深蓝色的小石头', '深蓝色的小石头'] },
  red: { ru: ['красный камешек', 'красные камешки'], pl: ['czerwony kamyk', 'czerwone kamyki'], fr: ['le caillou rouge', 'les cailloux rouges'], es: ['la piedrecita roja', 'las piedrecitas rojas'], zh: ['红色的小石头', '红色的小石头'] },
  pink: { ru: ['розовый камешек', 'розовые камешки'], pl: ['różowy kamyk', 'różowe kamyki'], fr: ['le caillou rose', 'les cailloux roses'], es: ['la piedrecita rosa', 'las piedrecitas rosas'], zh: ['粉色的小石头', '粉色的小石头'] },
  black: { ru: ['чёрный камешек', 'чёрные камешки'], pl: ['czarny kamyk', 'czarne kamyki'], fr: ['le caillou noir', 'les cailloux noirs'], es: ['la piedrecita negra', 'las piedrecitas negras'], zh: ['黑色的小石头', '黑色的小石头'] },
  grey: { ru: ['серый камешек', 'серые камешки'], pl: ['szary kamyk', 'szare kamyki'], fr: ['le caillou gris', 'les cailloux gris'], es: ['la piedrecita gris', 'las piedrecitas grises'], zh: ['灰色的小石头', '灰色的小石头'] },
  'leaf green': { ru: ['салатовый камешек', 'салатовые камешки'], pl: ['jasnozielony kamyk', 'jasnozielone kamyki'], fr: ['le caillou vert tendre', 'les cailloux vert tendre'], es: ['la piedrecita verde claro', 'las piedrecitas verde claro'], zh: ['草绿色的小石头', '草绿色的小石头'] },
  'sea green': { ru: ['бирюзовый камешек', 'бирюзовые камешки'], pl: ['turkusowy kamyk', 'turkusowe kamyki'], fr: ['le caillou turquoise', 'les cailloux turquoise'], es: ['la piedrecita turquesa', 'las piedrecitas turquesa'], zh: ['湖绿色的小石头', '湖绿色的小石头'] },
  blue: { ru: ['синий камешек', 'синие камешки'], pl: ['niebieski kamyk', 'niebieskie kamyki'], fr: ['le caillou bleu', 'les cailloux bleus'], es: ['la piedrecita azul', 'las piedrecitas azules'], zh: ['蓝色的小石头', '蓝色的小石头'] },
  violet: { ru: ['фиолетовый камешек', 'фиолетовые камешки'], pl: ['fioletowy kamyk', 'fioletowe kamyki'], fr: ['le caillou violet', 'les cailloux violets'], es: ['la piedrecita violeta', 'las piedrecitas violeta'], zh: ['紫罗兰色的小石头', '紫罗兰色的小石头'] },
  purple: { ru: ['пурпурный камешек', 'пурпурные камешки'], pl: ['purpurowy kamyk', 'purpurowe kamyki'], fr: ['le caillou pourpre', 'les cailloux pourpres'], es: ['la piedrecita morada', 'las piedrecitas moradas'], zh: ['紫色的小石头', '紫色的小石头'] },
};

/**
 * A colour's name in a list of colours, after "The row has", «В ряду есть»,
 * "W rzędzie mamy", « Dans la ligne, il y a », "En la fila vemos", "这一行里有".
 * Russian and Polish say it as the word for a pebble would (оранжевый,
 * pomarańczowy); French and Spanish with the article (l'orange, el naranja).
 */
const COLOUR_WORDS: Record<string, Partial<Record<Lang, string>>> = {
  orange: { ru: 'оранжевый', pl: 'pomarańczowy', fr: "l'orange", es: 'el naranja', zh: '橙色' },
  'sky blue': { ru: 'голубой', pl: 'błękitny', fr: 'le bleu ciel', es: 'el celeste', zh: '天蓝色' },
  green: { ru: 'зелёный', pl: 'zielony', fr: 'le vert', es: 'el verde', zh: '绿色' },
  yellow: { ru: 'жёлтый', pl: 'żółty', fr: 'le jaune', es: 'el amarillo', zh: '黄色' },
  'dark blue': { ru: 'синий', pl: 'granatowy', fr: 'le bleu foncé', es: 'el azul oscuro', zh: '深蓝色' },
  red: { ru: 'красный', pl: 'czerwony', fr: 'le rouge', es: 'el rojo', zh: '红色' },
  pink: { ru: 'розовый', pl: 'różowy', fr: 'le rose', es: 'el rosa', zh: '粉色' },
  black: { ru: 'чёрный', pl: 'czarny', fr: 'le noir', es: 'el negro', zh: '黑色' },
  grey: { ru: 'серый', pl: 'szary', fr: 'le gris', es: 'el gris', zh: '灰色' },
  'leaf green': { ru: 'салатовый', pl: 'jasnozielony', fr: 'le vert tendre', es: 'el verde claro', zh: '草绿色' },
  'sea green': { ru: 'бирюзовый', pl: 'turkusowy', fr: 'le turquoise', es: 'el turquesa', zh: '湖绿色' },
  blue: { ru: 'синий', pl: 'niebieski', fr: 'le bleu', es: 'el azul', zh: '蓝色' },
  violet: { ru: 'фиолетовый', pl: 'fioletowy', fr: 'le violet', es: 'el violeta', zh: '紫罗兰色' },
  purple: { ru: 'пурпурный', pl: 'purpurowy', fr: 'le pourpre', es: 'el morado', zh: '紫色' },
};

/** "orange", "pomarańczowy", "l'orange": a colour's name in a list. */
export const colourWord = (name: string, lang: Lang) => COLOUR_WORDS[name]?.[lang] ?? name;

/** Without a colour: "this pebble", "these pebbles". */
const NO_COLOUR: Record<Lang, [string, string]> = {
  en: ['this pebble', 'these pebbles'], ru: ['этот камешек', 'эти камешки'], pl: ['ten kamyk', 'te kamyki'],
  fr: ['ce caillou', 'ces cailloux'], es: ['esta piedrecita', 'estas piedrecitas'],
  // Chinese marks no number: one and several are said alike.
  zh: ['这颗小石头', '这些小石头'],
};

/** "the yellow pebble", "żółte kamyki", "les cailloux jaunes". */
export function pebblePhrase(name: string, lang: Lang, capital = false, many = false): string {
  const own = COLOUR_PHRASES[name]?.[lang];
  const t = own ? own[many ? 1 : 0] : `the ${name} ${many ? 'pebbles' : 'pebble'}`;
  return capital ? t[0].toUpperCase() + t.slice(1) : t;
}

/** A sentence with its colour slot filled (or as it is, without one). */
export function filled(t: string, colour: string | null, lang: Lang): string {
  if (NAME_SLOT.test(t)) return t.replace(NAME_SLOT, colour ? colourWord(colour, lang) : '…');
  const m = SLOT.exec(t);
  if (!m) return t;
  const capital = m[1] === 'P', many = m[2] === 's' || m[3] === 's';
  if (colour) return t.replace(SLOT, pebblePhrase(colour, lang, capital, many));
  const none = NO_COLOUR[lang][many ? 1 : 0];
  return t.replace(SLOT, capital ? none[0].toUpperCase() + none.slice(1) : none);
}

/** One thing to record: a sentence, or a sentence with a colour in it, whole. */
export interface Take { key: string; text: string; colour?: string }

/** The colours a sentence may be said with: those of the chosen pebbles. */
export function colourNames(p: PaletteName | 'both'): string[] {
  const all = p === 'both' ? [...palette('okabe-ito'), ...palette('munsell')] : palette(p);
  return [...new Set(all.map(x => x.name))];
}

/** The file name of a sentence said with a colour: idea.room@sky-blue. */
export const withColour = (id: string, colour: string) => `${id}@${colour.replace(/\s+/g, '-')}`;

/** What to record for a sentence: itself, or itself once for every colour it can name. */
export function takesOf(narrative: Narrative, id: LineId, lang: Lang, p: PaletteName | 'both'): Take[] {
  const t = textIn(narrative, id, lang);
  if (!t) return [];
  if (!hasSlot(t)) return [{ key: id, text: t }];
  return colourNames(p).map(c => ({ key: withColour(id, c), text: filled(t, c, lang), colour: c }));
}

/**
 * Everything a narration needs, in order: each sentence of a narrative in a
 * language, and each colour sentence once for every colour of the pebbles.
 * A sentence with a .munsell twin is said with the Okabe & Ito pebbles only;
 * the twin with the Munsell ones.
 */
export function narrationTakes(narrative: Narrative, lang: Lang, p: PaletteName | 'both'): (Take & { id: LineId })[] {
  const twin = (id: string) => (LINE_IDS as string[]).includes(`${id}.munsell`) && textIn(narrative, `${id}.munsell` as LineId, lang) !== '';
  const needed = (id: LineId) => p === 'both' || (p === 'okabe-ito' ? !id.endsWith('.munsell') : !twin(id));
  return LINE_IDS.filter(needed).flatMap(id => takesOf(narrative, id, lang, p).map(t => ({ ...t, id })));
}

/** Chapter names, the tour's titles and figures, in a language. */
export function labels(lang: Lang) {
  return lang === 'en' || lang === 'ru' ? null : OTHER[lang];
}

/** One of the numbered variants of a line, at random. */
export function variant(prefix: string): LineId {
  const ids = LINE_IDS.filter(id => id.startsWith(prefix + '.'));
  return ids[Math.floor(Math.random() * ids.length)];
}
