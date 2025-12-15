import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const EXPO_PUBLIC_BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

export const api = axios.create({
  baseURL: `${EXPO_PUBLIC_BACKEND_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Auth API
export const authAPI = {
  register: async (name: string, email: string, password: string) => {
    const response = await api.post('/auth/register', { name, email, password });
    return response.data;
  },
  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },
  getMe: async (userId: string) => {
    const response = await api.get(`/auth/me?user_id=${userId}`);
    return response.data;
  },
  verifyEmail: async (email: string, code: string) => {
    const response = await api.post(`/auth/verify?email=${encodeURIComponent(email)}&code=${code}`);
    return response.data;
  },
  resendVerification: async (email: string) => {
    const response = await api.post(`/auth/resend-verification?email=${encodeURIComponent(email)}`);
    return response.data;
  },
  forgotPassword: async (email: string) => {
    const response = await api.post(`/auth/forgot-password?email=${encodeURIComponent(email)}`);
    return response.data;
  },
  resetPassword: async (email: string, code: string, newPassword: string) => {
    const response = await api.post(`/auth/reset-password?email=${encodeURIComponent(email)}&code=${code}&new_password=${encodeURIComponent(newPassword)}`);
    return response.data;
  },
};

// Users API
export const usersAPI = {
  getUser: async (userId: string) => {
    const response = await api.get(`/users/${userId}`);
    return response.data;
  },
  updateUser: async (userId: string, data: any) => {
    const response = await api.put(`/users/${userId}`, null, { params: data });
    return response.data;
  },
  searchUsers: async (query: string) => {
    const response = await api.get(`/users/search/${query}`);
    return response.data;
  },
};

// Posts API
export const postsAPI = {
  createPost: async (userId: string, content: string, images: string[] = [], category: string = 'general') => {
    const response = await api.post(`/posts?user_id=${userId}`, {
      content,
      images_base64: images,
      category,
    });
    return response.data;
  },
  getPosts: async (skip: number = 0, limit: number = 20, category?: string) => {
    const params: any = { skip, limit };
    if (category) params.category = category;
    const response = await api.get('/posts', { params });
    return response.data;
  },
  likePost: async (postId: string, userId: string) => {
    const response = await api.post(`/posts/${postId}/like?user_id=${userId}`);
    return response.data;
  },
  commentOnPost: async (postId: string, userId: string, content: string) => {
    const response = await api.post(`/posts/${postId}/comment?user_id=${userId}&content=${encodeURIComponent(content)}`);
    return response.data;
  },
  deletePost: async (postId: string, userId: string) => {
    const response = await api.delete(`/posts/${postId}?user_id=${userId}`);
    return response.data;
  },
};

// Academic API
export const academicAPI = {
  getTimetable: async (userId: string) => {
    const response = await api.get(`/academic/timetable?user_id=${userId}`);
    return response.data;
  },
  createTimetableEntry: async (userId: string, data: any) => {
    const response = await api.post(`/academic/timetable?user_id=${userId}`, data);
    return response.data;
  },
  deleteTimetableEntry: async (entryId: string, userId: string) => {
    const response = await api.delete(`/academic/timetable/${entryId}?user_id=${userId}`);
    return response.data;
  },
  getAssignments: async (userId: string) => {
    const response = await api.get(`/academic/assignments?user_id=${userId}`);
    return response.data;
  },
  createAssignment: async (userId: string, data: any) => {
    const response = await api.post(`/academic/assignments?user_id=${userId}`, data);
    return response.data;
  },
  updateAssignment: async (assignmentId: string, userId: string, data: any) => {
    const response = await api.put(`/academic/assignments/${assignmentId}?user_id=${userId}`, null, { params: data });
    return response.data;
  },
  deleteAssignment: async (assignmentId: string, userId: string) => {
    const response = await api.delete(`/academic/assignments/${assignmentId}?user_id=${userId}`);
    return response.data;
  },
  getSlides: async (userId: string, course?: string) => {
    const params: any = { user_id: userId };
    if (course) params.course = course;
    const response = await api.get('/academic/slides', { params });
    return response.data;
  },
  createSlide: async (userId: string, data: any) => {
    const response = await api.post(`/academic/slides?user_id=${userId}`, data);
    return response.data;
  },
  deleteSlide: async (slideId: string, userId: string) => {
    const response = await api.delete(`/academic/slides/${slideId}?user_id=${userId}`);
    return response.data;
  },
};

// Chat API
export const chatAPI = {
  getChats: async (userId: string) => {
    const response = await api.get(`/chats?user_id=${userId}`);
    return response.data;
  },
  createChat: async (userId: string, participantId: string) => {
    const response = await api.post(`/chats?user_id=${userId}`, { participant_id: participantId });
    return response.data;
  },
  getMessages: async (chatId: string, userId: string) => {
    const response = await api.get(`/chats/${chatId}/messages?user_id=${userId}`);
    return response.data;
  },
  sendMessage: async (chatId: string, userId: string, content: string) => {
    const response = await api.post(`/chats/${chatId}/messages?user_id=${userId}`, { content });
    return response.data;
  },
};

// AI API
export const aiAPI = {
  generatePost: async (prompt: string, context: string = '') => {
    const response = await api.post('/ai/generate-post', { prompt, context });
    return response.data;
  },
  suggestReply: async (message: string, context: string = '') => {
    const response = await api.post('/ai/reply-suggestion', { message, context });
    return response.data;
  },
  academicHelp: async (question: string, subject: string = '') => {
    const response = await api.post('/ai/academic-help', { question, subject });
    return response.data;
  },
  getRecommendations: async (userId: string) => {
    const response = await api.get(`/ai/recommendations?user_id=${userId}`);
    return response.data;
  },
  getConnections: async (userId: string) => {
    const response = await api.get(`/ai/connections?user_id=${userId}`);
    return response.data;
  },
};

// Settings API
export const settingsAPI = {
  getSettings: async (userId: string) => {
    const response = await api.get(`/settings?user_id=${userId}`);
    return response.data;
  },
  updateSettings: async (userId: string, data: any) => {
    const response = await api.put(`/settings?user_id=${userId}`, data);
    return response.data;
  },
};
