import { NextResponse } from 'next/server';
import { readData } from '@/lib/storage';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type') || 'meets';

  const fileMap = {
    meets: 'meets.json',
    training: 'training.json',
    swims: 'my-swims.json',
    weight: 'my-weight.json',
    height: 'height.json',
  };

  const filename = fileMap[type];
  if (!filename) {
    return NextResponse.json({ error: 'Invalid export type' }, { status: 400 });
  }

  const data = readData(filename);
  if (!Array.isArray(data) || data.length === 0) {
    return NextResponse.json({ error: 'No data to export' }, { status: 404 });
  }

  // Convert to CSV
  const headers = Object.keys(data[0]);
  const csv = [
    headers.join(','),
    ...data.map(row => headers.map(h => {
      const val = row[h] ?? '';
      return typeof val === 'string' && val.includes(',') ? `"${val}"` : val;
    }).join(','))
  ].join('\n');

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="${type}-export.csv"`,
    },
  });
}
