// Preguntas frecuentes. Van en su propio archivo (se descarga solo al abrir la pantalla).
// Si cambian los límites de read-label o de la base, actualizar las respuestas.

export const faq = [
  {
    topic: 'Para empezar',
    items: [
      [
        '¿Qué es FragApp?',
        'Una app para organizar tus perfumes y saber cuál usar cada día según el clima, la hora y la ocasión.',
      ],
      [
        '¿Es gratis?',
        'Sí, del todo. No tiene compras ni publicidad. Es un proyecto sin fines comerciales.',
      ],
      [
        '¿Cómo la instalo?',
        'En Android podés bajar la APK desde la página del proyecto. En iPhone, abrí la web en Safari, tocá Compartir y "Agregar a pantalla de inicio".',
      ],
      [
        '¿Tengo que actualizarla?',
        'No. Los cambios llegan solos: cerrala y volvé a abrirla con internet.',
      ],
      [
        '¿Funciona sin internet?',
        'Abre, pero para ver tu colección, sacar fotos con IA y saber el clima necesitás internet.',
      ],
    ],
  },
  {
    topic: 'Cuántos y cuánto',
    items: [
      [
        '¿Cuántos perfumes puedo cargar?',
        'No hay un tope en tu colección. Está pensada para hasta 1000. Podés sumar hasta 100 perfumes nuevos al catálogo por día.',
      ],
      [
        '¿Cuántas fotos puedo leer con IA?',
        'Hasta 20 lecturas de foto y 3 búsquedas con IA por día. Una foto con varios frascos cuenta como una sola lectura.',
      ],
      [
        '¿Por qué hay un límite?',
        'La IA usa un plan gratuito que se comparte entre todas las personas: en total, 400 lecturas y 150 búsquedas por día.',
      ],
      [
        '¿Qué hago si llego al límite?',
        'Elegí de la lista o cargá el perfume a mano: eso no tiene límite. Los cupos se renuevan todos los días a las 21 (hora de Argentina).',
      ],
      [
        '¿Me avisa cuando llego al límite?',
        'Sí: aparece un cartel que dice cuánto falta para que se renueve.',
      ],
      [
        '¿Cuántas personas pueden usarla?',
        'Guardar datos aguanta miles de cuentas. Lo que se termina primero es la IA: si muchas personas sacan fotos el mismo día, se puede agotar hasta el día siguiente.',
      ],
    ],
  },
  {
    topic: 'Tus perfumes',
    items: [
      [
        '¿Cómo agrego un perfume?',
        'Tocá el botón "+" y "Sacar foto". También podés subir una de la galería, buscarlo por nombre, elegirlo de la lista o cargarlo a mano.',
      ],
      [
        '¿Puedo agregar varios juntos?',
        'Sí: en "Agregar perfume" tocá "Agregar varios de una vez". Podés marcarlos en una lista o sacar una foto de varios frascos.',
      ],
      [
        '¿Qué hago si no reconoce mi perfume?',
        'Probá con "Buscar con IA", que propone candidatos. Si ninguno es, cargalo a mano.',
      ],
      [
        '¿Cómo saco una buena foto?',
        'Con buena luz, el frasco derecho dentro de la guía y la etiqueta de frente. Sin reflejos fuertes.',
      ],
      [
        '¿Por qué veo un frasco dibujado?',
        'Porque ese perfume no tiene foto tuya. No usamos imágenes de las marcas. En Perfil podés elegir ver siempre los dibujos.',
      ],
      [
        '¿Puedo quitar el fondo de la foto?',
        'Sí, desde "Editar foto". Se hace en tu teléfono; la primera vez descarga un programa y tarda un poco más.',
      ],
      [
        '¿Qué es la Wishlist?',
        'La lista de perfumes que querés comprar. Cuando conseguís uno, tocá "Ya lo compré".',
      ],
    ],
  },
  {
    topic: 'Recomendaciones y combinaciones',
    items: [
      [
        '¿Cómo elige el perfume del día?',
        'Con reglas fijas, no con IA: con calor prioriza los livianos y frescos; con frío, los intensos; de noche sube la intensidad; y baja los que usaste en los últimos 3 días.',
      ],
      [
        '¿Para qué sirven "Me gustó" y "No era para hoy"?',
        'Para que aprenda de vos: en un día y ocasión parecidos, lo que te gustó sale más y lo que no, menos.',
      ],
      [
        'Mi perfume no es como dice la app',
        'Abrilo y tocá "¿No coincide con tu perfume?". Cambiás la intensidad y las familias solo para vos.',
      ],
      [
        '¿Qué dice la notificación?',
        'El perfume recomendado del día (si tenés alguno cargado), con un botón "Lo usé". Los domingos puede recordarte uno que hace más de un mes que no usás.',
      ],
      [
        '¿Cómo filtro mi colección?',
        'En el buscador tocá el ícono de filtros: por estación, por intensidad y el orden.',
      ],
      ['¿Cómo pongo mi ciudad?', 'En Perfil, en "Tu ubicación". No usamos el GPS.'],
      [
        '¿Cuántas veces me atomizo?',
        'La app te lo dice según el perfume, el clima y la ocasión. Podés pedir algo más tranquilo o con más presencia.',
      ],
      [
        '¿Qué es combinar (layering)?',
        'Usar dos perfumes juntos: el más pesado abajo y el liviano arriba. En el botón "+", "Combinar", te dice si van bien y cómo ponerlos.',
      ],
      [
        '¿Para qué sirve el Diario?',
        'Para anotar qué usaste cada día. Así la app varía las recomendaciones y ves cuáles usás más.',
      ],
    ],
  },
  {
    topic: 'Cuenta y privacidad',
    items: [
      [
        'Olvidé mi contraseña',
        'En el inicio de sesión tocá "¿Olvidaste tu contraseña?". El correo puede tardar unos minutos y a veces cae en spam.',
      ],
      [
        '¿Cómo activo las notificaciones?',
        'En Perfil, en "Notificaciones": elegís la hora y aceptás el permiso del teléfono. En iPhone la app tiene que estar agregada a la pantalla de inicio.',
      ],
      [
        '¿Las notificaciones llegan con la app cerrada?',
        'Sí, aunque no la hayas abierto en todo el día. Pueden demorar si el teléfono no tiene internet o si el ahorro de batería la frena.',
      ],
      [
        '¿Quién ve mi colección?',
        'Solo vos. Los perfumes nuevos que cargás se suman a un catálogo común, sin tu nombre.',
      ],
      [
        '¿Qué pasa con mis fotos?',
        'Para leer la etiqueta se envían a Gemini (de Google), que en su plan gratuito puede usarlas para mejorar sus productos. No fotografíes personas ni datos personales.',
      ],
      [
        '¿Cómo borro mi cuenta?',
        'En Perfil, al final, "Eliminar cuenta". Se borran tus datos y tus fotos, y no se puede deshacer.',
      ],
      [
        'Suspendieron mi cuenta, ¿qué hago?',
        'En la campanita podés ver el aviso y mandar una apelación.',
      ],
      [
        '¿Encontré un error o tengo una idea?',
        'Escribinos al correo que aparece en "Términos y créditos".',
      ],
    ],
  },
] as const
