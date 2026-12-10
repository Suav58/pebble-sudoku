# Recording script · the enriched narrative

The enriched narrative's text. `npm run enriched` reads it into
src/narrative/enriched.json: a sentence whose text here differs from the
vanilla one is the enriched sentence; an empty cell, or the vanilla text,
keeps the vanilla sentence and its recording. A language is a column
(English, Русский, Français, Polski, Español).

106 sentences. Files: `public/audio/enriched/<language>/<narrator>/<sentence>.webm`;
the studio (`npm run dev`, then /studio.html, narrative: enriched) names and
places them for you.

**{pebble}** is a colour said inside the sentence ("the yellow pebble");
**{Pebble}** the same at the start of a sentence. Such a sentence is recorded
in two parts, before and after the colour, and each colour once as a short
phrase ("the yellow pebble"); the studio lists the pieces.

A sentence ending in **.munsell** is said instead of the one above it when a
supervisor chose the Munsell pebbles. The **start.name** and **start.more**
sentences, one per chapter, name the board.

Read slowly and warmly, as to a five-year-old; leave a breath of silence
before and after. The Russian lines avoid gendered verb forms, so any
speaker fits any child.

| # | Sentence (file name) | English | Русский | When the child hears it |
|---|---|---|---|---|
| 1 | `welcome` | Hello! I have three pebbles for you here: orange, sky blue and green. I want you to play a game with me. Shall we? | Привет! Это твои камешки. Поиграем? | The very first screen, after Play. |
| 2 | `welcome.munsell` | Hello! I have three pebbles for you here: red, orange and yellow. I want you to play a game with me. Shall we? |  | welcome, when the supervisor chose the Munsell pebbles. |
| 3 | `start.line` | We are building a line. Every colour goes into the line once. One colour is missing. Which one is it? It often helps to name the colour aloud. When you are sure about the colour, tap it down in the piles, then tap the empty spot. You can also drag it. | В ряду каждый цвет по одному разу. Одного не хватает. Какого? | First puzzle of chapter 1: a line of pebbles. |
| 4 | `start.square` | So far we were working with lines. Now we have a full pebble bed, much like a flower bed in the garden. Let us call every line a row and every line going up a column. As our line before held every colour once, now our row holds each colour once. There is an additional difficulty, though. Every column holds pebbles of all available colours too, and it holds each colour only once. | В каждом ряду и в каждой башне каждый цвет по одному разу. | First puzzle of chapter 2: a small square. |
| 5 | `start.rooms4` | Our garden had only one pebble bed. Now we are seeing more of the garden, and there are many beds. As with rows and columns before, every pebble bed has to hold all the colours and each of them only once. As flower beds in a real garden, our pebble beds are either square or rectangular. To fill the fourth place, a colour comes back from the lines. Have you spotted it? Can you name it? Yes! This colour is a nice bright yellow; as bright as the Sun, ... or, maybe a bit less bright, but still. | Теперь есть комнаты. В каждой комнате тоже каждый цвет по разу. | First puzzle of chapter 3: rooms appear. |
| 6 | `start.rooms4.munsell` | Our garden had only one pebble bed. Now we are seeing more of the garden, and there are many beds. As with rows and columns before, every pebble bed has to hold all the colours and each of them only once. As flower beds in a real garden, our pebble beds are either square or rectangular. To fill the fourth place, a colour comes back from the lines. Have you spotted it? Can you name it? Yes! This colour is leaf green, like a young leaf in spring. |  | start.rooms4, with the Munsell pebbles. |
| 7 | `start.rooms6` | We are moving from four to six colours, six pebble beds. Can you see the colours that came back? Can you name them? Yes. Dark blue and red came back. The rule stays the same. One pebble of each of the, now, six colours in every row, column and bed. | Шесть цветов, шесть комнат. | First puzzle of chapter 4. |
| 8 | `start.rooms6.munsell` | We are moving from four to six colours, six pebble beds. Can you see the colours that came back? Can you name them? Yes. Green and sea green came back. The rule stays the same. One pebble of each of the, now, six colours in every row, column and bed. |  | start.rooms6, with the Munsell pebbles. |
| 9 | `start.garden` | This is now a big, quite adult pebble garden. It has pebbles of nine colours in nine beds. We have nine pebble beds and nine pebbles in every bed; one of each colour. This makes for quite a number of pebbles. Do you know how many? … Eighty-one. You can count them, if you like. | Большой сад. Девять цветов, девять комнат, по девять камешков. | First puzzle of chapter 5: the full 9×9. |
| 10 | `start.other.1` | Here is a new one. | Вот новый. | Any later puzzle, for variety (after the first few of a chapter). |
| 11 | `start.other.2` | Another garden. | Ещё один сад. | Any later puzzle, for variety (after the first few of a chapter). |
| 12 | `start.other.3` | Look, a new one. | Смотри, новый. | Any later puzzle, for variety (after the first few of a chapter). |
| 13 | `start.name.1` | Here is a new line. |  | The first few puzzles of chapter 1 after its first: a line. |
| 14 | `start.name.2` | Here is a new pebble bed. |  | The first few puzzles of chapter 2 after its first: the 3×3 pebble bed. |
| 15 | `start.name.3` | Here is a new small garden of four colours. |  | The first few puzzles of chapter 3 after its first: 4×4, four beds. |
| 16 | `start.name.4` | Here is another bigger garden. |  | The first few puzzles of chapter 4 after its first: 6×6, six beds. |
| 17 | `start.name.5` | Here is a full adult garden. |  | The first few puzzles of chapter 5 after its first: the full 9×9. |
| 18 | `start.more.1` | I have one more line for you. |  | Any later puzzle of chapter 1, for variety. |
| 19 | `start.more.2` | I have one more pebble bed for you. |  | Any later puzzle of chapter 2, for variety. |
| 20 | `start.more.3` | I have one more garden for you. |  | Any later puzzle of chapter 3, for variety. |
| 21 | `start.more.4` | I have one more garden for you. |  | Any later puzzle of chapter 4, for variety. |
| 22 | `start.more.5` | I have one more big garden for you. |  | Any later puzzle of chapter 5, for variety. |
| 23 | `how.pick` | First pick a pebble from the bottom. | Сначала возьми камешек снизу. | The child tapped a well with no pebble in hand. |
| 24 | `how.put` | Now put it into a well. | Теперь положи его в ямку. | The first pebble picked up in a session. |
| 25 | `idea.room` | Look at this bed. Where can {pebble} go? Only one well is left for it. | Посмотри на эту комнату. Куда можно положить этот камешек? Для него осталась только одна ямка. | A new idea: one colour, one room. The room and the pile glow. |
| 26 | `idea.row` | Look at this row. Where can {pebble} go? Only one well is left for it. | Посмотри на этот ряд. Куда можно положить этот камешек? Для него осталась только одна ямка. | A new idea: one colour, one row. |
| 27 | `idea.tower` | Look at this column. Where can {pebble} go? Only one well is left for it. | Посмотри на эту башню. Куда можно положить этот камешек? Для него осталась только одна ямка. | A new idea: one colour, one tower (column). |
| 28 | `idea.well` | Look at this well. Its row, its column and its bed have every colour but one. | Посмотри на эту ямку. В её ряду, башне и комнате есть все цвета, кроме одного. | A new idea: one well sees every colour but one. |
| 29 | `praise.missing.1` | You found who was missing. Yes! {Pebble} was the only one to fit here. | Вот кого не хватало. | Right pebble, the last one of a row, tower or room. |
| 30 | `praise.missing.2` | Yes. That one was missing. | Да. Этого и не хватало. | Same. |
| 31 | `praise.room.1` | You looked at the whole bed. | Вся комната проверена. | Right pebble, found by asking a room. |
| 32 | `praise.room.2` | Only one place in the bed. You found it. | В комнате было только одно место. Вот оно. | Same. |
| 33 | `praise.line.1` | You checked the whole line. | Весь ряд проверен. | Right pebble, found by asking a row or tower. |
| 34 | `praise.line.2` | Only one place left. You found it. | Осталось только одно место. Вот оно. | Same. |
| 35 | `praise.well.1` | That well could take only one colour. | Этой ямке подходил только один цвет. | Right pebble, the well could take only one colour. |
| 36 | `praise.well.2` | You looked at row, column and bed. | И ряд, и башня, и комната проверены. | Same. |
| 37 | `no.row` | Look. This colour already lives in this row. | Смотри. Этот цвет уже живёт в этом ряду. | Wrong pebble: the same colour is already in the row. That pebble glows. |
| 38 | `no.tower` | Look. This colour already lives in this column. | Смотри. Этот цвет уже живёт в этой башне. | Wrong pebble: the same colour is already in the tower. |
| 39 | `no.room` | Look. This colour already lives in this bed. | Смотри. Этот цвет уже живёт в этой комнате. | Wrong pebble: the same colour is already in the room. |
| 40 | `no.other` | It could fit, but another colour needs this well. Look again. | Он бы поместился, но эта ямка нужна другому цвету. Посмотри ещё. | Wrong pebble that breaks no rule yet, but another colour must go there. |
| 41 | `look.row` | Look at this row. | Посмотри на этот ряд. | The child is stuck: a row glows. |
| 42 | `look.tower` | Look at this column. | Посмотри на эту башню. | The child is stuck: a tower glows. |
| 43 | `look.room` | Look at this bed. | Посмотри на эту комнату. | The child is stuck: a room glows. |
| 44 | `done.1` | The garden is full! | Сад полон! | The garden is full. |
| 45 | `done.2` | All done. Every pebble is home. | Готово. Все камешки дома. | Same. |
| 45a | `quick.1` | Yes! | Да! | The garden is full, and the child went on quickly twice in a row: a short word instead of the praise. |
| 45b | `quick.2` | Good! | Хорошо! | Same. |
| 45c | `quick.3` | Done it! | Получилось! | Same. |
| 46 | `again.slip` | Let us do one more like this. | Давай ещё один такой. | After a garden with slips: the same lesson again. |
| 47 | `again.one` | No slips! One more like that and you cross a stone. | Без ошибок! Ещё один такой, и ты перейдёшь на новый камень. | Clean garden; one more clean one passes the lesson. |
| 48 | `again.two` | No slips! Two more and you cross a stone. | Без ошибок! Ещё два, и ты перейдёшь на новый камень. | Clean garden; two more clean ones pass the lesson. |
| 49 | `stone` | You crossed a stone! Look how far you have come. | Новый камень на тропинке! Смотри, сколько уже пройдено. | A lesson is passed: a stepping stone lights up. |
| 50 | `chapter` | A new garden is waiting. But first, some pebble magic. | Нас ждёт новый сад. Но сначала немного волшебства. | A chapter is finished. |
| 51 | `magic` | Magic! These two colours swap places everywhere. Is the garden still good? Yes, it is! | Волшебство! Эти два цвета меняются местами. Сад всё ещё правильный? Да! | Two colours swap places everywhere on the board. |
| 52 | `look-back` | Remember this? Your very first garden. Three pebbles. Look at you now. | Помнишь? Твой самый первый сад. Три камешка. А теперь посмотри! | Every fifth stone: the first garden of three pebbles is shown. |
| 53 | `old-game` | Let us play an old game, just for fun. | Давай сыграем в старую игру, просто так. | After two hard rounds: one easier lesson. |
| 54 | `back-on-track` | Good. Now back to the new one. | Хорошо. Теперь снова к новой. | After the old game: back to the lesson. |
| 55 | `pace.ask` | How is my pace? Am I walking you too fast? Maybe too slow? Tap the tortoise for slower, the hare for faster, or the tick if it is just right. | Как тебе мой шаг? Я веду тебя слишком быстро? Или слишком медленно? Нажми на черепаху, чтобы идти медленнее, на зайца, чтобы быстрее, или на галочку, если в самый раз. | The child's play suggests the pace may not suit. A tortoise, a tick and a hare. |
| 56 | `pace.slower` | Then we will walk more slowly. Each garden stays with us a little longer. | Тогда пойдём медленнее. Каждый сад побудет с нами подольше. | The child tapped the tortoise. |
| 57 | `pace.faster` | Then we will walk a little faster. | Тогда пойдём чуть быстрее. | The child tapped the hare. |
| 58 | `pace.right` | Good. We keep walking like this. | Хорошо. Идём так же. | The child tapped the tick. |
| 59 | `slow.down` | You are trying to fill the pebble beds as fast as you can. Look, in a class there are a lot of children, and the teacher has to give some attention to every child. Even your parents have a lot to do and cannot be with you all the time. I have all the patience in the world. I am not grading you at all, least of all for speed. Take your time. Name the pebbles by their colours. Try to always take a second look. | Ты стараешься заполнить сад как можно быстрее. Смотри: в классе много детей, и учителю нужно уделить внимание каждому. Даже у родителей много дел, и они не могут быть с тобой всё время. А у меня терпения сколько угодно. Я вовсе не ставлю тебе оценок, а за скорость тем более. Не торопись. Называй камешки по цветам. Всегда смотри ещё раз. | Many quick wrong tries in a row: the child is racing. The piles rest while this is said. |
| 60 | `slow.short` | Take your time. Take a second look. | Не торопись. Посмотри ещё раз. | The child races again, later the same day. |
| 61 | `term.hidden` | Sudoku solvers call this a hidden single. | Любители судоку называют это «скрытый одиночка». | Right after a hidden-single idea is first shown (room, row or tower). |
| 62 | `term.naked` | Sudoku solvers call this a naked single. | Любители судоку называют это «голый одиночка». | Right after the naked-single idea is first shown. |
| 63 | `who.ask` | Who is playing today? Find yourself and tap. | Кто сегодня играет? Найди себя и нажми. | Meeting: the pictures of the children this game remembers are shown. |
| 64 | `met.before` | I think we have met before. Let us go on where we stopped. | По-моему, мы уже знакомы. Продолжим с того места, где остановились. | Meeting: after the child's own recorded name. |
| 65 | `remember.ask` | May I remember you? I would keep your name in your own voice, and a picture if you like. Tap yes or no. | Можно мне тебя запомнить? Я сохраню твоё имя твоим голосом и, если хочешь, фотографию. Нажми «да» или «нет». | Meeting someone new. A yes pebble and a no pebble. |
| 66 | `remember.no` | Then I will be blind, deaf and forgetful. Next time I will ask your name again, and you do not have to answer. | Тогда я ничего не увижу, не услышу и не запомню. В следующий раз я снова спрошу твоё имя, а ты можешь не отвечать. | The child said no to being remembered. |
| 67 | `name.ask` | Tell me your name, then. Speak while the pebble glows. | Тогда скажи мне своё имя. Говори, пока камешек светится. | The child is asked to say their name; a pebble glows while it listens. |
| 68 | `name.check` | Is that your name? Tap yes or no. | Это твоё имя? Нажми «да» или «нет». | After the child's name is played back in their own voice. |
| 69 | `name.again` | Let us try once more. Tell me your name. | Давай ещё раз. Скажи своё имя. | The name was not right: once more. |
| 70 | `name.nomic` | My ears do not work here. | Здесь мне ничего не слышно. | No microphone here. |
| 71 | `picture.ask` | Shall I take a picture of you, so you can find yourself next time? Tap yes or no. | Сфотографировать тебя, чтобы в следующий раз было легко себя найти? Нажми «да» или «нет». | Asking for a picture. |
| 72 | `picture.smile` | Look at the camera. Three, two, one. | Посмотри в камеру. Три, два, один. | The camera is on. |
| 73 | `picture.check` | Do you like this picture? Tap yes, the tick on green, or no, the cross on grey. | Нравится фотография? Нажми «да» или «нет». | The picture is shown. |
| 74 | `pebble.ask` | Then pick a pebble of your own. It will be your sign. | Тогда выбери свой камешек. Это будет твой знак. | No picture: the child picks a pebble as their sign. |
| 75 | `greet.morning` | Good morning! | Доброе утро! | Login: a child comes back, before noon. |
| 76 | `greet.afternoon` | Good afternoon! | Добрый день! | Login: a child comes back, in the afternoon. |
| 77 | `greet.evening` | Good evening! | Добрый вечер! | Login: a child comes back, in the evening. |
| 78 | `greet.hello` | Hello! | Привет! | Login: a child comes back, at night. |
| 79 | `name.remind` | Can you remind me what your name is? Find yourself and tap. | Напомни мне, как тебя зовут? Найди себя и нажми. | Login: after the greeting; the faces of the remembered children are shown. |
| 80 | `back.again` | There you are. Let us go on. | Вот и ты. Продолжим. | Login: after the child's own recorded name, coming back the same day. |
| 80a | `guest.on` | Let us go on with the garden that is here. | Продолжим с садом, который здесь. | Login: a guest taps the guest face again within 15 minutes; the garden in play waits under the faces. |
| 80b | `guest.warn` | You are playing as a guest, so I do not keep your garden. If you like, I can remember you now: tap the plus. Or tap the guest and go on. When you leave, this garden will be forgotten. | Ты играешь как гость, поэтому я не храню твой сад. Если хочешь, я могу запомнить тебя прямо сейчас: нажми плюс. Или нажми на гостя и играй дальше. Когда ты уйдёшь, этот сад забудется. | Login: a guest was playing; said after the greeting, while the faces are shown. |
| 81 | `nice.meet` | Nice to meet you! | Приятно познакомиться! | After the child's own recorded name, at the end of meeting. |
| 82 | `tour.intro` | This is a walk through the whole garden. It takes about four minutes. Just watch. | Это прогулка по всему саду. Она займёт минуты четыре. Просто смотри. | Tour: the beginning. |
| 83 | `tour.missing` | First: who is missing? Every colour lives once in a line, so the last empty well is easy. Sudoku solvers call it a full house. | Сначала: кого не хватает? В ряду каждый цвет живёт по разу, поэтому последняя ямка — лёгкая. Любители судоку называют это «фулл-хаус». | Tour: lines of pebbles fill up. |
| 84 | `tour.square` | Then rows and columns at once. Sometimes a colour has only one place left in a row. That is a hidden single. | Потом ряды и башни сразу. Иногда цвету остаётся только одно место в ряду. Это «скрытый одиночка». | Tour: the small square. |
| 85 | `tour.rooms` | Then beds. One colour, one bed, and only one free well for it: a hidden single in a bed. | Потом комнаты. Один цвет, одна комната и только одна свободная ямка для него: скрытый одиночка в комнате. | Tour: four rooms. |
| 86 | `tour.naked` | Then the hardest idea: one well whose row, column and bed already hold every colour but one. That is a naked single. | Потом самое трудное: ямка, у которой в ряду, башне и комнате уже есть все цвета, кроме одного. Это «голый одиночка». | Tour: six rooms. |
| 87 | `tour.garden` | And at the end, a real Sudoku: nine colours, nine beds, eighty-one pebbles. | А в конце — настоящее судоку: девять цветов, девять комнат, восемьдесят один камешек. | Tour: the big garden fills. |
| 88 | `tour.magic` | Pebble magic: swap two colours everywhere, and the garden is still right. Mathematicians call such a change a symmetry. | Волшебство камешков: поменяй два цвета местами повсюду, и сад всё ещё правильный. Математики называют такое преобразование симметрией. | Tour: two colours swap places. |
| 89 | `tour.rules` | Under it all there are only four rules: every well holds one pebble, and every colour lives once in each row, each column and each bed. | Под всем этим всего четыре правила: в каждой ямке один камешек, и каждый цвет живёт по разу в каждом ряду, в каждой башне и в каждой комнате. | Tour: a row, a tower and a room glow in turn. |
| 90 | `tour.csp` | A puzzle made of rules like these is called a constraint satisfaction problem. A computer can turn the big garden into seven hundred and twenty-nine yes-or-no questions and give them to a SAT solver. | Задача из таких правил называется задачей удовлетворения ограничений. Компьютер может превратить большой сад в семьсот двадцать девять вопросов «да или нет» и отдать их SAT-решателю. | Tour: 729 on the screen. |
| 91 | `tour.count` | Felgenhauer and Jarvis counted every full big garden: almost seven thousand billion billion. Russell and Jarvis then found that, leaving the symmetries out, about five and a half billion truly different ones remain. | Фельгенхауэр и Джарвис сосчитали все полные большие сады: почти семь тысяч миллиардов миллиардов. Потом Рассел и Джарвис нашли, что без симметрий остаётся около пяти с половиной миллиардов по-настоящему разных. | Tour: the two big numbers on the screen. |
| 92 | `tour.end` | That was the walk through the garden. Now you know a little about patterns, rules, symmetry and counting. Shall we play? | Вот и вся прогулка по саду. Теперь ты знаешь немного об узорах, правилах, симметрии и счёте. Поиграем? | Tour: the end. |
| 93 | `next` | Tap the big green pebble with the white arrow when you are ready. | Нажми на большой камешек, и пойдём дальше. | The big pebble to go on appears. |
| 94 | `sleepy` | The pebbles are all in their beds. They are sleepy now. | Камешки устали. Поиграем завтра. | The pebbles go to sleep; followed by when the child can play again (again.*). |
| 95 | `again.morning` | We will play again later this morning. |  | After sleepy: the rest ends this morning. |
| 96 | `again.afternoon` | We will play again this afternoon. |  | After sleepy: the rest ends this afternoon. |
| 97 | `again.evening` | We will play again this evening. |  | After sleepy: the rest ends this evening, before the end of the playing day. |
| 98 | `again.tomorrow` | We will play again tomorrow. |  | After sleepy: no more playing today. |
| 99 | `sleepy.later` | The pebbles want a rest now. We can play again later. | Камешки хотят отдохнуть. Поиграем попозже. | A sitting is over, but there is time left today: a rest first. |
| 100 | `rest.over` | The pebbles have rested. Shall we play? | Камешки отдохнули. Поиграем? | After the rest: the moon is tapped. |
| 101 | `rest.ask` | If your grown-ups say yes. | Если взрослые разрешат. | After the goodbye, when a supervisor wants to be asked before the child plays again. |
