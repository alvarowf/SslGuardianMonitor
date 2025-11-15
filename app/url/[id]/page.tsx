'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { MonitoredUrl, CertificateCheck } from '@prisma/client';
import { StatusBadge } from '@/components/status-badge';
import { formatDate, formatDateTime } from '@/lib/utils';
import { ArrowLeft, ExternalLink, Calendar, Clock, Shield, User } from 'lucide-react';
import Link from 'next/link';

type UrlWithChecks = MonitoredUrl & {
  checks: CertificateCheck[];
};

export default function UrlDetails() {
  const params = useParams();
  const router = useRouter();
  const [url, setUrl] = useState<UrlWithChecks | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUrl = async () => {
      try {
        const response = await fetch(`/api/urls/${params.id}`);
        if (!response.ok) {
          router.push('/');
          return;
        }
        const data = await response.json();
        setUrl(data);
      } catch (error) {
        console.error('Error fetching URL:', error);
        router.push('/');
      } finally {
        setLoading(false);
      }
    };

    fetchUrl();
  }, [params.id, router]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <p className="text-gray-500">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!url) {
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <Link
          href="/"
          className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Voltar ao Dashboard
        </Link>
      </div>

      <div className="bg-white shadow rounded-lg p-6 mb-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {url.name || 'Sem nome'}
            </h2>
            <div className="flex items-center gap-2 mt-2">
              <a
                href={url.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 hover:underline"
              >
                {url.url}
              </a>
              <ExternalLink className="h-4 w-4 text-gray-400" />
            </div>
          </div>
          <StatusBadge status={url.status} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-gray-500">Data de Expiração</p>
                <p className="text-base text-gray-900">{formatDate(url.expirationDate)}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-gray-500">Dias Restantes</p>
                <p className="text-base text-gray-900">
                  {url.daysRemaining !== null && url.daysRemaining !== undefined
                    ? `${url.daysRemaining} dias`
                    : 'N/A'}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Shield className="h-5 w-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-gray-500">Emissor (Issuer)</p>
                <p className="text-base text-gray-900">{url.issuer || 'N/A'}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <User className="h-5 w-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-gray-500">Sujeito (Subject)</p>
                <p className="text-base text-gray-900">{url.subject || 'N/A'}</p>
              </div>
            </div>
          </div>
        </div>

        {url.errorMessage && (
          <div className="mt-6 bg-red-50 border border-red-200 rounded-md p-4">
            <p className="text-sm font-medium text-red-800">Erro na última verificação:</p>
            <p className="text-sm text-red-700 mt-1">{url.errorMessage}</p>
          </div>
        )}

        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-sm text-gray-500">
            Última verificação: {formatDateTime(url.lastCheckedAt)}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Cadastrado em: {formatDateTime(url.createdAt)}
          </p>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          Histórico de Verificações
        </h3>

        {url.checks.length === 0 ? (
          <p className="text-gray-500 text-center py-8">Nenhuma verificação registrada ainda.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Data/Hora
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Dias Restantes
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Tempo de Resposta
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Erro
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {url.checks.map((check) => (
                  <tr key={check.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDateTime(check.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={check.status} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {check.daysRemaining !== null ? `${check.daysRemaining} dias` : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {check.responseTime ? `${check.responseTime}ms` : 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-sm text-red-600 max-w-xs truncate">
                      {check.errorMessage || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
