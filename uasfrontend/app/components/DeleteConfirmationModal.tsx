import React from 'react';
import { Task } from '../types/task';
import { FiAlertTriangle } from 'react-icons/fi';

interface DeleteConfirmationModalProps {
  isOpen: boolean;
  task: Task;
  onClose: () => void;
  onConfirm: () => void;
  isDeleting: boolean;
}

const DeleteConfirmationModal: React.FC<DeleteConfirmationModalProps> = ({
  isOpen,
  task,
  onClose,
  onConfirm,
  isDeleting,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
        <div className="p-6">
          <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full mb-4">
            <FiAlertTriangle className="w-6 h-6 text-red-600" />
          </div>
          
          <h3 className="text-lg font-semibold text-gray-900 text-center mb-2">
            Delete Task
          </h3>
          
          <p className="text-gray-600 text-center mb-6">
            Are you sure you want to delete the task "{task.title}"?
            <br />
            <span className="text-sm text-gray-500">
              This action cannot be undone.
            </span>
          </p>

          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-500">ID:</dt>
                <dd className="font-medium">{task.id}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Assigned To:</dt>
                <dd className="font-medium">{task.assign_to}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Status:</dt>
                <dd className="font-medium">{task.status}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Priority:</dt>
                <dd className="font-medium">{task.priority}</dd>
              </div>
            </dl>
          </div>

          <div className="flex justify-end space-x-3">
            <button
              onClick={onClose}
              disabled={isDeleting}
              className="btn-secondary px-6"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={isDeleting}
              className="btn-danger px-6"
            >
              {isDeleting ? 'Deleting...' : 'Yes, Delete'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmationModal;