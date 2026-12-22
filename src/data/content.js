// ✏️ Edit here and the whole site updates.
// Datos que no cambian con el idioma.
export const profile = {
  name: 'Ariadna Galván Navarro',
  shortName: 'Ariadna Galván',
  first: 'Ariadna',
  last: 'Galván',
  initials: 'AG',
  email: 'ariadnagalnav2@gmail.com',
  github: 'https://github.com/ari2dev',
  linkedin: 'https://www.linkedin.com/in/ariadna-galvan-navarro-807848335/',
  cv: '/cv-ariadna.pdf',
  // Avatar del hero (public/avatar/center.webp); las secuencias de ojos están en public/avatar/gaze/.
  avatar: '/avatar/center.webp',
  stack: ['Java', 'Spring Boot', 'SQL', 'PHP', 'Laravel', 'React'],
  studying: 'DAM · IES Lomo de la Herradura',
}

export const ticker = ['Java', 'PHP', 'Laravel', 'React', 'Node', 'SQL', 'HTML5', 'CSS3', 'Tailwind']


// Saludos de la pantalla de entrada (después aparece el nombre).
export const greetings = ['Hola', 'Hello', 'Bonjour', 'Ciao', 'Olá', 'Hallo', 'Hej', 'Salve']

export const universe = {
  nodes: [
    { id: 'java', label: 'Java', group: 'core' },
    { id: 'sql', label: 'SQL', group: 'core' },
    { id: 'php', label: 'PHP', group: 'core' },
    { id: 'js', label: 'JavaScript', group: 'core' },
    { id: 'html', label: 'HTML5', group: 'web' },
    { id: 'css', label: 'CSS3', group: 'web' },
    { id: 'tailwind', label: 'Tailwind', group: 'web' },
    { id: 'react', label: 'React', group: 'web' },
    { id: 'laravel', label: 'Laravel', group: 'web' },
    { id: 'node', label: 'Node.js', group: 'tools' },
    { id: 'os', label: 'OS', group: 'tools' },
    { id: 'oop', label: 'OOP', group: 'tools' },
    { id: 'ts', label: 'TypeScript', group: 'core' },
    { id: 'mysql', label: 'MySQL', group: 'core' },
    { id: 'postgres', label: 'PostgreSQL', group: 'core' },
    { id: 'mongo', label: 'MongoDB', group: 'core' },
    { id: 'spring', label: 'Spring Boot', group: 'web' },
    { id: 'git', label: 'Git', group: 'tools' },
    { id: 'docker', label: 'Docker', group: 'tools' },
    { id: 'github', label: 'GitHub Actions', group: 'tools' },
    { id: 'linux', label: 'Linux', group: 'tools' },
  ],
  links: [
    ['me', 'java'], ['me', 'sql'], ['me', 'php'], ['me', 'react'], ['me', 'html'], ['me', 'os'],
    ['java', 'oop'], ['java', 'sql'], ['php', 'laravel'], ['laravel', 'sql'], ['laravel', 'tailwind'],
    ['html', 'css'], ['css', 'tailwind'], ['react', 'js'], ['js', 'node'], ['react', 'tailwind'], ['html', 'js'], ['node', 'os'],
    ['me', 'spring'], ['me', 'git'], ['java', 'spring'], ['spring', 'postgres'], ['spring', 'mysql'],
    ['ts', 'js'], ['ts', 'react'], ['node', 'mongo'], ['sql', 'mysql'], ['sql', 'postgres'],
    ['laravel', 'mysql'], ['git', 'github'], ['github', 'docker'], ['docker', 'linux'], ['os', 'linux'],
  ],
}

// Caja de herramientas completa (fuente: CV y README de github.com/ari2dev).
const toolboxItems = {
  languages: ['Java', 'PHP', 'JavaScript', 'TypeScript', 'SQL'],
  frameworks: ['Spring Boot', 'Laravel', 'Node.js', 'React'],
  databases: ['MySQL', 'PostgreSQL', 'MongoDB'],
  web: ['HTML5', 'CSS3', 'Tailwind CSS'],
  devops: ['Git', 'GitHub', 'GitHub Actions (CI/CD)', 'Docker', 'Linux', 'VS Code', 'IntelliJ IDEA'],
}

