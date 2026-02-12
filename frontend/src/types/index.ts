// User Types
export interface User {
  id: number;
  username: string;
  name: string;
  credit_limit: number;
  pay_backs: number;
  is_repaid: number;
  balance: number;
}

export interface UserRegister {
  username: string;
  password: string;
  name: string;
  credit_limit: number;
}

export interface UserLogin {
  username: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
}

// Merchant Types
export interface Merchant {
  id: number;
  name: string;
  phone: number;
  commission: number;
  total_income?: number;
  total_earning?: number;
}

export interface MerchantCreate {
  name: string;
  phone: number;
  commission: number;
}

// Transaction Types
export interface Transaction {
  id: number;
  user_id: number;
  merchant_id: number;
  userpaid_amount: number;
  paylater_commission: number;
  merchant_amount: number;
  is_repaid: boolean;
  total_dues?: number;
  merchant_total_earning?: number;
}

export interface TransactionCreate {
  merchant_id: number;
  amount: number;
}

// Lazypay Types
export interface Lazypay {
  id: number;
  name: string;
  commission: number;
}

export interface LazypayCreate {
  name: string;
  commission: number;
}

// API Response Types
export interface ApiError {
  detail: string;
}

export interface RepayRequest {
  amount: number;
}

export interface BorrowRequest {
  amount: number;
}

export interface RepayResponse {
  message: string;
  is_repaid: number;
  balance: number;
}

export interface BorrowResponse {
  message: string;
  pay_backs: number;
  is_repaid: number;
  credit_limit: number;
  balance: number;
}

// UI Types
export interface FormFieldProps {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
  error?: string;
}

export interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'primary' | 'secondary' | 'success' | 'danger';
  disabled?: boolean;
  className?: string;
}

export interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
}

// Auth Context Types
export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  clearError: () => void;
  checkAuth: () => Promise<void>;
}

