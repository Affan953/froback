import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { taskApi, queryKeys } from '../services/api';
import { Task, TaskFilters, TaskStatus, TaskPriority } from '../types/task';
import TaskTable from './TaskTable';
import TaskFiltersComponent from './TaskFilters';
import CreateTaskModal from './CreateTaskModal';
import UpdateTaskModal from './UpdateTaskModal';
import DeleteConfirmationModal from './DeleteConfirmationModal';
import { FiPlus } from 'react-icons/fi';

const TaskPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState<TaskFilters>({
    page: 1,
    limit: 10,
  });
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [modal, setModal] = useState<'create' | 'update' | 'delete' | null>(null);

  // Fetch tasks
  const { data, isLoading, error } = useQuery({
    queryKey: queryKeys.tasks(filters),
    queryFn: () => taskApi.getTasks(filters),
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: number) => taskApi.deleteTask(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      setModal(null);
    },
  });

  const handleFilterChange = (newFilters: Partial<TaskFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters, page: 1 }));
  };

  const handleEdit = (task: Task) => {
    setSelectedTask(task);
    setModal('update');
  };

  const handleDelete = (task: Task) => {
    setSelectedTask(task);
    setModal('delete');
  };

  const handleCreateSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ['tasks'] });
    setModal(null);
  };

  const handleUpdateSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ['tasks'] });
    setModal(null);
    setSelectedTask(null);
  };

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-700">Error loading tasks. Please try again later.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold text-gray-800">Task Management</h2>
          <p className="text-gray-600 mt-1">Manage and track all your tasks in one place</p>
        </div>
        <button
          onClick={() => setModal('create')}
          className="btn-primary flex items-center gap-2"
        >
          <FiPlus className="w-5 h-5" />
          Add New Task
        </button>
      </div>

      <TaskFiltersComponent
        filters={filters}
        onFilterChange={handleFilterChange}
      />

      <TaskTable
        tasks={data?.data || []}
        loading={isLoading}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* Pagination */}
      {data?.meta && data.meta.totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3 sm:px-6 rounded-lg">
          <div className="flex flex-1 justify-between sm:hidden">
            <button
              onClick={() => handleFilterChange({ page: filters.page! - 1 })}
              disabled={filters.page === 1}
              className="relative inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              onClick={() => handleFilterChange({ page: filters.page! + 1 })}
              disabled={filters.page === data.meta.totalPages}
              className="relative ml-3 inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
          <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing <span className="font-medium">{((filters.page! - 1) * filters.limit!) + 1}</span> to{' '}
                <span className="font-medium">
                  {Math.min(filters.page! * filters.limit!, data.meta.total)}
                </span>{' '}
                of <span className="font-medium">{data.meta.total}</span> results
              </p>
            </div>
            <div>
              <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm">
                {Array.from({ length: data.meta.totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => handleFilterChange({ page })}
                    className={`relative inline-flex items-center px-4 py-2 text-sm font-semibold ${
                      page === filters.page
                        ? 'z-10 bg-primary-600 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600'
                        : 'text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:outline-offset-0'
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </nav>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      {modal === 'create' && (
        <CreateTaskModal
          isOpen={modal === 'create'}
          onClose={() => setModal(null)}
          onSuccess={handleCreateSuccess}
        />
      )}

      {modal === 'update' && selectedTask && (
        <UpdateTaskModal
          isOpen={modal === 'update'}
          task={selectedTask}
          onClose={() => {
            setModal(null);
            setSelectedTask(null);
          }}
          onSuccess={handleUpdateSuccess}
        />
      )}

      {modal === 'delete' && selectedTask && (
        <DeleteConfirmationModal
          isOpen={modal === 'delete'}
          task={selectedTask}
          onClose={() => {
            setModal(null);
            setSelectedTask(null);
          }}
          onConfirm={() => deleteMutation.mutate(selectedTask.id)}
          isDeleting={deleteMutation.isPending}
        />
      )}
    </div>
  );
};

export default TaskPage;