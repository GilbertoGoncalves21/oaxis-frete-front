export interface ContactRequest {
  name: string;
  jobTitle?: string;
  whatsapp: string;
  email?: string;
  mainContact?: boolean;
}

export interface ContactResponse {
  id: string;
  name: string;
  jobTitle?: string;
  whatsapp: string;
  email?: string;
  mainContact: boolean;
  createdAt: string;
}
