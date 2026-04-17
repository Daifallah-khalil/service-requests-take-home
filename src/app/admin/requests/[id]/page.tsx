"use client";
import { useState } from "react";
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

const nextStatuses: Record<string, string[]> = {
  submitted: ["in_progress", "rejected"],
  in_progress: ["resolved", "rejected"],
  resolved: ["closed"],
  rejected: [],
  closed: [],
};

export default function AdminRequestDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data, isLoading, refetch } = api.serviceRequests.getOne.useQuery({ id });

  const [newStatus, setNewStatus] = useState("");
  const [commentBody, setCommentBody] = useState("");
  const [visibility, setVisibility] = useState<"public" | "internal">("public");
  const [statusError, setStatusError] = useState("");

  const updateStatus = api.serviceRequests.updateStatus.useMutation({
    onSuccess: () => { setNewStatus(""); refetch(); },
    onError: (e) => setStatusError(e.message),
  });

  const addComment = api.serviceRequests.addComment.useMutation({
    onSuccess: () => { setCommentBody(""); refetch(); },
  });

  if (isLoading) return (
    <div className="flex items-center justify-center py-24 text-gray-400 text-sm">Loading…</div>
  );
  if (!data) return (
    <div className="text-center py-24 text-gray-400 text-sm">Request not found.</div>
  );

  const allowed = nextStatuses[data.status] ?? [];

  return (
    <div className="max-w-2xl">
      {/* Back */}
      <button
        onClick={() => router.push("/admin/requests")}
        className="text-sm text-gray-400 hover:text-gray-700 mb-6 flex items-center gap-1 transition-colors"
      >
        ← All requests
      </button>

      {/* Title */}
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <h1 className="text-2xl font-semibold text-gray-900">{data.reference}</h1>
        <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${statusStyles[data.status]}`}>
          {data.status.replace("_", " ")}
        </span>
        <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${priorityStyles[data.priority]}`}>
          {data.priority}
        </span>
      </div>

      {/* Details */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-5">
        <div className="grid grid-cols-2 gap-5 mb-5">
          <div>
            <div className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Type</div>
            <div className="text-sm text-gray-800 capitalize">{data.type.replace("_", " ")}</div>
          </div>
          <div>
            <div className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Customer</div>
            <div className="text-sm text-gray-500">{(data as any).customerEmail ?? "—"}</div>
          </div>
          <div>
            <div className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Submitted</div>
            <div className="text-sm text-gray-500">
              {new Date(data.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
            </div>
          </div>
        </div>
        <div>
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Description</div>
          <div className="text-sm text-gray-700 leading-relaxed">{data.description}</div>
        </div>
      </div>

      {/* Change status */}
      {allowed.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Change status</h2>
          {statusError && <p className="text-red-500 text-xs mb-2">{statusError}</p>}
          <div className="flex gap-3">
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-200 rounded-xl text-sm bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select new status…</option>
              {allowed.map((s) => (
                <option key={s} value={s}>{s.replace("_", " ")}</option>
              ))}
            </select>
            <button
              disabled={!newStatus || updateStatus.isPending}
              onClick={() => updateStatus.mutate({ id, newStatus: newStatus as any })}
              className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 disabled:opacity-40 transition-all"
            >
              {updateStatus.isPending ? "Updating…" : "Update"}
            </button>
          </div>
        </div>
      )}

      {/* Add comment */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-3">Add comment</h2>
        <div className="flex gap-3 mb-3">
          <button
            onClick={() => setVisibility("public")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              visibility === "public"
                ? "bg-blue-50 text-blue-700"
                : "text-gray-400 hover:text-gray-700"
            }`}
          >
            Public
          </button>
          <button
            onClick={() => setVisibility("internal")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              visibility === "internal"
                ? "bg-amber-50 text-amber-700"
                : "text-gray-400 hover:text-gray-700"
            }`}
          >
            Internal note
          </button>
        </div>
        <textarea
          value={commentBody}
          onChange={(e) => setCommentBody(e.target.value)}
          placeholder={visibility === "internal" ? "Internal note (not visible to customer)…" : "Reply to customer…"}
          rows={3}
          className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm bg-white text-gray-900 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 mb-3"
        />
        <div className="flex justify-end">
          <button
            disabled={!commentBody.trim() || addComment.isPending}
            onClick={() => addComment.mutate({ requestId: id, body: commentBody, visibility })}
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 disabled:opacity-40 transition-all"
          >
            {addComment.isPending ? "Posting…" : "Post comment"}
          </button>
        </div>
      </div>

      {/* Comments list */}
      <div className="mb-5">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Comments</h2>
        {data.comments.length === 0 ? (
          <div className="text-center py-8 text-gray-400 text-sm bg-white rounded-2xl border border-gray-100">No comments yet.</div>
        ) : (
          <div className="space-y-3">
            {data.comments.map((c) => (
              <div
                key={c.id}
                className={`rounded-xl border p-4 ${
                  c.visibility === "internal"
                    ? "bg-amber-50 border-amber-100"
                    : "bg-white border-gray-100 shadow-sm"
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    c.visibility === "internal"
                      ? "bg-amber-100 text-amber-700"
                      : "bg-blue-50 text-blue-600"
                  }`}>
                    {c.visibility}
                  </span>
                  <span className="text-xs text-gray-400">
                    {new Date(c.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </span>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">{c.body}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Status history */}
      <div>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">History</h2>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-3">
          {data.events.map((e) => (
            <div key={e.id} className="flex items-center gap-3 text-sm">
              <div className="w-2 h-2 rounded-full bg-blue-400 flex-shrink-0" />
              <span className="text-gray-500">
                {e.fromStatus ? <><strong className="text-gray-700">{e.fromStatus.replace("_", " ")}</strong> → </> : "Created → "}
                <strong className="text-gray-700">{e.toStatus.replace("_", " ")}</strong>
              </span>
              <span className="ml-auto text-xs text-gray-400">
                {new Date(e.at).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}