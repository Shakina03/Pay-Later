import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiService } from '../services/api';
import { formatCurrency } from '../utils';
import Layout from '../components/layout/Layout';
import Card from '../components/ui/Card';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { 
  UsersIcon,
  BuildingStorefrontIcon,
  CreditCardIcon,
  CurrencyDollarIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';

const AdminPage: React.FC = () => {
  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => apiService.getUsers(),
  });

  const { data: merchants, isLoading: merchantsLoading } = useQuery({
    queryKey: ['merchants'],
    queryFn: () => apiService.getMerchants(),
  });

  const { data: transactions, isLoading: transactionsLoading } = useQuery({
    queryKey: ['transactions'],
    queryFn: () => apiService.getTransactions(),
  });

  const isLoading = usersLoading || merchantsLoading || transactionsLoading;

  // Calculate statistics
  const totalUsers = users?.length || 0;
  const totalMerchants = merchants?.length || 0;
  const totalTransactions = transactions?.length || 0;
  const totalTransactionValue = transactions?.reduce((sum, t) => sum + t.userpaid_amount, 0) || 0;
  const totalCommissions = transactions?.reduce((sum, t) => sum + t.paylater_commission, 0) || 0;
  const totalOutstandingBalance = users?.reduce((sum, u) => sum + u.pay_backs, 0) || 0;

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="mt-2 text-gray-600">
            Overview of the Pay Later system and user activity.
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <div className="text-center">
              <div className="p-3 bg-blue-100 rounded-full w-12 h-12 mx-auto mb-3">
                <UsersIcon className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">{totalUsers}</h3>
              <p className="text-sm text-gray-600">Total Users</p>
            </div>
          </Card>

          <Card>
            <div className="text-center">
              <div className="p-3 bg-green-100 rounded-full w-12 h-12 mx-auto mb-3">
                <BuildingStorefrontIcon className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">{totalMerchants}</h3>
              <p className="text-sm text-gray-600">Total Merchants</p>
            </div>
          </Card>

          <Card>
            <div className="text-center">
              <div className="p-3 bg-purple-100 rounded-full w-12 h-12 mx-auto mb-3">
                <CreditCardIcon className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">{totalTransactions}</h3>
              <p className="text-sm text-gray-600">Total Transactions</p>
            </div>
          </Card>

          <Card>
            <div className="text-center">
              <div className="p-3 bg-yellow-100 rounded-full w-12 h-12 mx-auto mb-3">
                <CurrencyDollarIcon className="h-6 w-6 text-yellow-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">
                {formatCurrency(totalCommissions)}
              </h3>
              <p className="text-sm text-gray-600">Total Commissions</p>
            </div>
          </Card>
        </div>

        {/* Financial Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card title="Financial Overview">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Total Transaction Value:</span>
                <span className="font-semibold text-gray-900">
                  {formatCurrency(totalTransactionValue)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Total Commissions Earned:</span>
                <span className="font-semibold text-green-600">
                  {formatCurrency(totalCommissions)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Outstanding User Balances:</span>
                <span className="font-semibold text-red-600">
                  {formatCurrency(totalOutstandingBalance)}
                </span>
              </div>
              <div className="flex justify-between items-center border-t pt-4">
                <span className="text-gray-600">Net Revenue:</span>
                <span className="font-semibold text-blue-600">
                  {formatCurrency(totalCommissions)}
                </span>
              </div>
            </div>
          </Card>

          <Card title="User Statistics">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Users with Outstanding Balance:</span>
                <span className="font-semibold text-orange-600">
                  {users?.filter(u => u.pay_backs > 0).length || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Users Up to Date:</span>
                <span className="font-semibold text-green-600">
                  {users?.filter(u => u.pay_backs === 0).length || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Average Credit Limit:</span>
                <span className="font-semibold text-gray-900">
                  {formatCurrency(
                    users && users.length > 0 
                      ? users.reduce((sum, u) => sum + u.credit_limit, 0) / users.length
                      : 0
                  )}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Average Outstanding Balance:</span>
                <span className="font-semibold text-red-600">
                  {formatCurrency(
                    users && users.length > 0 
                      ? users.reduce((sum, u) => sum + u.pay_backs, 0) / users.length
                      : 0
                  )}
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card title="Recent Users">
            {users && users.length > 0 ? (
              <div className="space-y-3">
                {users.slice(0, 5).map((user) => (
                  <div key={user.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{user.name}</p>
                      <p className="text-sm text-gray-600">@{user.username}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">
                        {formatCurrency(user.credit_limit)}
                      </p>
                      <p className="text-xs text-gray-500">
                        Balance: {formatCurrency(user.balance)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <XCircleIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No users found</p>
              </div>
            )}
          </Card>

          <Card title="Recent Merchants">
            {merchants && merchants.length > 0 ? (
              <div className="space-y-3">
                {merchants.slice(0, 5).map((merchant) => (
                  <div key={merchant.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{merchant.name}</p>
                      <p className="text-sm text-gray-600">{merchant.phone}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">
                        {merchant.commission}% commission
                      </p>
                      <p className="text-xs text-gray-500">
                        Earnings: {formatCurrency(merchant.total_earning || 0)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <XCircleIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No merchants found</p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default AdminPage;
