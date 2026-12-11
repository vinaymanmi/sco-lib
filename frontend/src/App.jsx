import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { PublicLayout } from './layouts/PublicLayout';
import { AdminLayout } from './layouts/AdminLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { InstallAppModal } from './components/InstallAppModal';

import { HomePage } from './pages/HomePage';
import { ClassesPage } from './pages/ClassesPage';
import { ClassDetailPage } from './pages/ClassDetailPage';
import { SubjectPage } from './pages/SubjectPage';
import { NotesPage } from './pages/NotesPage';
import { QuestionPapersPage } from './pages/QuestionPapersPage';
import { SearchPage } from './pages/SearchPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { NotFoundPage } from './pages/NotFoundPage';

import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AddMaterialPage } from './pages/admin/AddMaterialPage';
import { EditMaterialPage } from './pages/admin/EditMaterialPage';
import { ManageMaterialsPage } from './pages/admin/ManageMaterialsPage';
import { ManageSubjectsPage } from './pages/admin/ManageSubjectsPage';
import { ManageClassesPage } from './pages/admin/ManageClassesPage';

const router = createBrowserRouter(
  [
    {
      path: '/',
      element: <PublicLayout />,
      children: [
        { index: true, element: <HomePage /> },
        { path: 'classes', element: <ClassesPage /> },
        { path: 'classes/:classNumber', element: <ClassDetailPage /> },
        {
          path: 'classes/:classNumber/subjects/:subjectId',
          element: <SubjectPage />,
        },
        { path: 'subjects/:subjectId', element: <SubjectPage /> },
        { path: 'notes', element: <NotesPage /> },
        { path: 'question-papers', element: <QuestionPapersPage /> },
        { path: 'search', element: <SearchPage /> },
        { path: 'about', element: <AboutPage /> },
        { path: 'contact', element: <ContactPage /> },
        { path: '*', element: <NotFoundPage /> },
      ],
    },
    {
      path: '/admin/login',
      element: <AdminLoginPage />,
    },
    {
      path: '/admin',
      element: (
        <ProtectedRoute>
          <AdminLayout />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <AdminDashboardPage /> },
        { path: 'dashboard', element: <AdminDashboardPage /> },
        { path: 'materials/new', element: <AddMaterialPage /> },
        { path: 'materials', element: <ManageMaterialsPage /> },
        { path: 'materials/:id/edit', element: <EditMaterialPage /> },
        { path: 'subjects', element: <ManageSubjectsPage /> },
        { path: 'classes', element: <ManageClassesPage /> },
      ],
    },
  ],
  {
    future: {
      v7_startTransition: true,
      v7_relativeSplatPath: true,
    },
  }
);

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <RouterProvider router={router} future={{ v7_startTransition: true }} />
        <InstallAppModal />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
