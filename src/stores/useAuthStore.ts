import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { UserRoleId } from '@/types';
import { useDemoStore } from './useDemoStore';

export interface NavItemConfig {
  key: string;
  labelKey: keyof ReturnType<typeof useDemoStore>['t']['nav'];
  route: string;
  icon: string;
  roles: UserRoleId[] | 'ALL';
}

export const NAV_ITEMS: NavItemConfig[] = [
  { key: 'overview', labelKey: 'overview', route: '/overview', icon: 'LayoutDashboard', roles: 'ALL' },
  {
    key: 'command',
    labelKey: 'commandCentre',
    route: '/command-centre',
    icon: 'Activity',
    roles: ['state_commissioner', 'divisional_commissioner', 'collector', 'daho', 'system_admin', 'auditor']
  },
  {
    key: 'district',
    labelKey: 'districtMonitoring',
    route: '/district-monitoring',
    icon: 'Building2',
    roles: ['collector', 'divisional_commissioner', 'state_commissioner', 'daho', 'tahsildar']
  },
  {
    key: 'geography',
    labelKey: 'geography',
    route: '/geography',
    icon: 'MapPin',
    roles: ['state_commissioner', 'divisional_commissioner', 'collector', 'daho', 'tahsildar', 'flying_squad', 'auditor']
  },
  {
    key: 'farmerPortal',
    labelKey: 'farmerPortal',
    route: '/farmer-portal',
    icon: 'Smartphone',
    roles: ['farmer', 'gram_sevak', 'talathi', 'system_admin']
  },
  {
    key: 'applications',
    labelKey: 'applications',
    route: '/applications',
    icon: 'FileCheck2',
    roles: ['talathi', 'gram_sevak', 'tahsildar', 'daho', 'collector', 'camp_operator', 'state_commissioner', 'system_admin']
  },
  {
    key: 'farmers',
    labelKey: 'farmers',
    route: '/farmers',
    icon: 'Users',
    roles: ['talathi', 'gram_sevak', 'tahsildar', 'camp_operator', 'camp_supervisor', 'daho', 'collector', 'state_commissioner', 'auditor']
  },
  {
    key: 'livestock',
    labelKey: 'livestock',
    route: '/livestock',
    icon: 'PawPrint',
    roles: ['vet_ldo', 'taluka_vet', 'daho', 'camp_operator', 'camp_supervisor', 'flying_squad', 'state_commissioner', 'auditor']
  },
  {
    key: 'camps',
    labelKey: 'camps',
    route: '/camps',
    icon: 'Tent',
    roles: ['camp_operator', 'camp_supervisor', 'tahsildar', 'daho', 'collector', 'divisional_commissioner', 'state_commissioner', 'flying_squad', 'auditor', 'system_admin']
  },
  {
    key: 'attendance',
    labelKey: 'attendance',
    route: '/attendance',
    icon: 'ClipboardCheck',
    roles: ['camp_operator', 'camp_supervisor', 'vet_ldo', 'taluka_vet', 'flying_squad', 'auditor', 'state_commissioner']
  },
  {
    key: 'fodder',
    labelKey: 'fodder',
    route: '/fodder',
    icon: 'Wheat',
    roles: ['fodder_supplier', 'camp_operator', 'camp_supervisor', 'daho', 'collector', 'divisional_commissioner', 'state_commissioner', 'auditor']
  },
  {
    key: 'water',
    labelKey: 'water',
    route: '/water',
    icon: 'Droplets',
    roles: ['water_supplier', 'tanker_driver', 'camp_operator', 'camp_supervisor', 'tahsildar', 'collector', 'state_commissioner', 'auditor']
  },
  {
    key: 'grievances',
    labelKey: 'grievances',
    route: '/grievances',
    icon: 'MessageSquareWarning',
    roles: ['farmer', 'camp_supervisor', 'gram_sevak', 'tahsildar', 'daho', 'collector', 'state_commissioner', 'auditor']
  },
  {
    key: 'inspections',
    labelKey: 'inspections',
    route: '/inspections',
    icon: 'ShieldAlert',
    roles: ['flying_squad', 'daho', 'collector', 'divisional_commissioner', 'state_commissioner', 'auditor']
  },
  {
    key: 'claims',
    labelKey: 'claims',
    route: '/claims',
    icon: 'IndianRupee',
    roles: ['camp_operator', 'finance_verifier', 'sanction_officer', 'payment_operator', 'collector', 'state_commissioner', 'auditor']
  },
  {
    key: 'reports',
    labelKey: 'reports',
    route: '/reports',
    icon: 'BarChart3',
    roles: ['state_commissioner', 'divisional_commissioner', 'collector', 'daho', 'finance_verifier', 'sanction_officer', 'auditor', 'system_admin']
  },
  {
    key: 'notifications',
    labelKey: 'notifications',
    route: '/notifications',
    icon: 'Bell',
    roles: 'ALL'
  },
  {
    key: 'audit',
    labelKey: 'audit',
    route: '/audit',
    icon: 'History',
    roles: ['auditor', 'state_commissioner', 'collector', 'system_admin']
  },
  {
    key: 'admin',
    labelKey: 'admin',
    route: '/admin',
    icon: 'Settings',
    roles: ['system_admin', 'state_commissioner']
  },
  {
    key: 'public',
    labelKey: 'publicDirectory',
    route: '/public-directory',
    icon: 'Globe',
    roles: 'ALL'
  }
];

