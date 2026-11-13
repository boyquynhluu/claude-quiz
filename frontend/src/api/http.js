import axios from 'axios';
import { getClientId } from '../utils/clientId.js';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

export class ApiError extends Error {
  constructor(message, status, body) {
    super(message);
    this.status = status;
    this.fieldErrors = body?.fieldErrors ?? null;
  }
}

const client = axios.create({ baseURL: API_BASE_URL, timeout: 20000 });

// Định danh ẩn danh: backend chỉ trả lượt làm bài thuộc định danh này
client.interceptors.request.use((config) => {
  config.headers['X-Client-Id'] = getClientId();
  return config;
});

client.interceptors.response.use(
  (res) => res,
  (error) => {
    const { response } = error;
    if (!response) throw new ApiError('Không kết nối được máy chủ', 0);
    throw new ApiError(response.data?.message ?? `Lỗi máy chủ (${response.status})`, response.status, response.data);
  },
);

/** Gọi API và bóc vỏ { success, data }. */
export async function request(method, url, options = {}) {
  const { data } = await client.request({ method, url, ...options });
  return data && typeof data === 'object' && 'success' in data ? data.data : data;
}
