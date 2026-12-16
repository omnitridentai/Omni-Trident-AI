export const homeForRole = (role) => role === 'ADMIN' ? '/admin/dashboard'
  : role === 'FINANCE' ? '/finance/payments' : '/vendor/dashboard';