export const useAuthStore = defineStore('auth', () => {
  const demoStore = useDemoStore();
  const savedRole = (localStorage.getItem('maha_jeevan_role') as UserRoleId) || 'state_commissioner';
  const currentRoleId = ref<UserRoleId>(savedRole);
  const showAllNavForDemo = ref(false);

  const currentUser = computed(() => {
    return (
      demoStore.dataset.demoUsers.find((u) => u.roleId === currentRoleId.value) ||
      demoStore.dataset.demoUsers[0]
    );
  });

  const isReadOnlyRole = computed(
    () => currentRoleId.value === 'auditor' || currentRoleId.value === 'public_viewer'
  );

  const visibleNavItems = computed(() => {
    if (currentRoleId.value === 'public_viewer') {
      return NAV_ITEMS.filter((n) => n.key === 'public' || n.key === 'overview');
    }
    if (showAllNavForDemo.value) return NAV_ITEMS;
    return NAV_ITEMS.filter(
      (item) => item.roles === 'ALL' || item.roles.includes(currentRoleId.value)
    );
  });

  function switchRole(roleId: UserRoleId) {
    currentRoleId.value = roleId;
    localStorage.setItem('maha_jeevan_role', roleId);
    const user = demoStore.dataset.demoUsers.find((u) => u.roleId === roleId);
    if (user) {
      demoStore.addToast(`Switched demo role to ${user.roleTitle}`, 'info', user.scopeLabel);
    }
  }

  function getDefaultRouteForRole(roleId: UserRoleId): string {
    switch (roleId) {
      case 'farmer':
        return '/farmer-portal';
      case 'public_viewer':
        return '/public-directory';
      case 'state_commissioner':
      case 'divisional_commissioner':
        return '/command-centre';
      case 'collector':
      case 'daho':
        return '/district-monitoring';
      case 'water_supplier':
      case 'tanker_driver':
        return '/water';
      case 'fodder_supplier':
        return '/fodder';
      case 'flying_squad':
        return '/inspections';
      case 'finance_verifier':
      case 'sanction_officer':
      case 'payment_operator':
        return '/claims';
      case 'auditor':
        return '/audit';
      case 'system_admin':
        return '/admin';
      default:
        return '/overview';
    }
  }

  return {
    currentRoleId,
    currentUser,
    isReadOnlyRole,
    showAllNavForDemo,
    visibleNavItems,
    switchRole,
    getDefaultRouteForRole
  };
});
