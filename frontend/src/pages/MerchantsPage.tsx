import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiService } from '../services/api';
import { formatCurrency } from '../utils';
import Layout from '../components/layout/Layout';
import Card from '../components/ui/Card';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import MerchantForm from '../components/forms/MerchantForm';
import { 
  BuildingStorefrontIcon,
  PhoneIcon,
  CurrencyDollarIcon,
  PlusIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';

const MerchantsPage: React.FC = () => {
  const { data: merchants, isLoading, error } = useQuery({
    queryKey: ['merchants'],
    queryFn: () => apiService.getMerchants(),
  });

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Merchants</h1>
          <p className="mt-2 text-gray-600">
            Register as a merchant or view existing merchants.
          </p>
        </div>

        {/* Register Merchant */}
        <Card title="Register as Merchant">
          <MerchantForm onSuccess={() => {
            // Merchants will be refetched automatically
          }} />
        </Card>

        {/* Merchants List */}
        <Card title="Registered Merchants">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <LoadingSpinner size="lg" />
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <XCircleIcon className="h-12 w-12 text-red-400 mx-auto mb-4" />
              <p className="text-red-600">Failed to load merchants</p>
              <p className="text-sm text-gray-500 mt-1">
                Please try refreshing the page
              </p>
            </div>
          ) : merchants && merchants.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {merchants.map((merchant) => (
                <div
                  key={merchant.id}
                  className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <BuildingStorefrontIcon className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">{merchant.name}</h3>
                        <p className="text-sm text-gray-600">Merchant #{merchant.id}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <PhoneIcon className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-600">{merchant.phone}</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <CurrencyDollarIcon className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        Commission: {merchant.commission}%
                      </span>
                    </div>

                    {merchant.total_earning !== undefined && (
                      <div className="pt-3 border-t border-gray-100">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Total Earnings:</span>
                          <span className="font-medium text-green-600">
                            {formatCurrency(merchant.total_earning)}
                          </span>
                        </div>
                      </div>
                    )}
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
                No merchants registered yet
              </h3>
              <p className="text-gray-600 mb-4">
                Be the first to register as a merchant.
              </p>
            </div>
          )}
        </Card>

        {/* Summary Stats */}
        {merchants && merchants.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <div className="text-center">
                <div className="p-3 bg-blue-100 rounded-full w-12 h-12 mx-auto mb-3">
                  <BuildingStorefrontIcon className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {merchants.length}
                </h3>
                <p className="text-sm text-gray-600">Total Merchants</p>
              </div>
            </Card>

            <Card>
              <div className="text-center">
                <div className="p-3 bg-green-100 rounded-full w-12 h-12 mx-auto mb-3">
                  <CurrencyDollarIcon className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {formatCurrency(
                    merchants.reduce((sum, m) => sum + (m.total_earning || 0), 0)
                  )}
                </h3>
                <p className="text-sm text-gray-600">Total Earnings</p>
              </div>
            </Card>

            <Card>
              <div className="text-center">
                <div className="p-3 bg-purple-100 rounded-full w-12 h-12 mx-auto mb-3">
                  <CurrencyDollarIcon className="h-6 w-6 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {merchants.length > 0 
                    ? (merchants.reduce((sum, m) => sum + m.commission, 0) / merchants.length).toFixed(1)
                    : 0}%
                </h3>
                <p className="text-sm text-gray-600">Average Commission</p>
              </div>
            </Card>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default MerchantsPage;

