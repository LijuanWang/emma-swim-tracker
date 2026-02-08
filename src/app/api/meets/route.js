import { NextResponse } from 'next/server';
import { readData, writeData, generateId } from '@/lib/storage';

const FILE = 'meets.json';

export async function GET() {
  return NextResponse.json(readData(FILE));
}

export async function POST(request) {
  try {
    const body = await request.json();
    const meets = readData(FILE);
    const newMeet = { id: generateId(), ...body };
    meets.push(newMeet);
    writeData(FILE, meets);
    return NextResponse.json(newMeet, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    const meets = readData(FILE);
    const idx = meets.findIndex(m => m.id === body.id);
    if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    meets[idx] = { ...meets[idx], ...body };
    writeData(FILE, meets);
    return NextResponse.json(meets[idx]);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { id } = await request.json();
    let meets = readData(FILE);
    meets = meets.filter(m => m.id !== id);
    writeData(FILE, meets);
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
