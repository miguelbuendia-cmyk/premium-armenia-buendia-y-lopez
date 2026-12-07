// Renders 3D de la planta tipo (pisos 2 a 14) que reemplazan el plano de la ficha.
// Las imagenes viven en public/Torre A/Aptos individuales/<folder>/ y la primera
// opcion es la que se muestra al abrir la unidad. Con una sola opcion no hay
// selector; con varias, el cliente elige la distribucion.
export const TOWER_A_LAYOUT_OPTIONS: Record<
  number,
  {
    folder: string
    options: Array<{
      id: string
      file: string
      label: string
      bedrooms: number
      bedroomsLabel: string
      description: string
    }>
  }
> = {
  4: {
    folder: "Tipo 4 opciones",
    options: [
      {
        id: "3-alcobas",
        file: "tipo-4-3-alcobas.webp",
        label: "3 alcobas",
        bedrooms: 3,
        bedroomsLabel: "3",
        description: "Tres alcobas y dos baños.",
      },
      {
        id: "2-alcobas-estudio",
        file: "tipo-4-2-alcobas-estudio.webp",
        label: "2 alcobas + estudio",
        bedrooms: 2,
        bedroomsLabel: "2 + estudio",
        description: "Una alcoba se cambia por un estudio para trabajar en casa.",
      },
      {
        id: "2-alcobas-amplias",
        file: "tipo-4-2-alcobas-amplias.webp",
        label: "2 alcobas amplias",
        bedrooms: 2,
        bedroomsLabel: "2",
        description: "La segunda alcoba ocupa el espacio de dos: más grande y con doble ventana.",
      },
    ],
  },
  // El Tipo 7 es la caja del Tipo 4 reflejada: se muestra el render de 3 alcobas
  // en espejo (decision del usuario).
  7: {
    folder: "Tipo 7 render",
    options: [
      {
        id: "3-alcobas",
        file: "tipo-7-3-alcobas.webp",
        label: "3 alcobas",
        bedrooms: 3,
        bedroomsLabel: "3",
        description: "Tres alcobas y dos baños.",
      },
    ],
  },
}
