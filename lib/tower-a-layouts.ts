// Renders 3D de la planta tipo (pisos 2 a 14) que reemplazan el plano de la ficha.
// Las imagenes viven en public/Torre A/Aptos individuales/<folder>/ y la primera
// opcion es la que se muestra al abrir la unidad. Con una sola opcion no hay
// selector; con varias, el cliente elige la distribucion.
type LayoutOptionConfig = {
  id: string
  file: string
  label: string
  bedrooms: number
  bedroomsLabel: string
  description: string
}

const STUDY_OPTION = {
  id: "2-alcobas-estudio",
  label: "2 alcobas + estudio",
  bedrooms: 2,
  bedroomsLabel: "2 + estudio",
  description: "Una alcoba se cambia por un estudio para trabajar en casa.",
} as const

const WALK_IN_CLOSET_OPTION = {
  id: "2-alcobas-vestier",
  label: "2 alcobas + vestier",
  bedrooms: 2,
  bedroomsLabel: "2",
  description: "La segunda alcoba es más amplia y tiene vestier.",
} as const

export const TOWER_A_LAYOUT_OPTIONS: Record<
  number,
  { folder: string; options: LayoutOptionConfig[] }
> = {
  // El Tipo 4 solo se vende con 2 alcobas (decision del usuario, 2026-12-09).
  4: {
    folder: "Tipo 4 opciones",
    options: [
      { ...STUDY_OPTION, file: "tipo-4-2-alcobas-estudio.webp" },
      { ...WALK_IN_CLOSET_OPTION, file: "tipo-4-2-alcobas-vestier.webp" },
    ],
  },
  // El Tipo 7 es la caja del Tipo 4 reflejada: los mismos renders en espejo, y
  // solo el Tipo 7 tiene la opcion de 3 alcobas.
  7: {
    folder: "Tipo 7 opciones",
    options: [
      {
        id: "3-alcobas",
        file: "tipo-7-3-alcobas.webp",
        label: "3 alcobas",
        bedrooms: 3,
        bedroomsLabel: "3",
        description: "Tres alcobas y dos baños.",
      },
      { ...STUDY_OPTION, file: "tipo-7-2-alcobas-estudio.webp" },
      { ...WALK_IN_CLOSET_OPTION, file: "tipo-7-2-alcobas-vestier.webp" },
    ],
  },
}
