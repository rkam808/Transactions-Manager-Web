'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { apiClient } from '../../../lib/api-client';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

const transactionSchema = z.object({
  amount: z.number()
    .min(1, { message: "Amount must be at least 1" }),
  description: z.string()
    .min(3, { message: "Description must be at least 3 characters" })
    .max(255, { message: "Description is too long" }),
});

type TransactionFormData = z.infer<typeof transactionSchema>;

export default function NewTransactionPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [apiError, setApiError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TransactionFormData>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      description: '',
    }
  });

  const onSubmit = async (data: TransactionFormData) => {
    setApiError('');

    try {
      const apiKey = (session?.user)?.apiKey;

      if (!apiKey) {
        throw new Error('You must be logged in to do this.');
      }

      await apiClient.createTransaction(apiKey, data.amount, data.description);

      router.push('/transactions');
      router.refresh();

    } catch (err) {
      setApiError((err as Error).message || 'Something went wrong while saving.');
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10 p-6 bg-white rounded-xl shadow-sm border">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-black">New Transaction</h1>
        <Link href="/transactions" className="text-gray-500 hover:text-black transition">
          Cancel
        </Link>
      </div>

      {apiError && (
        <div className="mb-4 p-3 text-sm text-red-600 bg-red-50 rounded-md">
          {apiError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-black">Amount ()</label>
          <input
            type="number"
            step="1"
            {...register('amount', { valueAsNumber: true })}
            className={`w-full mt-1 p-2 border rounded-md outline-none transition focus:ring-2 text-black
              ${errors.amount ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-black'}`}
            placeholder="e.g. 50 or 100"
          />
          {errors.amount && (
            <p className="mt-1 text-sm text-red-600">{errors.amount.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-black">Description</label>
          <input
            type="text"
            {...register('description')}
            className={`w-full mt-1 p-2 border rounded-md outline-none transition focus:ring-2 text-black
              ${errors.description ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-black'}`}
            placeholder="e.g. Groceries, Salary, etc."
          />
          {errors.description && (
            <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-2 px-4 bg-black text-white rounded-md hover:bg-gray-800 transition disabled:bg-gray-400"
        >
          {isSubmitting ? 'Saving...' : 'Save Transaction'}
        </button>
      </form>
    </div>
  );
}
