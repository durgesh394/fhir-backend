'use client';

import { useState } from 'react';
import { AuthResponse } from '@/lib/types/api';

export default function AuthTest() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AuthResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showToken, setShowToken] = useState(false);

  const testAuth = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/auth/epic');
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || data.error || 'Authentication failed');
      } else {
        setResult(data);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to test authentication');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-md p-6 border border-zinc-200 dark:border-zinc-800">
      <h2 className="text-2xl font-semibold mb-4 text-zinc-900 dark:text-zinc-50">
        Epic FHIR Authentication
      </h2>
      <p className="text-zinc-600 dark:text-zinc-400 mb-4">
        Test the connection to Epic FHIR by authenticating with your credentials.
      </p>
      
      <button
        onClick={testAuth}
        disabled={loading}
        className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Testing...' : 'Test Authentication'}
      </button>

      {result && (
        <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <p className="text-green-800 dark:text-green-200 font-medium">{result.message}</p>
          </div>
          {result.tokenLength && (
            <p className="text-sm text-green-700 dark:text-green-300">
              Token length: {result.tokenLength} characters
            </p>
          )}

          {result.token && (
            <div className="mt-3 space-y-2">
              <button
                type="button"
                onClick={() => setShowToken((prev) => !prev)}
                className="text-sm px-3 py-1 rounded-md border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-100"
              >
                {showToken ? 'Hide full token' : 'Show full token'}
              </button>

              {showToken && (
                <div className="mt-2">
                  <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                    Access Token (keep secret)
                  </label>
                  <textarea
                    readOnly
                    value={result.token}
                    className="w-full h-32 text-xs font-mono p-2 border border-zinc-300 dark:border-zinc-700 rounded-md bg-zinc-50 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <svg className="w-5 h-5 text-red-600 dark:text-red-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <p className="text-red-800 dark:text-red-200 font-medium">Authentication Failed</p>
          </div>
          <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
        </div>
      )}
    </div>
  );
}

