/** Spanish: every sentence of words.ts, plus the few labels the child's screen and the tour show. */
import type { BaseId } from '../words';

export const lines: Record<BaseId, string> = {
  welcome: '¡Hola! Estas son tus piedrecitas. ¿Jugamos?',

  'start.line': 'En la fila, cada color va una sola vez. Falta uno. ¿Cuál?',
  'start.square': 'En cada fila y en cada torre, cada color va una sola vez.',
  'start.rooms4': 'Ahora hay habitaciones. En cada habitación, cada color va también una sola vez.',
  'start.rooms6': 'Seis colores, seis habitaciones.',
  'start.garden': 'El jardín grande. Nueve colores, nueve habitaciones, nueve piedrecitas de cada color.',
  'start.other.1': 'Aquí tienes uno nuevo.',
  'start.other.2': 'Otro jardín.',
  'start.other.3': 'Mira, uno nuevo.',

  'how.pick': 'Primero toma una piedrecita de abajo.',
  'how.put': 'Ahora ponla en un hoyito.',

  'idea.room': 'Mira esta habitación. ¿Dónde puede ir esta piedrecita? Solo le queda un hoyito.',
  'idea.row': 'Mira esta fila. ¿Dónde puede ir esta piedrecita? Solo le queda un hoyito.',
  'idea.tower': 'Mira esta torre. ¿Dónde puede ir esta piedrecita? Solo le queda un hoyito.',
  'idea.well': 'Mira este hoyito. Su fila, su torre y su habitación tienen todos los colores menos uno.',

  'praise.missing.1': 'Encontraste la que faltaba.',
  'praise.missing.2': 'Sí. Esa era la que faltaba.',
  'praise.room.1': 'Miraste toda la habitación.',
  'praise.room.2': 'Solo había un lugar en la habitación. Y lo encontraste.',
  'praise.line.1': 'Revisaste toda la línea.',
  'praise.line.2': 'Solo quedaba un lugar. Y lo encontraste.',
  'praise.well.1': 'En ese hoyito solo cabía un color.',
  'praise.well.2': 'Miraste la fila, la torre y la habitación.',

  'no.row': 'Mira. Este color ya vive en esta fila.',
  'no.tower': 'Mira. Este color ya vive en esta torre.',
  'no.room': 'Mira. Este color ya vive en esta habitación.',
  'no.other': 'Podría caber, pero otro color necesita este hoyito. Mira otra vez.',

  'look.row': 'Mira esta fila.',
  'look.tower': 'Mira esta torre.',
  'look.room': 'Mira esta habitación.',
  'look.line': 'Mira las piedrecitas de abajo, una por una. ¿Cuál de ellas falta en el jardín?',

  'done.1': '¡El jardín está lleno!',
  'done.2': '¡Ya está! Todas las piedrecitas están en casa.',
  'quick.1': '¡Sí!',
  'quick.2': '¡Bien!',
  'quick.3': '¡Lo lograste!',
  'again.slip': 'Hagamos otro como este.',
  'again.one': '¡Sin tropiezos! Uno más así y cruzas a otra piedra del camino.',
  'again.two': '¡Sin tropiezos! Dos más y cruzas a otra piedra del camino.',
  'again.more': '¡Sin tropiezos! Unos cuantos más y cruzas a otra piedra del camino.',
  stone: '¡Cruzaste una piedra del camino! Mira hasta dónde has llegado.',
  'last.stone': '¡La última piedra del camino! Esto es un sudoku de verdad, y lo resuelves por tu cuenta. Podemos jugar al sudoku de verdad todo el tiempo que quieras.',
  chapter: 'Un jardín nuevo te espera. Pero antes, un poco de magia de piedrecitas.',
  magic: '¡Magia! Estos dos colores cambian de lugar en todas partes. ¿El jardín sigue bien? ¡Sí!',
  'look-back': '¿Te acuerdas? Tu primerísimo jardín. Tres piedrecitas. ¡Y mira dónde estás ahora!',
  'old-game': 'Juguemos a un juego de antes, solo por diversión.',
  'back-on-track': 'Bien. Ahora volvamos al nuevo.',
  'pace.ask': '¿Qué tal mi paso? ¿Te llevo demasiado rápido? ¿O demasiado despacio? Toca la tortuga para ir más despacio, la liebre para ir más rápido, o la marquita si vamos bien así.',
  'pace.slower': 'Entonces iremos más despacio. Cada jardín se quedará un poquito más con nosotros.',
  'pace.faster': 'Entonces iremos un poco más rápido.',
  'pace.right': 'Bien. Seguimos caminando así.',
  'slow.down': 'Estás intentando llenar el jardín lo más rápido que puedes. Mira, en una clase hay muchos niños, y la maestra o el maestro tiene que darle un poco de atención a cada uno. Hasta tus padres tienen mucho que hacer y no pueden estar contigo todo el tiempo. Yo tengo toda la paciencia del mundo. No te estoy calificando para nada, y mucho menos por la rapidez. Tómate tu tiempo. Llama a las piedrecitas por sus colores. Intenta mirar siempre una segunda vez.',
  'slow.short': 'Tómate tu tiempo. Mira otra vez.',
  'term.hidden': 'Los aficionados al sudoku llaman a esto un «solitario oculto».',
  'term.naked': 'Los aficionados al sudoku llaman a esto un «solitario desnudo».',

  'who.ask': '¿Quién juega hoy? Búscate y toca ahí.',
  'met.before': 'Creo que ya nos conocemos. Sigamos donde lo dejamos.',
  'remember.ask': '¿Puedo acordarme de ti? Guardaría tu nombre con tu propia voz, y una foto si quieres. Toca sí o no.',
  'remember.no': 'Entonces no veré nada, no oiré nada y no recordaré nada. La próxima vez te volveré a preguntar tu nombre, y no tienes que contestar.',
  'name.ask': 'Entonces dime tu nombre. Habla mientras brilla la piedrecita.',
  'name.check': '¿Ese es tu nombre? Toca sí o no.',
  'name.again': 'Probemos otra vez. Dime tu nombre.',
  'name.nomic': 'Aquí mis oídos no funcionan.',
  'picture.ask': '¿Te tomo una foto, para que la próxima vez te encuentres fácilmente? Toca sí o no.',
  'picture.smile': 'Mira a la cámara. Tres, dos, uno.',
  'picture.check': '¿Te gusta esta foto? Toca sí o no.',
  'pebble.ask': 'Entonces elige una piedrecita para ti. Será tu señal.',
  'greet.morning': '¡Buenos días!',
  'greet.afternoon': '¡Buenas tardes!',
  'greet.evening': '¡Buenas noches!',
  'greet.hello': '¡Hola!',
  'name.remind': '¿Me recuerdas cómo te llamas? Búscate y toca ahí.',
  'back.again': '¡Ahí estás! Sigamos.',
  'guest.on': 'Sigamos con el jardín que está aquí.',
  'guest.warn': 'Estás jugando como invitado, así que no guardo tu jardín. Si quieres, puedo recordarte ahora: toca el más. O toca al invitado y sigue. Cuando te vayas, este jardín se olvidará.',
  'nice.meet': '¡Qué gusto conocerte!',

  'tour.intro': 'Este es un paseo por todo el jardín. Dura unos cuatro minutos. Tú solo mira.',
  'tour.missing': 'Primero: ¿quién falta? Cada color vive una vez en una línea, así que el último hoyito vacío es fácil. Los aficionados al sudoku lo llaman «full house».',
  'tour.square': 'Luego, filas y torres a la vez. A veces a un color solo le queda un lugar en una fila. Eso es un solitario oculto.',
  'tour.rooms': 'Luego, las habitaciones. Un color, una habitación, y un solo hoyito libre para él: un solitario oculto en una habitación.',
  'tour.naked': 'Luego, la idea más difícil: un hoyito cuya fila, torre y habitación ya tienen todos los colores menos uno. Eso es un solitario desnudo.',
  'tour.garden': 'Y al final, un sudoku de verdad: nueve colores, nueve habitaciones, ochenta y una piedrecitas.',
  'tour.magic': 'Magia de piedrecitas: cambia dos colores de lugar en todas partes, y el jardín sigue estando bien. Los matemáticos llaman a un cambio así una simetría.',
  'tour.rules': 'Debajo de todo hay solo cuatro reglas: cada hoyito tiene una piedrecita, y cada color vive una vez en cada fila, en cada torre y en cada habitación.',
  'tour.csp': 'Un rompecabezas hecho de reglas como estas se llama problema de satisfacción de restricciones. Una computadora puede convertir el jardín grande en setecientas veintinueve preguntas de sí o no, y dárselas a un SAT solver.',
  'tour.count': 'Felgenhauer y Jarvis contaron todos los jardines grandes llenos: casi siete mil trillones. Después, Russell y Jarvis descubrieron que, sin contar las simetrías, quedan unos cinco mil quinientos millones de verdad distintos.',
  'tour.end': 'Ese fue el paseo por el jardín. Ahora sabes un poco de patrones, reglas, simetría y cómo contar. ¿Jugamos?',

  next: 'Toca la piedrecita grande cuando quieras seguir.',
  sleepy: 'Las piedrecitas ya tienen sueño. Volveremos a jugar mañana.',
  'sleepy.later': 'Las piedrecitas quieren descansar un rato. Podemos jugar otra vez más tarde.',
  'rest.over': 'Las piedrecitas ya descansaron. ¿Jugamos?',
  'rest.ask': 'Si tus mayores dicen que sí.',
};

