import '@/lib/errorReporter';
import { enableMapSet } from "immer";
enableMapSet();
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  createBrowserRouter,
  RouterProvider,
} from "react-router-dom";
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { RouteErrorBoundary } from '@/components/RouteErrorBoundary';
import '@/index.css'
import { HomePage } from '@/pages/HomePage'
import { DemoPage } from '@/pages/DemoPage';
import { ThreadPage } from '@/pages/ThreadPage';
import { ComposePage } from '@/pages/ComposePage';
const router = createBrowserRouter([
  {
    path: "/",
    element: <HomePage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/boards",
    element: <DemoPage />, // DemoPage is now the boards list
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/threads/:id",
    element: <ThreadPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/compose",
    element: <ComposePage />,
    errorElement: <RouteErrorBoundary />,
  },
]);
// Do not touch this code
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <RouterProvider router={router} />
    </ErrorBoundary>
  </StrictMode>,
)