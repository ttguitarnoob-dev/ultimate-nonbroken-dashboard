import { getBusinessInquiries } from "@/app/lib/server-actions"


export default async function InquiriesPage() {
  const inquiries = await getBusinessInquiries()

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Business Inquiries</h1>
          <p className="text-slate-500 mt-1">Manage incoming contact requests and messages.</p>
        </header>

        {inquiries.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center border border-slate-100 shadow-sm">
            <p className="text-slate-500">No inquiries found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {inquiries.map((item) => (
              <article 
                key={item.id} 
                className="bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col justify-between overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                      {item.businessName}
                    </span>
                    <time className="text-xs text-slate-400">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </time>
                  </div>

                  <h2 className="text-lg font-semibold text-slate-900 mb-1">
                    {item.contactName}
                  </h2>

                  <div className="space-y-1 mb-4 text-sm text-slate-600">
                    <p className="flex items-center gap-2">
                      <span className="font-medium text-slate-400">Email:</span>
                      <a href={`mailto:${item.email}`} className="text-blue-600 hover:underline">
                        {item.email}
                      </a>
                    </p>
                    <p className="flex items-center gap-2">
                      <span className="font-medium text-slate-400">Phone:</span>
                      <a href={`tel:${item.phone}`} className="hover:text-slate-900">
                        {item.phone}
                      </a>
                    </p>
                  </div>

                  <div className="bg-slate-50 rounded-lg p-4 border border-slate-100">
                    <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                      {item.message}
                    </p>
                  </div>
                </div>

                <div className="px-6 py-3 bg-slate-50/50 border-t border-slate-100 text-right">
                  <span className="text-xs text-slate-400">
                    ID: #{item.id}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}