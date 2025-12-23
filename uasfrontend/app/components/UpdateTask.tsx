import React from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { useMutation } from '@tanstack/react-query';
import { taskApi } from '../services/api';
import { Task, UpdateTaskDto, TaskStatus, TaskPriority } from '../types/task';
import { FiX } from 'react-icons/fi';
import { format } from 'date-fns';

interface UpdateTaskModalProps {
  isOpen: boolean;
  task: Task;
  onClose: () => void;
  onSuccess: () => void;
}

const UpdateTaskModal: React.FC<UpdateTaskModalProps> = ({ isOpen, task, onClose, onSuccess }) => {
  const updateMutation = useMutation({
    mutationFn: (data: UpdateTaskDto) => taskApi.updateTask(task.id, data),
    onSuccess: () => {
      onSuccess();
    },
  });

  const initialValues: UpdateTaskDto = {
    title: task.title,
    assign_to: task.assign_to,
    description: task.description,
    status: task.status,
    priority: task.priority,
    due_date: format(new Date(task.due_date), 'yyyy-MM-dd'),
    problem_desc: task.problem_desc || '',
  };

  const validationSchema = Yup.object({
    title: Yup.string()
      .max(100, 'Title must be at most 100 characters'),
    assign_to: Yup.string(),
    description: Yup.string(),
    status: Yup.mixed<TaskStatus>().oneOf(Object.values(TaskStatus)),
    priority: Yup.mixed<TaskPriority>().oneOf(Object.values(TaskPriority)),
    due_date: Yup.date().min(new Date(), 'Due date must be in the future'),
    problem_desc: Yup.string().when('status', {
      is: TaskStatus.PROBLEM,
      then: (schema) => schema.required('Problem description is required when status is PROBLEM'),
      otherwise: (schema) => schema.nullable(),
    }),
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Update Task</h2>
              <p className="text-gray-600">ID: {task.id} • Created: {format(new Date(task.created_at), 'MMM dd, yyyy')}</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <FiX className="w-6 h-6" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Update Form */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Edit Task</h3>
              <Formik
                initialValues={initialValues}
                validationSchema={validationSchema}
                onSubmit={(values, { setSubmitting }) => {
                  updateMutation.mutate(values, {
                    onSettled: () => setSubmitting(false),
                  });
                }}
              >
                {({ values, setFieldValue, isSubmitting }) => (
                  <Form className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Title
                      </label>
                      <Field
                        type="text"
                        name="title"
                        className="input-field"
                      />
                      <ErrorMessage
                        name="title"
                        component="div"
                        className="text-danger-500 text-sm mt-1"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Assign To
                      </label>
                      <Field
                        type="text"
                        name="assign_to"
                        className="input-field"
                      />
                      <ErrorMessage
                        name="assign_to"
                        component="div"
                        className="text-danger-500 text-sm mt-1"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Description
                      </label>
                      <Field
                        as="textarea"
                        name="description"
                        className="input-field h-32"
                      />
                      <ErrorMessage
                        name="description"
                        component="div"
                        className="text-danger-500 text-sm mt-1"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Status
                        </label>
                        <Field
                          as="select"
                          name="status"
                          className="select-field"
                          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                            setFieldValue('status', e.target.value);
                            if (e.target.value !== TaskStatus.PROBLEM) {
                              setFieldValue('problem_desc', '');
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
                          Priority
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
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Due Date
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

                    {values.status === TaskStatus.PROBLEM && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Problem Description *
                        </label>
                        <Field
                          as="textarea"
                          name="problem_desc"
                          className="input-field h-24"
                        />
                        <ErrorMessage
                          name="problem_desc"
                          component="div"
                          className="text-danger-500 text-sm mt-1"
                        />
                      </div>
                    )}

                    <div className="flex justify-end space-x-3 pt-4">
                      <button
                        type="button"
                        onClick={onClose}
                        className="btn-secondary"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting || updateMutation.isPending}
                        className="btn-primary"
                      >
                        {updateMutation.isPending ? 'Updating...' : 'Update Task'}
                      </button>
                    </div>
                  </Form>
                )}
              </Formik>
            </div>

            {/* Task Details & AI Recommendation */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Task Details</h3>
              
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <dl className="space-y-3">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Task ID</dt>
                    <dd className="mt-1 text-sm text-gray-900">{task.id}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Current Status</dt>
                    <dd className="mt-1 text-sm text-gray-900">{task.status}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Current Priority</dt>
                    <dd className="mt-1 text-sm text-gray-900">{task.priority}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Last Updated</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {format(new Date(task.updated_at), 'MMM dd, yyyy HH:mm')}
                    </dd>
                  </div>
                </dl>
              </div>

              {task.status === TaskStatus.PROBLEM && task.problem_desc && (
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Current Problem Description</h4>
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <p className="text-sm text-gray-700">{task.problem_desc}</p>
                  </div>
                </div>
              )}

              {/* AI Recommendation Section (Placeholder) */}
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">AI Recommendations</h4>
                <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-2">
                    AI-powered suggestions will appear here based on task analysis.
                  </p>
                  <div className="text-xs text-gray-500">
                    <p>• This feature is currently under development</p>
                    <p>• Future integration will provide smart task management insights</p>
                    <p>• Will include deadline optimization and resource allocation suggestions</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UpdateTaskModal;