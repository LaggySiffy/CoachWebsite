const API_BASE_URL = 'http://localhost:3000/api';

export const fetchPublicAnnouncements = async () => {
  const response = await fetch(`${API_BASE_URL}/public/announcements`);
  if (!response.ok) throw new Error('Failed to fetch announcements');
  return response.json();
};

export const fetchPublicSports = async () => {
  const response = await fetch(`${API_BASE_URL}/public/sports`);
  if (!response.ok) throw new Error('Failed to fetch sports');
  return response.json();
};