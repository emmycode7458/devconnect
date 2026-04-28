import { api } from './client';
export const authApi = {
  register: (d: { email: string; password: string; name: string }) =>
    api.post('/auth/register', d).then((r: any) => r.data),
  login: (d: { email: string; password: string }) =>
    api.post('/auth/login', d).then((r: any) => r.data),
  logout: (refreshToken: string) =>
    api.post('/auth/logout', { refreshToken }),
};
