import {
  BrowserRouter,
  Routes,
  Route
} from 'react-router-dom';

import MainLayout from './layout/MainLayout';
import DashboardPage from './pages/DashboardPage';
import CompaniesPage from './pages/CompaniesPage';
import TemplatesPage from './pages/TemplatesPage';
import InspectionsPage from './pages/InspectionsPage';
import ReportsPage from './pages/ReportsPage';

function App() {

  return (

      <BrowserRouter>

        <Routes>

          <Route element={<MainLayout />}>

            <Route
                index
                element={<DashboardPage />}
            />

            <Route
                path="companies"
                element={<CompaniesPage />}
            />

            <Route
                path="templates"
                element={<TemplatesPage />}
            />

            <Route
                path="inspections"
                element={<InspectionsPage />}
            />

            <Route
                path="reports"
                element={<ReportsPage />}
            />

            <Route
                path="*"
                element={<h1>Page not found</h1>}
            />

          </Route>

        </Routes>

      </BrowserRouter>

  );
}

export default App;