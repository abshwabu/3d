export interface FragranceSwatch {
  id: string
  name: string
  swatchHex: string
  liquidHex: string
  meniscusHex: string
  attenuationHex: string
}

export const FRAGRANCE_SWATCHES: FragranceSwatch[] = [
  {
    id: 'amber',
    name: 'Amber',
    swatchHex: '#cf8634',
    liquidHex: '#cf8634',
    meniscusHex: '#e6b267',
    attenuationHex: '#f3e6d3',
  },
  {
    id: 'rose',
    name: 'Rose',
    swatchHex: '#c85f79',
    liquidHex: '#c85f79',
    meniscusHex: '#e698ac',
    attenuationHex: '#f5e1e6',
  },
  {
    id: 'vert',
    name: 'Vert',
    swatchHex: '#46896f',
    liquidHex: '#46896f',
    meniscusHex: '#7ec0a6',
    attenuationHex: '#dfeee8',
  },
]
