import axios from 'axios';

export const API_BASE_URL = 'http://localhost:5000';

const axiosClient = axios.create({
  baseURL: `${API_BASE_URL}/api`,
});

// Tự động đính kèm Token vào mọi request nếu đã đăng nhập
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Hàm tiện ích xử lý link ảnh từ Backend (/uploads/...)
export const getImageUrl = (path) => {
  if (!path) return 'https://via.placeholder.com/300x450/1f1f27/c0c1ff?text=Lumie+Novel';
  if (path.startsWith('http')) return path;
  return `${API_BASE_URL}${path}`;
};

export default axiosClient;