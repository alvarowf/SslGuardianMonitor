import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { checkSSLCertificate } from '@/lib/ssl-checker';
import { calculateStatus } from '@/lib/status';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    const url = await prisma.monitoredUrl.findUnique({
      where: { id },
      include: {
        checks: {
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
      },
    });

    if (!url) {
      return NextResponse.json(
        { error: 'URL não encontrada' },
        { status: 404 }
      );
    }

    return NextResponse.json(url);
  } catch (error) {
    console.error('Error fetching URL:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar URL' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { url, name } = body;

    if (!url) {
      return NextResponse.json(
        { error: 'URL é obrigatória' },
        { status: 400 }
      );
    }

    const existingUrl = await prisma.monitoredUrl.findUnique({
      where: { id },
    });

    if (!existingUrl) {
      return NextResponse.json(
        { error: 'URL não encontrada' },
        { status: 404 }
      );
    }

    const sslResult = await checkSSLCertificate(url);

    const status = sslResult.success
      ? calculateStatus(sslResult.daysRemaining)
      : 'ERROR';

    const updatedUrl = await prisma.monitoredUrl.update({
      where: { id },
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
        monitoredUrlId: updatedUrl.id,
        expirationDate: sslResult.expirationDate,
        daysRemaining: sslResult.daysRemaining,
        status,
        errorMessage: sslResult.errorMessage,
        responseTime: sslResult.responseTime,
      },
    });

    return NextResponse.json(updatedUrl);
  } catch (error) {
    console.error('Error updating URL:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Erro ao atualizar URL' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existingUrl = await prisma.monitoredUrl.findUnique({
      where: { id },
    });

    if (!existingUrl) {
      return NextResponse.json(
        { error: 'URL não encontrada' },
        { status: 404 }
      );
    }

    await prisma.monitoredUrl.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'URL excluída com sucesso' });
  } catch (error) {
    console.error('Error deleting URL:', error);
    return NextResponse.json(
      { error: 'Erro ao excluir URL' },
      { status: 500 }
    );
  }
}
