# Proyecto: portfolio de Ariadna Galván Navarro

Portfolio personal de una desarrolladora junior (estudia DAM). Debe verse como obra de una diseñadora web experta: sobrio, preciso, con un solo gesto memorable por pantalla.

## Stack (no cambiar sin preguntar)
- React 19 + Vite, JavaScript (JSX), sin TypeScript.
- Tailwind CSS 3.4 (NO la v4). Config en tailwind.config.js.
- Framer Motion para animación, lucide-react para iconos.
- three + @react-three/fiber (v9) para 3D. No añadir librerías pesadas sin preguntar.

## Contenido
- Nada que enseñe el código de la web (ni lentes, ni ventanas de código, ni "pregúntame por el código"): decisión de Ariadna.
- Web bilingüe: inglés y español (selector EN/ES, hook useLang). Todo texto existe en los dos idiomas.
- Todo el contenido personal y los textos de interfaz viven en src/data/content.js (objetos `en` y `es`). Los componentes no llevan texto escrito a mano.
- La docencia (profesora particular) no se menciona: el foco es la informática y sus habilidades técnicas (decisión de Ariadna).
- Solo se habla de informática: Java, SQL, HTML5/CSS3, sistemas informáticos. NO mencionar Biología ni inventar tecnologías o proyectos que no estén en el CV o en el README de su GitHub (github.com/ari2dev), que es la fuente de la caja de herramientas (toolbox en content.js).

## Diseño
- Estilo editorial. Fondo sólido: blanco puro #FFFFFF (por defecto, data-theme="light") o negro puro #000000 (data-theme="dark"), con selector Blanco/Negro en el navbar. Texto #0A0A0A / #FFFFFF, secundarios en gris neutro, botones y bordes de alto contraste (bg-ink text-paper).
- Los colores son variables CSS en src/index.css y se usan con las clases bg-paper, text-ink, text-mute, bg-accent, bg-accent2.
- El coral (acento) solo en detalles pequeños (punto de disponibilidad, barras). NADA de azul.
- Tipografía: Bricolage Grotesque para titulares (clases font-display / font-serif, que ya no es serif) y Geist para el texto; Geist Mono para etiquetas.
- Hero: el avatar mira hacia el cursor (AvatarStage). Base: public/avatar/center.webp; encima, una capa de ojos que muestra fotogramas de las secuencias de Ariadna, guardadas como tiras de 16 fotogramas en public/avatar/gaze/ (cd, cl, cr, cu entre centro y cada dirección; lr, ud, ld, lu, rd, ru entre direcciones). Los ojos se pintan en un canvas con la imagen (al píxel, sin capas encima). La mirada se fija (histéresis y una breve espera antes de cambiar de destino) y viaja por esos caminos fotograma a fotograma por la ruta más corta, rápida al arrancar y suave al llegar; nunca salta ni mezcla imágenes. Sin parpadeo (no hay fotogramas de ojos cerrados). Respiración y giro mínimo de la cabeza. Sin vídeo: en móvil el avatar del hero se queda quieto (las tiras ni se descargan); el resto de animaciones igual.
- Gestos propios (Ariadna los quiere): pantalla de entrada con "Hola" en varios idiomas y luego su nombre (Preloader + useIntro, una vez por sesión, se salta con clic/tecla), hero con avatar protagonista y su nombre en cinta infinita que reacciona al scroll (mix-blend-difference), cápsula de disponibilidad y rol; sin vídeo (también en móvil), títulos de sección letra a letra, Sobre mí con frase palabra a palabra y retrato de estudio que se descubre, botones redondos magnéticos (RoundButton + Magnetic), proyectos en carrusel infinito arrastrable con haz de escaneo (estilo esdrasmujica; el "código" es texto decorativo generado desde los datos del proyecto, no código de la web), esfera 3D del stack + caja de herramientas, footer en tinta con curva que se aplana y cambio de tema con onda circular. El footer no lleva copyright, tiempo de carga ni aviso de cookies (decisión de Ariadna).
- Icono de la pestaña: "agn." en blanco sobre negro con punto coral (public/favicon*), sin foto (decisión de Ariadna).
- Fotos: retrato_estudio (src/assets/retrato_estudio.webp) en Sobre mí, Contacto, footer y vista rápida; nunca en el hero (ahí va el avatar).
- Experiencia de usuario: la información importante se ve sin pasar el ratón; sistema común en index.css (.card, .btn-primary, .btn-ghost, .chip, .eyebrow).
- Sin interruptor de animaciones (decisión de Ariadna): useCalm() solo refleja prefers-reduced-motion del sistema. Nada de cursor personalizado. Animación con intención: dinámica (Ariadna pidió una web impactante), pero siempre respondiendo a la persona y apagable.
- El movimiento debe responder a la acción de la persona (cursor, scroll), no animar todo por animar.

## Rendimiento y accesibilidad
- 60 fps. Versión simplificada en móvil/táctil (hook useIsTouch).
- Respetar prefers-reduced-motion.
- Contacto sin formulario: email y "Contrátame" abren Gmail (lib/mail.js → gmailProps).
- Cargar Three.js con lazy.

## Estructura
src/components: AvatarStage (avatar que mira al cursor), Preloader, Navbar, Hero, About, Projects (carrusel con escaneo), TechUniverse (esfera del stack sin Three.js + caja de herramientas por pestañas), Journey, Footer (también es la sección de contacto, id="contact"), CommandPalette (Ctrl/⌘ K), QuickView (vista de 60 s para recruiters), Section, RoundButton, Magnetic, TechIcon, ProgressRail
src/hooks: useLang (idioma), useUI (tema, useCalm = prefers-reduced-motion, paleta, vista rápida), useIntro, useSpotlight, useIsTouch, useTheme, useActiveSection
src/data: content.js (contenido personal), sections.js (navegación)
src/lib: mail.js (enlaces de Gmail)

## Reglas de trabajo
- Antes de cambiar nada, lee los archivos afectados.
- Cambios pequeños y revisables.
- Al terminar, ejecuta npm run build y corrige los errores.
- Di qué NO has podido comprobar.
- Web corta y concisa (decisión de Ariadna): secciones Inicio, Sobre mí, Proyectos, Stack, Trayectoria y cierre/contacto. No añadir secciones sin preguntar. El hero actual le gusta: no cambiarlo sin que lo pida.
