export const LAB_XP_CONFIG = {
  fuse_lab: { id: 'fuse_lab', name: 'Fuse Lab', shortName: 'Fuse', xp: 100, standard: 'IEC 60269', url: '/lab/fuse' },
  mcb_lab: { id: 'mcb_lab', name: 'MCB Lab', shortName: 'MCB', xp: 100, standard: 'IEC 60898-1', url: '/lab/mcb' },
  mccb_lab: { id: 'mccb_lab', name: 'MCCB Lab', shortName: 'MCCB', xp: 100, standard: 'IEC 60947-2', url: '/lab/mccb' },
  selectivity_lab: { id: 'selectivity_lab', name: 'Selectivity Lab', shortName: 'Selectivity', xp: 200, standard: 'IEC 60947-2', url: '/lab/selectivity' },
  relay_lab: { id: 'relay_lab', name: 'IDMT Relay Lab', shortName: 'Relay', xp: 300, standard: 'IEC 60255', url: '/lab/relay' },
  acb_lab: { id: 'acb_lab', name: 'ACB Incomer Lab', shortName: 'ACB', xp: 200, standard: 'IEC 60947-2', url: '/lab/acb' },
  cable_lab: { id: 'cable_lab', name: 'Cable Sizing Lab', shortName: 'Cable', xp: 100, standard: 'IEC 60364-5', url: '/lab/cable' },
  rcd_lab: { id: 'rcd_lab', name: 'RCD / RCCB Lab', shortName: 'RCD', xp: 100, standard: 'IEC 61008', url: '/lab/rcd' },
  arcflash_lab: { id: 'arcflash_lab', name: 'Arc Flash Lab', shortName: 'Arc Flash', xp: 150, standard: 'IEEE 1584', url: '/lab/arcflash' },
  transformer_lab: { id: 'transformer_lab', name: 'Transformer Lab', shortName: 'Transformer', xp: 150, standard: 'IEC 60076', url: '/lab/transformer' },
  motor_lab: { id: 'motor_lab', name: 'Motor Starting Lab', shortName: 'Motor', xp: 150, standard: 'IEC 60034', url: '/lab/motor' },
  shortcircuit_lab: { id: 'shortcircuit_lab', name: 'Short-Circuit Lab', shortName: 'Short-Circuit', xp: 150, standard: 'IEC 60909', url: '/lab/shortcircuit' },
  loadflow_lab: { id: 'loadflow_lab', name: 'Load Flow Lab', shortName: 'Load Flow', xp: 150, standard: 'IEEE 1547', url: '/lab/loadflow' }
};

export const LAB_ORDER = [
  'fuse_lab',
  'mcb_lab',
  'mccb_lab',
  'acb_lab',
  'relay_lab',
  'selectivity_lab',
  'arcflash_lab',
  'transformer_lab',
  'motor_lab',
  'shortcircuit_lab',
  'loadflow_lab',
  'cable_lab',
  'rcd_lab'
];

export const TOTAL_LABS = LAB_ORDER.length;

export function formatTimeSpent(seconds = 0) {
  if (!seconds || seconds <= 0) return '0s';
  if (seconds < 60) return `${Math.round(seconds)}s`;
  const mins = Math.floor(seconds / 60);
  const remSecs = Math.round(seconds % 60);
  if (mins < 60) {
    return remSecs > 0 ? `${mins}m ${remSecs}s` : `${mins}m`;
  }
  const hours = Math.floor(mins / 60);
  const remMins = mins % 60;
  return `${hours}h ${remMins}m`;
}
