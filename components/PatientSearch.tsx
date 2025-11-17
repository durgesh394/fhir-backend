'use client';

import { useState } from 'react';
import { PatientDataResponse, ApiError } from '@/lib/types/api';
import PatientDataDisplay from './PatientDataDisplay';

export default function PatientSearch() {
  const [searchType, setSearchType] = useState<'id' | 'mrn'>('id');
  const [searchValue, setSearchValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [patientData, setPatientData] = useState<PatientDataResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!searchValue.trim()) {
      setError('Please enter a patient ID or MRN');
      return;
    }

    setLoading(true);
    setError(null);
    setPatientData(null);

    try {
      const endpoint = searchType === 'id' 
        ? `/api/patient/${searchValue}`
        : `/api/patient/mrn/${searchValue}`;
      
      const response = await fetch(endpoint);
      const data = await response.json();

      if (!response.ok) {
        const errorData = data as ApiError;
        setError(errorData.message || errorData.error || 'Failed to fetch patient data');
      } else {
        setPatientData(data as PatientDataResponse);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch patient data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-md p-6 border border-zinc-200 dark:border-zinc-800">
      <h2 className="text-2xl font-semibold mb-4 text-zinc-900 dark:text-zinc-50">
        Patient Search
      </h2>
      
      <form onSubmit={handleSearch} className="space-y-4">
        <div className="flex gap-4">
          <div className="flex gap-2">
            <label className="flex items-center">
              <input
                type="radio"
                value="id"
                checked={searchType === 'id'}
                onChange={(e) => setSearchType(e.target.value as 'id' | 'mrn')}
                className="mr-2"
              />
              <span className="text-zinc-700 dark:text-zinc-300">Patient ID</span>
            </label>
            <label className="flex items-center ml-4">
              <input
                type="radio"
                value="mrn"
                checked={searchType === 'mrn'}
                onChange={(e) => setSearchType(e.target.value as 'id' | 'mrn')}
                className="mr-2"
              />
              <span className="text-zinc-700 dark:text-zinc-300">MRN</span>
            </label>
          </div>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder={searchType === 'id' ? 'Enter Patient ID' : 'Enter MRN'}
            className="flex-1 px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>
      </form>

      {error && (
        <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <svg className="w-5 h-5 text-red-600 dark:text-red-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <p className="text-red-800 dark:text-red-200 font-medium">Error</p>
          </div>
          <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
        </div>
      )}

      {patientData && <PatientDataDisplay data={patientData} />}
    </div>
  );
}

