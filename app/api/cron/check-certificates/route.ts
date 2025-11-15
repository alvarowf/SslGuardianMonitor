import { NextResponse } from 'next/server';
import { checkAllCertificates } from '@/lib/check-certificates';

export async function GET() {
  try {
    const result = await checkAllCertificates();
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in manual certificate check:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Erro na verificação automática' },
      { status: 500 }
    );
  }
}
