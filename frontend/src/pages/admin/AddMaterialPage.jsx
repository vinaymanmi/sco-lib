import { useNavigate } from 'react-router-dom';
import { adminApi } from '../../services/api';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { MaterialForm } from '../../components/MaterialForm';

export const AddMaterialPage = () => {
  useDocumentTitle('Add Study Material');
  const navigate = useNavigate();

  const handleCreate = async (payload) => {
    await adminApi.createMaterial(payload);
    navigate('/admin/materials', {
      state: { banner: 'Study material published successfully!' },
    });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
          Add New Study Material
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Add notes, previous question papers, model papers, or important questions using a Google
          Drive PDF link.
        </p>
      </div>

      <MaterialForm onSubmit={handleCreate} submitLabel="Publish Study Material" />
    </div>
  );
};
