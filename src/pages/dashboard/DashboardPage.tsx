export function DashboardPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-700 p-8 text-center">
      <h1 className="text-xl font-semibold text-[#F8FAFC]">
        Dashboard / Tổng quan (Placeholder)
      </h1>
      <p className="mt-2 text-sm text-[#94A3B8]">
        Dev phụ trách Dashboard code trong thư mục{' '}
        <code className="rounded bg-[#12151E] px-1.5 py-0.5 text-blue-400">
          src/pages/dashboard/
        </code>
      </p>
    </div>
  );
}

export default DashboardPage;
