/**
 * pages.config.js - Page routing configuration
 *
 * Pages are lazy-loaded per route for faster initial page load.
 */
import { lazy } from 'react';
import __Layout from './Layout.jsx';

const Alerts = lazy(() => import('./pages/Alerts'));
const BeforeAfter = lazy(() => import('./pages/BeforeAfter'));
const CaseStudies = lazy(() => import('./pages/CaseStudies'));
const Chat = lazy(() => import('./pages/Chat'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const DataExport = lazy(() => import('./pages/DataExport'));
const Export = lazy(() => import('./pages/Export'));
const Fleet = lazy(() => import('./pages/Fleet'));
const Graphs = lazy(() => import('./pages/Graphs'));
const GreenEnergy = lazy(() => import('./pages/GreenEnergy'));
const Helpline = lazy(() => import('./pages/Helpline'));
const Home = lazy(() => import('./pages/Home'));
const SafetyInfo = lazy(() => import('./pages/SafetyInfo'));
const Settings = lazy(() => import('./pages/Settings'));

export const PAGES = {
    "Alerts": Alerts,
    "BeforeAfter": BeforeAfter,
    "CaseStudies": CaseStudies,
    "Chat": Chat,
    "Dashboard": Dashboard,
    "DataExport": DataExport,
    "Export": Export,
    "Fleet": Fleet,
    "Graphs": Graphs,
    "GreenEnergy": GreenEnergy,
    "Helpline": Helpline,
    "Home": Home,
    "SafetyInfo": SafetyInfo,
    "Settings": Settings,
};

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    Layout: __Layout,
};