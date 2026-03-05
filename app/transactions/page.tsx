import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '../api/auth/[...nextauth]/route';
import Link from 'next/link';
import { apiClient, Transaction } from '../../lib/api-client';

export default async function TransactionsPage() {
  const session = await getServerSession(authOptions);

  // Potential Optimization: Session checks could be abstracted to wrapper

  if (!session || !('apiKey' in session.user!)) {
    redirect('/login');
  }

  const apiKey = session.user.apiKey;

  let transactions: Transaction[] = [];
  try {
    transactions = await apiClient.fetchTransactions(apiKey);
  } catch (error) {
    console.error('Error fetching transactions:', error);
  }

  return (
    <div className="flex flex-col items-center min-h-screen bg-gray-100 p-8">
      <div className="w-full max-w-2xl">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Transactions Page</h1>
          <Link href="/transactions/new" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition">
            + New Transaction
          </Link>
        </div>

        <h2 className="text-xl font-semibold text-gray-800">Your Transactions</h2>

        {transactions.length === 0 ? (
          <p className="mt-4 text-gray-500">No transactions yet.</p>
        ) : (
          <ul className="mt-4 space-y-4">
            {transactions.map((transaction) => (
              <li key={transaction.id} className="p-4 bg-white rounded-lg shadow flex justify-between items-center">
                <div>
                  <p className="font-medium text-gray-900">{transaction.description}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(transaction.created_at).toLocaleDateString()}
                  </p>
                </div>
                <p className="text-lg font-bold text-green-500">
                  ¥{transaction.amount}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
