import { prisma } from './prisma';
import { checkSSLCertificate } from './ssl-checker';
import { calculateStatus } from './status';

export async function checkAllCertificates() {
  const jobName = 'certificate-checker';
  
  try {
    await prisma.scheduledJob.upsert({
      where: { jobName },
      update: {
        status: 'RUNNING',
        lastRunAt: new Date(),
      },
      create: {
        jobName,
        status: 'RUNNING',
        lastRunAt: new Date(),
      },
    });

    const urls = await prisma.monitoredUrl.findMany();
    let successCount = 0;
    let errorCount = 0;
    const errors: string[] = [];

    for (const url of urls) {
      try {
        const sslResult = await checkSSLCertificate(url.url);

        const status = sslResult.success
          ? calculateStatus(sslResult.daysRemaining)
          : 'ERROR';

        await prisma.monitoredUrl.update({
          where: { id: url.id },
          data: {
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
            monitoredUrlId: url.id,
            expirationDate: sslResult.expirationDate,
            daysRemaining: sslResult.daysRemaining,
            status,
            errorMessage: sslResult.errorMessage,
            responseTime: sslResult.responseTime,
          },
        });

        successCount++;
        console.log(`✓ Verificado: ${url.url} - Status: ${status}`);
      } catch (error) {
        console.error(`✗ Erro ao verificar ${url.url}:`, error);
        const errorMsg = error instanceof Error ? error.message : 'Erro desconhecido';
        errors.push(`${url.url}: ${errorMsg}`);
        errorCount++;
      }
    }

    const nextRunAt = new Date();
    nextRunAt.setDate(nextRunAt.getDate() + 1);

    await prisma.scheduledJob.update({
      where: { jobName },
      data: {
        status: 'COMPLETED',
        nextRunAt,
        errorMessage: errorCount > 0 ? errors.join('; ') : null,
      },
    });

    const result = {
      message: 'Verificação concluída',
      total: urls.length,
      success: successCount,
      errors: errorCount,
      timestamp: new Date().toISOString(),
    };

    console.log('Verificação de certificados concluída:', result);
    return result;
  } catch (error) {
    console.error('Erro crítico na verificação automática:', error);
    
    const errorMsg = error instanceof Error ? error.message : 'Erro desconhecido';
    
    await prisma.scheduledJob.update({
      where: { jobName },
      data: {
        status: 'FAILED',
        errorMessage: errorMsg,
      },
    }).catch((e) => console.error('Erro ao atualizar job status:', e));

    throw error;
  }
}
