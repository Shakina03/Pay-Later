import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../store/authStore';
import Layout from '../components/layout/Layout';
import Card from '../components/ui/Card';
import RepayForm from '../components/forms/RepayForm';
import { ArrowLeftIcon, CreditCardIcon } from '@heroicons/react/24/outline';

const RepayPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return (
      <Layout>
        <div className="text-center py-12">
          <p className="text-gray-600">Loading user information...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeftIcon className="h-5 w-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Repay Loan</h1>
            <p className="mt-2 text-gray-600">
              Pay back your outstanding balance.
            </p>
          </div>
        </div>

        {/* Repayment Information */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card title="Make Repayment">
              <RepayForm onSuccess={() => {
                navigate('/dashboard');
              }} />
            </Card>
          </div>

          <div className="space-y-6">
            {/* Balance Summary */}
            <Card title="Balance Summary">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-red-100 rounded-lg">
                      <CreditCardIcon className="h-6 w-6 text-red-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Outstanding Balance</p>
                      <p className="text-lg font-semibold text-red-600">
                        ${user.pay_backs.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <CreditCardIcon className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Available Credit</p>
                      <p className="text-lg font-semibold text-green-600">
                        ${user.balance.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <CreditCardIcon className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Credit Limit</p>
                      <p className="text-lg font-semibold text-gray-900">
                        ${user.credit_limit.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* Repayment Benefits */}
            <Card title="Repayment Benefits">
              <div className="space-y-3 text-sm">
                <div className="flex items-start space-x-2">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                  <p className="text-gray-600">Increase your available credit</p>
                </div>
                <div className="flex items-start space-x-2">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                  <p className="text-gray-600">Improve your credit standing</p>
                </div>
                <div className="flex items-start space-x-2">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                  <p className="text-gray-600">No fees or interest charges</p>
                </div>
                <div className="flex items-start space-x-2">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                  <p className="text-gray-600">Flexible repayment amounts</p>
                </div>
              </div>
            </Card>

            {/* Account Status */}
            <Card title="Account Status">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Status:</span>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      user.is_repaid
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {user.is_repaid ? 'Up to Date' : 'Outstanding Balance'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Credit Utilization:</span>
                  <span className="text-sm font-medium">
                    {((user.pay_backs / user.credit_limit) * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${
                      (user.pay_backs / user.credit_limit) * 100 > 80
                        ? 'bg-red-500'
                        : (user.pay_backs / user.credit_limit) * 100 > 60
                        ? 'bg-yellow-500'
                        : 'bg-green-500'
                    }`}
                    style={{
                      width: `${Math.min((user.pay_backs / user.credit_limit) * 100, 100)}%`,
                    }}
                  />
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default RepayPage;



