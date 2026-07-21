import axios from 'axios';

export const API_BASE_URL = 'http://localhost:5000';

const axiosClient = axios.create({
  baseURL: `${API_BASE_URL}/api`,
});

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const getImageUrl = (path) => {
  if (!path) return 'https://via.placeholder.com/300x450/1f1f27/c0c1ff?text=Lumie+Novel';
  if (path.startsWith('http')) return path;
  return `${API_BASE_URL}${path}`;
};

export const formatViews = (views = 0) => {
  const num = Number(views) || 0;
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (num >= 1_000) return (num / 1_000).toFixed(1).replace(/\.0$/, '') + 'K';
  return String(num);
};

export default axiosClient;