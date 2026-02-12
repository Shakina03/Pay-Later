import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User } from '../../types';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import { 
  PlusIcon, 
  MinusIcon, 
  CreditCardIcon,
  ArrowRightIcon 
} from '@heroicons/react/24/outline';

interface QuickActionsProps {
  user: User;
}

const QuickActions: React.FC<QuickActionsProps> = ({ user }) => {
  const navigate = useNavigate();
  const [showBorrowModal, setShowBorrowModal] = useState(false);
  const [showRepayModal, setShowRepayModal] = useState(false);

  const canBorrow = user.balance > 0;
  const hasOutstandingBalance = user.pay_backs > 0;

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Borrow Money */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-green-100 rounded-lg">
              <PlusIcon className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <h4 className="font-medium text-gray-900">Borrow Money</h4>
              <p className="text-sm text-gray-600">Get instant credit</p>
            </div>
          </div>
          
          <Button
            variant="success"
            onClick={() => setShowBorrowModal(true)}
            disabled={!canBorrow}
            className="w-full"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            Borrow Now
          </Button>
          
          {!canBorrow && (
            <p className="text-xs text-gray-500 mt-2">
              No available credit
            </p>
          )}
        </div>

        {/* Repay Loan */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-blue-100 rounded-lg">
              <MinusIcon className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h4 className="font-medium text-gray-900">Repay Loan</h4>
              <p className="text-sm text-gray-600">Pay back borrowed amount</p>
            </div>
          </div>
          
          <Button
            variant="primary"
            onClick={() => setShowRepayModal(true)}
            disabled={!hasOutstandingBalance}
            className="w-full"
          >
            <MinusIcon className="h-4 w-4 mr-2" />
            Repay Now
          </Button>
          
          {!hasOutstandingBalance && (
            <p className="text-xs text-gray-500 mt-2">
              No outstanding balance
            </p>
          )}
        </div>
      </div>

      {/* View Transactions */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gray-100 rounded-lg">
              <CreditCardIcon className="h-6 w-6 text-gray-600" />
            </div>
            <div>
              <h4 className="font-medium text-gray-900">View Transactions</h4>
              <p className="text-sm text-gray-600">See your transaction history</p>
            </div>
          </div>
          
          <Button
            variant="secondary"
            onClick={() => navigate('/transactions')}
            className="flex items-center space-x-2"
          >
            <span>View All</span>
            <ArrowRightIcon className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Borrow Modal */}
      <Modal
        isOpen={showBorrowModal}
        onClose={() => setShowBorrowModal(false)}
        title="Borrow Money"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            You can borrow up to <strong>${user.balance.toLocaleString()}</strong> from your available credit.
          </p>
          <Button
            variant="success"
            onClick={() => {
              setShowBorrowModal(false);
              navigate('/borrow');
            }}
            className="w-full"
          >
            Continue to Borrow
          </Button>
        </div>
      </Modal>

      {/* Repay Modal */}
      <Modal
        isOpen={showRepayModal}
        onClose={() => setShowRepayModal(false)}
        title="Repay Loan"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            You have an outstanding balance of <strong>${user.pay_backs.toLocaleString()}</strong>.
          </p>
          <Button
            variant="primary"
            onClick={() => {
              setShowRepayModal(false);
              navigate('/repay');
            }}
            className="w-full"
          >
            Continue to Repay
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default QuickActions;




