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

const repaySchema = z.object({
  amount: z.number().min(0.01, 'Amount must be greater than 0'),
});

type RepayFormData = z.infer<typeof repaySchema>;

interface RepayFormProps {
  onSuccess?: () => void;
}

const RepayForm: React.FC<RepayFormProps> = ({ onSuccess }) => {
  const { user } = useAuth();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [repayData, setRepayData] = useState<RepayFormData | null>(null);
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
    setValue,
  } = useForm<RepayFormData>({
    resolver: zodResolver(repaySchema),
  });

  const amount = watch('amount');
  const maxAmount = user?.pay_backs || 0;

  // Repay mutation
  const repayMutation = useMutation({
    mutationFn: (amount: number) => {
      if (!user) throw new Error('User not found');
      return apiService.repayUser(user.id, amount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      setShowConfirmModal(false);
      reset();
      onSuccess?.();
    },
  });

  const onSubmit = (data: RepayFormData) => {
    if (data.amount > maxAmount) {
      return;
    }
    setRepayData(data);
    setShowConfirmModal(true);
  };

  const handleConfirm = () => {
    if (repayData) {
      repayMutation.mutate(repayData.amount);
    }
  };

  const handlePayFullAmount = () => {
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
        {/* Outstanding Balance Info */}
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h3 className="font-medium text-red-900 mb-2">Outstanding Balance</h3>
          <p className="text-2xl font-bold text-red-600">
            {formatCurrency(user.pay_backs)}
          </p>
          <p className="text-sm text-red-700 mt-1">
            This is the total amount you owe to Pay Later.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Amount Input */}
          <div>
            <Input
              label="Repayment Amount"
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
                Amount cannot exceed outstanding balance
              </p>
            )}
          </div>

          {/* Quick Pay Buttons */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-700">Quick Pay Options:</p>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={handlePayFullAmount}
                disabled={maxAmount === 0}
                className="text-sm"
              >
                Pay Full Amount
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
            </div>
          </div>

          {/* Repayment Summary */}
          {amount && amount > 0 && amount <= maxAmount && (
            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              <h4 className="font-medium text-gray-900">Repayment Summary</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Current balance:</span>
                  <span className="font-medium">{formatCurrency(user.pay_backs)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Repayment amount:</span>
                  <span className="font-medium text-red-600">-{formatCurrency(amount)}</span>
                </div>
                <div className="flex justify-between border-t pt-2">
                  <span className="text-gray-600">Remaining balance:</span>
                  <span className="font-medium text-green-600">
                    {formatCurrency(user.pay_backs - amount)}
                  </span>
                </div>
              </div>
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            disabled={!amount || amount <= 0 || amount > maxAmount || maxAmount === 0}
            className="w-full"
          >
            Process Repayment
          </Button>
        </form>
      </div>

      {/* Confirmation Modal */}
      <Modal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        title="Confirm Repayment"
        size="md"
      >
        {repayData && (
          <div className="space-y-4">
            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              <h4 className="font-medium text-gray-900">Repayment Details</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Current balance:</span>
                  <span className="font-medium">{formatCurrency(user.pay_backs)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Repayment amount:</span>
                  <span className="font-medium text-red-600">-{formatCurrency(repayData.amount)}</span>
                </div>
                <div className="flex justify-between border-t pt-2">
                  <span className="text-gray-600">Remaining balance:</span>
                  <span className="font-medium text-green-600">
                    {formatCurrency(user.pay_backs - repayData.amount)}
                  </span>
                </div>
              </div>
            </div>

            {repayMutation.error && (
              <Alert type="error">
                {repayMutation.error.message || 'Repayment failed'}
              </Alert>
            )}

            <div className="flex space-x-3">
              <Button
                variant="secondary"
                onClick={() => setShowConfirmModal(false)}
                className="flex-1"
                disabled={repayMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleConfirm}
                className="flex-1"
                disabled={repayMutation.isPending}
              >
                {repayMutation.isPending ? (
                  <>
                    <LoadingSpinner size="sm" className="mr-2" />
                    Processing...
                  </>
                ) : (
                  'Confirm Repayment'
                )}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
};

export default RepayForm;



