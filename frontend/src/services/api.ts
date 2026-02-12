import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { 
  User, 
  UserRegister, 
  AuthResponse, 
  Merchant, 
  MerchantCreate, 
  Transaction, 
  TransactionCreate,
  Lazypay,
  LazypayCreate,
  RepayResponse,
  BorrowResponse
} from '../types';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: '/api',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor to handle auth errors
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async register(userData: UserRegister): Promise<User> {
    const response: AxiosResponse<User> = await this.api.post('/users/register', userData);
    return response.data;
  }

  async login(username: string, password: string): Promise<AuthResponse> {
    const formData = new FormData();
    formData.append('username', username);
    formData.append('password', password);
    
    const response: AxiosResponse<AuthResponse> = await this.api.post('/users/login', formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    return response.data;
  }

  async getCurrentUser(): Promise<User> {
    const response = await this.api.get('/users/me');
    return response.data;
  }

  // User endpoints
  async getUsers(): Promise<User[]> {
    const response: AxiosResponse<User[]> = await this.api.get('/users/');
    return response.data;
  }

  async getUserPaybacks(userId: number): Promise<any> {
    const response = await this.api.get(`/users/${userId}/paybacks`);
    return response.data;
  }

  async repayUser(userId: number, amount: number): Promise<RepayResponse> {
    const response: AxiosResponse<RepayResponse> = await this.api.post(
      `/users/${userId}/repay`, 
      { amount }
    );
    return response.data;
  }

  async borrowFromLazypay(userId: number, amount: number): Promise<BorrowResponse> {
    const response: AxiosResponse<BorrowResponse> = await this.api.post(
      `/users/${userId}/borrow`, 
      { amount }
    );
    return response.data;
  }

  // Merchant endpoints
  async createMerchant(merchantData: MerchantCreate): Promise<Merchant> {
    const response: AxiosResponse<Merchant> = await this.api.post('/merchant/', merchantData);
    return response.data;
  }

  async getMerchants(): Promise<Merchant[]> {
    const response: AxiosResponse<Merchant[]> = await this.api.get('/merchant/');
    return response.data;
  }

  // Transaction endpoints
  async createTransaction(transactionData: TransactionCreate): Promise<Transaction> {
    const response: AxiosResponse<Transaction> = await this.api.post('/transactions/', transactionData);
    return response.data;
  }

  async getTransactions(): Promise<Transaction[]> {
    const response: AxiosResponse<Transaction[]> = await this.api.get('/transactions/');
    return response.data;
  }

  // Lazypay endpoints
  async createLazypay(lazypayData: LazypayCreate): Promise<Lazypay> {
    const response: AxiosResponse<Lazypay> = await this.api.post('/lazypay/', lazypayData);
    return response.data;
  }

  async getLazypays(): Promise<Lazypay[]> {
    const response: AxiosResponse<Lazypay[]> = await this.api.get('/lazypay/');
    return response.data;
  }
}

export const apiService = new ApiService();

