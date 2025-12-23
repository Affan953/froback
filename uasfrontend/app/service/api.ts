import axios from 'axios';
import { Task, CreateTaskDto, UpdateTaskDto, BatchCreateDto, TaskFilters, PaginatedResponse } from '../types/task';

const API_BASE_URL = 'http://localhost:3000'; // Sesuaikan dengan backend URL

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Task API
export const taskApi = {
  // Create single task
  createTask: (data: CreateTaskDto) => 
    api.post('/uas/create', data).then(res => res.data),

  // Create multiple tasks
  createTasksBatch: (data: BatchCreateDto) => 
    api.post('/uas/create-bulk', data).then(res => res.data),

  // Get tasks with filters
  getTasks: (filters: TaskFilters) => {
    const params = new URLSearchParams();
    if (filters.search) params.append('search', filters.search);
    if (filters.status) params.append('status', filters.status);
    if (filters.priority) params.append('priority', filters.priority);
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());

    return api.get<PaginatedResponse<Task>>(`/uas/find?${params.toString()}`).then(res => res.data);
  },

  // Get single task
  getTask: (id: number) => 
    api.get(`/uas/detail/${id}`).then(res => res.data),

  // Update task
  updateTask: (id: number, data: UpdateTaskDto) => 
    api.patch(`/uas/update/${id}`, data).then(res => res.data),

  // Delete task
  deleteTask: (id: number) => 
    api.delete(`/uas/delete/${id}`).then(res => res.data),
};

// Query keys for React Query
export const queryKeys = {
  tasks: (filters: TaskFilters) => ['tasks', filters] as const,
  task: (id: number) => ['task', id] as const,
};