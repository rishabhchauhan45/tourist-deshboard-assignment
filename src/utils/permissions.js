export const ROLES = {
  ADMIN: 'ADMIN',
  FINANCE: 'FINANCE',
  SUPPORT: 'SUPPORT',
};

export const ROLE_META = {
  ADMIN: {
    label: 'Admin',
    description: 'Full marketplace access including IST settlements and partner status controls.',
    badgeClass: 'bg-[#D9EEFC] text-[#17466B] border-[#B4D8F2] dark:bg-[#17466B]/60 dark:text-[#D9EEFC] dark:border-[#328BCB]/50',
  },
  FINANCE: {
    label: 'Finance',
    description: 'Can inspect weekly payouts and financial records; cannot alter partner status.',
    badgeClass: 'bg-[#FEF6E8] text-[#945D0D] border-[#F4D5A1] dark:bg-amber-900/40 dark:text-amber-200 dark:border-amber-700/50',
  },
  SUPPORT: {
    label: 'Support',
    description: 'Can manage partner enquiries; restricted from Money tab and status changes.',
    badgeClass: 'bg-[#EAF5FC] text-[#263746] border-[#DCEAF4] dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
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
