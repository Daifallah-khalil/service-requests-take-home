"use client";
import { useState } from "react";
import { api } from "~/trpc/react";
import { signOut } from "next-auth/react";

const statusStyles = {
  submitted:   { bg: "#f1f5f9", color: "#475569", label: "Submitted" },
  in_progress: { bg: "#eff6ff", color: "#2563eb", label: "In Progress" },
  resolved:    { bg: "#f0fdf4", color: "#16a34a", label: "Resolved" },
  rejected:    { bg: "#fef2f2", color: "#dc2626", label: "Rejected" },
  closed:      { bg: "#f8fafc", color: "#94a3b8", label: "Closed" },
} as const;

const priorityStyles = {
  high:   { bg: "#fef2f2", color: "#dc2626" },
  medium: { bg: "#fffbeb", color: "#d97706" },
  low:    { bg: "#f0fdf4", color: "#16a34a" },
} as const;

const nextStatuses = {
  submitted:   [{ value: "in_progress", label: "In Progress" }, { value: "rejected", label: "Rejected" }],
  in_progress: [{ value: "resolved",     label: "Resolved"    }, { value: "rejected", label: "Rejected" }],
  resolved:    [{ value: "closed",       label: "Closed"      }],
  rejected:    [],
  closed:      [],
} as const;

const sidebarLinks = [
  { key: "",            label: "All Requests"  },
  { key: "submitted",   label: "Submitted"     },
  { key: "in_progress", label: "In Progress"   },
  { key: "resolved",    label: "Resolved"      },
  { key: "rejected",    label: "Rejected"      },
  { key: "closed",      label: "Closed"        },
];

