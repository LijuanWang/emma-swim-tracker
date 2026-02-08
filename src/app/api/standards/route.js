import { NextResponse } from 'next/server';
import { readData, writeData } from '@/lib/storage';

const FILE = 'standards.json';

export async function GET() {
  return NextResponse.json(readData(FILE));
}

export async function PUT(request) {
  try {
    const body = await request.json();
    writeData(FILE, body);
    return NextResponse.json(body);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
