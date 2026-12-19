export const ROLES = {
  ADMIN: 'ADMIN',
  FINANCE: 'FINANCE',
  SUPPORT: 'SUPPORT',
};

export const ROLE_META = {
  ADMIN: {
    label: 'Admin',
    description: 'Full marketplace access including IST settlements and partner status controls.',
    badgeClass: 'bg-[#EEF2FF] text-[#3B5BDB] border-[#C7D2FE] dark:bg-[#3B5BDB]/25 dark:text-[#C7D2FE] dark:border-[#3B5BDB]/50',
  },
  FINANCE: {
    label: 'Finance',
    description: 'Can inspect weekly payouts and financial records; cannot alter partner status.',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-900/40 dark:text-amber-200 dark:border-amber-700/50',
  },
  SUPPORT: {
    label: 'Support',
    description: 'Can manage partner enquiries; restricted from Money tab and status changes.',
    badgeClass: 'bg-[#F3F5FA] text-[#0F172A] border-[#E6ECF5] dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
  },
};

export function canAccessMoneyTab(role) {
  return role === ROLES.ADMIN || role === ROLES.FINANCE;
}

export function canChangeVendorStatus(role) {
  return role === ROLES.ADMIN;
}

export function canViewFinanceSection(role) {
  return role === ROLES.ADMIN || role === ROLES.FINANCE;
}

export function getRolePermissions(role) {
  return {
    canAccessMoney: canAccessMoneyTab(role),
    canChangeStatus: canChangeVendorStatus(role),
    canViewFinance: canViewFinanceSection(role),
  };
}
