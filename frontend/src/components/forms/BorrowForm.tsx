import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../store/authStore';
import { apiService } from '../../services/api';
import { formatCurrency } from '../../utils';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Alert from '../ui/Alert';
import LoadingSpinner from '../ui/LoadingSpinner';
import Modal from '../ui/Modal';

const borrowSchema = z.object({
  amount: z.number().min(0.01, 'Amount must be greater than 0'),
});

type BorrowFormData = z.infer<typeof borrowSchema>;

interface BorrowFormProps {
  onSuccess?: () => void;
}

const BorrowForm: React.FC<BorrowFormProps> = ({ onSuccess }) => {
  const { user } = useAuth();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [borrowData, setBorrowData] = useState<BorrowFormData | null>(null);
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
    setValue,
  } = useForm<BorrowFormData>({
    resolver: zodResolver(borrowSchema),
  });

  const amount = watch('amount');
  const maxAmount = user?.balance || 0;

  // Borrow mutation
  const borrowMutation = useMutation({
    mutationFn: (amount: number) => {
      if (!user) throw new Error('User not found');
      return apiService.borrowFromLazypay(user.id, amount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      setShowConfirmModal(false);
      reset();
      onSuccess?.();
    },
  });

  const onSubmit = (data: BorrowFormData) => {
    if (data.amount > maxAmount) {
      return;
    }
    setBorrowData(data);
    setShowConfirmModal(true);
  };

  const handleConfirm = () => {
    if (borrowData) {
      borrowMutation.mutate(borrowData.amount);
    }
  };

  const handleBorrowMaxAmount = () => {
    setValue('amount', maxAmount);
  };

  if (!user) {
    return (
      <Alert type="error">
        User information not available. Please try again.
      </Alert>
    );
  }

  return (
    <>
      <div className="space-y-6">
        {/* Available Credit Info */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <h3 className="font-medium text-green-900 mb-2">Available Credit</h3>
          <p className="text-2xl font-bold text-green-600">
            {formatCurrency(user.balance)}
          </p>
          <p className="text-sm text-green-700 mt-1">
            This is the maximum amount you can borrow right now.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Amount Input */}
          <div>
            <Input
              label="Borrow Amount"
              type="number"
              step="0.01"
              min="0.01"
              max={maxAmount}
              placeholder={`Enter amount (max: ${formatCurrency(maxAmount)})`}
              error={errors.amount?.message}
              {...register('amount', { valueAsNumber: true })}
            />
            {amount && amount > maxAmount && (
              <p className="mt-1 text-sm text-red-600">
                Amount cannot exceed available credit
              </p>
            )}
          </div>

          {/* Quick Borrow Buttons */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-700">Quick Borrow Options:</p>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={handleBorrowMaxAmount}
                disabled={maxAmount === 0}
                className="text-sm"
              >
                Borrow Max Amount
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setValue('amount', Math.min(100, maxAmount))}
                disabled={maxAmount === 0}
                className="text-sm"
              >
                $100
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setValue('amount', Math.min(500, maxAmount))}
                disabled={maxAmount === 0}
                className="text-sm"
              >
                $500
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setValue('amount', Math.min(1000, maxAmount))}
                disabled={maxAmount === 0}
                className="text-sm"
              >
                $1,000
              </Button>
            </div>
          </div>

          {/* Borrow Summary */}
          {amount && amount > 0 && amount <= maxAmount && (
            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              <h4 className="font-medium text-gray-900">Borrow Summary</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Current available credit:</span>
                  <span className="font-medium">{formatCurrency(user.balance)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Borrow amount:</span>
                  <span className="font-medium text-red-600">+{formatCurrency(amount)}</span>
                </div>
                <div className="flex justify-between border-t pt-2">
                  <span className="text-gray-600">New outstanding balance:</span>
                  <span className="font-medium text-orange-600">
                    {formatCurrency(user.pay_backs + amount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Remaining available credit:</span>
                  <span className="font-medium text-green-600">
                    {formatCurrency(user.balance - amount)}
                  </span>
                </div>
              </div>
            </div>
          )}

          <Button
            type="submit"
            variant="success"
            disabled={!amount || amount <= 0 || amount > maxAmount || maxAmount === 0}
            className="w-full"
          >
            Request Loan
          </Button>
        </form>
      </div>

      {/* Confirmation Modal */}
      <Modal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        title="Confirm Loan Request"
        size="md"
      >
        {borrowData && (
          <div className="space-y-4">
            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              <h4 className="font-medium text-gray-900">Loan Details</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Current available credit:</span>
                  <span className="font-medium">{formatCurrency(user.balance)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Loan amount:</span>
                  <span className="font-medium text-red-600">+{formatCurrency(borrowData.amount)}</span>
                </div>
                <div className="flex justify-between border-t pt-2">
                  <span className="text-gray-600">New outstanding balance:</span>
                  <span className="font-medium text-orange-600">
                    {formatCurrency(user.pay_backs + borrowData.amount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Remaining available credit:</span>
                  <span className="font-medium text-green-600">
                    {formatCurrency(user.balance - borrowData.amount)}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h5 className="font-medium text-yellow-900 mb-2">Important Notice</h5>
              <p className="text-sm text-yellow-800">
                By confirming this loan, you agree to repay the borrowed amount. 
                This will be added to your outstanding balance and will need to be repaid.
              </p>
            </div>

            {borrowMutation.error && (
              <Alert type="error">
                {borrowMutation.error.message || 'Loan request failed'}
              </Alert>
            )}

            <div className="flex space-x-3">
              <Button
                variant="secondary"
                onClick={() => setShowConfirmModal(false)}
                className="flex-1"
                disabled={borrowMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                variant="success"
                onClick={handleConfirm}
                className="flex-1"
                disabled={borrowMutation.isPending}
              >
                {borrowMutation.isPending ? (
                  <>
                    <LoadingSpinner size="sm" className="mr-2" />
                    Processing...
                  </>
                ) : (
                  'Confirm Loan'
                )}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
};

export default BorrowForm;



