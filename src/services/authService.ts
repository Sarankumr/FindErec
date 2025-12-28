import api from './apis/apiService';
import {BASE_URL} from './apis/apiUrls';

// Define the types
interface LoginResponse {
  username: string;
  accessToken: string;
}

interface LoginRequest {
  username: string;
  password: string;
}

const register = async data => {
  // console.log(data, 'in reg....');
  return data;
};

const login = async (data: LoginRequest): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse>(`${BASE_URL}/login`, data);
  return response.data;
};

const logout = async (): Promise<void> => {
  await api.post('/auth/logout');
};

export {login, logout, register};
