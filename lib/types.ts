export type OrderStatus = "ACTIVE" | "OTP_RECEIVED" | "EXPIRED" | "RELEASED" | "CANCELLED";

export interface OrderItem {
  id: string;
  service: string;
  country: string;
  number: string;
  status: OrderStatus;
  otpCode: string | null;
  otpMessage: string | null;
  otpReceivedAt: string | null;
  expiresAt: string;
  releasedAt: string | null;
  createdAt: string;
}

export interface NpServiceItem {
  id: string;
  name: string;
  count?: number;
}

export interface NpCountryItem {
  code: string;
  name: string;
  count?: number;
}

export interface MailMessageItem {
  id: string;
  from: string;
  subject: string;
  date: string;
  preview?: string;
}

export interface MailboxItem {
  email: string;
  domain: string;
  createdAt?: string;
}
