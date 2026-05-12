export type AccountType = 'COMPANY' | 'DRIVER';

export type UserRole = 'ADMIN' | 'CARRIER' | 'DRIVER';

export interface CompanyLoginRequest {
    email: string;
    password: string;
}

export interface DriverLoginRequest {
    cpf: string;
    password: string;
}

export interface LoginResponse {
    user: UserSession;
}

export interface UserSession {
    id: string;
    name: string;
    email?: string;
    cpf?: string;
    role: UserRole;
    accountType: AccountType;
    companyId?: string;
    companyName?: string;
}

export interface CarrierRegisterRequest {
    cnpj: string;
    legalName: string;
    tradeName?: string;
    email: string;
    whatsapp?: string;
    password: string;
    confirmPassword: string;
}

export interface CarrierRegisterResponse {
    id: string;
    cnpj: string;
    legalName: string;
    tradeName?: string;
    email: string;
    whatsapp?: string;
    isAdmin: boolean;
    status: string;
    planId?: string | null;
    planName?: string | null;
    createdAt: string;
}

export interface DriverRegisterRequest {
    cpf: string;
    fullName: string;
    email: string;
    whatsapp?: string;
    password: string;
    confirmPassword: string;
}

export interface DriverRegisterResponse {
    id: string;
    cpf: string;
    fullName: string;
    email: string;
    whatsapp?: string;
    status: string;
    createdAt: string;
}

export interface ForgotPasswordRequest {
    email: string;
    document: string;
}

export interface VerifyEmailRequest {
    entityId: string;
    code: string;
}

export interface ValidateRecoveryCodeRequest {
    email: string;
    code: string;
}

export interface ResetPasswordRequest {
    email: string;
    code: string;
    newPassword: string;
    confirmPassword: string;
}

export interface ChangePasswordRequest {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
}
