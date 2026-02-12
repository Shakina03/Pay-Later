import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../store/authStore';
import Layout from '../components/layout/Layout';
import Card from '../components/ui/Card';
import BorrowForm from '../components/forms/BorrowForm';
import { ArrowLeftIcon, CreditCardIcon } from '@heroicons/react/24/outline';

const BorrowPage: React.FC = () => {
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
            <h1 className="text-3xl font-bold text-gray-900">Borrow Money</h1>
            <p className="mt-2 text-gray-600">
              Request a loan from your available credit.
            </p>
          </div>
        </div>

        {/* Credit Information */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card title="Request Loan">
              <BorrowForm onSuccess={() => {
                navigate('/dashboard');
              }} />
            </Card>
          </div>

          <div className="space-y-6">
            {/* Credit Summary */}
            <Card title="Credit Summary">
              <div className="space-y-4">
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
              </div>
            </Card>

            {/* Loan Terms */}
            <Card title="Loan Terms">
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Interest Rate:</span>
                  <span className="font-medium">0%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Processing Fee:</span>
                  <span className="font-medium">$0</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Repayment Period:</span>
                  <span className="font-medium">Flexible</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Minimum Amount:</span>
                  <span className="font-medium">$1</span>
                </div>
              </div>
            </Card>

            {/* Important Notes */}
            <Card title="Important Information">
              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex items-start space-x-2">
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 flex-shrink-0"></div>
                  <p>Loans are added to your outstanding balance immediately</p>
                </div>
                <div className="flex items-start space-x-2">
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 flex-shrink-0"></div>
                  <p>You can repay the loan at any time through the repay section</p>
                </div>
                <div className="flex items-start space-x-2">
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 flex-shrink-0"></div>
                  <p>No interest or fees are charged on loans</p>
                </div>
                <div className="flex items-start space-x-2">
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 flex-shrink-0"></div>
                  <p>Your available credit will decrease by the loan amount</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default BorrowPage;



