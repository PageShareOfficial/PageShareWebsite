export const OUR_NETWORK_SECTION_LABEL = 'Network';

export const FUNDING_SLIDER_INTERVAL_MS = 5000;

export type CornerAnalystRow = {
  id: string;
  analystName: string;
  investorName: string | null;
};

/** Coined names. Rows 2 and 3 are the only investor matches. The fifth row is More. */
export const NETWORK_ROWS: CornerAnalystRow[] = [
  { id: 'kaevric', analystName: 'Kaevric Solmune', investorName: null },
  { id: 'torvex', analystName: 'Torvex Narethin', investorName: 'Yselle Dravenn' },
  { id: 'bravik', analystName: 'Bravik Quillix', investorName: 'Holmric Quorren' },
  { id: 'jorven', analystName: 'Jorven Pellix', investorName: null },
  { id: 'more', analystName: 'More', investorName: null },
];

export const FUNDING_CONGRATULATIONS = [
  'Congrats, Torvex for getting funded 🙌',
  'Congrats, Bravik for getting funded 👏',
];
