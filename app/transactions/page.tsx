import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '../api/auth/[...nextauth]/route';
import Link from 'next/link';
import { apiClient, PagyMeta, Transaction } from '../../lib/api-client';

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: number; sort_by?: string; sort_order?: string }>;
}) {

  // Potential Optimization: Session checks could be abstracted to wrapper
  const session = await getServerSession(authOptions);

  if (!session || !('apiKey' in session.user!)) {
    redirect('/login');
  }

  const resolvedParams = await searchParams;

  const apiKey = session.user.apiKey;
  const currentPage = resolvedParams.page || 1;
  const currentSort = resolvedParams.sort_by || 'created_at';
  const currentDir = resolvedParams.sort_order || 'desc';

  let transactions: Transaction[] = [];
  let metadata: PagyMeta | null = null;

  try {
    const response = await apiClient.fetchTransactions(apiKey, currentPage, currentSort, currentDir);
    transactions = response.data;
    metadata = response.metadata;
  } catch (error) {
    console.error('Error fetching transactions:', error);
  }

  const toggleDir = (column: string) => {
    if (currentSort === column) {
      return currentDir === 'asc' ? 'desc' : 'asc';
    }
    return 'desc';
  };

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

        <div className="flex gap-4 mb-4 p-4 bg-gray-50 border rounded-lg">
          <span className="font-semibold text-gray-700">Sort by:</span>

          <Link
            href={`/transactions?sort_by=created_at&sort_order=${toggleDir('created_at')}`}
            className={`hover:text-black transition ${currentSort === 'created_at' ? 'text-black font-bold underline' : 'text-gray-500'}`}
          >
            Date {currentSort === 'created_at' && (currentDir === 'asc' ? '↑' : '↓')}
          </Link>

          <Link
            href={`/transactions?sort_by=amount&sort_order=${toggleDir('amount')}`}
            className={`hover:text-black transition ${currentSort === 'amount' ? 'text-black font-bold underline' : 'text-gray-500'}`}
          >
            Amount {currentSort === 'amount' && (currentDir === 'asc' ? '↑' : '↓')}
          </Link>
        </div>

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

        { metadata && (
          <p className="mt-4 text-sm text-gray-500">
            Page {metadata.page} of {metadata.pages} ({metadata.count} transactions)
          </p>
        )}
        <div className="flex justify-center items-center gap-6 mt-12 pb-10">
          {typeof metadata?.prev === 'number' && (
            <Link
              href={`/transactions?page=${metadata.prev}&sort_by=${currentSort}&sort_order=${currentDir}`}
              className="px-6 py-2 bg-white border border-gray-300 rounded-full shadow-sm text-blue-600 font-medium hover:bg-blue-50 transition-colors"
            >
              ← Previous
            </Link>
          )}

          {typeof metadata?.next === 'number' && (
            <Link
              href={`/transactions?page=${metadata.next}&sort_by=${currentSort}&sort_order=${currentDir}`}
              className="px-6 py-2 bg-white border border-gray-300 rounded-full shadow-sm text-blue-600 font-medium hover:bg-blue-50 transition-colors"
            >
              Next →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
