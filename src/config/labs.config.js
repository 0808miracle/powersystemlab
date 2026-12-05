/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Single Source of Truth for Power Systems Lab Learning Ladder (13 Labs)
 */

export const LAB_TIERS = {
  FOUNDATION: {
    id: 'foundation',
    title: 'Tier 1: Foundation',
    color: '#10B981', // Green
    badgeClass: 'bg-emerald-950/80 text-emerald-300 border-emerald-800'
  },
  INTERMEDIATE: {
    id: 'intermediate',
    title: 'Tier 2: Intermediate',
    color: '#F59E0B', // Amber
    badgeClass: 'bg-amber-950/80 text-amber-300 border-amber-800'
  },
  ADVANCED: {
    id: 'advanced',
    title: 'Tier 3: Advanced',
    color: '#EF4444', // Red/Violet
    badgeClass: 'bg-rose-950/80 text-rose-300 border-rose-800'
  }
};

export const LABS_CONFIG = [
  // TIER 1: FOUNDATION
  {
    num: '01',
    id: 'fuse',
    name: 'HRC Fuse Lab',
    shortName: 'Fuse',
    route: '/lab/fuse',
    tier: 'FOUNDATION',
    tierNum: 1,
    color: '#10B981',
    dotColor: 'bg-emerald-400',
    standard: 'IEC 60269',
    xp: 250,
    description: 'IEC 60269 M-effect diffusion, sub-cycle limiting & let-through energy.'
  },
  {
    num: '02',
    id: 'mcb',
    name: 'MCB Simulator',
    shortName: 'MCB',
    route: '/lab/mcb',
    tier: 'FOUNDATION',
    tierNum: 1,
    color: '#10B981',
    dotColor: 'bg-emerald-400',
    standard: 'IEC 60898-1',
    xp: 250,
    description: 'B/C/D curve bimetal thermal & magnetic instantaneous trip.'
  },
  {
    num: '03',
    id: 'rcd',
    name: 'RCD Earth Leakage',
    shortName: 'RCD',
    route: '/lab/rcd',
    tier: 'FOUNDATION',
    tierNum: 1,
    color: '#10B981',
    dotColor: 'bg-emerald-400',
    standard: 'IEC 61008',
    xp: 250,
    description: 'Core-balance transformer vector residual current & touch voltage.'
  },
  {
    num: '04',
    id: 'cable',
    name: 'Cable Sizing & Thermal',
    shortName: 'Cable',
    route: '/lab/cable',
    tier: 'FOUNDATION',
    tierNum: 1,
    color: '#10B981',
    dotColor: 'bg-emerald-400',
    standard: 'IEC 60364-5-52',
    xp: 300,
    description: 'IEC 60364 k²S² thermal withstand & voltage drop calculation.'
  },

  // TIER 2: INTERMEDIATE
  {
    num: '05',
    id: 'mccb',
    name: 'MCCB Trip Unit',
    shortName: 'MCCB',
    route: '/lab/mccb',
    tier: 'INTERMEDIATE',
    tierNum: 2,
    color: '#F59E0B',
    dotColor: 'bg-amber-400',
    standard: 'IEC 60947-2',
    xp: 350,
    description: 'Microprocessor LSI trip unit curves & electronic dial settings.'
  },
  {
    num: '06',
    id: 'motor',
    name: 'Motor Protection',
    shortName: 'Motor',
    route: '/lab/motor',
    tier: 'INTERMEDIATE',
    tierNum: 2,
    color: '#F59E0B',
    dotColor: 'bg-amber-400',
    standard: 'IEC 60034',
    xp: 350,
    description: 'DOL starting inrush, thermal overload class & locked rotor.'
  },
  {
    num: '07',
    id: 'selectivity',
    name: 'Selectivity & Discrimination',
    shortName: 'Selectivity',
    route: '/lab/selectivity',
    tier: 'INTERMEDIATE',
    tierNum: 2,
    color: '#F59E0B',
    dotColor: 'bg-amber-400',
    standard: 'IEC 60947-2',
    xp: 400,
    description: 'Upstream vs downstream TCC curve overlay & total selectivity limit.'
  },
  {
    num: '08',
    id: 'acb',
    name: 'Air Circuit Breaker (ACB)',
    shortName: 'ACB',
    route: '/lab/acb',
    tier: 'INTERMEDIATE',
    tierNum: 2,
    color: '#F59E0B',
    dotColor: 'bg-amber-400',
    standard: 'IEC 60947-2 Cat B',
    xp: 400,
    description: 'LSIG electronic trip unit, short-time delay & ground fault.'
  },

  // TIER 3: ADVANCED
  {
    num: '09',
    id: 'short-circuit',
    name: 'Short Circuit Analysis',
    shortName: 'Short Circuit',
    route: '/lab/short-circuit',
    tier: 'ADVANCED',
    tierNum: 3,
    color: '#EF4444',
    dotColor: 'bg-red-400',
    standard: 'IEC 60909',
    xp: 500,
    description: 'IEC 60909 symmetrical peak ip & breaking current Ik".'
  },
  {
    num: '10',
    id: 'load-flow',
    name: 'Load Flow & Voltage Drop',
    shortName: 'Load Flow',
    route: '/lab/load-flow',
    tier: 'ADVANCED',
    tierNum: 3,
    color: '#EF4444',
    dotColor: 'bg-red-400',
    standard: 'IEEE 1547',
    xp: 500,
    description: 'Busbar voltage profile & feeder power flow distribution.'
  },
  {
    num: '11',
    id: 'relay',
    name: 'Overcurrent Relay (50/51)',
    shortName: 'Relay 50/51',
    route: '/lab/relay',
    tier: 'ADVANCED',
    tierNum: 3,
    color: '#8B5CF6',
    dotColor: 'bg-purple-400',
    standard: 'IEC 60255',
    xp: 500,
    description: 'IEC 60255 IDMT standard inverse, extremely inverse & TMS.'
  },
  {
    num: '12',
    id: 'transformer',
    name: 'Transformer Protection',
    shortName: 'Transformer',
    route: '/lab/transformer',
    tier: 'ADVANCED',
    tierNum: 3,
    color: '#8B5CF6',
    dotColor: 'bg-purple-400',
    standard: 'IEC 60076',
    xp: 500,
    description: 'Inrush current restraint, Buchholz relay & thermal withstand.'
  },
  {
    num: '13',
    id: 'arc-flash',
    name: 'Arc Flash Hazard (IEEE 1584)',
    shortName: 'Arc Flash',
    route: '/lab/arc-flash',
    tier: 'ADVANCED',
    tierNum: 3,
    color: '#EC4899',
    dotColor: 'bg-pink-400',
    standard: 'IEEE 1584',
    xp: 600,
    description: 'IEEE 1584 incident energy, boundary distance & PPE category.'
  }
];

// Helper functions
export function getLabById(id) {
  return LABS_CONFIG.find((l) => l.id === id);
}

export function getLabByRoute(route) {
  return LABS_CONFIG.find((l) => l.route === route);
}

export function getGroupedLabs() {
  return {
    FOUNDATION: LABS_CONFIG.filter((l) => l.tier === 'FOUNDATION'),
    INTERMEDIATE: LABS_CONFIG.filter((l) => l.tier === 'INTERMEDIATE'),
    ADVANCED: LABS_CONFIG.filter((l) => l.tier === 'ADVANCED')
  };
}

export function getNextPrevLab(currentId) {
  const idx = LABS_CONFIG.findIndex((l) => l.id === currentId);
  if (idx === -1) return { prev: null, next: null, current: null, index: -1 };
  
  return {
    prev: idx > 0 ? LABS_CONFIG[idx - 1] : null,
    next: idx < LABS_CONFIG.length - 1 ? LABS_CONFIG[idx + 1] : null,
    current: LABS_CONFIG[idx],
    index: idx,
    total: LABS_CONFIG.length
  };
}
