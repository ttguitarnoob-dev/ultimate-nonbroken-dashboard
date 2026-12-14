export default function InquiriesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <section className="w-full min-h-screen bg-slate-50 px-4 py-6 sm:px-6 sm:py-8 md:py-10">
      <div className="w-full max-w-7xl mx-auto">
        {children}
      </div>
    </section>
  );
}