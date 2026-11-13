import { request } from './http.js';

export const getHealth = () => request('get', '/api/health');

export const listQuizSets = () => request('get', '/api/quiz-sets');

export const startAttempt = (body) => request('post', '/api/attempts', { data: body });

export const getAttempt = (id) => request('get', `/api/attempts/${id}`);

export const listAttempts = (quizSetId) =>
  request('get', '/api/attempts', { params: quizSetId ? { quizSetId } : undefined });

export const answerQuestion = (attemptId, questionId, optionId) =>
  request('put', `/api/attempts/${attemptId}/answers`, { data: { questionId, optionId } });

export const getStats = () => request('get', '/api/stats');

export const reportQuestion = (questionId, body) =>
  request('post', `/api/questions/${questionId}/reports`, { data: body });

export const submitAttempt = (attemptId) => request('post', `/api/attempts/${attemptId}/submit`);
