'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function CreateIssuance() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    investor: '',
    amount: '',
    assetType: '',
    lockupPeriod: '0',
  });
  const [document, setDocument] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setDocument(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!document) {
      setError('Please upload a document');
      setLoading(false);
      return;
    }

    // Validate Ethereum address format
    if (!/^0x[a-fA-F0-9]{40}$/.test(formData.investor)) {
      setError('Please enter a valid Ethereum address (0x...)');
      setLoading(false);
      return;
    }

    try {
      const data = new FormData();
      data.append('investor', formData.investor);
      data.append('amount', formData.amount);
      data.append('assetType', formData.assetType);
      data.append('lockupPeriod', formData.lockupPeriod);
      data.append('document', document);

      const response = await fetch('/api/issuances', {
        method: 'POST',
        body: data,
      });

      if (response.ok) {
        router.push('/dashboard');
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to create issuance');
      }
    } catch (err:any) {
      setError('An error occurred while creating the issuance');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto bg-white p-6 rounded-lg shadow-md">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Create New Issuance</h1>
        
        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Investor Address</label>
            <input
              type="text"
              name="investor"
              value={formData.investor}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0x..."
              pattern="^0x[a-fA-F0-9]{40}$"
              title="Enter a valid Ethereum address (0x followed by 40 hexadecimal characters)"
            />
            <p className="text-xs text-gray-500 mt-1">The Ethereum address that will receive the tokens</p>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleInputChange}
              required
              min="1"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter amount"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Asset Type</label>
            <select
              name="assetType"
              value={formData.assetType}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select asset type</option>
              <option value="equity">Equity</option>
              <option value="debt">Debt</option>
              <option value="derivative">Derivative</option>
              <option value="commodity">Commodity</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Lockup Period (days)</label>
            <input
              type="number"
              name="lockupPeriod"
              value={formData.lockupPeriod}
              onChange={handleInputChange}
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter lockup period in days"
            />
            <p className="text-xs text-gray-500 mt-1">0 for no lockup period</p>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Document</label>
            <input
              type="file"
              onChange={handleFileChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">Upload the offering document</p>
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {loading ? 'Creating Issuance...' : 'Create Issuance'}
          </button>
        </form>
      </div>
    </div>
  );
}