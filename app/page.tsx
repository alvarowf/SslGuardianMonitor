'use client';

import { useEffect, useState } from 'react';
import { MonitoredUrl } from '@prisma/client';
import { UrlTable } from '@/components/url-table';
import { UrlForm } from '@/components/url-form';
import { DeleteModal } from '@/components/delete-modal';
import { Plus, RefreshCw } from 'lucide-react';

export default function Home() {
  const [urls, setUrls] = useState<MonitoredUrl[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingUrl, setEditingUrl] = useState<MonitoredUrl | null>(null);
  const [deletingUrlId, setDeletingUrlId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchUrls = async () => {
    try {
      const response = await fetch('/api/urls');
      const data = await response.json();
      if (Array.isArray(data)) {
        setUrls(data);
      } else {
        console.error('Invalid data format:', data);
        setUrls([]);
      }
    } catch (error) {
      console.error('Error fetching URLs:', error);
      setUrls([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchUrls();
  }, []);

  const handleAddUrl = async (data: { url: string; name?: string }) => {
    const response = await fetch('/api/urls', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Erro ao adicionar URL');
    }

    await fetchUrls();
  };

  const handleEditUrl = async (data: { url: string; name?: string }) => {
    if (!editingUrl) return;

    const response = await fetch(`/api/urls/${editingUrl.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Erro ao atualizar URL');
    }

    await fetchUrls();
    setEditingUrl(null);
  };

  const handleDeleteUrl = async () => {
    if (!deletingUrlId) return;

    const response = await fetch(`/api/urls/${deletingUrlId}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      console.error('Error deleting URL');
      return;
    }

    await fetchUrls();
    setDeletingUrlId(null);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchUrls();
  };

  const deletingUrl = urls.find(u => u.id === deletingUrlId);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <p className="text-gray-500">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">URLs Monitoradas</h2>
          <p className="mt-1 text-sm text-gray-600">
            Total: {urls.length} {urls.length === 1 ? 'URL' : 'URLs'}
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Atualizar
          </button>
          <button
            onClick={() => setShowForm(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Adicionar URL
          </button>
        </div>
      </div>

      <UrlTable
        urls={urls}
        onDelete={(id) => setDeletingUrlId(id)}
        onEdit={(url) => setEditingUrl(url)}
      />

      {showForm && (
        <UrlForm
          onSubmit={handleAddUrl}
          onClose={() => setShowForm(false)}
        />
      )}

      {editingUrl && (
        <UrlForm
          onSubmit={handleEditUrl}
          onClose={() => setEditingUrl(null)}
          initialData={{ url: editingUrl.url, name: editingUrl.name || undefined }}
          isEdit
        />
      )}

      {deletingUrl && (
        <DeleteModal
          onConfirm={handleDeleteUrl}
          onCancel={() => setDeletingUrlId(null)}
          urlName={deletingUrl.name || deletingUrl.url}
        />
      )}
    </div>
  );
}
