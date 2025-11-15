import { CertificateStatus } from '@prisma/client';
import { getStatusColor, getStatusLabel } from '@/lib/status';

interface StatusBadgeProps {
  status: CertificateStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(status)}`}>
      {getStatusLabel(status)}
    </span>
  );
}
