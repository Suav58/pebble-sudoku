# Recording script · the enriched narrative

The enriched narrative's text. `npm run enriched` reads it into
src/narrative/enriched.json: a sentence whose text here differs from the
vanilla one is the enriched sentence; an empty cell, or the vanilla text,
keeps the vanilla sentence and its recording. A language is a column
(English, Русский, Français, Polski, Español).

171 sentences. Files: `public/audio/enriched/<language>/<narrator>/<sentence>.webm`;
the studio (`npm run dev`, then /studio.html, narrative: enriched) names and
places them for you.

**{pebble}** is a colour said inside the sentence ("the yellow pebble");
**{Pebble}** the same at the start of a sentence. Such a sentence is
recorded whole, once for every colour of the pebbles in use (nine for the
Okabe & Ito set, nine for the Munsell one): the studio lists each one,
written out in full, and nothing is stitched together.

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
| 3 | `start.line` | I have three pebbles for you here: orange is on your left, sky blue in the centre, and bluish green on your right. These are the piles at the bottom. In the garden above them there are bigger pebbles, but one is missing. Touch the missing colour in the piles with your finger, or click it with the mouse. Then touch the empty well with your finger, or click it with the mouse. You can drag the pebble there instead. | В ряду каждый цвет по одному разу. Одного не хватает. Какого? | First puzzle of chapter 1: a line of pebbles. |
| 3.1 | `start.line.munsell` | I have three pebbles for you here: red is on your left, orange in the centre, and yellow on your right. These are the piles at the bottom. In the garden above them there are bigger pebbles, but one is missing. Touch the missing colour in the piles with your finger, or click it with the mouse. Then touch the empty well with your finger, or click it with the mouse. You can drag the pebble there instead. |  | start.line, with the Munsell pebbles. |
| 4 | `start.square` | Look now! This is not a line any more. Now we have a pebble bed, much like a flower bed in a garden. It is three pebbles wide and three pebbles tall. Let us call every line across a row, and every line going up a column. Every row and every column holds each colour only once. Which colour is missing in this bed? | В каждом ряду и в каждой башне каждый цвет по одному разу. | First puzzle of chapter 2: a small square. |
| 5 | `start.rooms4` | Our garden had only one pebble bed. Now we are seeing more of the garden, and there are many beds. As with rows and columns before, every pebble bed has to hold all the colours and each of them only once. As flower beds in a real garden, our pebble beds are either square or rectangular. To fill the fourth place, a colour comes back from the lines. Have you spotted it? Can you name it? Yes! This colour is a nice bright yellow; as bright as the Sun, ... or, maybe a bit less bright, but still. | Теперь есть комнаты. В каждой комнате тоже каждый цвет по разу. | First puzzle of chapter 3: rooms appear. |
| 6 | `start.rooms4.munsell` | Our garden had only one pebble bed. Now we are seeing more of the garden, and there are many beds. As with rows and columns before, every pebble bed has to hold all the colours and each of them only once. As flower beds in a real garden, our pebble beds are either square or rectangular. To fill the fourth place, a colour comes back from the lines. Have you spotted it? Can you name it? Yes! This colour is leaf green, like a young leaf in spring. |  | start.rooms4, with the Munsell pebbles. |
| 7 | `start.rooms6` | Now you see six colours: orange, sky blue, green, yellow, dark blue and red. Dark blue and red have come back. The pebble beds are three pebbles wide and two pebbles tall, and hold six pebbles each. There are six pebble beds. This has changed, but the rule stays the same. Do you remember the rule? Tap yes or no. | Шесть цветов, шесть комнат. | First puzzle of chapter 4. |
| 8 | `start.rooms6.munsell` | Now you see six colours: red, orange, yellow, leaf green, green and sea green. Green and sea green have come back. The pebble beds are three pebbles wide and two pebbles tall, and hold six pebbles each. There are six pebble beds. This has changed, but the rule stays the same. Do you remember the rule? Tap yes or no. |  | start.rooms6, with the Munsell pebbles. |
| 9 | `start.garden` | This is now a big, quite adult pebble garden. It has pebbles of nine colours in nine beds. We have nine pebble beds and nine pebbles in every bed; one of each colour. This makes for quite a number of pebbles. Do you know how many? … Eighty-one. You can count them, if you like. Pink, black and grey have come back, so now you have all nine: orange, sky blue, green, yellow, dark blue, red, pink, black and grey. | Большой сад. Девять цветов, девять комнат, по девять камешков. | First puzzle of chapter 5: the full 9×9. |
| 9.1 | `start.garden.munsell` | This is now a big, quite adult pebble garden. It has pebbles of nine colours in nine beds. We have nine pebble beds and nine pebbles in every bed; one of each colour. This makes for quite a number of pebbles. Do you know how many? … Eighty-one. You can count them, if you like. Blue, violet and purple have come back, so now you have all nine: red, orange, yellow, leaf green, green, sea green, blue, violet and purple. |  | start.garden, with the Munsell pebbles. |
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
| 22.1 | `found` | Great! {Pebble} was missing, and you found it! |  | A line: the right pebble, the last one. {Pebble} is its colour. |
| 22.2 | `try.again` | Hm… I think you will have to try again. |  | A line: the first wrong pebble in this garden. |
| 22.3 | `colours.4` | Look! We have a new colour. Now there are four: orange, sky blue, green and yellow. Yellow is the new one: it is on your right, at the end of the piles. Your task stays the same. Fill the empty well, please. |  | The first line of four: a new colour. |
| 22.4 | `colours.4.munsell` | Look! We have a new colour. Now there are four: red, orange, yellow and leaf green. Leaf green is the new one: it is on your right, at the end of the piles. Your task stays the same. Fill the empty well, please. |  | colours.4, with the Munsell pebbles. |
| 22.5 | `colours.5` | Another new colour. This time the new pebble is dark blue, on your right, at the end of the piles. |  | The first line of five: a new colour. |
| 22.6 | `colours.5.munsell` | Another new colour. This time the new pebble is green, on your right, at the end of the piles. |  | colours.5, with the Munsell pebbles. |
| 22.7 | `colours.6` | Another new colour. This time the new pebble is red, on your right, at the end of the piles. |  | The first line of six: a new colour. |
| 22.8 | `colours.6.munsell` | Another new colour. This time the new pebble is sea green, on your right, at the end of the piles. |  | colours.6, with the Munsell pebbles. |
| 22.9 | `colours.7` | Another new colour. This time the new pebble is pink, on your right, at the end of the piles. |  | The first line of seven: a new colour. |
| 22.10 | `colours.7.munsell` | Another new colour. This time the new pebble is blue, on your right, at the end of the piles. |  | colours.7, with the Munsell pebbles. |
| 22.11 | `colours.9` | Two new colours this time: black and grey, on your right, at the end of the piles. Now there are nine. |  | The first line of nine: two new colours. |
| 22.12 | `colours.9.munsell` | Two new colours this time: violet and purple, on your right, at the end of the piles. Now there are nine. |  | colours.9, with the Munsell pebbles. |
| 22.13 | `names.3` | It sometimes helps to slow down a bit and name all the colours. Do you remember them? You can repeat after me. From left to right they are: orange, sky blue and green. |  | A line of three: the second wrong pebble in this garden, or the child is stuck. The colours are named from left to right. |
| 22.14 | `names.3.munsell` | It sometimes helps to slow down a bit and name all the colours. Do you remember them? You can repeat after me. From left to right they are: red, orange and yellow. |  | names.3, with the Munsell pebbles. |
| 22.15 | `names.4` | It sometimes helps to slow down a bit and name all the colours. Do you remember them? You can repeat after me. From left to right they are: orange, sky blue, green and yellow. |  | Same, a line of four. |
| 22.16 | `names.4.munsell` | It sometimes helps to slow down a bit and name all the colours. Do you remember them? You can repeat after me. From left to right they are: red, orange, yellow and leaf green. |  | names.4, with the Munsell pebbles. |
| 22.17 | `names.5` | It sometimes helps to slow down a bit and name all the colours. Do you remember them? You can repeat after me. From left to right they are: orange, sky blue, green, yellow and dark blue. |  | Same, a line of five. |
| 22.18 | `names.5.munsell` | It sometimes helps to slow down a bit and name all the colours. Do you remember them? You can repeat after me. From left to right they are: red, orange, yellow, leaf green and green. |  | names.5, with the Munsell pebbles. |
| 22.19 | `names.6` | It sometimes helps to slow down a bit and name all the colours. Do you remember them? You can repeat after me. From left to right they are: orange, sky blue, green, yellow, dark blue and red. |  | Same, a line of six. |
| 22.20 | `names.6.munsell` | It sometimes helps to slow down a bit and name all the colours. Do you remember them? You can repeat after me. From left to right they are: red, orange, yellow, leaf green, green and sea green. |  | names.6, with the Munsell pebbles. |
| 22.21 | `names.7` | It sometimes helps to slow down a bit and name all the colours. Do you remember them? You can repeat after me. From left to right they are: orange, sky blue, green, yellow, dark blue, red and pink. |  | Same, a line of seven. |
| 22.22 | `names.7.munsell` | It sometimes helps to slow down a bit and name all the colours. Do you remember them? You can repeat after me. From left to right they are: red, orange, yellow, leaf green, green, sea green and blue. |  | names.7, with the Munsell pebbles. |
| 22.23 | `names.9` | It sometimes helps to slow down a bit and name all the colours. Do you remember them? You can repeat after me. From left to right they are: orange, sky blue, green, yellow, dark blue, red, pink, black and grey. |  | Same, a line of nine. |
| 22.24 | `names.9.munsell` | It sometimes helps to slow down a bit and name all the colours. Do you remember them? You can repeat after me. From left to right they are: red, orange, yellow, leaf green, green, sea green, blue, violet and purple. |  | names.9, with the Munsell pebbles. |
| 22.25 | `rule.yes` | Good. Let us say it together: |  | After "Do you remember the rule?" (6×6): the child tapped yes. The rule follows. |
| 22.26 | `rule.no` | Here it is: |  | Same: the child tapped no. The rule follows. |
| 22.27 | `rule` | Each colour must be in every row, every column and every bed, but only once. This is simple to spot, but a bit harder to say. |  | The rule, after rule.yes or rule.no. |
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
| 36.1 | `praise.see` | You looked at the row, the column and the bed, and found that only {pebble} was missing. |  | Right pebble in a well that could take only one colour, the first time in this lesson. Row, column and bed glow in turn. |
| 36.2 | `praise.fits` | Row, column, bed… Yes, only {pebble} fits. |  | Same, the second time in this lesson. |
| 36.3 | `praise.yes` | {Pebble}? Yes! |  | Same, any later time: short, for the flow. |
| 37 | `no.row` | Look. This colour already lives in this row. | Смотри. Этот цвет уже живёт в этом ряду. | Wrong pebble: the same colour is already in the row. That pebble glows. |
| 38 | `no.tower` | Look. This colour already lives in this column. | Смотри. Этот цвет уже живёт в этой башне. | Wrong pebble: the same colour is already in the tower. |
| 39 | `no.room` | Look. This colour already lives in this bed. | Смотри. Этот цвет уже живёт в этой комнате. | Wrong pebble: the same colour is already in the room. |
| 40 | `no.other` | It could fit, but another colour needs this well. Look again. | Он бы поместился, но эта ямка нужна другому цвету. Посмотри ещё. | Wrong pebble that breaks no rule yet, but another colour must go there. |
| 40.1 | `no.but.row.tower` | This colour cannot go into this well, because it is already in this row. But there is another well in this column where it can go. |  | Wrong pebble: the colour is already in the row; the column still needs it. Row and column glow. |
| 40.2 | `no.but.row.room` | This colour cannot go into this well, because it is already in this row. But there is another well in this bed where it can go. |  | Wrong pebble: the colour is already in the row; the bed still needs it. |
| 40.3 | `no.but.tower.row` | This colour cannot go into this well, because it is already in this column. But there is another well in this row where it can go. |  | Wrong pebble: the colour is already in the column; the row still needs it. |
| 40.4 | `no.but.tower.room` | This colour cannot go into this well, because it is already in this column. But there is another well in this bed where it can go. |  | Wrong pebble: the colour is already in the column; the bed still needs it. |
| 40.5 | `no.but.room.row` | This colour cannot go into this well, because it is already in this bed. But there is another well in this row where it can go. |  | Wrong pebble: the colour is already in the bed; the row still needs it. |
| 40.6 | `no.but.room.tower` | This colour cannot go into this well, because it is already in this bed. But there is another well in this column where it can go. |  | Wrong pebble: the colour is already in the bed; the column still needs it. |
| 40.7 | `no.any.row` | Is there any well in this row where this colour can go? |  | The same colour tried again in a row that already has it (second time in this garden). |
| 40.8 | `no.any.tower` | Is there any well in this column where this colour can go? |  | Same, a column. |
| 40.9 | `no.any.room` | Is there any well in this bed where this colour can go? |  | Same, a bed. |
| 40.10 | `no.none.row` | I don't think any well in this row can be good for this colour. |  | The same colour tried a third time in a row that already has it. |
| 40.11 | `no.none.tower` | I don't think any well in this column can be good for this colour. |  | Same, a column. |
| 40.12 | `no.none.room` | I don't think any well in this bed can be good for this colour. |  | Same, a bed. |
| 41 | `look.row` | Look at this row. | Посмотри на этот ряд. | The child is stuck: a row glows. |
| 42 | `look.tower` | Look at this column. | Посмотри на эту башню. | The child is stuck: a tower glows. |
| 43 | `look.room` | Look at this bed. | Посмотри на эту комнату. | The child is stuck: a room glows. |
| 43.1 | `look.line` | Look at the pebbles in the piles at the bottom, one by one. Which of them is missing in the garden? | Посмотри на камешки внизу, по одному. Какого из них не хватает в саду? | The child is stuck on a line: the piles at the bottom glow. |
| 43.2 | `look.last.row` | Look at this row. There is only one place left in this row. Which of the colours is missing? |  | The child is stuck: a row with one empty well glows. |
| 43.3 | `look.last.tower` | Look at this column. There is only one place left in this column. Which of the colours is missing? |  | The child is stuck: a column with one empty well glows. |
| 43.4 | `look.last.room` | Look at this bed. There is only one place left in this bed. Which of the colours is missing? |  | The child is stuck: a bed with one empty well glows. |
| 43.5 | `look.hidden.row` | Look at the garden. Now focus on this row. {Pebble}s in the columns and beds around it keep it out of the other wells of this row. The one well left lets it in: this is the only place where it can go in this row. |  | The child is stuck: a row glows, and the pebbles that keep {pebble} out of its other wells. The first two times in a garden; later look.row. |
| 43.6 | `look.hidden.tower` | Look at the garden. Now focus on this column. {Pebble}s in the rows and beds around it keep it out of the other wells of this column. The one well left lets it in: this is the only place where it can go in this column. |  | Same, a column. |
| 43.7 | `look.hidden.room` | Look at the garden. Now focus on this bed. {Pebble}s in the rows and columns around it keep it out of the other wells of this bed. The one well left lets it in: this is the only place where it can go in this bed. |  | Same, a bed. |
| 44 | `done.1` | The garden is full! | Сад полон! | The garden is full. |
| 45 | `done.2` | All done. Every pebble is home. | Готово. Все камешки дома. | Same. |
| 45a | `quick.1` | Yes! | Да! | The garden is full, and the child went on quickly twice in a row: a short word instead of the praise. |
| 45b | `quick.2` | Good! | Хорошо! | Same. |
| 45c | `quick.3` | Done it! | Получилось! | Same. |
| 46 | `again.slip` | Let us do one more like this. | Давай ещё один такой. | After a garden with slips: the same lesson again. |
| 47 | `again.one` | No slips! One more like that and you cross a stone. | Без ошибок! Ещё один такой, и ты перейдёшь на новый камень. | Clean garden; one more clean one passes the lesson. |
| 48 | `again.two` | No slips! Two more and you cross a stone. | Без ошибок! Ещё два, и ты перейдёшь на новый камень. | Clean garden; two more clean ones pass the lesson. |
| 48a | `again.more` | No slips! A few more like that and you cross a stone. | Без ошибок! Ещё несколько таких, и ты перейдёшь на новый камень. | Clean garden; three or more clean ones still pass the lesson (the child asked for a slower pace). |
| 49 | `stone` | You crossed a stone! Look how far you have come. | Новый камень на тропинке! Смотри, сколько уже пройдено. | A lesson is passed: a stepping stone lights up. |
| 49a | `last.stone` | You crossed the last stone! This is a real Sudoku, and you solve it on your own. We can play real Sudoku for as long as you like. | Последний камень на тропинке! Это настоящее судоку, и оно тебе по силам. Будем играть в настоящее судоку сколько захочешь. | The last lesson is mastered: the last stone lights up. After it, real Sudoku as long as the child likes. |
| 49.1 | `stone.line.3` | You crossed a stone! Look how far you have come. You are managing a line of three pebbles now. |  | A stone crossed on a line of three. |
| 49.2 | `stone.line.4` | You crossed a stone! Look how far you have come. You are managing a line of four pebbles now. |  | A stone crossed on a line of four. |
| 49.3 | `stone.line.5` | You crossed a stone! Look how far you have come. You are managing a line of five pebbles now. |  | A stone crossed on a line of five. |
| 49.4 | `stone.line.6` | You crossed a stone! Look how far you have come. You are managing a line of six pebbles now. |  | A stone crossed on a line of six. |
| 49.5 | `stone.line.7` | You crossed a stone! Look how far you have come. You are managing a line of seven pebbles now. |  | A stone crossed on a line of seven. |
| 49.6 | `stone.line.9` | You crossed a stone! Look how far you have come. You are managing a line of nine pebbles now. |  | A stone crossed on a line of nine. |
| 49.7 | `stone.square` | You crossed a stone! Look how far you have come. You are managing a pebble bed of nine pebbles now. |  | A stone crossed on the 3×3 pebble bed. |
| 49.8 | `stone.rooms4.first` | You crossed a stone! Do you still remember your first line of three pebbles? Now you are filling beds of four pebbles, and not one but four of them at once. You have seen that pebble magic works even here. You can be proud of yourself. Keep going! |  | The first stone crossed in the 4×4 garden. |
| 49.9 | `stone.rooms4` | You crossed a stone! Look how far you have come. You are managing a garden of four beds now: sixteen pebbles. |  | A later stone crossed in the 4×4 garden. |
| 49.10 | `stone.rooms6` | You crossed a stone! Look how far you have come. You are managing a garden of six beds now: thirty-six pebbles. |  | A stone crossed in the 6×6 garden. |
| 49.11 | `stone.garden` | You crossed a stone! Look how far you have come. You are managing the big garden now: nine beds, eighty-one pebbles. |  | A stone crossed in the big garden. |
| 50 | `chapter` | A new garden is waiting. But first, some pebble magic. | Нас ждёт новый сад. Но сначала немного волшебства. | A chapter is finished. |
| 51 | `magic` | Magic! These two colours swap places everywhere. Is the garden still good? Yes, it is! | Волшебство! Эти два цвета меняются местами. Сад всё ещё правильный? Да! | Two colours swap places everywhere on the board. |
| 51.1 | `magic.line` | Magic! These two colours swap places. The line still has all the colours, and every colour only once. The order of the colours does not matter! |  | Pebble magic on a line, at the end of the lines. |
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
