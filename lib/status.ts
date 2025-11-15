import { CertificateStatus } from '@prisma/client';

export function calculateStatus(daysRemaining: number | null | undefined): CertificateStatus {
  if (daysRemaining === null || daysRemaining === undefined) {
    return 'PENDING';
  }

  if (daysRemaining < 0) {
    return 'EXPIRED';
  } else if (daysRemaining < 7) {
    return 'CRITICAL';
  } else if (daysRemaining <= 30) {
    return 'WARNING';
  } else {
    return 'VALID';
  }
}

export function getStatusColor(status: CertificateStatus): string {
  switch (status) {
    case 'VALID':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'WARNING':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'CRITICAL':
      return 'bg-red-100 text-red-800 border-red-200';
    case 'EXPIRED':
      return 'bg-red-100 text-red-800 border-red-200';
    case 'ERROR':
      return 'bg-gray-100 text-gray-800 border-gray-200';
    case 'PENDING':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
}

export function getStatusLabel(status: CertificateStatus): string {
  switch (status) {
    case 'VALID':
      return '🟢 Válido';
    case 'WARNING':
      return '🟡 Atenção';
    case 'CRITICAL':
      return '🔴 Crítico';
    case 'EXPIRED':
      return '🔴 Expirado';
    case 'ERROR':
      return '⚪ Erro';
    case 'PENDING':
      return '⏳ Pendente';
    default:
      return status;
  }
}
