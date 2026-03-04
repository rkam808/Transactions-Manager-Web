'use client';
import Link from 'next/link';
//
import { useSession, signOut } from 'next-auth/react';

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <nav className="border-b bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">

          <div className="flex-shrink-0">
            <Link href="/" className="text-xl font-bold text-gray-900">
              Transaction Manager
            </Link>
          </div>

          <div className="flex gap-4 items-center">
            <Link
              href="/transactions"
              className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium transition-colors"
            >
              Transactions
            </Link>

              {session ? (
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-300">
                    {session.user?.email}
                  </span>
                  <button
                    onClick={() => signOut({ callbackUrl: '/login' })}
                    className="px-4 py-2 text-sm bg-white text-black rounded-md hover:bg-gray-200 transition"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="bg-black text-white hover:bg-gray-800 px-4 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Login
                </Link>
              )}
          </div>
        </div>
      </div>
    </nav>
  );
}
