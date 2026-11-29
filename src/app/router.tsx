import { Routes, Route } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import HomePage from '../pages/HomePage/HomePage';
import DashboardPage from "../pages/DashboardPage/DashboardPage.tsx";
import CertificatePage from '../pages/CertificatePage/CertificatePage';
import CertificateDetail from '../pages/CertificatePage/CertificateDetail/CertificateDetail';

export default function AppRouter() {
    return (
        <Routes>
            <Route element={<MainLayout />}>
                <Route element={<HomePage />} path="/" />
                <Route element={<DashboardPage />} path="/dashboard" />
                <Route element={<CertificatePage />} path="/certificates" />
                <Route element={<CertificateDetail />} path="/certificates/:id" />
            </Route>
        </Routes>
    );
}