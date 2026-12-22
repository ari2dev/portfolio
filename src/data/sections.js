// Estructura de navegación compartida por Navbar, ProgressRail y la paleta de comandos.
// La etiqueta de cada enlace sale del idioma activo: t.ui.nav[id].
export const links = ['about', 'projects', 'skills', 'journey', 'contact']

// El hero no tiene enlace en la barra, pero sí sección en la página:
// navbar y raíl observan exactamente esta misma lista.
export const sectionIds = ['hero', ...links]
