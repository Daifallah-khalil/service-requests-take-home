"use client";
import { api } from "~/trpc/react";
import Link from "next/link";
import { useState } from "react";
import { signOut } from "next-auth/react";

const statusStyles: Record<string, string> = {
  submitted: "status-submitted",
  in_progress: "status-progress",
  resolved: "status-resolved",
  rejected: "status-rejected",
  closed: "status-closed",
};

const priorityStyles: Record<string, string> = {
  high: "prio-high",
  medium: "prio-medium",
  low: "prio-low",
};

export default function MyRequestsPage() {
  const { data, isLoading, isError, error, refetch } = api.serviceRequests.listMine.useQuery();
  const [filter, setFilter] = useState("all");
  const [selectedRequest, setSelectedRequest] = useState<any>(null);

  const filteredData = data?.filter(r => filter === "all" || r.status === filter);

  if (isError) {
    return (
      <div className="layout-wrapper flex-center">
        <div className="error-card">
          <div className="error-icon">⚠️</div>
          <h3>Failed to load requests</h3>
          <p>{error.message || "There was a problem connecting to the server."}</p>
          <button onClick={() => refetch()} className="btn-retry">Try Again</button>
        </div>
        <style jsx>{`
          .flex-center { display: flex; align-items: center; justify-content: center; height: 100vh; background: #f8fafc; }
          .error-card { text-align: center; background: white; padding: 40px; border-radius: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); border: 1px solid #fee2e2; max-width: 400px; }
          .error-icon { font-size: 40px; margin-bottom: 16px; }
          .error-card h3 { color: #111827; margin-bottom: 8px; font-weight: 700; }
          .error-card p { color: #64748b; font-size: 14px; margin-bottom: 24px; }
          .btn-retry { padding: 10px 24px; background: #2563eb; color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; }
        `}</style>
      </div>
    );
  }

  return (
    <div className="layout-wrapper">
      <style jsx>{`
        .layout-wrapper { display: flex; min-height: 100vh; background: #f8fafc; font-family: 'Inter', sans-serif; }
        .sidebar { width: 240px; background: white; border-right: 1px solid #e5e7eb; display: flex; flex-direction: column; position: sticky; top: 0; height: 100vh; }
        .sidebar-header { padding: 24px 20px; border-bottom: 1px solid #f1f5f9; font-weight: 700; color: #111827; }
        .nav-group { padding: 16px 12px; flex: 1; }
        .nav-item { display: flex; align-items: center; width: 100%; padding: 10px 12px; border-radius: 8px; border: none; background: transparent; cursor: pointer; font-size: 14px; color: #64748b; margin-bottom: 4px; transition: all 0.2s; text-transform: capitalize; }
        .nav-item:hover { background: #f8fafc; color: #111827; }
        .nav-item.active { background: #eff6ff; color: #2563eb; font-weight: 600; }
        .status-dot { width: 6px; height: 6px; border-radius: 50%; margin-right: 12px; background: #cbd5e1; }
        .active .status-dot { background: #2563eb; }

        .signout-box { padding: 16px 12px; border-top: 1px solid #f1f5f9; }
        .btn-signout { display: flex; align-items: center; width: 100%; padding: 10px 12px; border-radius: 8px; border: none; background: transparent; cursor: pointer; font-size: 14px; color: #ef4444; font-weight: 600; transition: all 0.2s; }
        .btn-signout:hover { background: #fef2f2; }

        .main-content { flex: 1; padding: 40px; transition: margin-right 0.3s; }
        .header-flex { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 32px; }
        .btn-new { padding: 10px 20px; background: #2563eb; color: white; border-radius: 10px; text-decoration: none; font-weight: 600; font-size: 14px; transition: background 0.2s; }

        .card-base { background: white; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
        .table-main { width: 100%; border-collapse: collapse; }
        .th-style { text-align: left; padding: 12px 20px; font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid #f1f5f9; }
        .td-style { padding: 16px 20px; font-size: 14px; border-bottom: 1px solid #f8fafc; cursor: pointer; }
        .tr-row:hover { background: #f8fafc; }

        .detail-panel { 
          position: fixed; right: 0; top: 0; width: 420px; height: 100vh; 
          background: white; border-left: 1px solid #e2e8f0; padding: 32px; 
          transform: translateX(${selectedRequest ? "0" : "100%"}); transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1); 
          z-index: 100; box-shadow: -10px 0 30px rgba(0,0,0,0.05); overflow-y: auto;
        }
        .desc-box { background: #f8fafc; padding: 16px; border-radius: 8px; font-size: 14px; color: #475569; margin-top: 10px; line-height: 1.6; border: 1px solid #f1f5f9; white-space: pre-wrap; }
        
        .shimmer { height: 20px; background: #f1f5f9; border-radius: 4px; position: relative; overflow: hidden; }
        .shimmer::after { content: ""; position: absolute; inset: 0; transform: translateX(-100%); background: linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent); animation: shimmer 1.5s infinite; }
        @keyframes shimmer { 100% { transform: translateX(100%); } }

        .badge { padding: 4px 10px; border-radius: 20px; font-size: 12px; font-weight: 500; text-transform: capitalize; }
        .status-submitted { background: #f1f5f9; color: #475569; }
        .status-progress { background: #eff6ff; color: #2563eb; }
        .status-resolved { background: #f0fdf4; color: #16a34a; }
        .status-rejected { background: #fef2f2; color: #dc2626; }
        .prio-high { background: #fef2f2; color: #b91c1c; }
        .prio-medium { background: #fffbeb; color: #b45309; }
        .prio-low { background: #f0fdf4; color: #15803d; }
      `}</style>

      <aside className="sidebar">
        <div className="sidebar-header">Service Portal</div>
        <nav className="nav-group">
          {["all", "submitted", "in_progress", "resolved", "rejected"].map((s) => (
            <button key={s} onClick={() => setFilter(s)} className={`nav-item ${filter === s ? "active" : ""}`}>
              <span className="status-dot" />
              {s === "all" ? "All Requests" : s.replace("_", " ")}
            </button>
          ))}
        </nav>
        
        {/* SIGN OUT SECTION */}
        <div className="signout-box">
          <button onClick={() => signOut({ callbackUrl: "/" })} className="btn-signout">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '12px' }}>
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Sign Out
          </button>
        </div>
      </aside>

      <main className="main-content" style={{ marginRight: selectedRequest ? "420px" : "0" }}>
        <div className="header-flex">
          <div>
            <h1 style={{ fontSize: '26px', fontWeight: 800, color: '#111827' }}>My requests</h1>
            <p style={{ color: '#64748b', fontSize: '14px', marginTop: '4px' }}>
              {isLoading ? "Updating list..." : `Viewing ${filteredData?.length ?? 0} requests`}
            </p>
          </div>
          <Link href="/portal" className="btn-new">+ New Request</Link>
        </div>

        <div className="card-base">
          <table className="table-main">
            <thead>
              <tr>
                {["Reference", "Type", "Priority", "Status", "Created At"].map(h => (
                  <th key={h} className="th-style">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}><td colSpan={5} style={{ padding: '20px' }}><div className="shimmer" /></td></tr>
                ))
              ) : filteredData && filteredData.length > 0 ? (
                filteredData.map((r: any) => (
                  <tr key={r.id} className="tr-row" onClick={() => setSelectedRequest(r)}>
                    <td className="td-style" style={{ color: '#2563eb', fontWeight: 600 }}>{r.reference}</td>
                    <td className="td-style" style={{ color: '#4b5563', textTransform: 'capitalize' }}>{r.type.replace("_", " ")}</td>
                    <td className="td-style"><span className={`badge ${priorityStyles[r.priority]}`}>{r.priority}</span></td>
                    <td className="td-style"><span className={`badge ${statusStyles[r.status]}`}>{r.status.replace("_", " ")}</span></td>
                    <td className="td-style" style={{ color: '#94a3b8' }}>
                      {new Date(r.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                  </tr>
                ))
              ) : null}
            </tbody>
          </table>
          {!isLoading && (!filteredData || filteredData.length === 0) && (
            <div style={{ padding: '80px 20px', textAlign: 'center' }}>
              <h3 style={{ fontWeight: 700, color: '#111827', marginBottom: '8px' }}>No requests found</h3>
              <p style={{ color: '#64748b', fontSize: '14px', maxWidth: '300px', margin: '0 auto 24px' }}>
                {filter === "all" 
                  ? "You haven't submitted any service requests yet." 
                  : `You don't have any requests with the status "${filter}".`}
              </p>
              {filter === "all" && <Link href="/portal" className="btn-new">Create Your First Request</Link>}
            </div>
          )}
        </div>
      </main>

      <div className="detail-panel">
        {selectedRequest && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div>
                <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#111827' }}>{selectedRequest.reference}</h2>
                <p style={{ fontSize: '12px', color: '#94a3b8' }}>Submitted {new Date(selectedRequest.createdAt).toLocaleDateString()}</p>
              </div>
              <button style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#cbd5e1' }} onClick={() => setSelectedRequest(null)}>✕</button>
            </div>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '32px' }}>
              <span className={`badge ${statusStyles[selectedRequest.status]}`}>{selectedRequest.status.replace("_", " ")}</span>
              <span className={`badge ${priorityStyles[selectedRequest.priority]}`}>{selectedRequest.priority} priority</span>
            </div>

            <h3 style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Description</h3>
            <div className="desc-box">{selectedRequest.description}</div>
            
            <h3 style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', marginTop: '40px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Messages from Support</h3>
            <div style={{ marginTop: '16px' }}>
              {selectedRequest.comments?.length > 0 ? (
                selectedRequest.comments.map((c: any) => (
                  <div key={c.id} style={{ padding: '16px', border: '1px solid #f1f5f9', borderRadius: '12px', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '11px' }}>
                      <span style={{ fontWeight: 700, color: '#2563eb' }}>Support Agent</span>
                      <span style={{ color: '#94a3b8' }}>{new Date(c.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div style={{ fontSize: '13px', color: '#334155', lineHeight: 1.5 }}>{c.body}</div>
                  </div>
                ))
              ) : (
                <div style={{ padding: '24px', textAlign: 'center', border: '2px dashed #f1f5f9', borderRadius: '12px' }}>
                  <p style={{ fontSize: '13px', color: '#94a3b8' }}>No updates from support yet.</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}