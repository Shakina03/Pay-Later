import React from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../services/api';
import { formatCurrency } from '../utils';
import Layout from '../components/layout/Layout';
import Card from '../components/ui/Card';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import TransactionForm from '../components/forms/TransactionForm';
import Button from '../components/ui/Button';
import { 
  ClockIcon, 
  CheckCircleIcon, 
  XCircleIcon,
  PlusIcon,
  ArrowTrendingDownIcon
} from '@heroicons/react/24/outline';

const TransactionsPage: React.FC = () => {
  const queryClient = useQueryClient();
  
  const { data: transactions, isLoading, error } = useQuery({
    queryKey: ['transactions'],
    queryFn: () => apiService.getTransactions(),
    refetchOnWindowFocus: true,
  });
  
  // Debug logging
  console.log('TransactionsPage - transactions:', transactions);
  console.log('TransactionsPage - isLoading:', isLoading);
  console.log('TransactionsPage - error:', error);
  console.log('TransactionsPage - transaction count:', transactions?.length || 0);
  
  const handleRefresh = () => {
    console.log('Manual refresh triggered');
    queryClient.invalidateQueries({ queryKey: ['transactions'] });
    queryClient.refetchQueries({ queryKey: ['transactions'] });
    
    // Force a complete cache clear and refetch
    queryClient.removeQueries({ queryKey: ['transactions'] });
    queryClient.refetchQueries({ queryKey: ['transactions'] });
  };

  const { data: merchants } = useQuery({
    queryKey: ['merchants'],
    queryFn: () => apiService.getMerchants(),
  });

  const getMerchantName = (merchantId: number) => {
    const merchant = merchants?.find(m => m.id === merchantId);
    return merchant?.name || `Merchant #${merchantId}`;
  };

  const getStatusIcon = (isRepaid: boolean) => {
    if (isRepaid) {
      return <CheckCircleIcon className="h-5 w-5 text-green-600" />;
    }
    return <ClockIcon className="h-5 w-5 text-yellow-600" />;
  };

  const getStatusText = (isRepaid: boolean) => {
    return isRepaid ? 'Repaid' : 'Outstanding';
  };

  const getStatusColor = (isRepaid: boolean) => {
    return isRepaid 
      ? 'bg-green-100 text-green-800' 
      : 'bg-yellow-100 text-yellow-800';
  };

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Transactions</h1>
            <p className="mt-2 text-gray-600">
              Manage your transactions and view transaction history.
            </p>
          </div>
          <Button
            variant="secondary"
            onClick={handleRefresh}
            className="ml-4"
          >
            Refresh Transactions
          </Button>
          
          {/* Temporary debug button */}
          <Button
            variant="secondary"
            onClick={async () => {
              console.log('Testing API directly...');
              try {
                const response = await fetch('/api/transactions/');
                const data = await response.json();
                console.log('Direct API response:', data);
                console.log('Transaction count from API:', data.length);
                alert(`API returned ${data.length} transactions. Check console for details.`);
              } catch (error) {
                console.error('API test failed:', error);
                alert('API test failed. Check console for details.');
              }
            }}
            className="ml-2"
          >
            Test API
          </Button>
        </div>

        {/* Create Transaction */}
        <Card title="Create New Transaction">
          <TransactionForm onSuccess={() => {
            // Force refresh transactions
            console.log('TransactionForm onSuccess callback triggered');
            queryClient.invalidateQueries({ queryKey: ['transactions'] });
            queryClient.refetchQueries({ queryKey: ['transactions'] });
          }} />
        </Card>

        {/* Transactions List */}
        <Card title="Transaction History">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <LoadingSpinner size="lg" />
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <XCircleIcon className="h-12 w-12 text-red-400 mx-auto mb-4" />
              <p className="text-red-600">Failed to load transactions</p>
              <p className="text-sm text-gray-500 mt-1">
                Please try refreshing the page
              </p>
            </div>
          ) : transactions && transactions.length > 0 ? (
            <div className="space-y-4">
              {transactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(transaction.is_repaid)}
                        <div>
                          <h3 className="font-medium text-gray-900">
                            Transaction #{transaction.id}
                          </h3>
                          <p className="text-sm text-gray-600">
                            {getMerchantName(transaction.merchant_id)}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="flex items-center space-x-2 mb-1">
                        <ArrowTrendingDownIcon className="h-4 w-4 text-red-500" />
                        <p className="font-semibold text-red-600">
                          {formatCurrency(transaction.userpaid_amount)}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(transaction.is_repaid)}`}
                      >
                        {getStatusText(transaction.is_repaid)}
                      </span>
                    </div>
                  </div>

                  {/* Transaction Details */}
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-gray-100">
                    <div>
                      <p className="text-sm text-gray-600">Commission</p>
                      <p className="font-medium text-gray-900">
                        {formatCurrency(transaction.paylater_commission)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Merchant Amount</p>
                      <p className="font-medium text-green-600">
                        {formatCurrency(transaction.merchant_amount)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Merchant ID</p>
                      <p className="font-medium text-gray-900">
                        #{transaction.merchant_id}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="p-4 bg-gray-100 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <PlusIcon className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No transactions yet
              </h3>
              <p className="text-gray-600 mb-4">
                Create your first transaction to get started.
              </p>
            </div>
          )}
        </Card>

        {/* Summary Stats */}
        {transactions && transactions.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <div className="text-center">
                <div className="p-3 bg-blue-100 rounded-full w-12 h-12 mx-auto mb-3">
                  <ArrowTrendingDownIcon className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {formatCurrency(
                    transactions.reduce((sum, t) => sum + t.userpaid_amount, 0)
                  )}
                </h3>
                <p className="text-sm text-gray-600">Total Spent</p>
              </div>
            </Card>

            <Card>
              <div className="text-center">
                <div className="p-3 bg-green-100 rounded-full w-12 h-12 mx-auto mb-3">
                  <CheckCircleIcon className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {transactions.filter(t => t.is_repaid).length}
                </h3>
                <p className="text-sm text-gray-600">Completed Transactions</p>
              </div>
            </Card>

            <Card>
              <div className="text-center">
                <div className="p-3 bg-yellow-100 rounded-full w-12 h-12 mx-auto mb-3">
                  <ClockIcon className="h-6 w-6 text-yellow-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {transactions.filter(t => !t.is_repaid).length}
                </h3>
                <p className="text-sm text-gray-600">Outstanding Transactions</p>
              </div>
            </Card>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default TransactionsPage;
