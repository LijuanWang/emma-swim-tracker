export const EVENTS = [
  '50 Free', '100 Free', '200 Free', '500 Free',
  '50 Back', '100 Back',
  '50 Breast', '100 Breast',
  '50 Fly', '100 Fly',
  '100 IM', '200 IM',
];

export const STANDARD_LEVELS = ['3A', '4A', 'Sectionals'];

export const BADGE_COLORS = {
  '3A': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  '4A': 'bg-blue-50 text-blue-700 border-blue-200',
  'Sectionals': 'bg-amber-50 text-amber-700 border-amber-200',
};

export const NAV_SECTIONS = [
  {
    label: "Emma's",
    links: [
      { href: '/emma/meets', label: 'Meets', icon: '🏊' },
      { href: '/emma/standards', label: 'Standards', icon: '🏅' },
      { href: '/emma/growth', label: 'Growth', icon: '📏' },
      { href: '/emma/training', label: 'Training', icon: '📋' },
    ],
  },
  {
    label: 'Mine',
    links: [
      { href: '/my/swims', label: 'Swims', icon: '🏊‍♂️' },
      { href: '/my/weight', label: 'Weight', icon: '⚖️' },
    ],
  },
];

export const NAV_LINKS = NAV_SECTIONS.flatMap(s => s.links);
