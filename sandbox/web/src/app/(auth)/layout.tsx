import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="text-2xl font-bold text-primary-600 dark:text-primary-400">
            180DC Management
          </Link>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Sistem Manajemen Proyek 180DC IPB
          </p>
        </div>
        {children}
      </div>
    </div>
  );
}