import { NextResponse } from 'next/server';
import { readData, writeData, generateId } from '@/lib/storage';

const FILE = 'my-swims.json';

export async function GET() {
  return NextResponse.json(readData(FILE));
}

export async function POST(request) {
  try {
    const body = await request.json();
    const data = readData(FILE);
    const entry = { id: generateId(), ...body };
    data.push(entry);
    data.sort((a, b) => a.date.localeCompare(b.date));
    writeData(FILE, data);
    return NextResponse.json(entry, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    const data = readData(FILE);
    const idx = data.findIndex(d => d.id === body.id);
    if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    data[idx] = { ...data[idx], ...body };
    writeData(FILE, data);
    return NextResponse.json(data[idx]);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { id } = await request.json();
    let data = readData(FILE);
    data = data.filter(d => d.id !== id);
    writeData(FILE, data);
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
