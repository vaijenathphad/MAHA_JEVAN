import { createRouter, createWebHistory } from 'vue-router';
import AppLayout from '@/layouts/AppLayout.vue';
import EntryView from '@/views/EntryView.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'entry', component: EntryView, meta: { title: 'Welcome' } },
    {
      path: '/',
      component: AppLayout,
      children: [
        { path: 'overview', name: 'overview', component: () => import('@/features/dashboard/OverviewView.vue') },
        { path: 'command-centre', name: 'command-centre', component: () => import('@/features/dashboard/CommandCentreView.vue') },
        { path: 'district-monitoring', name: 'district-monitoring', component: () => import('@/features/dashboard/DistrictMonitoringView.vue') },
        { path: 'geography', name: 'geography', component: () => import('@/features/geography/GeographyView.vue') },
        { path: 'farmer-portal', name: 'farmer-portal', component: () => import('@/features/farmers/FarmerPortalView.vue') },
        { path: 'applications', name: 'applications', component: () => import('@/features/farmers/ApplicationsView.vue') },
        { path: 'farmers', name: 'farmers', component: () => import('@/features/farmers/FarmersDirectoryView.vue') },
        { path: 'livestock', name: 'livestock', component: () => import('@/features/livestock/LivestockView.vue') },
        { path: 'camps', name: 'camps', component: () => import('@/features/camps/CampsView.vue') },
        { path: 'attendance', name: 'attendance', component: () => import('@/features/attendance/AttendanceView.vue') },
        { path: 'fodder', name: 'fodder', component: () => import('@/features/inventory/FodderView.vue') },
        { path: 'water', name: 'water', component: () => import('@/features/water/WaterView.vue') },
        { path: 'grievances', name: 'grievances', component: () => import('@/features/grievances/GrievancesView.vue') },
        { path: 'inspections', name: 'inspections', component: () => import('@/features/inspections/InspectionsView.vue') },
        { path: 'claims', name: 'claims', component: () => import('@/features/finance/ClaimsView.vue') },
        { path: 'reports', name: 'reports', component: () => import('@/features/reports/ReportsView.vue') },
        { path: 'notifications', name: 'notifications', component: () => import('@/features/reports/NotificationsView.vue') },
        { path: 'audit', name: 'audit', component: () => import('@/features/administration/AuditView.vue') },
        { path: 'admin', name: 'admin', component: () => import('@/features/administration/AdminView.vue') },
        { path: 'public-directory', name: 'public-directory', component: () => import('@/features/public/PublicDirectoryView.vue') }
      ]
    },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
});

export default router;
