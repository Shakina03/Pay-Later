import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { formatCurrency } from '../../utils';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Alert from '../ui/Alert';
import LoadingSpinner from '../ui/LoadingSpinner';
import Modal from '../ui/Modal';

const merchantSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.number().min(1000000000, 'Please enter a valid phone number'),
  commission: z.number().min(0, 'Commission must be at least 0%').max(100, 'Commission cannot exceed 100%'),
});

type MerchantFormData = z.infer<typeof merchantSchema>;

interface MerchantFormProps {
  onSuccess?: () => void;
}

const MerchantForm: React.FC<MerchantFormProps> = ({ onSuccess }) => {
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [merchantData, setMerchantData] = useState<MerchantFormData | null>(null);
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
  } = useForm<MerchantFormData>({
    resolver: zodResolver(merchantSchema),
  });

  const commission = watch('commission');

  // Create merchant mutation
  const createMerchantMutation = useMutation({
    mutationFn: (data: MerchantFormData) => apiService.createMerchant(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['merchants'] });
      setShowConfirmModal(false);
      reset();
      onSuccess?.();
    },
  });

  const onSubmit = (data: MerchantFormData) => {
    setMerchantData(data);
    setShowConfirmModal(true);
  };

  const handleConfirm = () => {
    if (merchantData) {
      createMerchantMutation.mutate(merchantData);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Business Name */}
        <div>
          <Input
            label="Business Name"
            type="text"
            placeholder="Enter your business name"
            error={errors.name?.message}
            {...register('name')}
          />
        </div>

        {/* Phone Number */}
        <div>
          <Input
            label="Phone Number"
            type="tel"
            placeholder="Enter your phone number"
            error={errors.phone?.message}
            {...register('phone', { valueAsNumber: true })}
          />
        </div>

        {/* Commission Rate */}
        <div>
          <Input
            label="Commission Rate (%)"
            type="number"
            min="0"
            max="100"
            step="0.1"
            placeholder="Enter commission rate (e.g., 2.5)"
            error={errors.commission?.message}
            {...register('commission', { valueAsNumber: true })}
          />
          <p className="mt-1 text-sm text-gray-500">
            This is the percentage Pay Later will charge on each transaction
          </p>
        </div>

        {/* Commission Preview */}
        {commission && commission > 0 && (
          <div className="bg-gray-50 rounded-lg p-4 space-y-3">
            <h4 className="font-medium text-gray-900">Commission Preview</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">On a $100 transaction:</span>
                <span className="font-medium">
                  Pay Later fee: {formatCurrency((100 * commission) / 100)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">You receive:</span>
                <span className="font-medium text-green-600">
                  {formatCurrency(100 - (100 * commission) / 100)}
                </span>
              </div>
            </div>
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          disabled={createMerchantMutation.isPending}
          className="w-full"
        >
          {createMerchantMutation.isPending ? (
            <>
              <LoadingSpinner size="sm" className="mr-2" />
              Creating Merchant...
            </>
          ) : (
            'Register as Merchant'
          )}
        </Button>
      </form>

      {/* Confirmation Modal */}
      <Modal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        title="Confirm Merchant Registration"
        size="md"
      >
        {merchantData && (
          <div className="space-y-4">
            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              <h4 className="font-medium text-gray-900">Merchant Details</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Business Name:</span>
                  <span className="font-medium">{merchantData.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Phone:</span>
                  <span className="font-medium">{merchantData.phone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Commission Rate:</span>
                  <span className="font-medium">{merchantData.commission}%</span>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h5 className="font-medium text-blue-900 mb-2">Important Information</h5>
              <div className="space-y-2 text-sm text-blue-800">
                <p>• You will receive payments minus the commission rate</p>
                <p>• Commission is charged on each transaction</p>
                <p>• You can view your earnings in the merchant dashboard</p>
                <p>• Contact support to modify your commission rate</p>
              </div>
            </div>

            {createMerchantMutation.error && (
              <Alert type="error">
                {createMerchantMutation.error.message || 'Registration failed'}
              </Alert>
            )}

            <div className="flex space-x-3">
              <Button
                variant="secondary"
                onClick={() => setShowConfirmModal(false)}
                className="flex-1"
                disabled={createMerchantMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleConfirm}
                className="flex-1"
                disabled={createMerchantMutation.isPending}
              >
                {createMerchantMutation.isPending ? (
                  <>
                    <LoadingSpinner size="sm" className="mr-2" />
                    Registering...
                  </>
                ) : (
                  'Confirm Registration'
                )}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
};

export default MerchantForm;

