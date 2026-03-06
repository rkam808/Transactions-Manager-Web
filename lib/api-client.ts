export interface Transaction {
  id: number;
  amount: number;
  description: string;
  user_id: number;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  api_key: string;
  transactions: Transaction[];
}

export interface PagyMeta {
  count: number;
  page: number;
  items: number;
  pages: number;
  last: number;
  prev: number | null;
  next: number | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  metadata: PagyMeta;
}

const API_BASE = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://127.0.0.1:8080'

export const apiClient = {
  signup: async (name: string, email: string, password: string) => {
    const response = await fetch(`${API_BASE}/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({user: {name, email, password }}),
    });
    if (!response.ok) throw new Error('Registration failed');
    return response.json()
  },

  login: async (email: string, password: string) => {
    const response = await fetch(`${API_BASE}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });
    if (!response.ok) throw new Error('Login failed');
    return response.json()
  },

  fetchTransactions: async (apiKey: string, page = 1,sortBy = 'created_at', sortOrder = 'desc') => {
    const response = await fetch(`${API_BASE}/transactions?page=${page}&sort_by=${sortBy}&sort_order=${sortOrder}`, {
      headers: {
        'Content-Type': 'application/json',
        'apikey': apiKey,
      },
    });

    const jsonResponse: PaginatedResponse<Transaction> = await response.json();

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Unauthorized: Invalid or missing API key');
      }
      throw new Error('Failed to fetch transactions');
    }
    return jsonResponse;
  },

  createTransaction: async (apiKey: string, amount: number, description: string) => {
    const response = await fetch(`${API_BASE}/transactions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': apiKey,
      },
      body: JSON.stringify({ amount, description }),
    });
    if (!response.ok) {
      switch (response.status) {
        case 402:
          throw new Error('Payment Required: Insufficient funds');
        case 401:
          throw new Error('Unauthorized: Invalid or missing API key');
        default:
          throw new Error('Failed to create transaction');
      }
    }
    return response.json();
  }
}
