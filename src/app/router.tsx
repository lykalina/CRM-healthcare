import { Routes, Route } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import HomePage from '../pages/HomePage/HomePage';
import DashboardPage from "../pages/DashboardPage/DashboardPage.tsx";
import CertificatePage from '../pages/CertificatePage/CertificatePage';
import CertificateDetail from '../pages/CertificatePage/CertificateDetail/CertificateDetail';
import BalancePage from "../pages/BalancePage/BalancePage.tsx";
import MedPage from "../pages/MedPage/MedPage.tsx";
import ContactsPage from "../pages/Contacts/ContactsPage.tsx";
import CalendarPage from "../pages/CalendarPage/CalendarPage.tsx";

export default function AppRouter() {
    return (
        <Routes>
            <Route element={<MainLayout />}>
                <Route element={<HomePage />} path="/" />
                <Route element={<DashboardPage />} path="/dashboard" />
                <Route element={<CertificatePage />} path="/certificates" />
                <Route element={<CertificateDetail />} path="/certificates/:id" />
                <Route element={<BalancePage />} path="/balance" />
                <Route element={<MedPage />} path="/med" />
                <Route element={<ContactsPage />} path="/contacts" />
                <Route element={<CalendarPage />} path="/calendar" />
            </Route>
        </Routes>
    );
}