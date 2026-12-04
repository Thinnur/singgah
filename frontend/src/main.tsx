import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Navigate, RouterProvider, createBrowserRouter } from 'react-router';
import './index.css';
import Layout from './Layout.tsx';
import Landing from './pages/Landing.tsx';
import Login from './pages/Login.tsx';
import Guide from './pages/Guide.tsx';
import { Privacy, Terms } from './pages/Legal.tsx';
import Home from './pages/Home.tsx';
import Result from './pages/Result.tsx';
import AdminLeases from './pages/AdminLeases.tsx';
import AdminLabs from './pages/AdminLabs.tsx';
import AdminAudit from './pages/AdminAudit.tsx';
import AdminStats from './pages/AdminStats.tsx';
import AdminSsh from './pages/AdminSsh.tsx';

const router = createBrowserRouter([
  { path: '/', element: <Landing />, children: [{ path: 'login', element: <Login /> }] },
  { path: '/panduan', element: <Guide />, children: [{ path: 'masuk', element: <Login /> }] },
  { path: '/privasi', element: <Privacy /> },
  { path: '/ketentuan', element: <Terms /> },
  {
    element: <Layout />,
    children: [
      { path: 'akses', element: <Home /> },
      { path: 'hasil', element: <Result /> },
      {
        path: 'admin',
        children: [
          { index: true, element: <Navigate to="leases" replace /> },
          { path: 'leases', element: <AdminLeases /> },
          { path: 'ssh', element: <AdminSsh /> },
          { path: 'labs', element: <AdminLabs /> },
          { path: 'audit', element: <AdminAudit /> },
          { path: 'stats', element: <AdminStats /> },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
