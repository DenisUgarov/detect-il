export const zonePalette = {
  mines:'#98264d',
  military:'#c52b36',
  antiquities:'#85502a',
  nature:'#18788a',
  temporary:'#782bbd',
  unknown:'#606c7a',
  permission:'#247644',
};

// A shared square shows the most urgent category. Its card lists every intersecting zone.
const categoryOrder = ['mines','military','antiquities','nature'];
export const gridZoneColor = ['case',
  ...categoryOrder.flatMap(key=>[['in',key,['get','categories']],zonePalette[key]]),
  zonePalette.unknown,
];
export const exactZoneColor = ['case',
  ['==',['get','temporary'],true],zonePalette.temporary,
  ['match',['get','category'],...categoryOrder.flatMap(key=>[key,zonePalette[key]]),zonePalette.unknown],
];