/** The five chapters, in order (source: 'Who is missing?', 'Little squares', 'Four rooms', 'Six rooms', 'The big garden'). */
export const chapters = ['¿Quién falta?', 'Cuadraditos', 'Cuatro habitaciones', 'Seis habitaciones', 'El jardín grande'];

/** The tour's eleven titles, in order. */
export const tourTitles = [
  'Un paseo por el jardín',
  'Aquí aprendes: quién falta (el full house)',
  'Aquí aprendes: filas y torres, el solitario oculto',
  'Aquí aprendes: habitaciones, un solitario oculto en una habitación',
  'Aquí aprendes: el solitario desnudo',
  'Aquí aprendes: un sudoku de verdad',
  'Aquí aprendes: la simetría',
  'Por dentro: cuatro reglas',
  'Por dentro: restricciones y SAT',
  'Contar todos los jardines',
  'Ahora: ¡a jugar!',
];

/** The tour's three figures: the four rules, constraints/SAT, the count. \n separates lines. */
export const tourFigures = {
  rules: 'una piedrecita por hoyito · cada color una vez por fila · por torre · por habitación',
  csp: '81 hoyitos × 9 colores = 729 preguntas de sí o no\n4 reglas × 81 = 324 restricciones, cada una cumplida exactamente una vez',
  count: '6 670 903 752 021 072 936 960 jardines llenos (Felgenhauer y Jarvis, 2005)\n5 472 730 538 esencialmente distintos (Russell y Jarvis, 2006)',
};