const en = {
  meta: { lang: 'en', title: 'Ariadna Galván' },
  ui: {
    nav: { about: 'About', projects: 'Work', skills: 'Stack', journey: 'Journey', contact: 'Contact' },
    hireMe: 'Hire me',
    mailSubject: 'Contact from your portfolio',
    theme: 'Background',
    white: 'White',
    black: 'Black',
    available: 'Available — junior roles',
    downloadCv: 'Download CV',
    quickViewHint: 'For recruiters in a hurry',
    commandPlaceholder: 'Type a command or search…',
    commandEmpty: 'No results. Try “projects” or “cv”.',
    commandGroups: { go: 'Go to', actions: 'Actions' },
    commands: {
      about: 'About me', projects: 'Selected work', journey: 'Journey', contact: 'Contact',
      cv: 'Download CV', email: 'Copy email', theme: 'Toggle light / dark', lang: 'Cambiar a español',
      quick: 'Open 60-second view', github: 'Open GitHub', linkedin: 'Open LinkedIn', skills: 'Tech universe'
    },
    close: 'Close',
    copyEmail: 'Copy email',
    copied: 'Copied',
    aboutLead: 'A logical mind for what runs under the hood.',
    universe: { core: 'Languages & data', web: 'Frameworks & web', tools: 'Tools & systems', hint: 'Drag to rotate · click to spin', reset: 'Reset' },
    journeyCols: { work: 'Experience', education: 'Education' },
    sections: {
      projects: { title: 'Selected work' },
      skills: { title: 'Tech universe' },
      journey: { title: 'Journey' },
      contact: { title: 'Let’s talk' },
    },
    tldr: {
      title: 'Ariadna in 60 seconds',
      role: 'Role',
      stack: 'Core stack',
      education: 'Education',
      experience: 'Experience',
      strengths: 'Strengths',
      status: 'Status',
    },
  },
  roles: ['Software Developer', 'Java & SQL', 'Full-stack with Laravel & React'],
  about: 'Software developer and analyst. I enjoy turning complex problems into clear, logical steps. At IES Lomo de la Herradura I write Java for management systems and design relational databases with SQL. Beyond the degree, I build full-stack web applications with Laravel, PHP and React, and REST APIs with Spring Boot and Node.js. I work with Git and GitHub Actions, containerise with Docker and move comfortably around Linux and computer systems.',
  toolbox: {
    title: 'Full toolbox',
    groups: [
      { id: 'languages', title: 'Languages', items: toolboxItems.languages },
      { id: 'frameworks', title: 'Frameworks & libraries', items: toolboxItems.frameworks },
      { id: 'databases', title: 'Databases', items: toolboxItems.databases },
      { id: 'web', title: 'Web development', items: toolboxItems.web },
      { id: 'api', title: 'APIs & architecture', items: ['REST APIs', 'JSON', 'JWT / authentication', 'MVC architecture', 'ORM (JPA/Hibernate, Eloquent)'] },
      { id: 'devops', title: 'DevOps & tools', items: toolboxItems.devops },
      { id: 'quality', title: 'Methodologies', items: ['Agile (Scrum)'] },
    ],
  },
  availability: 'Open to professional opportunities and junior roles. Eager to contribute, learn fast and deliver value from day one.',
  projects: [
    {
      icon: 'Coffee',
      title: 'Enterprise Management System',
      kind: 'Backend · Java',
      tech: ['Java', 'SQL', 'OOP'],
      desc: 'Core business logic built with object-oriented principles and optimised relational SQL structures for data integrity.',
      status: 'High modularity and clean architectural patterns.',
    },
    {
      icon: 'Layers',
      title: 'Full-Stack Web App with Laravel',
      kind: 'Full-stack · PHP',
      tech: ['Laravel', 'PHP', 'SQL', 'Tailwind'],
      desc: 'Web application with secure backend routing, Eloquent ORM data management and a clean, responsive interface.',
      status: 'Scalable MVC architecture.',
    },
    {
      icon: 'Atom',
      title: 'Interactive React Dashboard',
      kind: 'Frontend · React',
      tech: ['React', 'JavaScript', 'REST APIs'],
      desc: 'Dynamic dashboard made of modular React components, with state management and modern UI practices.',
      status: 'Optimised render cycles and smooth UX.',
    },
  ],
  journey: [
    { type: 'education', icon: 'Code2', title: 'Higher Diploma in DAM (Multiplatform App Development)', place: 'IES Lomo de la Herradura', period: '2025 — Present', desc: 'Advanced Java programming, software lifecycle, algorithms and database design.' },
    { type: 'work', icon: 'Briefcase', title: 'IT intern', place: 'PC Seguridad', period: 'May – Jun 2025', desc: 'Hands-on IT work in a professional environment: maintaining computer systems, supporting users and keeping operational workflows running.' },
  ],
  competencies: [
    'Fast learner of new tools and environments',
    'Version control with Git and CI/CD with GitHub Actions',
    'Comfortable managing operating systems, Linux included',
    'Driving licence B — own car',
    'Flexible schedule and geographic availability',
  ],
  tldr: {
    role: 'Junior software developer (DAM student)',
    education: 'Higher Diploma in DAM — IES Lomo de la Herradura (2025 — present)',
    experience: 'IT intern at PC Seguridad (2025): systems maintenance and support',
    strengths: 'Java and SQL, relational database design, full-stack web (Laravel, React), REST APIs, Git and Docker',
    status: 'Open to junior roles and internships',
  },
}

