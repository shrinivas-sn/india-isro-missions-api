import { COUNTS } from '../generated/counts.js';
export const GUIDES = [
  {
    id: 'filtering-isro-spacecraft-by-vehicle-and-year',
    shortTitle: 'Filter ISRO Spacecraft',
    title: 'Filter ISRO Spacecraft by Vehicle, Orbit, and Launch Year',
    date: '2026-12-06',
    readTime: '4 min read',
    summary:
      'Query /v1/spacecraft with launch vehicle, category, year, and free-text search filters including 2025-2026 missions like NISAR and ANVESHA.',
    sections: [
      {
        heading: 'Narrow spacecraft missions by launcher and year',
        paragraphs: [
          `The /v1/spacecraft endpoint indexes ${COUNTS.spacecraft} spacecraft entries normalized from ISRO official tables. Pass vehicle, category, orbit, status, or year query parameters alongside pagination controls.`,
          'Each record exposes id, serial_no, name, category, launch_date, year, launch_vehicle, status, and its canonical ISRO source_url.',
        ],
        code: 'curl -s "https://india-isro-missions-api.vercel.app/v1/spacecraft?year=2025&limit=5"',
        responseSnippet: {
          success: true,
          data: [
            {
              id: '49-nisar',
              name: 'NISAR',
              category: 'Earth Observation Satellites',
              launch_date: '30-07-2025',
              year: 2025,
              launch_vehicle: 'GSLV-F16',
              status: 'Operational',
            },
          ],
        },
      },
      {
        heading: 'Fetch an individual mission record',
        paragraphs: [
          'Once you know a mission identifier such as 49-nisar or 50-anvesha-eos-n1, retrieve its full record directly from /v1/spacecraft/:id.',
        ],
        code: 'curl -s "https://india-isro-missions-api.vercel.app/v1/spacecraft/50-anvesha-eos-n1"',
      },
    ],
  },
  {
    id: 'analyzing-isro-launches-and-vehicle-tallies',
    shortTitle: 'Launches & Vehicles Guide',
    title: 'Analyzing Launch Outcomes and Vehicle Tallies Across Decades',
    date: '2026-12-06',
    readTime: '4 min read',
    summary:
      'Combine /v1/launches outcome filters with /v1/vehicles fleet counts to track PSLV, GSLV, LVM3, and SSLV mission reliability.',
    sections: [
      {
        heading: 'Filter orbital launch logs by outcome',
        paragraphs: [
          'Use GET /v1/launches with outcome=successful, outcome=unsuccessful, or outcome=other, plus optional vehicle and year filters.',
          'For example, PSLV-C59/Proba-3 Mission carries mission launch_date, payload ("Proba-3"), vehicle, and empty failure remarks (deriving "successful").',
        ],
        code: 'curl -s "https://india-isro-missions-api.vercel.app/v1/launches/98-pslv-c59-proba-3-mission"',
      },
      {
        heading: 'Compare total missions across launcher families',
        paragraphs: [
          'GET /v1/vehicles counts launches and spacecraft per launcher family (PSLV, GSLV, LVM3, SSLV, ASLV, SLV-3, and foreign launchers such as Ariane). Each entry lists the vehicle labels ISRO used under labels.',
        ],
        code: 'curl -s "https://india-isro-missions-api.vercel.app/v1/vehicles"',
      },
    ],
  },
];
