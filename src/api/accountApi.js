import axios from 'axios';
import { axiosInstance } from './axiosInstance';

export const springAccounts = import.meta.env.VITE_ACCOUNT_API !== 'workintech';
export const accountApi = springAccounts
  ? axios.create({ baseURL: '/api/auth', timeout: 75000 })
  : axiosInstance;
