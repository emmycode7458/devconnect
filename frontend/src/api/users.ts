import { api } from './client';
export const usersApi = {
  getProfile: (id: string) => api.get(`/users/${id}`).then(r => r.data),
  getMyProfile: () => api.get('/users/me').then(r => r.data),
  updateProfile: (data: object) => api.patch('/users/me/profile', data).then(r => r.data),
  explore: (q?: string) => api.get('/users/explore', { params: q ? { q } : {} }).then(r => r.data),
  follow: (id: string) => api.post(`/users/${id}/follow`).then(r => r.data),
  unfollow: (id: string) => api.delete(`/users/${id}/follow`).then(r => r.data),
  getFollowers: (id: string) => api.get(`/users/${id}/followers`).then(r => r.data),
  getFollowing: (id: string) => api.get(`/users/${id}/following`).then(r => r.data),
};
