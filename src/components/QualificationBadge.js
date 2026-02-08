'use client';
import { BADGE_COLORS } from '@/lib/constants';

export default function QualificationBadge({ level, size = 'sm' }) {
  if (!level) return null;

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-3 py-1',
    lg: 'text-base px-4 py-1.5',
  };

  return (
    <span className={`inline-flex items-center font-semibold rounded-full border ${BADGE_COLORS[level] || 'bg-slate-100 text-slate-700'} ${sizeClasses[size]}`}>
      {level === 'Sectionals' ? '⭐' : level === '4A' ? '🥇' : '🥈'} {level}
    </span>
  );
}

export function QualificationBadgeList({ qualifications }) {
  if (!qualifications || qualifications.length === 0) return null;
  return (
    <div className="flex gap-1.5 flex-wrap">
      {qualifications.map(q => (
        <QualificationBadge key={q} level={q} />
      ))}
    </div>
  );
}
