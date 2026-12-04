import axios from 'axios';

export const catalogApi = axios.create({
  baseURL: '/api/catalog',
  timeout: 10000,
});
