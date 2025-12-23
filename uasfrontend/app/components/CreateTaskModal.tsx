import React, { useState } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { useMutation } from '@tanstack/react-query';
import { taskApi } from '../services/api';
import { CreateTaskDto, TaskStatus, TaskPriority, BatchCreateDto } from '../types/task';
import { FiX } from 'react-icons/fi';

interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const CreateTaskModal: React.FC<CreateTaskModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [isBatchMode, setIsBatchMode] = useState(false);
  const [batchJson, setBatchJson] = useState('');

  const createMutation = useMutation({
    mutationFn: (data: CreateTaskDto) => taskApi.createTask(data),
    onSuccess: () => {
      onSuccess();
    },
  });

  const batchCreateMutation = useMutation({
    mutationFn: (data: BatchCreateDto) => taskApi.createTasksBatch(data),
    onSuccess: () => {
      onSuccess();
    },
  });

  const initialValues: CreateTaskDto = {
    title: '',
    assign_to: '',
    description: '',
    status: TaskStatus.CREATED,
    priority: TaskPriority.MEDIUM,
    due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  };

  const validationSchema = Yup.object({
    title: Yup.string()
      .required('Title is required')
      .max(100, 'Title must be at most 100 characters'),
    assign_to: Yup.string().required('Assignee is required'),
    description: Yup.string().required('Description is required'),
    status: Yup.mixed<TaskStatus>().oneOf(Object.values(TaskStatus)).required('Status is required'),
    priority: Yup.mixed<TaskPriority>().oneOf(Object.values(TaskPriority)).required('Priority is required'),
    due_date: Yup.date()
      .required('Due date is required')
      .min(new Date(), 'Due date must be in the future'),
    problem_desc: Yup.string().when('status', {
      is: TaskStatus.PROBLEM,
      then: (schema) => schema.required('Problem description is required when status is PROBLEM'),
      otherwise: (schema) => schema.nullable(),
    }),
  });

  const handleBatchSubmit = () => {
    try {
      const parsedData = JSON.parse(batchJson);
      const validationErrors = validateBatchData(parsedData);
      
      if (validationErrors.length > 0) {
        alert(`Validation errors:\n${validationErrors.join('\n')}`);
        return;
      }

      batchCreateMutation.mutate({ data: parsedData });
    } catch (error) {
      alert('Invalid JSON format');
    }
  };

  const validateBatchData = (data: any): string[] => {
    const errors: string[] = [];
    
    if (!Array.isArray(data)) {
      errors.push('Data must be an array');
      return errors;
    }

    data.forEach((item: any, index: number) => {
      if (!item.title || item.title.length > 100) {
        errors.push(`Item ${index + 1}: Title is required and must be ≤ 100 chars`);
      }
      if (!item.assign_to) {
        errors.push(`Item ${index + 1}: Assignee is required`);
      }
      if (!item.description) {
        errors.push(`Item ${index + 1}: Description is required`);
      }
      if (!item.due_date || new Date(item.due_date) <= new Date()) {
        errors.push(`Item ${index + 1}: Due date must be in the future`);
      }
      if (item.status === TaskStatus.PROBLEM && !item.problem_desc) {
        errors.push(`Item ${index + 1}: Problem description required when status is PROBLEM`);
      }
    });

    return errors;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Create New Task{isBatchMode ? 's' : ''}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <FiX className="w-6 h-6" />
            </button>
          </div>

          {/* Batch mode toggle */}
          <div className="mb-6">
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={isBatchMode}
                onChange={(e) => setIsBatchMode(e.target.checked)}
                className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
              />
              <span className="text-gray-700">Multi-Create Mode (Batch)</span>
            </label>
            <p className="text-sm text-gray-500 mt-1">
              {isBatchMode 
                ? 'Enter multiple tasks as JSON array' 
                : 'Create a single task'}
            </p>
          </div>

          {isBatchMode ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tasks JSON
                </label>
                <textarea
                  value={batchJson}
                  onChange={(e) => setBatchJson(e.target.value)}
                  placeholder={`[
  {
    "title": "Task 1",
    "assign_to": "John Doe",
    "description": "Task description",
    "status": "CREATED",
    "priority": "MEDIUM",
    "due_date": "2024-12-31"
  }
]`}
                  className="w-full h-64 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 font-mono text-sm"
                  rows={10}
                />
                <div className="mt-2 text-sm text-gray-500">
                  Enter tasks as a JSON array of objects. Each object should have: title, assign_to, description, status, priority, due_date
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleBatchSubmit}
                  disabled={batchCreateMutation.isPending}
                  className="btn-primary"
                >
                  {batchCreateMutation.isPending ? 'Creating...' : 'Create Tasks'}
                </button>
              </div>
            </div>
          ) : (
            <Formik
              initialValues={initialValues}
              validationSchema={validationSchema}
              onSubmit={(values, { setSubmitting }) => {
                createMutation.mutate(values, {
                  onSettled: () => setSubmitting(false),
                });
              }}
            >
              {({ values, setFieldValue, isSubmitting }) => (
                <Form className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Title *
                      </label>
                      <Field
                        type="text"
                        name="title"
                        className="input-field"
                        placeholder="Enter task title"
                      />
                      <ErrorMessage
                        name="title"
                        component="div"
                        className="text-danger-500 text-sm mt-1"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Assign To *
                      </label>
                      <Field
                        type="text"
                        name="assign_to"
                        className="input-field"
                        placeholder="Enter assignee name"
                      />
                      <ErrorMessage
                        name="assign_to"
                        component="div"
                        className="text-danger-500 text-sm mt-1"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description *
                    </label>
                    <Field
                      as="textarea"
                      name="description"
                      className="input-field h-32"
                      placeholder="Enter task description"
                    />
                    <ErrorMessage
                      name="description"
                      component="div"
                      className="text-danger-500 text-sm mt-1"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Status *
                      </label>
                      <Field
                        as="select"
                        name="status"
                        className="select-field"
                        onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                          setFieldValue('status', e.target.value);
                          if (e.target.value !== TaskStatus.PROBLEM) {
                            setFieldValue('problem_desc', null);
                          }
                        }}
                      >
                        {Object.values(TaskStatus).map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </Field>
                      <ErrorMessage
                        name="status"
                        component="div"
                        className="text-danger-500 text-sm mt-1"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Priority *
                      </label>
                      <Field
                        as="select"
                        name="priority"
                        className="select-field"
                      >
                        {Object.values(TaskPriority).map((priority) => (
                          <option key={priority} value={priority}>
                            {priority}
                          </option>
                        ))}
                      </Field>
                      <ErrorMessage
                        name="priority"
                        component="div"
                        className="text-danger-500 text-sm mt-1"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Due Date *
                      </label>
                      <Field
                        type="date"
                        name="due_date"
                        className="input-field"
                      />
                      <ErrorMessage
                        name="due_date"
                        component="div"
                        className="text-danger-500 text-sm mt-1"
                      />
                    </div>
                  </div>

                  {values.status === TaskStatus.PROBLEM && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Problem Description *
                      </label>
                      <Field
                        as="textarea"
                        name="problem_desc"
                        className="input-field h-24"
                        placeholder="Describe the problem..."
                      />
                      <ErrorMessage
                        name="problem_desc"
                        component="div"
                        className="text-danger-500 text-sm mt-1"
                      />
                    </div>
                  )}

                  <div className="flex justify-end space-x-3 pt-6 border-t">
                    <button
                      type="button"
                      onClick={onClose}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting || createMutation.isPending}
                      className="btn-primary"
                    >
                      {createMutation.isPending ? 'Creating...' : 'Create Task'}
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateTaskModal;