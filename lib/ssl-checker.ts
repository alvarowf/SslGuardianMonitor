import * as tls from 'tls';
import { URL } from 'url';

export interface SSLCheckResult {
  success: boolean;
  expirationDate?: Date;
  issuer?: string;
  subject?: string;
  daysRemaining?: number;
  errorMessage?: string;
  responseTime?: number;
}

export async function checkSSLCertificate(urlString: string): Promise<SSLCheckResult> {
  const startTime = Date.now();
  
  try {
    const url = new URL(urlString);
    const hostname = url.hostname;
    const port = url.port ? parseInt(url.port) : 443;

    if (url.protocol !== 'https:') {
      return {
        success: false,
        errorMessage: 'URL deve usar protocolo HTTPS',
        responseTime: Date.now() - startTime,
      };
    }

    const certificate = await new Promise<tls.DetailedPeerCertificate>((resolve, reject) => {
      const options: tls.ConnectionOptions = {
        host: hostname,
        port: port,
        servername: hostname,
        rejectUnauthorized: false,
      };

      const socket = tls.connect(options, () => {
        const cert = socket.getPeerCertificate(true);
        socket.end();
        
        if (!cert || Object.keys(cert).length === 0) {
          reject(new Error('Nenhum certificado encontrado'));
        } else {
          resolve(cert);
        }
      });

      socket.on('error', (error) => {
        reject(error);
      });

      socket.setTimeout(10000, () => {
        socket.destroy();
        reject(new Error('Timeout ao conectar ao servidor'));
      });
    });

    const validTo = new Date(certificate.valid_to);
    const now = new Date();
    const daysRemaining = Math.floor((validTo.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    return {
      success: true,
      expirationDate: validTo,
      issuer: certificate.issuer?.O || certificate.issuer?.CN || 'Desconhecido',
      subject: certificate.subject?.CN || hostname,
      daysRemaining,
      responseTime: Date.now() - startTime,
    };
  } catch (error) {
    return {
      success: false,
      errorMessage: error instanceof Error ? error.message : 'Erro desconhecido ao verificar certificado',
      responseTime: Date.now() - startTime,
    };
  }
}
