import { COUNTS } from '../generated/counts.js';
import { GUIDES } from './guidesData.js';

export const PAGE_META = {
  home: {
    title: 'ISRO API — Free Launches and Satellites Data, No Key',
    description:
      `Free, keyless ISRO API: every ISRO spacecraft, orbital launch and launch vehicle from ${COUNTS.first_year} to ${COUNTS.last_year} as JSON. Filter satellites by vehicle and year.`,
  },
  docs: {
    title: 'API Docs | India ISRO Missions API',
    description:
      'Endpoint reference, query parameters, OpenAPI spec, and curl examples for querying ISRO spacecraft and launch records.',
  },
  isroLaunchList: {
    title: 'ISRO Launch List — All Launches and Satellites',
    description:
      `Every ISRO orbital launch and spacecraft since ${COUNTS.first_year}: vehicle, date and outcome, filterable by vehicle and year. From ISRO's own pages.`,
  },
  playground: {
    title: 'API Playground | India ISRO Missions API',
    description:
      'Interactive browser explorer for filtering ISRO spacecraft, launches, and vehicle tallies directly against live endpoints.',
  },
  guides: {
    title: 'Guides | India ISRO Missions API',
    description:
      'Step-by-step developer guides for querying ISRO satellite missions, PSLV/LVM3 launch logs, and vehicle aggregations.',
  },
  status: {
    title: 'Dataset Status | India ISRO Missions API',
    description:
      `Inspect dataset coverage from ${COUNTS.first_year} to ${COUNTS.last_year}, record counts across missions, and live /health telemetry checks.`,
  },
  about: {
    title: 'About | India ISRO Missions API',
    description:
      'Why this keyless ISRO mission catalog exists, which official ISRO sources it normalizes, and how records are verified.',
  },
  notFound: {
    title: 'Page Not Found | India ISRO Missions API',
    description:
      'The requested route was not found on the India ISRO Missions API portal. Return to the spacecraft catalog or docs.',
  },
};

export function metaForPath(pathname) {
  if (pathname === '/') return PAGE_META.home;
  if (pathname === '/docs') return PAGE_META.docs;
  if (pathname === '/isro-launch-list') return PAGE_META.isroLaunchList;
  if (pathname === '/playground') return PAGE_META.playground;
  if (pathname === '/guides') return PAGE_META.guides;
  if (pathname === '/status') return PAGE_META.status;
  if (pathname === '/about') return PAGE_META.about;
  if (pathname.startsWith('/guides/')) {
    const slug = pathname.slice('/guides/'.length);
    const guide = GUIDES.find((g) => g.id === slug);
    if (guide) {
      return {
        title: `${guide.shortTitle} | ISRO API`,
        description: guide.summary,
        guide,
      };
    }
  }
  return PAGE_META.notFound;
}
