import { api } from './client';
export const usersApi = {
  getProfile: (id: string) => api.get(`/users/${id}`).then((r: any) => r.data),
  getMyProfile: () => api.get('/users/me').then((r: any) => r.data),
  explore: (q?: string) => api.get('/users/explore', { params: q ? { q } : {} }).then((r: any) => r.data),
  follow: (id: string) => api.post(`/users/${id}/follow`).then((r: any) => r.data),
  unfollow: (id: string) => api.delete(`/users/${id}/follow`).then((r: any) => r.data),
  getFollowers: (id: string) => api.get(`/users/${id}/followers`).then((r: any) => r.data),
  getFollowing: (id: string) => api.get(`/users/${id}/following`).then((r: any) => r.data),
};
