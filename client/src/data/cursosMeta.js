const PARAMETROS_IMAGEN = "?q=80&w=400&auto=format&fit=crop";
const BASE_IMAGEN = "https://images.unsplash.com/";
const imagen = (id) => `${BASE_IMAGEN}${id}${PARAMETROS_IMAGEN}`;
const META_POR_DEFECTO = { imagen: imagen("photo-1526374965328-7f61d4dc18c5"), temario: [] };

const META_CURSOS = {
  "PRG-101": { imagen: imagen("photo-1526374965328-7f61d4dc18c5"), temario: ["Variables y tipos de datos", "Condicionales y ciclos", "Funciones y módulos", "Listas y diccionarios", "Proyecto final integrador"] },
  "PRG-201": { imagen: imagen("photo-1555066931-4365d14bab8c"), temario: ["HTML, CSS y JavaScript moderno", "Interfaces con React", "API REST con Node.js y Express", "Bases de datos y persistencia", "Despliegue del proyecto"] },
  "DIS-101": { imagen: imagen("photo-1626785774573-4b799315345d"), temario: ["Composición, color y tipografía", "Identidad visual y logotipos", "Material para redes sociales", "Edición de imágenes", "Portafolio profesional"] },
  "MKT-201": { imagen: imagen("photo-1432888622747-4eb9a8efeb07"), temario: ["Estrategia de contenidos", "SEO y posicionamiento", "Publicidad en redes sociales", "Analítica web", "Plan de marketing digital"] },
  "NEG-201": { imagen: imagen("photo-1454165804606-c3d57bc86b40"), temario: ["Conceptos de gestión de proyectos", "Gestión ágil de proyectos", "Planificación y control", "Herramientas colaborativas", "Caso práctico"] },
  "IDI-101": { imagen: imagen("photo-1523240795612-9a054b0db644"), temario: ["Presentaciones profesionales", "Reuniones y llamadas", "Correos corporativos", "Negociación internacional", "Simulacros orales"] },
};

export function obtenerMetaCurso(codigo) {
  return META_CURSOS[codigo] ?? META_POR_DEFECTO;
}
