import axios from 'axios';

export const catalogApi = axios.create({
  baseURL: '/api/catalog',
  // The hosted catalog can take longer to answer when waking from idle.
  timeout: 75000,
});
