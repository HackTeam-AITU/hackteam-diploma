const paths = {
  arrow: 'M4 10h12M11 5l5 5-5 5',
  back: 'M16 10H4M9 5l-5 5 5 5',
  check: 'M4 10.5l4 4 8-9',
  close: 'M5 5l10 10M15 5L5 15',
  menu: 'M3 6h14M3 14h14',
  overview: 'M3 9.5a2 2 0 01.7-1.5l5-4.3a2 2 0 012.6 0l5 4.3a2 2 0 01.7 1.5V15a2 2 0 01-2 2h-2.5v-4a1 1 0 00-1-1h-3a1 1 0 00-1 1v4H5a2 2 0 01-2-2z',
  calendar: 'M6 5h8a3 3 0 013 3v6a3 3 0 01-3 3H6a3 3 0 01-3-3V8a3 3 0 013-3zM3 9h14M7 3v3M13 3v3',
  people: 'M7 9a3 3 0 100-6 3 3 0 000 6zM2 17c0-3 2-5 5-5s5 2 5 5M13 4a3 3 0 010 5M14 12c2.5.5 4 2.5 4 5',
  trial: 'M7 3h6M10 3v3M10 6a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM10 9v3l2 1',
  team: 'M5.5 4h2a1.5 1.5 0 011.5 1.5v2a1.5 1.5 0 01-1.5 1.5h-2a1.5 1.5 0 01-1.5-1.5v-2a1.5 1.5 0 011.5-1.5zM12.5 4h2a1.5 1.5 0 011.5 1.5v2a1.5 1.5 0 01-1.5 1.5h-2a1.5 1.5 0 01-1.5-1.5v-2a1.5 1.5 0 011.5-1.5zM5.5 11h2a1.5 1.5 0 011.5 1.5v2a1.5 1.5 0 01-1.5 1.5h-2a1.5 1.5 0 01-1.5-1.5v-2a1.5 1.5 0 011.5-1.5zM12.5 11h2a1.5 1.5 0 011.5 1.5v2a1.5 1.5 0 01-1.5 1.5h-2a1.5 1.5 0 01-1.5-1.5v-2a1.5 1.5 0 011.5-1.5z',
};

export function Icon({ name, size = 20 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg
      className={`icon-${name}`}
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flex: 'none' }}
    >
      <path d={paths[name]} />
    </svg>
  );
}
