import { api } from './client';
export const authApi = {
  register: (d: { email: string; password: string; name: string }) =>
    api.post('/auth/register', d).then(r => r.data),
  login: (d: { email: string; password: string }) =>
    api.post('/auth/login', d).then(r => r.data),
  logout: (refreshToken: string) =>
    api.post('/auth/logout', { refreshToken }),
};