const es = {
  meta: { lang: 'es', title: 'Ariadna Galván' },
  ui: {
    nav: { about: 'Sobre mí', projects: 'Proyectos', skills: 'Stack', journey: 'Trayectoria', contact: 'Contacto' },
    hireMe: 'Contrátame',
    mailSubject: 'Contacto desde tu portfolio',
    theme: 'Fondo',
    white: 'Blanco',
    black: 'Negro',
    available: 'Disponible — puestos junior',
    downloadCv: 'Descargar CV',
    quickViewHint: 'Para recruiters con prisa',
    commandPlaceholder: 'Escribe un comando o busca…',
    commandEmpty: 'Sin resultados. Prueba con “proyectos” o “cv”.',
    commandGroups: { go: 'Ir a', actions: 'Acciones' },
    commands: {
      about: 'Sobre mí', projects: 'Proyectos', journey: 'Trayectoria', contact: 'Contacto',
      cv: 'Descargar CV', email: 'Copiar email', theme: 'Cambiar tema claro / oscuro', lang: 'Switch to English',
      quick: 'Abrir vista de 60 segundos', github: 'Abrir GitHub', linkedin: 'Abrir LinkedIn', skills: 'Universo tech'
    },
    close: 'Cerrar',
    copyEmail: 'Copiar email',
    copied: 'Copiado',
    aboutLead: 'Una mente lógica para lo que pasa por dentro.',
    universe: { core: 'Lenguajes y datos', web: 'Frameworks y web', tools: 'Herramientas y sistemas', hint: 'Arrastra para rotar · clic para girar', reset: 'Recolocar' },
    journeyCols: { work: 'Experiencia', education: 'Formación' },
    sections: {
      projects: { title: 'Proyectos' },
      skills: { title: 'Universo tech' },
      journey: { title: 'Trayectoria' },
      contact: { title: 'Hablemos' },
    },
    tldr: {
      title: 'Ariadna en 60 segundos',
      role: 'Perfil',
      stack: 'Stack principal',
      education: 'Formación',
      experience: 'Experiencia',
      strengths: 'Puntos fuertes',
      status: 'Estado',
    },
  },
  roles: ['Desarrolladora de software', 'Java y SQL', 'Full-stack con Laravel y React'],
  about: 'Desarrolladora de software y analista. Me gusta convertir problemas complejos en pasos claros y lógicos. En el IES Lomo de la Herradura programo en Java sistemas de gestión y diseño bases de datos relacionales con SQL. Fuera del ciclo, construyo aplicaciones web full-stack con Laravel, PHP y React, y APIs REST con Spring Boot y Node.js. Trabajo con Git y GitHub Actions, contenedorizo con Docker y me muevo con soltura por Linux y los sistemas informáticos.',
  toolbox: {
    title: 'Caja de herramientas completa',
    groups: [
      { id: 'languages', title: 'Lenguajes', items: toolboxItems.languages },
      { id: 'frameworks', title: 'Frameworks y librerías', items: toolboxItems.frameworks },
      { id: 'databases', title: 'Bases de datos', items: toolboxItems.databases },
      { id: 'web', title: 'Desarrollo web', items: toolboxItems.web },
      { id: 'api', title: 'APIs y arquitectura', items: ['APIs REST', 'JSON', 'JWT / autenticación', 'Arquitectura MVC', 'ORM (JPA/Hibernate, Eloquent)'] },
      { id: 'devops', title: 'DevOps y herramientas', items: toolboxItems.devops },
      { id: 'quality', title: 'Metodologías', items: ['Metodologías ágiles (Scrum)'] },
    ],
  },
  availability: 'Abierta a oportunidades profesionales y puestos junior. Con ganas de aportar, aprender rápido y sumar desde el primer día.',
  projects: [
    {
      icon: 'Coffee',
      title: 'Sistema de gestión empresarial',
      kind: 'Backend · Java',
      tech: ['Java', 'SQL', 'OOP'],
      desc: 'Lógica de negocio con programación orientada a objetos y estructuras SQL relacionales optimizadas para la integridad de los datos.',
      status: 'Alta modularidad y patrones de arquitectura limpios.',
    },
    {
      icon: 'Layers',
      title: 'Aplicación web full-stack con Laravel',
      kind: 'Full-stack · PHP',
      tech: ['Laravel', 'PHP', 'SQL', 'Tailwind'],
      desc: 'Aplicación web con rutas seguras en el backend, gestión de datos con Eloquent ORM y una interfaz limpia y responsive.',
      status: 'Arquitectura MVC escalable.',
    },
    {
      icon: 'Atom',
      title: 'Dashboard interactivo en React',
      kind: 'Frontend · React',
      tech: ['React', 'JavaScript', 'REST APIs'],
      desc: 'Panel dinámico hecho con componentes React modulares, gestión de estado y buenas prácticas de UI.',
      status: 'Renderizado optimizado y UX fluida.',
    },
  ],
  journey: [
    { type: 'education', icon: 'Code2', title: 'CFGS en Desarrollo de Aplicaciones Multiplataforma (DAM)', place: 'IES Lomo de la Herradura', period: '2025 — Actualidad', desc: 'Programación avanzada en Java, ciclo de vida del software, algoritmos y diseño de bases de datos.' },
    { type: 'work', icon: 'Briefcase', title: 'Prácticas de informática', place: 'PC Seguridad', period: 'May – Jun 2025', desc: 'Trabajo de informática en un entorno profesional: mantenimiento de sistemas informáticos, soporte a usuarios y flujos de trabajo operativos.' },
  ],
  competencies: [
    'Aprendo rápido herramientas y entornos nuevos',
    'Control de versiones con Git y CI/CD con GitHub Actions',
    'Manejo con soltura sistemas operativos, Linux incluido',
    'Carné B y coche propio',
    'Horario flexible y disponibilidad geográfica',
  ],
  tldr: {
    role: 'Desarrolladora de software junior (estudiante de DAM)',
    education: 'CFGS DAM — IES Lomo de la Herradura (2025 — actualidad)',
    experience: 'Prácticas de informática en PC Seguridad (2025): mantenimiento de sistemas y soporte',
    strengths: 'Java y SQL, diseño de bases de datos relacionales, web full-stack (Laravel, React), APIs REST, Git y Docker',
    status: 'Abierta a puestos junior y prácticas',
  },
}

export const content = { en, es }
