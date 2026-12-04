import { Routes, Route } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import {lazy, Suspense} from "react";
import PageLoader from "../pages/PageLoader/PageLoader.tsx";
const HomePage = lazy(() => import('../pages/HomePage/HomePage'));
const DashboardPage = lazy(() => import('../pages/DashboardPage/DashboardPage'));
const CertificatePage = lazy(() => import('../pages/CertificatePage/CertificatePage'));
const CertificateDetail = lazy(() => import('../pages/CertificatePage/CertificateDetail/CertificateDetail'));
const BalancePage = lazy(() => import('../pages/BalancePage/BalancePage'));
const MedPage = lazy(() => import('../pages/MedPage/MedPage'));
const ContactsPage = lazy(() => import('../pages/Contacts/ContactsPage'));
const CalendarPage = lazy(() => import('../pages/CalendarPage/CalendarPage'));

export default function AppRouter() {
    return (
        <Suspense fallback={<PageLoader />}>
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
        </Suspense>
    );
}