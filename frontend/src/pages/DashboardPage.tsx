import React from 'react';
import { useAuth } from '../store/authStore';
import Layout from '../components/layout/Layout';
import CreditLimitCard from '../components/features/CreditLimitCard';
import QuickActions from '../components/features/QuickActions';
import { useQuery } from '@tanstack/react-query';
import { apiService } from '../services/api';
import { formatCurrency } from '../utils';
import Card from '../components/ui/Card';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { 
  ClockIcon, 
  CheckCircleIcon, 
  XCircleIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon
} from '@heroicons/react/24/outline';

const DashboardPage: React.FC = () => {
  const { user } = useAuth();

  const { data: transactions, isLoading: transactionsLoading } = useQuery({
    queryKey: ['transactions'],
    queryFn: () => apiService.getTransactions(),
    select: (data) => data.slice(0, 5), // Show only last 5 transactions
  });

  if (!user) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-8">
          <LoadingSpinner size="lg" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8">
        {/* Welcome Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user.name}!
          </h1>
          <p className="mt-2 text-gray-600">
            Here's an overview of your account and recent activity.
          </p>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Credit Overview */}
          <div className="lg:col-span-2">
            <CreditLimitCard user={user} />
          </div>

          {/* Quick Actions */}
          <div>
            <QuickActions user={user} />
          </div>
        </div>

        {/* Recent Transactions */}
        <div>
          <Card title="Recent Transactions">
            {transactionsLoading ? (
              <div className="flex items-center justify-center py-8">
                <LoadingSpinner size="md" />
              </div>
            ) : transactions && transactions.length > 0 ? (
              <div className="space-y-4">
                {transactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center space-x-4">
                      <div className={`p-2 rounded-full ${
                        transaction.is_repaid 
                          ? 'bg-green-100' 
                          : 'bg-yellow-100'
                      }`}>
                        {transaction.is_repaid ? (
                          <CheckCircleIcon className="h-5 w-5 text-green-600" />
                        ) : (
                          <ClockIcon className="h-5 w-5 text-yellow-600" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          Transaction #{transaction.id}
                        </p>
                        <p className="text-sm text-gray-600">
                          Merchant ID: {transaction.merchant_id}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center space-x-2">
                        <ArrowTrendingDownIcon className="h-4 w-4 text-red-500" />
                        <p className="font-semibold text-red-600">
                          {formatCurrency(transaction.userpaid_amount)}
                        </p>
                      </div>
                      <p className="text-sm text-gray-500">
                        {transaction.is_repaid ? 'Repaid' : 'Outstanding'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <XCircleIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No transactions yet</p>
                <p className="text-sm text-gray-400">
                  Your transaction history will appear here
                </p>
              </div>
            )}
          </Card>
        </div>

        {/* Account Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <div className="text-center">
              <div className="p-3 bg-blue-100 rounded-full w-12 h-12 mx-auto mb-3">
                <ArrowTrendingUpIcon className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">
                {formatCurrency(user.credit_limit)}
              </h3>
              <p className="text-sm text-gray-600">Total Credit Limit</p>
            </div>
          </Card>

          <Card>
            <div className="text-center">
              <div className="p-3 bg-green-100 rounded-full w-12 h-12 mx-auto mb-3">
                <CheckCircleIcon className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">
                {formatCurrency(user.balance)}
              </h3>
              <p className="text-sm text-gray-600">Available Credit</p>
            </div>
          </Card>

          <Card>
            <div className="text-center">
              <div className="p-3 bg-red-100 rounded-full w-12 h-12 mx-auto mb-3">
                <ArrowTrendingDownIcon className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">
                {formatCurrency(user.pay_backs)}
              </h3>
              <p className="text-sm text-gray-600">Outstanding Balance</p>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default DashboardPage;

