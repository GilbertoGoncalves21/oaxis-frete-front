export const COMPLAINT_ENDPOINTS = {
    CREATE: '/api/complaints',
    LIST_MINE: '/api/complaints/me',
    LIST_ADMIN: '/api/admin/complaints',
    REPLY: (id: string) => `/api/admin/complaints/${id}/reply`,
} as const;
