import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { checkSSLCertificate } from '@/lib/ssl-checker';
import { calculateStatus } from '@/lib/status';

export async function GET() {
  try {
    const urls = await prisma.monitoredUrl.findMany();

    urls.sort((a, b) => {
      const statusPriority: Record<string, number> = {
        'EXPIRED': 0,
        'CRITICAL': 1,
        'WARNING': 2,
        'ERROR': 3,
        'VALID': 4,
        'PENDING': 5,
      };

      const priorityA = statusPriority[a.status] ?? 999;
      const priorityB = statusPriority[b.status] ?? 999;

      if (priorityA !== priorityB) {
        return priorityA - priorityB;
      }

      const daysA = a.daysRemaining ?? 999999;
      const daysB = b.daysRemaining ?? 999999;
      return daysA - daysB;
    });

    return NextResponse.json(urls);
  } catch (error) {
    console.error('Error fetching URLs:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar URLs' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url, name } = body;

    if (!url) {
      return NextResponse.json(
        { error: 'URL é obrigatória' },
        { status: 400 }
      );
    }

    const existingUrl = await prisma.monitoredUrl.findUnique({
      where: { url },
    });

    if (existingUrl) {
      return NextResponse.json(
        { error: 'Esta URL já está sendo monitorada' },
        { status: 400 }
      );
    }

    const sslResult = await checkSSLCertificate(url);

    const status = sslResult.success
      ? calculateStatus(sslResult.daysRemaining)
      : 'ERROR';

    const monitoredUrl = await prisma.monitoredUrl.create({
      data: {
        url,
        name: name || null,
        expirationDate: sslResult.expirationDate,
        issuer: sslResult.issuer,
        subject: sslResult.subject,
        daysRemaining: sslResult.daysRemaining,
        status,
        lastCheckedAt: new Date(),
        errorMessage: sslResult.errorMessage,
      },
    });

    await prisma.certificateCheck.create({
      data: {
        monitoredUrlId: monitoredUrl.id,
        expirationDate: sslResult.expirationDate,
        daysRemaining: sslResult.daysRemaining,
        status,
        errorMessage: sslResult.errorMessage,
        responseTime: sslResult.responseTime,
      },
    });

    return NextResponse.json(monitoredUrl, { status: 201 });
  } catch (error) {
    console.error('Error creating URL:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Erro ao criar URL' },
      { status: 500 }
    );
  }
}
