import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { adminApi, libraryApi } from '../../services/api';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { MaterialForm } from '../../components/MaterialForm';
import { LoadingState } from '../../components/LoadingState';
import { EmptyState } from '../../components/EmptyState';

export const EditMaterialPage = () => {
  useDocumentTitle('Edit Study Material');
  const { id } = useParams();
  const navigate = useNavigate();

  const [material, setMaterial] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    libraryApi
      .getMaterialById(id)
      .then((res) => setMaterial(res.material))
      .catch((err) => setError(err.response?.data?.message || 'Material not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpdate = async (payload) => {
    await adminApi.updateMaterial(id, payload);
    navigate('/admin/materials', {
      state: { banner: 'Study material updated successfully!' },
    });
  };

  if (loading) {
    return <LoadingState label="Loading material details..." fullPage />;
  }

  if (error || !material) {
    return (
      <EmptyState
        title="Material not found"
        description={error || 'The requested study material could not be loaded.'}
        actionLabel="Back to Materials"
        actionTo="/admin/materials"
      />
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
          Edit Study Material
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Update metadata, Google Drive link, category, or thumbnail for &ldquo;{material.title}&rdquo;.
        </p>
      </div>

      <MaterialForm
        initialData={material}
        onSubmit={handleUpdate}
        submitLabel="Save Changes"
      />
    </div>
  );
};
