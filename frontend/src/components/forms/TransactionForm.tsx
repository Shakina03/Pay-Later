import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../store/authStore';
import { apiService } from '../../services/api';
import { formatCurrency, calculateCommission, calculateMerchantAmount } from '../../utils';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Alert from '../ui/Alert';
import LoadingSpinner from '../ui/LoadingSpinner';
import Modal from '../ui/Modal';

const transactionSchema = z.object({
  merchant_id: z.string().min(1, 'Please select a merchant').transform(val => Number(val)),
  amount: z.string().min(1, 'Amount is required').transform(val => Number(val)).refine(val => val > 0, 'Amount must be greater than 0'),
});

type TransactionFormData = z.infer<typeof transactionSchema>;

interface TransactionFormProps {
  onSuccess?: () => void;
}

const TransactionForm: React.FC<TransactionFormProps> = ({ onSuccess }) => {
  const { user } = useAuth();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [transactionData, setTransactionData] = useState<TransactionFormData | null>(null);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    watch,
    getValues,
    formState: { errors },
    reset,
  } = useForm<TransactionFormData>({
    resolver: zodResolver(transactionSchema),
  });

  const amount = watch('amount');
  const merchantId = watch('merchant_id');

  // Fetch merchants
  const { data: merchants, isLoading: merchantsLoading } = useQuery({
    queryKey: ['merchants'],
    queryFn: () => apiService.getMerchants(),
  });

  // Find selected merchant
  const selectedMerchant = merchants?.find(m => m.id === merchantId);

  // Create transaction mutation
  const createTransactionMutation = useMutation({
    mutationFn: (data: TransactionFormData) => {
      if (!user) throw new Error('User not found');
      return apiService.createTransaction({
        merchant_id: data.merchant_id,
        amount: data.amount,
      });
    },
    onSuccess: (data) => {
      console.log('Transaction created successfully:', data);
      console.log('Transaction ID:', data.id);
      console.log('Transaction Amount:', data.userpaid_amount);
      
      // Force immediate refresh of transactions
      console.log('Invalidating transactions query...');
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      
      // Force refetch immediately
      console.log('Refetching transactions query...');
      queryClient.refetchQueries({ queryKey: ['transactions'] });
      
      setShowConfirmModal(false);
      setShowSuccessMessage(true);
      
      // Reset form and manual state
      reset();
      setManualAmount('');
      setManualMerchantId('');
      setFormValid(false);
      
      onSuccess?.();
      
      // Hide success message after 3 seconds
      setTimeout(() => setShowSuccessMessage(false), 3000);
    },
    onError: (error: any) => {
      console.error('Transaction creation error:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error message:', error.message);
      console.error('Full error:', error);
    },
  });

  const onSubmit = (data: TransactionFormData) => {
    // Ensure we have the correct types for the API
    const transactionData = {
      merchant_id: Number(data.merchant_id),
      amount: Number(data.amount)
    };
    setTransactionData(transactionData);
    setShowConfirmModal(true);
  };

  const handleConfirm = () => {
    if (transactionData) {
      createTransactionMutation.mutate(transactionData);
    }
  };

  const commission = selectedMerchant && amount ? calculateCommission(amount, selectedMerchant.commission) : 0;
  const merchantAmount = selectedMerchant && amount ? calculateMerchantAmount(amount, selectedMerchant.commission) : 0;
  
  // Simplified button validation - use direct form state
  const [formValid, setFormValid] = useState(false);
  const [manualAmount, setManualAmount] = useState('');
  const [manualMerchantId, setManualMerchantId] = useState('');
  
  // Check form validity whenever values change
  useEffect(() => {
    const currentAmount = manualAmount || getValues('amount') || '';
    const currentMerchantId = manualMerchantId || getValues('merchant_id') || '';
    const currentSelectedMerchant = merchants?.find(m => m.id === Number(currentMerchantId));
    
    const isValid = currentSelectedMerchant && 
                   currentAmount && 
                   currentAmount !== '' &&
                   !isNaN(Number(currentAmount)) && 
                   Number(currentAmount) > 0;
    
    setFormValid(isValid);
    
    console.log('Form validation:', {
      currentAmount,
      currentMerchantId,
      currentSelectedMerchant,
      isValid,
      manualAmount,
      manualMerchantId,
      watchAmount: amount,
      watchMerchantId: merchantId
    });
  }, [amount, merchantId, merchants, getValues, manualAmount, manualMerchantId]);

  return (
    <>
      {showSuccessMessage && (
        <Alert type="success" onClose={() => setShowSuccessMessage(false)}>
          <div>
            <p className="font-medium">Transaction created successfully!</p>
            <p className="text-sm mt-1">
              Your transaction has been processed and will appear in the transaction history.
            </p>
          </div>
        </Alert>
      )}
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Merchant Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Select Merchant
          </label>
          {merchantsLoading ? (
            <div className="flex items-center justify-center py-4">
              <LoadingSpinner size="sm" />
            </div>
          ) : (
            <select
              {...register('merchant_id')}
              onChange={(e) => {
                setManualMerchantId(e.target.value);
                register('merchant_id').onChange(e);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Choose a merchant...</option>
              {merchants?.map((merchant) => (
                <option key={merchant.id} value={merchant.id}>
                  {merchant.name} (Commission: {merchant.commission}%)
                </option>
              ))}
            </select>
          )}
          {errors.merchant_id && (
            <p className="mt-1 text-sm text-red-600">{errors.merchant_id.message}</p>
          )}
        </div>

        {/* Amount Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Transaction Amount
          </label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="Enter amount"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            {...register('amount')}
            onChange={(e) => {
              setManualAmount(e.target.value);
              register('amount').onChange(e);
            }}
          />
          {errors.amount && (
            <p className="mt-1 text-sm text-red-600">{errors.amount.message}</p>
          )}
        </div>

        {/* Transaction Summary */}
        {selectedMerchant && amount && amount > 0 && (
          <div className="bg-gray-50 rounded-lg p-4 space-y-3">
            <h4 className="font-medium text-gray-900">Transaction Summary</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Amount:</span>
                <span className="font-medium">{formatCurrency(amount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Commission ({selectedMerchant.commission}%):</span>
                <span className="font-medium text-red-600">-{formatCurrency(commission)}</span>
              </div>
              <div className="flex justify-between border-t pt-2">
                <span className="text-gray-600">Merchant receives:</span>
                <span className="font-medium text-green-600">{formatCurrency(merchantAmount)}</span>
              </div>
            </div>
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          disabled={!formValid}
          className="w-full"
        >
          Create Transaction
        </Button>
      </form>

      {/* Confirmation Modal */}
      <Modal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        title="Confirm Transaction"
        size="md"
      >
        {transactionData && selectedMerchant && (
          <div className="space-y-4">
            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              <h4 className="font-medium text-gray-900">Transaction Details</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Merchant:</span>
                  <span className="font-medium">{selectedMerchant.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Amount:</span>
                  <span className="font-medium">{formatCurrency(transactionData.amount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Commission:</span>
                  <span className="font-medium text-red-600">-{formatCurrency(commission)}</span>
                </div>
                <div className="flex justify-between border-t pt-2">
                  <span className="text-gray-600">Merchant receives:</span>
                  <span className="font-medium text-green-600">{formatCurrency(merchantAmount)}</span>
                </div>
              </div>
            </div>

            {createTransactionMutation.error && (
              <Alert type="error">
                <div>
                  <p className="font-medium">Transaction failed!</p>
                  <p className="text-sm mt-1">
                    {createTransactionMutation.error.response?.data?.detail || 
                     createTransactionMutation.error.message || 
                     'Unknown error occurred'}
                  </p>
                  <p className="text-xs mt-2 text-gray-600">
                    Check the browser console for more details.
                  </p>
                </div>
              </Alert>
            )}

            <div className="flex space-x-3">
              <Button
                variant="secondary"
                onClick={() => setShowConfirmModal(false)}
                className="flex-1"
                disabled={createTransactionMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleConfirm}
                className="flex-1"
                disabled={createTransactionMutation.isPending}
              >
                {createTransactionMutation.isPending ? (
                  <>
                    <LoadingSpinner size="sm" className="mr-2" />
                    Processing...
                  </>
                ) : (
                  'Confirm Transaction'
                )}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
};

export default TransactionForm;