export default function AdminQueuePage() {
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [selectedId, setSelectedId]     = useState<string | null>(null);
  const [commentBody, setCommentBody]   = useState("");
  const [visibility, setVisibility]     = useState<"public" | "internal">("public");
  const [statusError, setStatusError]   = useState("");

  const { data, isLoading, refetch } = api.serviceRequests.listAll.useQuery({
    status:   (statusFilter   || undefined) as any,
    priority: (priorityFilter || undefined) as any,
  });

  const { data: detail, refetch: refetchDetail } = api.serviceRequests.getOne.useQuery(
    { id: selectedId! },
    { enabled: !!selectedId }
  );

  const updateStatus = api.serviceRequests.updateStatus.useMutation({
    onSuccess: () => { setStatusError(""); refetchDetail(); refetch(); },
    onError:   (e) => setStatusError(e.message),
  });

  const addComment = api.serviceRequests.addComment.useMutation({
    onSuccess: () => { setCommentBody(""); refetchDetail(); },
  });

  const allowed = detail ? (nextStatuses[detail.status as keyof typeof nextStatuses] ?? []) : [];

  return (
    <div style={{ display: "flex", height: "100vh", background: "#f8fafc", fontFamily: "Inter, system-ui" }}>
      {/* SIDEBAR */}
      <aside style={{ width: 240, background: "white", borderRight: "1px solid #e5e7eb", display: "flex", flexDirection: "column", padding: "24px 12px" }}>
        <div style={{ padding: "0 12px 24px", fontSize: 18, fontWeight: 800, color: "#111827" }}>Admin Queue</div>
        
        <nav style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
          {sidebarLinks.map(({ key, label }) => {
            const active = statusFilter === key;
            return (
              <button key={key} onClick={() => setStatusFilter(key)} style={{
                  display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", borderRadius: 8, border: "none",
                  background: active ? "#eff6ff" : "transparent", color: active ? "#2563eb" : "#64748b",
                  fontWeight: active ? 600 : 400, fontSize: 14, cursor: "pointer", textAlign: "left"
                }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: active ? "#2563eb" : "#cbd5e1" }} />
                {label}
              </button>
            );
          })}
        </nav>

        {/* SIGN OUT SECTION */}
        <div style={{ borderTop: "1px solid #f1f5f9", paddingTop: 16, marginTop: "auto" }}>
          <button 
            onClick={() => signOut({ callbackUrl: "/" })} 
            style={{
              width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "12px", 
              borderRadius: 8, border: "none", background: "transparent", color: "#ef4444", 
              fontWeight: 600, fontSize: 14, cursor: "pointer", transition: "all 0.2s"
            }}
            onMouseOver={(e) => (e.currentTarget.style.background = "#fef2f2")}
            onMouseOut={(e) => (e.currentTarget.style.background = "transparent")}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Sign Out
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main style={{ flex: 1, padding: "40px", overflowY: "auto", marginRight: selectedId ? 480 : 0, transition: "margin 0.3s" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 32 }}>
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 800, color: "#111827" }}>Service Requests</h1>
            <p style={{ color: "#64748b", fontSize: 14 }}>{isLoading ? "Fetching..." : `Total visible: ${data?.length ?? 0}`}</p>
          </div>
          <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)} style={filterSelect}>
            <option value="">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        <div style={{ background: "white", borderRadius: 12, border: "1px solid #e2e8f0", overflow: "hidden", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#fcfcfd", borderBottom: "1px solid #f1f5f9" }}>
                {["Reference", "Type", "Priority", "Status", "Created", ""].map(h => <th key={h} style={th}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {data?.map((r) => {
                const st = statusStyles[r.status as keyof typeof statusStyles] || statusStyles.submitted;
                const pr = priorityStyles[r.priority as keyof typeof priorityStyles] || priorityStyles.low;
                return (
                  <tr key={r.id} onClick={() => setSelectedId(r.id)} style={{ cursor: "pointer", borderBottom: "1px solid #f8fafc" }}>
                    <td style={tdBlue}>{r.reference}</td>
                    <td style={td}>{r.type.replace("_", " ")}</td>
                    <td style={td}><span style={badge(pr)}>{r.priority}</span></td>
                    <td style={td}><span style={badge(st)}>{st.label}</span></td>
                    <td style={td}>{new Date(r.createdAt).toLocaleDateString()}</td>
                    <td style={td}><button style={actionBtn}>Details</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </main>

      {/* DETAIL DRAWER */}
      {selectedId && detail && (
        <div style={drawer}>
          <div style={drawerHeader}>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <span style={{ fontSize: 18, fontWeight: 800 }}>{detail.reference}</span>
            </div>
            <button onClick={() => setSelectedId(null)} style={closeBtn}>✕</button>
          </div>

          <div style={{ padding: 32, overflowY: "auto", flex: 1 }}>
            <Label>Summary</Label>
            <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
              <span style={badge(statusStyles[detail.status as keyof typeof statusStyles] || statusStyles.submitted)}>
                {statusStyles[detail.status as keyof typeof statusStyles]?.label}
              </span>
              <span style={badge(priorityStyles[detail.priority as keyof typeof priorityStyles] || priorityStyles.low)}>
                {detail.priority} priority
              </span>
            </div>

            <InfoRow label="Request Type" value={detail.type.replace("_", " ")} />
            <div style={{ margin: "20px 0" }}>
              <Label>Description</Label>
              <div style={descBox}>{detail.description}</div>
            </div>

            <hr style={{ border: "0", borderTop: "1px solid #f1f5f9", margin: "32px 0" }} />

            <Label>Timeline & Comments</Label>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20 }}>
              {detail.comments?.map((c: any) => (
                <div key={c.id} style={{
                  padding: 12, borderRadius: 8, fontSize: 13,
                  background: c.visibility === "internal" ? "#fffbeb" : "#f8fafc",
                  border: `1px solid ${c.visibility === "internal" ? "#fef3c7" : "#f1f5f9"}`
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontWeight: 700, color: c.visibility === "internal" ? "#b45309" : "#475569" }}>
                      {c.visibility === "internal" ? "🔒 Internal Note" : "Support Message"}
                    </span>
                    <span style={{ fontSize: 11, color: "#94a3b8" }}>{new Date(c.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div style={{ color: "#1e293b", lineHeight: 1.4 }}>{c.body}</div>
                </div>
              ))}
            </div>

            <textarea value={commentBody} onChange={e => setCommentBody(e.target.value)} placeholder="Type a message..." style={textArea} rows={3} />
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12 }}>
              <select value={visibility} onChange={e => setVisibility(e.target.value as any)} style={smallSelect}>
                <option value="public">Customer can see</option>
                <option value="internal">Internal only</option>
              </select>
              <button 
                onClick={() => addComment.mutate({ requestId: detail.id, body: commentBody, visibility })}
                disabled={!commentBody.trim() || addComment.isPending}
                style={{ ...postBtn, opacity: !commentBody.trim() ? 0.5 : 1 }}
              >
                {addComment.isPending ? "Posting..." : "Post Comment"}
              </button>
            </div>

            <hr style={{ border: "0", borderTop: "1px solid #f1f5f9", margin: "32px 0" }} />

            <Label>Actions</Label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {allowed.map((s: any) => (
                <button 
                  key={s.value} 
                  onClick={() => updateStatus.mutate({ id: detail.id, newStatus: s.value })}
                  style={statusBtn(statusStyles[s.value as keyof typeof statusStyles])}
                >
                  Move to {s.label}
                </button>
              ))}
            </div>
            {statusError && <p style={{ color: "#dc2626", fontSize: 12, marginTop: 8 }}>{statusError}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

/* Helper styles */
const th = { textAlign: "left" as const, padding: "12px 20px", fontSize: 11, color: "#94a3b8", textTransform: "uppercase" as const, letterSpacing: "0.05em" };
const td = { padding: "16px 20px", fontSize: 14, color: "#4b5563" };
const tdBlue = { ...td, color: "#2563eb", fontWeight: 600 };
const drawer = { position: "fixed" as const, right: 0, top: 0, width: 480, height: "100vh", background: "white", boxShadow: "-10px 0 30px rgba(0,0,0,0.05)", display: "flex", flexDirection: "column" as const, zIndex: 100 };
const drawerHeader = { padding: "24px 32px", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center" };
const descBox = { background: "#f8fafc", padding: "16px", borderRadius: "8px", fontSize: "14px", color: "#475569", lineHeight: 1.6, border: "1px solid #f1f5f9" };
const textArea = { width: "100%", padding: "12px", borderRadius: "10px", border: "1px solid #e2e8f0", fontSize: "14px", resize: "none" as const, fontFamily: "inherit" };
const filterSelect = { padding: "10px 16px", borderRadius: "10px", border: "1px solid #e2e8f0", background: "white", fontSize: "14px", fontWeight: 500 };
const smallSelect = { padding: "6px 10px", borderRadius: "8px", border: "1px solid #e2e8f0", fontSize: "12px", fontWeight: 500 };
const postBtn = { padding: "8px 16px", background: "#2563eb", color: "white", borderRadius: "8px", border: "none", fontWeight: 600, fontSize: "13px", cursor: "pointer" };
const actionBtn = { background: "none", border: "1px solid #e2e8f0", padding: "4px 12px", borderRadius: "6px", fontSize: "12px", color: "#64748b", fontWeight: 500 };
const closeBtn = { background: "none", border: "none", fontSize: "20px", color: "#94a3b8", cursor: "pointer" };

const Label = ({ children }: any) => <h3 style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 12 }}>{children}</h3>;
const InfoRow = ({ label, value }: any) => (
  <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #f8fafc" }}>
    <span style={{ fontSize: 13, color: "#64748b" }}>{label}</span>
    <span style={{ fontSize: 13, color: "#111827", fontWeight: 500, textTransform: "capitalize" }}>{value}</span>
  </div>
);

const badge = (s: any) => ({ background: s.bg, color: s.color, padding: "4px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: 600, textTransform: "capitalize" as const });
const statusBtn = (s: any) => ({ padding: "8px 16px", borderRadius: "10px", border: `1px solid ${s.color}`, background: s.bg, color: s.color, fontWeight: 600, fontSize: "13px", cursor: "pointer" });