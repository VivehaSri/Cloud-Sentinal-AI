import React, { useCallback, useEffect, useState } from 'react';
import { MotionConfig, AnimatePresence, motion } from 'framer-motion';
import {
  AlertIncident,
  IncidentStatus,
  NotificationItem,
  PageId,
  ToastItem,
} from './types';
import { ALERTS_INCIDENTS, INITIAL_NOTIFICATIONS, SECURITY_POSTURE } from './data/demoData';
import { BackendHealthStatus, checkBackendHealth } from './services/api';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { CommandPalette } from './components/CommandPalette';
import { NotificationDrawer } from './components/NotificationDrawer';
import { ToastContainer } from './components/ToastContainer';
import { SectionSkeleton } from './components/Badges';
import { DashboardPage } from './pages/DashboardPage';
import { ThreatDetectionPage } from './pages/ThreatDetectionPage';
import { SecurityScannerPage } from './pages/SecurityScannerPage';
import { InfrastructurePage } from './pages/InfrastructurePage';
import { CostOptimizationPage } from './pages/CostOptimizationPage';
import { SentinelAIPage } from './pages/SentinelAIPage';
import { AlertsIncidentsPage } from './pages/AlertsIncidentsPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [booting, setBooting] = useState(true);

  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [incidents, setIncidents] = useState<AlertIncident[]>(ALERTS_INCIDENTS);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const [backendStatus, setBackendStatus] = useState<BackendHealthStatus>({
    mode: 'demo',
    backendReachable: false,
    aiEngineReachable: false,
    geminiConfigured: false,
    message: 'Checking Spring Boot API...',
  });

  const pushToast = useCallback(
    (title: string, message: string, type: ToastItem['type'] = 'info') => {
      const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const probeBackend = useCallback(async () => {
    const status = await checkBackendHealth();
    setBackendStatus(status);
  }, []);

  useEffect(() => {
    probeBackend();
    const timer = setTimeout(() => setBooting(false), 380);
    return () => clearTimeout(timer);
  }, [probeBackend]);

  // Global Cmd/Ctrl+K shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
      if (e.key === 'Escape') {
        setCmdOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleNavigate = (page: PageId) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    pushToast('Notifications Cleared', 'All alerts marked as read.', 'success');
  };

  const handleSelectNotif = (item: NotificationItem) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, read: true } : n))
    );
  };

  const handleUpdateIncidentStatus = (id: string, status: IncidentStatus) => {
    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id === id
          ? {
              ...inc,
              status,
              slaRemaining: status === 'resolved' ? 'Resolved' : status === 'contained' ? 'Contained' : inc.slaRemaining,
              updatedAt: 'Just now',
              history: [
                ...inc.history,
                {
                  time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                  actor: 'Viveha Sri',
                  note: `Status updated to "${status}" (demo session).`,
                },
              ],
            }
          : inc
      )
    );
    pushToast(
      'Incident Updated',
      `${id} moved to "${status}".`,
      status === 'resolved' || status === 'contained' ? 'success' : 'info'
    );
  };

  const unreadCount = notifications.filter((n) => !n.read).length;
  const openAlertsCount = incidents.filter((i) => i.status === 'open' || i.status === 'investigating').length;

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage onNavigate={handleNavigate} onToast={pushToast} />;
      case 'threats':
        return <ThreatDetectionPage onNavigate={handleNavigate} onToast={pushToast} />;
      case 'scanner':
        return <SecurityScannerPage onToast={pushToast} />;
      case 'infrastructure':
        return <InfrastructurePage />;
      case 'cost':
        return <CostOptimizationPage onToast={pushToast} />;
      case 'sentinel-ai':
        return <SentinelAIPage backendStatus={backendStatus} onToast={pushToast} />;
      case 'alerts':
        return (
          <AlertsIncidentsPage
            incidents={incidents}
            onUpdateStatus={handleUpdateIncidentStatus}
          />
        );
      case 'reports':
        return <ReportsPage onToast={pushToast} />;
      case 'settings':
        return (
          <SettingsPage
            backendStatus={backendStatus}
            onRefreshBackend={() => {
              probeBackend();
              pushToast('Backend Check', 'Probed /api/v1/health endpoint.', 'info');
            }}
            onToast={pushToast}
          />
        );
      default:
        return <DashboardPage onNavigate={handleNavigate} onToast={pushToast} />;
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex cyber-grid-bg text-slate-100">
        <Sidebar
          activePage={activePage}
          onNavigate={handleNavigate}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          openAlertsCount={openAlertsCount}
          activeThreatsCount={SECURITY_POSTURE.activeThreats}
        />

        <div className="flex-1 min-w-0 flex flex-col">
          <Header
            activePage={activePage}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onOpenCommandPalette={() => setCmdOpen(true)}
            onOpenNotifications={() => setNotifOpen(true)}
            unreadNotifications={unreadCount}
            onNavigate={handleNavigate}
            backendStatus={backendStatus}
          />

          <main className="flex-1 px-4 sm:px-6 pt-5 max-w-[1620px] w-full mx-auto">
            {booting ? (
              <SectionSkeleton rows={3} />
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={activePage}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                >
                  {renderPage()}
                </motion.div>
              </AnimatePresence>
            )}
          </main>

          <footer className="border-t border-slate-800/70 px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500 no-print">
            <span>
              <strong className="text-slate-300">CLOUDSENTINEL AI</strong> — &ldquo;See Threats. Predict Risks. Secure the Cloud.&rdquo;
            </span>
            <span className="font-mono">
              {backendStatus.mode === 'live' ? 'CONNECTED TO SPRING BOOT API' : 'SIMULATED DEMO TELEMETRY · ZERO LIVE AWS CREDENTIALS'}
            </span>
          </footer>
        </div>

        <CommandPalette
          open={cmdOpen}
          onClose={() => setCmdOpen(false)}
          onNavigate={handleNavigate}
        />

        <NotificationDrawer
          open={notifOpen}
          onClose={() => setNotifOpen(false)}
          notifications={notifications}
          onMarkAllRead={handleMarkAllRead}
          onSelect={handleSelectNotif}
          onNavigate={handleNavigate}
        />

        <ToastContainer
          toasts={toasts}
          onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
        />
      </div>
    </MotionConfig>
  );
}
