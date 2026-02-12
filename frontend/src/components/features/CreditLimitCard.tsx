import React from 'react';
import { User } from '../../types';
import { formatCurrency } from '../../utils';
import Card from '../ui/Card';
import { CreditCardIcon, ArrowTrendingUpIcon, ArrowTrendingDownIcon } from '@heroicons/react/24/outline';

interface CreditLimitCardProps {
  user: User;
}

const CreditLimitCard: React.FC<CreditLimitCardProps> = ({ user }) => {
  const creditUtilization = (user.pay_backs / user.credit_limit) * 100;
  const availableCredit = user.credit_limit - user.pay_backs;

  return (
    <Card title="Credit Overview" className="relative overflow-hidden">
      <div className="space-y-6">
        {/* Credit Limit */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-primary-100 rounded-lg">
              <CreditCardIcon className="h-6 w-6 text-primary-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Credit Limit</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(user.credit_limit)}
              </p>
            </div>
          </div>
        </div>

        {/* Available Credit */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <ArrowTrendingUpIcon className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Available Credit</p>
              <p className="text-xl font-semibold text-green-600">
                {formatCurrency(availableCredit)}
              </p>
            </div>
          </div>
        </div>

        {/* Outstanding Balance */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-red-100 rounded-lg">
              <ArrowTrendingDownIcon className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Outstanding Balance</p>
              <p className="text-xl font-semibold text-red-600">
                {formatCurrency(user.pay_backs)}
              </p>
            </div>
          </div>
        </div>

        {/* Credit Utilization Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Credit Utilization</span>
            <span className="font-medium text-gray-900">
              {creditUtilization.toFixed(1)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-300 ${
                creditUtilization > 80
                  ? 'bg-red-500'
                  : creditUtilization > 60
                  ? 'bg-yellow-500'
                  : 'bg-green-500'
              }`}
              style={{ width: `${Math.min(creditUtilization, 100)}%` }}
            />
          </div>
        </div>

        {/* Status */}
        <div className="pt-4 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Account Status</span>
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
        </div>
      </div>
    </Card>
  );
};

export default CreditLimitCard;


