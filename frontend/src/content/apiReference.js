import { COUNTS } from '../generated/counts.js';
export const API_ENDPOINTS = [
  {
    method: 'GET',
    path: '/v1/spacecraft',
    summary: `List and filter ISRO spacecraft missions (${COUNTS.spacecraft} total).`,
    query: 'q, vehicle, category, orbit, status, year, limit (default 20, max 100), offset',
    example: '/v1/spacecraft?q=NISAR',
  },
  {
    method: 'GET',
    path: '/v1/spacecraft/:id',
    summary: 'Fetch a single ISRO spacecraft mission record by ID.',
    query: 'Path param: id (e.g. 49-nisar, 50-anvesha-eos-n1)',
    example: '/v1/spacecraft/49-nisar',
  },
  {
    method: 'GET',
    path: '/v1/launches',
    summary: `List and filter ISRO launch vehicle missions (${COUNTS.launches} total).`,
    query: 'q, vehicle, year, outcome (successful|unsuccessful|other), limit, offset',
    example: '/v1/launches?outcome=successful&limit=5',
  },
  {
    method: 'GET',
    path: '/v1/launches/:id',
    summary: 'Fetch a single ISRO launch mission record by ID.',
    query: 'Path param: id (e.g. 98-pslv-c59-proba-3-mission)',
    example: '/v1/launches/98-pslv-c59-proba-3-mission',
  },
  {
    method: 'GET',
    path: '/v1/vehicles',
    summary: 'List distinct launch vehicle strings paired with launch and spacecraft counts.',
    query: 'None',
    example: '/v1/vehicles',
  },
  {
    method: 'GET',
    path: '/v1/meta',
    summary: 'Return dataset source attribution, counts, categories, statuses, and latest records.',
    query: 'None',
    example: '/v1/meta',
  },
  {
    method: 'GET',
    path: '/health',
    summary: 'Operational health check returning dataset readiness, counts, and coverage years.',
    query: 'None',
    example: '/health',
  },
];
