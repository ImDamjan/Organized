import api from "./axios";

interface LoginDto {
  Email: string;
  Lozinka: string;
}

interface LoginResponse {
  token: string;
}

export const loginUser = async (data: LoginDto): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse>("/Users/login", data);
  return response.data;
};