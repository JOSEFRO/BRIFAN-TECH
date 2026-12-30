import {
  BellRing, BookOpen, Boxes, BrainCircuit, Cable, ChartColumn, CircleCheck, ClipboardCheck,
  Cloud, Cpu, Database, FileText, FlaskConical, Globe, HardDrive,
  Laptop, ListChecks, Lock, MemoryStick, Network, Printer, Router, Search, Server, ShieldCheck,
  Table2, UserRound, Users, type LucideIcon,
} from 'lucide-react'

export type Practice = {
  tile: number
  // One-based chapter numbers in the bundled lesson.
  chapters: { lab: number, chart: number, quiz: number, tasks: number }
  chart: {
    title: string
    metric: string
    unit: string
    snapshots: [label: string, values: number[], explanation: string][]
  }
  hook: string
  flow: string
  steps: [icon: LucideIcon, label: string, explanation: string][]
  scene: string
  spots: [x: number, y: number, label: string, explanation: string][]
  quiz: [question: string, options: string[], correctIndex: number, explanation: string]
  tasks: string[]
  solution: string[]
  reference: [label: string, url: string]
}

export const practice: Record<string, Practice> = {
  'Redes y conectividad': {
    tile: 0,
    chapters: { lab: 4, chart: 5, quiz: 6, tasks: 7 },
    chart: {
      title: 'Por IP funciona, por nombre falla',
      metric: 'Consultas DNS resueltas por cada diez intentos',
      unit: '',
      snapshots: [
        ['DNS anterior', [0, 0, 0, 0, 0], 'En la red de prueba, el informe abre por IP. Sin embargo, nslookup ventas.test agota el tiempo de espera en cinco tandas. El equipo aún consulta la dirección del servidor DNS retirado.'],
        ['DNS vigente', [10, 10, 10, 10, 10], 'Corrige la dirección del DNS en el perfil de prueba y repite las mismas consultas. Las 50 devuelven 192.168.10.25. Abre el informe por nombre para verificar también la aplicación.'],
      ],
    },
    hook: 'Un equipo de Finanzas no abre el informe de ventas. ¿En qué punto se pierde la conexión?',
    flow: 'El viaje de un paquete entre dos VLAN',
    steps: [
      [Laptop, 'Equipo', 'El equipo 192.168.20.8/24 quiere llegar a 192.168.10.25. Compara las redes con su máscara y decide enviar la trama a su puerta de enlace.'],
      [Network, 'Switch', 'El puerto de acceso pertenece a la VLAN 20. El switch reenvía la trama hacia la MAC de la puerta de enlace y el enlace troncal identifica la VLAN.'],
      [Router, 'Router', 'La interfaz 192.168.20.1 recibe el paquete. Si las reglas lo permiten, el router busca la red 192.168.10.0/24 y crea una nueva trama para la VLAN 10.'],
      [Server, 'Servidor', 'El servidor 192.168.10.25 recibe la petición. Su respuesta necesita una ruta de vuelta hacia Finanzas. Comprueba ambos sentidos.'],
    ],
    scene: 'Dos grupos de cables conectados a un switch',
    spots: [
      [26, 22, 'Luces de enlace', 'Una luz encendida sugiere enlace físico. Consulta la leyenda del modelo. El LED no confirma que el equipo tenga una IP válida.'],
      [52, 38, 'Puerto de acceso', 'Relaciona el número del puerto con la toma del usuario. Compara su VLAN configurada con la de otro equipo de Finanzas.'],
      [76, 63, 'Cableado', 'El color ayuda a documentar el recorrido físico. La pertenencia a una VLAN se decide en la configuración del switch.'],
    ],
    quiz: ['El servidor abre por IP pero el nombre no se resuelve. ¿Qué revisarías primero?', ['La velocidad del puerto', 'El servidor DNS configurado', 'La hora del switch'], 1, 'DNS traduce el nombre a una dirección. Compara el resultado de la consulta con la IP que sí funciona antes de tocar el cableado.'],
    tasks: [
      'En Packet Tracer coloca dos switches y cuatro equipos. Asigna uno a la VLAN 10 en cada switch, el tercero a la VLAN 20 y el cuarto a la VLAN 30.',
      'Usa 192.168.10.11 y .12 para el primer par y 192.168.20.8 y 192.168.30.8 para los otros dos. Asigna /24 y configura un troncal entre los switches que permita las tres VLAN.',
      'Comprueba que el primer par se comunica. Sin enrutamiento, el equipo de Finanzas aún no debe alcanzarlo.',
      'Conecta el router a un troncal. Crea una subinterfaz por VLAN con la dirección .1 de su red y úsala como puerta de enlace en cada equipo. Repite la prueba en modo simulación y documenta el recorrido.',
    ],
    solution: [
      'Una dirección 169.254.x.x suele indicar autoconfiguración local tras no obtener una concesión DHCP. Por sí sola no demuestra una caída del servidor.',
      'Registra la interfaz, la hora y la concesión. Si otro equipo de la misma VLAN recibe dirección, revisa el puerto, la VLAN y el cliente antes de cambiar el servidor.',
      'Si falla toda la VLAN, comprueba el ámbito disponible y el agente de retransmisión cuando DHCP esté en otra red. Valida IP, puerta de enlace, resolución y apertura del informe.',
    ],
    reference: ['Cisco · Packet Tracer', 'https://www.netacad.com/cisco-packet-tracer'],
  },
  Ciberseguridad: {
    tile: 1,
    chapters: { lab: 8, chart: 6, quiz: 7, tasks: 9 },
    chart: {
      title: '¿Cuántos avisos son realmente distintos?',
      metric: 'Eventos por minuto, de 09:10 a 09:14',
      unit: '',
      snapshots: [
        ['Avisos', [3, 1, 4, 2, 2], 'El registro suma doce notificaciones de inicio de sesión. Conserva los originales y compara los identificadores de sesión y cuenta. Algunos avisos son reenvíos del mismo evento.'],
        ['Sesiones nuevas', [1, 0, 1, 0, 1], 'Quedan tres sesiones distintas. Dos personas reconocen su actividad y otra la desconoce. Prioriza esa sesión y registra por separado la confirmación de cada cuenta.'],
      ],
    },
    hook: 'Tres personas reciben alertas de acceso en cinco minutos. ¿Cómo decides qué proteger primero?',
    flow: 'De una alerta al cierre del incidente',
    steps: [
      [BellRing, 'Detectar', 'A las 09:10 se registran tres avisos. Conserva la notificación original y anota qué servicio y cuentas aparecen.'],
      [Search, 'Validar', 'Compara hora, dispositivo y actividad previa. Verifica con las personas afectadas por un canal conocido e independiente.'],
      [ShieldCheck, 'Contener', 'Si se confirma actividad ajena, activa el procedimiento autorizado. El equipo responsable puede revocar las sesiones afectadas y proteger el acceso.'],
      [CircleCheck, 'Recuperar', 'Verifica que cada persona recuperó su cuenta, revisa cambios de permisos y comprueba si reaparecen alertas durante el seguimiento.'],
    ],
    scene: 'Analista con alertas y gráficos en un centro de operaciones',
    spots: [
      [88, 24, 'Avisos', 'Separa avisos repetidos de eventos distintos. Diez alertas pueden describir una sola sesión.'],
      [63, 51, 'Tendencia', 'Compara el tramo de actividad con el mismo horario de días anteriores. Busca un cambio que pueda explicar el pico.'],
      [31, 48, 'Contexto humano', 'Una ubicación inesperada puede deberse a un viaje. Confirma el contexto antes de clasificar el incidente.'],
    ],
    quiz: ['Una cuenta usa contraseña y PIN. ¿Qué falta para tener dos factores distintos?', ['Un PIN más largo', 'Otra pregunta secreta', 'Una prueba de posesión, como una llave de seguridad'], 2, 'Contraseña y PIN son dos secretos que conoces. Una llave física añade una prueba de posesión independiente.'],
    tasks: [
      'Prepara una tabla ficticia con tres usuarios, hora, dispositivo y resultado del acceso. Incluye un aviso duplicado.',
      'Construye una línea de tiempo y distingue los hechos confirmados de las hipótesis.',
      'Simula que un usuario confirma el acceso y otro lo niega. Anota la prioridad, la evidencia que conservarías y a quién avisarías.',
      'Escribe el criterio de cierre y calcula los minutos entre la primera señal y la decisión de contención.',
    ],
    solution: [
      'Agrupa los avisos por cuenta y sesión. Un viaje confirmado y una sesión desconocida necesitan tratamientos diferentes. Conserva el registro original y documenta lo que falta por confirmar.',
      'Escala el caso desconocido, preserva evidencias y sigue el plan autorizado de recuperación de la cuenta. Informa por un canal verificado.',
      'Confirma los permisos, los métodos de recuperación y la ausencia de nuevas sesiones anómalas. Registra tiempos y una mejora preventiva.',
    ],
    reference: ['NIST · Cybersecurity Framework', 'https://www.nist.gov/cyberframework'],
  },
  'Programación': {
    tile: 2,
    chapters: { lab: 3, chart: 7, quiz: 6, tasks: 8 },
    chart: {
      title: 'La prueba que faltaba antes de publicar',
      metric: 'Archivos cargados de cinco solicitados',
      unit: '',
      snapshots: [
        ['Compilación inicial', [4, 4, 4, 4, 4], 'En cinco recargas sin caché se sirven cuatro archivos. Red muestra que /assets/catalogo.js devuelve 404. El paquete está en /tienda/assets/. La prueba local usaba la raíz del dominio.'],
        ['Ruta corregida', [5, 5, 5, 5, 5], 'Configura la ruta base /tienda/ y ensaya el paquete compilado bajo ese prefijo. Comprueba las cinco respuestas y añade una prueba que espere el nombre de un producto en pantalla.'],
      ],
    },
    hook: 'Una tienda abre bien en tu portátil, pero en el teléfono el catálogo queda vacío. Sigue la petición para encontrar el fallo.',
    flow: 'Qué ocurre al abrir el catálogo',
    steps: [
      [Globe, 'DNS', 'El navegador necesita una dirección para tienda.example. Si no hay una respuesta válida en caché, consulta al resolvedor.'],
      [Lock, 'HTTPS', 'Antes de intercambiar el catálogo se establece un canal seguro. El navegador verifica que el certificado corresponda al sitio solicitado.'],
      [Server, 'API', 'La interfaz solicita GET /productos. El servidor valida la solicitud y devuelve un estado HTTP y, si corresponde, los datos.'],
      [Laptop, 'Pantalla', 'El navegador convierte la respuesta en tarjetas. Una respuesta 200 con una lista vacía merece un mensaje distinto de un fallo de red.'],
    ],
    scene: 'Una misma tienda vista en una computadora y un teléfono',
    spots: [
      [62, 33, 'Diseño amplio', 'La cabecera comparte espacio con la navegación. Comprueba el orden de lectura sin depender de la posición visual.'],
      [58, 54, 'Catálogo', 'Una colección de productos puede usar una cuadrícula adaptable. Conserva la relación de aspecto de las fotos para evitar saltos.'],
      [88, 57, 'Pantalla táctil', 'Prueba el menú, el tamaño de los botones y el estado sin resultados con un ancho de 360 píxeles.'],
    ],
    quiz: ['Una API devuelve 200 y una lista vacía. ¿Qué debe mostrar la interfaz?', ['Un estado vacío con opción de limpiar filtros', 'Un error de servidor', 'Un indicador de carga permanente'], 0, 'La solicitud terminó correctamente. Una colección vacía es un resultado válido, así que ofrece al usuario una acción para continuar.'],
    tasks: [
      'Crea un archivo HTML con un formulario que tenga un campo de título obligatorio, un botón y una lista vacía.',
      'En el evento submit evita la recarga, quita espacios al título y añade el ticket a la lista con textContent. Rechaza el texto vacío.',
      'Simula tres respuestas de la API del ejemplo. Comprueba que se vea una lista, un estado vacío y un mensaje de error con reintento.',
      'Prueba con teclado y en móvil. Guarda una captura por estado y registra qué cambiaría al conectar un servidor con validación propia.',
    ],
    solution: [
      'Abre la pestaña Red en la versión publicada. Si el HTML responde 200 pero un archivo JS devuelve 404, compara la ruta solicitada con el nombre y la ubicación real del archivo.',
      'En una web alojada en /tienda/, una ruta absoluta /assets/app.js apunta a la raíz del dominio. Configura la ruta base del compilador y comprueba también las mayúsculas.',
      'Prueba el paquete final localmente bajo esa misma ruta. Después del despliegue verifica el catálogo y una recarga directa desde el teléfono.',
    ],
    reference: ['MDN · Guías de desarrollo web', 'https://developer.mozilla.org/es/docs/Learn_web_development'],
  },
  'Inteligencia artificial': {
    tile: 3,
    chapters: { lab: 4, chart: 7, quiz: 6, tasks: 8 },
    chart: {
      title: '¿El asistente sabe cuándo le faltan datos?',
      metric: 'Respuestas verificadas por cada diez preguntas',
      unit: '',
      snapshots: [
        ['Pregunta libre', [5, 6, 5, 7, 6], 'Se repite cinco veces el mismo conjunto de preguntas sobre un manual. El asistente mezcla dos versiones. Una respuesta cuenta solo si el dato y la versión coinciden con la referencia.'],
        ['Con referencia', [8, 9, 8, 9, 9], 'Incluye el fragmento de la versión correcta y pide que identifique la sección o indique si falta información. Hay 43 aciertos en 50 intentos. Revisa los siete restantes y prueba preguntas nuevas antes de generalizar.'],
      ],
    },
    hook: 'Un detector marca tres coches en una foto con cuatro. ¿Qué tan bueno es realmente?',
    flow: 'Cómo evaluar un detector de coches',
    steps: [
      [Boxes, 'Datos', 'Crea un conjunto con vehículos de varios colores y tamaños. Etiqueta cada coche visible siguiendo una misma regla.'],
      [BrainCircuit, 'Entrenar', 'Usa imágenes de entrenamiento para ajustar el modelo. Evita que fotos casi idénticas del mismo encuadre acaben en el conjunto de prueba.'],
      [Search, 'Probar', 'Compara las detecciones con las etiquetas reservadas. Cada coche real puede emparejarse como máximo con una detección correcta.'],
      [ChartColumn, 'Medir', 'Si detecta tres de cuatro y no incluye objetos falsos, la precisión es del 100 % pero la cobertura es del 75 %. Evalúa más imágenes antes de generalizar.'],
    ],
    scene: 'Maquetas de coches sobre una mesa y detecciones en un monitor',
    spots: [
      [50, 78, 'Referencia', 'Cuenta los cuatro coches de la mesa. Antes de medir, acuerda si los objetos parcialmente visibles también cuentan.'],
      [77, 24, 'Predicciones', 'El monitor muestra tres recuadros. Compara con el mismo campo de visión y el mismo instante de la imagen de referencia.'],
      [72, 94, 'Posible omisión', 'El coche blanco está cerca del borde. Verifica si entró en la imagen de la cámara antes de culpar al modelo.'],
    ],
    quiz: ['¿Cómo obtienes una medida honesta del rendimiento final?', ['Probando solo con ejemplos de entrenamiento', 'Reservando casos que el modelo no vio al ajustarse', 'Descartando las respuestas incorrectas'], 1, 'La prueba debe medir generalización. Separa los datos desde el inicio y evita adaptar el modelo a los ejemplos de la prueba final.'],
    tasks: [
      'Elige diez preguntas técnicas sin datos personales. Registra la respuesta esperada y una fuente oficial para cada una.',
      'Usa el mismo formato de solicitud en los diez casos y guarda la respuesta completa con la versión del modelo.',
      'Separa resultados correctos, incompletos, falsos y abstenciones. Repite dos preguntas con otras palabras.',
      'Calcula los aciertos sobre diez e identifica qué tipos de error exigirían una revisión humana antes de usar la respuesta.',
    ],
    solution: [
      'Si una IA propone una configuración con mucha seguridad, extrae sus afirmaciones verificables. Identifica el modelo del equipo, la versión y la función que afirma soportar.',
      'Comprueba la sintaxis y las limitaciones en la documentación del fabricante. Prueba una sola diferencia en un simulador aislado y compara el resultado con una predicción escrita.',
      'Descarta la propuesta si contradice la documentación o no supera las pruebas. Registra la discrepancia y solicita una revisión humana antes de un cambio real.',
    ],
    reference: ['Google · Curso intensivo de aprendizaje automático', 'https://developers.google.com/machine-learning/crash-course?hl=es'],
  },
  'Sistemas operativos': {
    tile: 4,
    chapters: { lab: 3, chart: 5, quiz: 6, tasks: 8 },
    chart: {
      title: 'El proceso se inicia, pero el informe no aparece',
      metric: 'Informes guardados en cada tanda de cuatro',
      unit: '',
      snapshots: [
        ['Servicio', [0, 0, 0, 0, 0], 'En una máquina virtual, journalctl -u informes muestra Permission denied. El proceso usa la cuenta informes. El directorio de salida pertenece a otra cuenta y su grupo solo puede leer y entrar.'],
        ['Acceso ajustado', [4, 4, 4, 4, 4], 'Asigna un directorio de salida exclusivo al servicio de prueba con permisos de escritura y acceso para su cuenta. Repite las cinco tandas, abre los archivos y comprueba que las demás cuentas sigan sin poder modificarlos.'],
      ],
    },
    hook: 'El informe se guarda cuando lo ejecutas tú, pero el servicio automático falla. ¿Con qué identidad está trabajando?',
    flow: 'De la aplicación al disco en Linux',
    steps: [
      [FileText, 'Archivo', 'El servicio intenta abrir /var/log/informes/resumen.log. Necesita poder recorrer los directorios de la ruta.'],
      [UserRound, 'Identidad', 'El proceso utiliza un usuario y unos grupos. Sus permisos pueden ser distintos de los de la persona que lo inició.'],
      [Cpu, 'Kernel', 'El sistema evalúa permisos de la ruta y del archivo, además de controles adicionales como ACL o políticas de seguridad.'],
      [HardDrive, 'Disco', 'Si el acceso se permite, aún puede fallar la escritura por falta de espacio o porque el sistema de archivos es de solo lectura.'],
    ],
    scene: 'Un monitor de procesos en un escritorio Linux',
    spots: [
      [51, 22, 'Medidores', 'Observa si la presión de memoria o CPU es sostenida. Un pico breve no basta para explicar una caída.'],
      [47, 48, 'Procesos', 'Identifica el PID y el usuario del proceso antes de relacionarlo con un servicio.'],
      [72, 46, 'Consumo', 'Compara el uso de recursos con los registros de la misma hora. Documenta los datos antes de intervenir.'],
    ],
    quiz: ['Un archivo es legible, pero el usuario no puede atravesar su directorio. ¿Qué permiso revisas en la carpeta?', ['Ejecución (x)', 'Escritura (w)', 'Solo lectura (r)'], 0, 'En un directorio, x permite atravesarlo para acceder a una entrada conocida. La lectura por sí sola permite enumerar nombres.'],
    tasks: [
      'En una máquina virtual propia con Linux crea un archivo de práctica con touch informe-demo.txt. Inspecciónalo con ls -l informe-demo.txt.',
      'Prueba chmod 640 informe-demo.txt y compara los nueve símbolos con el simulador de permisos.',
      'En un directorio de práctica accesible, verifica la lectura con otra cuenta de prueba del grupo. Esa cuenta no debería poder modificar el archivo con los permisos básicos.',
      'Compara systemctl status y journalctl -u para un servicio de prueba instalado. Guarda el estado y la primera línea que explica el fallo, si la hay.',
    ],
    solution: [
      'Distingue “no arrancó” de “arrancó y falló”. En systemd compara el estado actual y la habilitación de inicio. Revisa el registro del arranque con journalctl -b -u nombre-servicio.',
      'Si aparece Permission denied, identifica usuario, ruta y permisos de cada directorio. Si se informa de un puerto ocupado, identifica primero el proceso que lo utiliza.',
      'Corrige únicamente la causa verificada en el entorno de prueba. Comprueba el servicio tras un nuevo arranque y valida la función que usa la aplicación.',
    ],
    reference: ['Ubuntu · Introducción a la terminal', 'https://ubuntu.com/tutorials/command-line-for-beginners'],
  },
  'Bases de datos': {
    tile: 5,
    chapters: { lab: 4, chart: 6, quiz: 5, tasks: 8 },
    chart: {
      title: '¿Valió la pena crear el índice?',
      metric: 'Duración de la consulta en cinco pruebas',
      unit: 'ms',
      snapshots: [
        ['Sin índice', [186, 171, 178, 175, 182], 'Busca los diez tickets más recientes de una persona en una copia grande. El plan recorre toda la tabla y ordena el resultado. Al ordenar los cinco tiempos, el valor central es 178 ms.'],
        ['Con índice', [19, 21, 17, 18, 22], 'Prueba un índice sobre (requester_id, created_at) con los mismos datos y filtros. La mediana baja a 19 ms. Compara los identificadores en el mismo orden y mide también el coste de insertar tickets.'],
      ],
    },
    hook: 'Una persona abre dos incidencias y otra ninguna. ¿Por qué desaparece la segunda de tu informe?',
    flow: 'Cómo construir un informe de incidencias',
    steps: [
      [Users, 'Usuarios', 'La tabla usuarios contiene a Ana (1) y Leo (2). Sus nombres se pueden repetir, sus claves primarias son únicas.'],
      [FileText, 'Tickets', 'Los tickets 41 y 42 tienen requester_id = 1. Esa clave foránea enlaza ambos con Ana. Leo no tiene ninguno.'],
      [Table2, 'Unión', 'Un LEFT JOIN desde usuarios incluye a Leo con columnas de ticket nulas. Un INNER JOIN devuelve únicamente las coincidencias de Ana.'],
      [ChartColumn, 'Recuento', 'Agrupa por identificador de usuario y cuenta el id del ticket. COUNT(t.id) devuelve 2 para Ana y 0 para Leo porque ignora nulos.'],
    ],
    scene: 'Boceto de un modelo relacional sobre una mesa',
    spots: [
      [24, 29, 'Usuarios', 'Cada fila identifica una persona. La clave primaria evita confundir a personas con el mismo nombre.'],
      [50, 48, 'Tickets', 'Una incidencia apunta a la persona que la abrió mediante requester_id. Una persona puede tener varias incidencias.'],
      [73, 75, 'Comentarios', 'Cada comentario guarda ticket_id. Unir comentarios antes de contar tickets puede multiplicar las filas del informe.'],
    ],
    quiz: ['Tras un LEFT JOIN, ¿qué cuenta cero cuando una persona no tiene tickets?', ['COUNT(*)', 'COUNT(usuarios.id)', 'COUNT(tickets.id)'], 2, 'La fila del usuario sigue presente. Solo el identificador del ticket ausente es nulo, y COUNT(columna) omite esos valores.'],
    tasks: [
      'En una base de práctica crea usuarios con id como clave primaria y nombre. Añade Ana (1) y Leo (2).',
      'Crea la tabla de tickets del ejemplo. Declara requester_id como referencia a usuarios(id) e inserta dos tickets para Ana.',
      'Compara las dos uniones del simulador y luego agrupa por usuario. Verifica que Leo solo aparezca con la unión externa.',
      'Dentro de una transacción de prueba intenta registrar un ticket para el usuario inexistente 99. Confirma que la restricción lo rechaza y revierte la transacción.',
    ],
    solution: [
      'Anota la consulta lenta, el número de filas y el tiempo de referencia. Para un historial por usuario, revisa con EXPLAIN si se filtra toda la tabla y después se ordena.',
      'En una copia de prueba, compara el plan con un índice sobre (requester_id, created_at) para un filtro por usuario y orden por fecha. Una tabla pequeña puede seguir favoreciendo el recorrido completo.',
      'Verifica que el resultado sea idéntico. Compara mediciones repetidas, espacio y coste de escritura antes de conservar el índice.',
    ],
    reference: ['PostgreSQL · Tutorial de consultas y uniones', 'https://www.postgresql.org/docs/current/tutorial-join.html'],
  },
  'Cloud y DevOps': {
    tile: 6,
    chapters: { lab: 3, chart: 7, quiz: 6, tasks: 9 },
    chart: {
      title: '¿Cuándo conviene detener el despliegue?',
      metric: 'Respuestas HTTP 503 por cada cien peticiones',
      unit: '',
      snapshots: [
        ['Versión nueva', [1, 4, 11, 23, 29], 'El equipo acordó detener la entrega si dos tandas seguidas superan cinco errores por cien. La tercera y la cuarta lo confirman. Detén la ampliación y revisa la salud de las réplicas.'],
        ['Versión estable', [3, 1, 0, 0, 0], 'Tras verificar la compatibilidad de los datos, se devuelve el tráfico a la versión anterior. Las últimas tres tandas no muestran errores. Confirma la latencia y completa una compra de prueba antes de cerrar el incidente.'],
      ],
    },
    hook: 'La versión nueva pasó todas las pruebas, pero la tienda dejó de responder. Sigue el trayecto de una petición.',
    flow: 'Qué hay detrás de una tienda en la nube',
    steps: [
      [Globe, 'Dominio', 'DNS dirige el navegador hacia la entrada pública del servicio. Verifica el nombre, la dirección y el certificado esperado.'],
      [Network, 'Balanceo', 'El balanceador consulta la salud de las réplicas. Si una falla, deja de enviarle peticiones cuando se alcanza el umbral configurado.'],
      [Cloud, 'Réplicas', 'Dos copias ejecutan la misma versión. Para tolerar el fallo de una zona, distribúyelas y comprueba que la capacidad restante sea suficiente.'],
      [Database, 'Datos', 'Las réplicas consultan una base privada. Si es una dependencia común sin redundancia, todavía puede detener el servicio completo.'],
    ],
    scene: 'Un pasillo de servidores en un centro de datos',
    spots: [
      [19, 40, 'Cómputo', 'Dos máquinas pueden caer a la vez si comparten alimentación. Investiga las dependencias reales de cada réplica.'],
      [56, 14, 'Infraestructura', 'La energía y la refrigeración sostienen el servicio físico. El proveedor documenta qué parte administra.'],
      [83, 62, 'Redundancia', 'Dos racks distintos en la misma sala no equivalen a dos zonas de disponibilidad. Valida los dominios de fallo.'],
    ],
    quiz: ['Si añades dos réplicas del mismo tamaño, ¿qué tipo de escalado aplicas?', ['Vertical', 'Horizontal', 'Archivado'], 1, 'Escalar horizontalmente aumenta el número de instancias. Dar más CPU a una única instancia sería escalado vertical.'],
    tasks: [
      'Crea una página de prueba con un texto de versión y una comprobación automática de que el título está presente.',
      'Define un flujo de integración que instale dependencias, pruebe y compile. Rompe el título deliberadamente en una rama de práctica.',
      'Verifica que el fallo bloquee la publicación. Corrige el título y despliega el mismo artefacto probado en un entorno de ensayo.',
      'Vuelve a la versión anterior y comprueba el texto de versión y una petición real. Registra cuánto tardó la recuperación.',
    ],
    solution: [
      'Compara el instante del despliegue con los errores. Si la versión nueva devuelve 503 y la anterior está sana, detén el avance y evalúa la reversión conforme al procedimiento acordado.',
      'Comprueba compatibilidad de datos antes de revertir. Si la reversión es segura, devuelve tráfico a la versión estable y verifica respuestas, errores y latencia.',
      'En ensayo contrasta variables, puerto de escucha, ruta de salud y dependencias. Añade una prueba que detecte esa diferencia en el siguiente despliegue.',
    ],
    reference: ['GitHub Docs · Acciones y flujos de trabajo', 'https://docs.github.com/es/actions'],
  },
  'Hardware y electrónica': {
    tile: 7,
    chapters: { lab: 2, chart: 6, quiz: 5, tasks: 8 },
    chart: {
      title: '¿Puede la memoria explicar la lentitud?',
      metric: 'Tiempo para abrir el mismo documento',
      unit: 's',
      snapshots: [
        ['Carga habitual', [3, 4, 8, 12, 16], 'Con la misma carga, mide cada dos minutos. En la última apertura la RAM alcanza el 97 % y aumenta la actividad de disco. El tiempo crece aunque la CPU aún tiene margen.'],
        ['Menos aplicaciones', [3, 3, 4, 3, 3], 'Repite desde el inicio sin la aplicación de mayor consumo. Comprueba que baja la paginación y que el tiempo de apertura se estabiliza. Para confirmar el efecto, repite las dos series en orden inverso.'],
      ],
    },
    hook: 'El portátil arranca rápido y a los diez minutos se vuelve lento. ¿Qué medirías antes de comprar una pieza?',
    flow: 'Qué pasa al abrir una fotografía',
    steps: [
      [HardDrive, 'SSD', 'El archivo comprimido se conserva en almacenamiento. El sistema lee los bloques necesarios para abrirlo.'],
      [MemoryStick, 'RAM', 'La aplicación reserva memoria de trabajo. Una imagen de 4000 × 3000 píxeles con cuatro bytes por píxel ocupa unos 48 MB sin comprimir.'],
      [Cpu, 'CPU', 'El procesador coordina la decodificación y aplica operaciones de edición. Una frecuencia sostenida baja puede alargar la tarea.'],
      [Laptop, 'Pantalla', 'El sistema gráfico presenta la imagen. Cambiar el zoom exige volver a dibujar, aunque el archivo original siga intacto.'],
    ],
    scene: 'Interior de una computadora con ventilación, RAM y tarjeta gráfica',
    spots: [
      [34, 33, 'Refrigeración', 'El ventilador ayuda a retirar calor del disipador. Compara temperatura y frecuencia bajo la misma carga, sin tocar componentes en funcionamiento.'],
      [70, 33, 'RAM', 'Los dos módulos alojan datos de trabajo. Revisa memoria disponible y paginación antes de recomendar una ampliación.'],
      [59, 80, 'Tarjeta gráfica', 'Esta tarjeta procesa gráficos. Comprueba si la tarea usa la GPU y si sus controladores son compatibles.'],
    ],
    quiz: ['¿Qué observación apoya la hipótesis de limitación térmica?', ['Sube la temperatura y baja la frecuencia con la misma tarea', 'Un archivo pesa 2 GB', 'La pantalla tiene más brillo'], 0, 'La caída de frecuencia bajo la misma carga es una pista. Confírmala con los límites del fabricante y los indicadores de limitación del equipo.'],
    tasks: [
      'Registra modelo, RAM, tipo de almacenamiento y sistema operativo en una ficha sin números de serie.',
      'En reposo anota uso de CPU, memoria disponible y actividad del disco. Añade temperatura si el equipo la informa.',
      'Abre tu carga de trabajo habitual y repite las mediciones al minuto y a los diez minutos. Detén la prueba ante cualquier aviso de seguridad.',
      'Cierra una aplicación prescindible y compara el tiempo de respuesta. Conserva todo lo demás igual para poder interpretar la diferencia.',
    ],
    solution: [
      'Si la RAM disponible cae y la paginación aumenta al aparecer la lentitud, repite con menos aplicaciones. Si mejora, investiga qué proceso consume la memoria.',
      'Con memoria estable, compara CPU, temperatura, frecuencia y actividad del disco. Una actualización en segundo plano puede explicar un pico sin que exista daño físico.',
      'Documenta el patrón reproducible. Ante avisos térmicos apaga el equipo y consulta al servicio técnico. No abras la fuente ni manipules el equipo energizado.',
    ],
    reference: ['Microsoft · Monitor de procesos', 'https://learn.microsoft.com/es-es/sysinternals/downloads/process-explorer'],
  },
  'Soporte técnico': {
    tile: 8,
    chapters: { lab: 3, chart: 8, quiz: 6, tasks: 9 },
    chart: {
      title: '¿Se cumple el plazo de primera respuesta?',
      metric: 'Minutos hasta la primera respuesta en cinco tickets',
      unit: 'min',
      snapshots: [
        ['Cola inicial', [8, 32, 17, 26, 12], 'El plazo de ejemplo es de 15 minutos. Solo el primer ticket y el quinto llegan a tiempo. El cumplimiento es 2 de 5, un 40 %. El tiempo hasta resolverlos es otra medida.'],
        ['Nueva asignación', [7, 14, 11, 16, 9], 'En cinco tickets comparables, la asignación de una persona de guardia permite responder a cuatro a tiempo. El cumplimiento sube al 80 %. Investiga el cuarto ticket y amplía la muestra antes de cambiar la política.'],
      ],
    },
    hook: '“No imprime nada”. Convierte esa frase en un ticket que otra persona pueda continuar sin repetir toda la investigación.',
    flow: 'La ruta de un trabajo de impresión',
    steps: [
      [FileText, 'Documento', 'Anota la aplicación, la impresora seleccionada y el mensaje exacto. Comprueba si una página de prueba sin datos privados sí se puede enviar.'],
      [ListChecks, 'Cola', 'Observa si el trabajo aparece pendiente, pausado o con error. Evita cancelar trabajos de otras personas.'],
      [Cable, 'Conexión', 'Distingue una impresora local de una compartida. Comprueba si un segundo usuario de la misma oficina tiene el mismo síntoma.'],
      [Printer, 'Impresora', 'Revisa los avisos del panel y las bandejas accesibles. Confirma la recuperación con una impresión autorizada y con el usuario.'],
    ],
    scene: 'Una técnica consulta el aviso de una impresora con papel atascado',
    spots: [
      [37, 36, 'Mensaje', 'Registra el código de aviso y la hora. Evita capturar nombres de documentos o datos de terceros.'],
      [27, 65, 'Salida', 'Se ve papel arrugado. Sigue el procedimiento del fabricante para el modelo y evita las partes calientes o móviles.'],
      [36, 84, 'Bandeja', 'Comprueba formato, guías y cantidad de papel. Cierra la bandeja y solicita una página de prueba.'],
    ],
    quiz: ['Un equipo de contabilidad no puede imprimir y dispone de otra impresora. ¿Qué necesitas antes de asignar prioridad?', ['La antigüedad de la persona', 'El precio de la impresora', 'El alcance, el plazo y si la alternativa es viable'], 2, 'Impacto y urgencia se valoran con evidencia. La alternativa solo reduce el impacto si permite terminar la tarea a tiempo y con privacidad.'],
    tasks: [
      'Crea un ticket ficticio con identificador, hora, ubicación, modelo, síntoma textual y persona de contacto.',
      'Registra dos pruebas de alcance. Comprueba si falla otro documento y si le ocurre a otra persona.',
      'Selecciona prioridad según una política de ejemplo y escribe una actualización con próxima hora de contacto.',
      'Cierra el caso solo después de una prueba funcional. Registra causa, actuación autorizada y confirmación.',
    ],
    solution: [
      'Si te piden acceso administrativo para instalar una aplicación, identifica la necesidad, el responsable y el plazo. Pregunta por el nombre y la procedencia del programa.',
      'Revisa el catálogo aprobado y la política de instalación. Si existe un paquete gestionado, solicita su distribución. Si requiere excepción, escálala por el canal definido.',
      'Comunica el siguiente paso y registra la autorización. Valida que la aplicación funcione con la cuenta habitual, sin compartir credenciales ni otorgar permisos permanentes innecesarios.',
    ],
    reference: ['Atlassian · Gestión de incidentes', 'https://www.atlassian.com/es/incident-management'],
  },
  'Certificaciones y formación': {
    tile: 9,
    chapters: { lab: 4, chart: 7, quiz: 6, tasks: 8 },
    chart: {
      title: '¿Podría otra persona repetir tu práctica?',
      metric: 'Pasos reproducibles de un total de cinco',
      unit: '',
      snapshots: [
        ['Primer borrador', [2, 3, 1, 3, 2], 'Cinco personas intentan repetir el laboratorio usando tu informe. Ninguna completa los cinco pasos. En las notas se repite una duda sobre qué interfaz conectar en el simulador.'],
        ['Con diagrama', [5, 4, 5, 5, 5], 'Añade un esquema con interfaces, direcciones y el resultado esperado de cada prueba. Cuatro de cinco lectores completan el ejercicio. Revisa el paso pendiente con la quinta persona y documenta la limitación.'],
      ],
    },
    hook: 'Una oferta pide “conocimientos de redes”. ¿Qué podrías enseñar en una entrevista para demostrar que los tienes?',
    flow: 'De una vacante a una prueba de habilidad',
    steps: [
      [Search, 'Objetivo', 'Traduce el requisito general a una tarea observable. Por ejemplo, explicar por qué dos equipos de una oficina no se comunican.'],
      [FlaskConical, 'Práctica', 'Construye un entorno pequeño y reproducible en un simulador. Define el resultado esperado antes de hacer cambios.'],
      [ClipboardCheck, 'Evidencia', 'Guarda un diagrama, la prueba inicial, una hipótesis y la comprobación final. Retira datos personales y credenciales.'],
      [BookOpen, 'Revisión', 'Pide a otra persona que repita la prueba solo con tu guía. Anota en qué paso necesitó ayuda y mejora esa parte.'],
    ],
    scene: 'Un proyecto de redes documentado en un portátil y un cuaderno',
    spots: [
      [75, 29, 'Diagrama', 'Nombra cada dispositivo y explica qué conexiones son necesarias. Usa direcciones y nombres ficticios.'],
      [42, 72, 'Bitácora', 'Registra la hipótesis antes de cambiar algo. Una prueba que descarta una causa también demuestra aprendizaje.'],
      [61, 63, 'Comparación', 'Vincula el dibujo con la configuración ensayada. Explica qué diferencia produjo el resultado final.'],
    ],
    quiz: ['¿Qué pieza de portafolio permite evaluar mejor un diagnóstico?', ['Una lista de herramientas', 'Un caso reproducible con evidencia antes y después', 'Una captura del escritorio'], 1, 'Una prueba reproducible muestra tu razonamiento y permite que otra persona compruebe el resultado.'],
    tasks: [
      'Semana 1. Elige un requisito de una oferta, consulta el temario oficial y redacta una prueba de diagnóstico inicial.',
      'Semana 2. Completa un laboratorio guiado y repítelo sin la guía. Anota en qué paso te detuviste.',
      'Semana 3. Cambia una variable, diagnostica el resultado y crea un diagrama con las pruebas antes y después.',
      'Semana 4. Presenta el proyecto en tres minutos. Recoge una pregunta de otra persona y publica una revisión sin datos sensibles.',
    ],
    solution: [
      'Elige “diagnóstico de red local”. El objetivo será distinguir un fallo de enlace de una dirección incorrecta en una red simulada de dos equipos.',
      'Documenta direcciones, máscara y estado de los enlaces. Cambia una máscara en la copia del escenario, registra qué equipos se comunican y explica por qué.',
      'Entrega un diagrama, una matriz de resultados y pasos de reproducción. Considera logrado el objetivo si otra persona reproduce el fallo y la reparación. Aclara que el caso no evalúa redundancia ni redes de producción.',
    ],
    reference: ['Microsoft Learn · Credenciales', 'https://learn.microsoft.com/es-es/credentials/'],
  },
}
