"use client";

export default function AdminClient({ user }: any) {
  return (
    <div className="layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo">
          <div className="logoIcon">A</div>
          <span>Admin</span>
        </div>

        <nav className="nav">
          <button className="navBtn active">All Requests</button>
          <button className="navBtn">Open</button>
          <button className="navBtn">In Progress</button>
          <button className="navBtn">Resolved</button>
        </nav>

        <div className="sidebarFooter">
          <div className="user">
            <div className="avatar">A</div>
            <div>
              <div className="name">Admin</div>
              <div className="email">{user.email}</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="main">
        <h1>Service Requests</h1>

        <div className="card">
          <h3>Requests Queue</h3>
          <p>Manage incoming customer service requests</p>
        </div>

        <div className="table">
          <div className="tableHeader">
            <span>ID</span>
            <span>Type</span>
            <span>Priority</span>
            <span>Status</span>
          </div>

          <div className="empty">No requests yet</div>
        </div>
      </main>

      <style jsx>{`
        .layout {
          display: flex;
          height: 100vh;
          background: #f8fafc;
          font-family: system-ui;
        }

        .sidebar {
          width: 240px;
          background: white;
          border-right: 1px solid #e5e7eb;
          display: flex;
          flex-direction: column;
        }

        .logo {
          padding: 18px;
          font-weight: 600;
          border-bottom: 1px solid #e5e7eb;
          display: flex;
          gap: 10px;
          align-items: center;
        }

        .logoIcon {
          width: 28px;
          height: 28px;
          background: #111827;
          color: white;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .nav {
          padding: 10px;
        }

        .navBtn {
          width: 100%;
          padding: 10px;
          border: none;
          background: transparent;
          text-align: left;
          border-radius: 6px;
          cursor: pointer;
        }

        .navBtn:hover {
          background: #f3f4f6;
        }

        .navBtn.active {
          background: #111827;
          color: white;
        }

        .sidebarFooter {
          margin-top: auto;
          padding: 16px;
          border-top: 1px solid #e5e7eb;
        }

        .user {
          display: flex;
          gap: 10px;
          align-items: center;
        }

        .avatar {
          width: 32px;
          height: 32px;
          background: #111827;
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .name {
          font-size: 13px;
          font-weight: 600;
        }

        .email {
          font-size: 12px;
          color: #6b7280;
        }

        .main {
          flex: 1;
          padding: 40px;
        }

        .card {
          background: white;
          padding: 20px;
          border-radius: 10px;
          border: 1px solid #e5e7eb;
          margin-bottom: 20px;
        }

        .table {
          background: white;
          border-radius: 10px;
          border: 1px solid #e5e7eb;
        }

        .tableHeader {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr 1fr;
          padding: 14px;
          font-weight: 600;
          border-bottom: 1px solid #e5e7eb;
          background: #f9fafb;
        }

        .empty {
          padding: 30px;
          text-align: center;
          color: #9ca3af;
        }
      `}</style>
    </div>
  );
}