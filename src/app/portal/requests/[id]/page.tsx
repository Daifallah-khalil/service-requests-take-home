"use client";
import { api } from "~/trpc/react";
import { useParams, useRouter } from "next/navigation";

const statusStyles: Record<string, string> = {
  submitted: "bg-gray-100 text-gray-600",
  in_progress: "bg-blue-50 text-blue-700",
  resolved: "bg-green-50 text-green-700",
  rejected: "bg-red-50 text-red-700",
  closed: "bg-gray-100 text-gray-400",
};

const priorityStyles: Record<string, string> = {
  high: "bg-red-50 text-red-700",
  medium: "bg-amber-50 text-amber-700",
  low: "bg-green-50 text-green-700",
};

export default function CustomerRequestDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  
  // Destructured error and refetch for full error handling compliance
  const { data, isLoading, isError, error, refetch } = api.serviceRequests.getMine.useQuery(
    { id },
    { retry: false } // Prevents excessive retries on 404s
  );

  // 1. LOADING STATE
  if (isLoading) return (
    <div className="flex flex-col items-center justify-center py-32 space-y-4">
      <div className="w-8 h-8 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
      <p className="text-gray-400 text-sm font-medium">Loading request details...</p>
    </div>
  );

  // 2. ERROR STATE (Authorization fails or Network issue)
  if (isError) return (
    <div className="max-w-md mx-auto text-center py-24">
      <div className="bg-red-50 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
        <span className="text-red-600 text-xl font-bold">!</span>
      </div>
      <h2 className="text-lg font-semibold text-gray-900">Access Denied</h2>
      <p className="text-gray-500 text-sm mt-2 mb-6">
        {error.data?.code === 'NOT_FOUND' 
          ? "We couldn't find this request or you don't have permission to view it." 
          : "An error occurred while fetching your data."}
      </p>
      <div className="flex justify-center gap-3">
        <button onClick={() => router.push("/portal/requests")} className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">
          Go Back
        </button>
        <button onClick={() => refetch()} className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors">
          Try Again
        </button>
      </div>
    </div>
  );

  // 3. EMPTY STATE (Should not happen if isError is handled, but kept for safety)
  if (!data) return (
    <div className="text-center py-24 text-gray-400 text-sm italic">Request not found.</div>
  );

  return (
    <div className="max-w-2xl animate-in fade-in duration-500">
      {/* Back Button */}
      <button
        onClick={() => router.push("/portal/requests")}
        className="text-sm text-gray-400 hover:text-gray-700 mb-6 flex items-center gap-1 transition-colors group"
      >
        <span className="group-hover:-translate-x-1 transition-transform">←</span> My requests
      </button>

      {/* Title row */}
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">{data.reference}</h1>
        <span className={`text-xs font-semibold px-3 py-1 rounded-full capitalize ${statusStyles[data.status]}`}>
          {data.status.replace("_", " ")}
        </span>
        <span className={`text-xs font-semibold px-3 py-1 rounded-full capitalize ${priorityStyles[data.priority]}`}>
          {data.priority} Priority
        </span>
      </div>

      {/* Details card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-8">
        <div className="grid grid-cols-2 gap-5 mb-6">
          <div>
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Request Type</div>
            <div className="text-sm text-gray-800 font-medium capitalize">{data.type.replace("_", " ")}</div>
          </div>
          <div>
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Submitted On</div>
            <div className="text-sm text-gray-500 font-medium">
              {new Date(data.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
            </div>
          </div>
        </div>
        <div className="pt-5 border-t border-gray-50">
          <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Detailed Description</div>
          <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{data.description}</div>
        </div>
      </div>

      {/* Comments Section */}
      <div className="mb-12">
        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Official Admin Replies</h2>

        {data.comments.length === 0 ? (
          /* Empty State for Comments */
          <div className="bg-gray-50/50 rounded-2xl border border-dashed border-gray-200 p-10 text-center">
            <div className="text-gray-300 mb-2">💬</div>
            <p className="text-gray-400 text-sm">Waiting for a support agent to review and reply.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {data.comments.map((c) => (
              <div key={c.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 hover:border-blue-100 transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-[10px] font-bold text-white">SA</div>
                    <span className="text-sm font-semibold text-gray-800">Support Agent</span>
                  </div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase">
                    {new Date(c.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </span>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">{c.body}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}