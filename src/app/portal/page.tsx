"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "~/trpc/react";
import { signOut } from "next-auth/react";

export default function PortalPage() {
  const router = useRouter();
  const [type, setType] = useState("other");
  const [priority, setPriority] = useState("low");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const create = api.serviceRequests.create.useMutation({
    onSuccess: () => {
      setSuccess(true);
      setTimeout(() => router.push("/portal/requests"), 1000);
    },
    onError: (e) => setError(e.message),
  });

  const charCount = description.length;
  const isValid = charCount >= 10 && charCount <= 2000;

  return (
    <div style={{ display: "flex", height: "100vh", background: "#f8fafc" }}>
      
      {/* SIDEBAR */}
      <aside
        style={{
          width: 240,
          background: "white",
          borderRight: "1px solid #e5e7eb",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Logo */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: 18,
            borderBottom: "1px solid #e5e7eb",
            fontWeight: 600,
            fontSize: 15,
          }}
        >
          <div
            style={{
              width: 30,
              height: 30,
              background: "#2563eb",
              borderRadius: 6,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              fontWeight: 700,
            }}
          >
            S
          </div>
          ServiceDesk
        </div>

        {/* Navigation */}
        <nav
          style={{
            padding: 12,
            display: "flex",
            flexDirection: "column",
            gap: 4,
            flex: 1,
          }}
        >
          <SideLink
            label="New request"
            href="/portal"
            active
            icon="✚"
          />

          <SideLink
            label="My requests"
            href="/portal/requests"
            active={false}
            icon="☰"
          />
        </nav>

        {/* FOOTER / SIGN OUT */}
        <div
          style={{
            marginTop: "auto",
            padding: "12px",
            borderTop: "1px solid #e5e7eb",
          }}
        >
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 12px",
              borderRadius: 8,
              border: "none",
              background: "transparent",
              color: "#ef4444",
              fontSize: 14,
              fontWeight: 600,
              cursor: "pointer",
              textAlign: "left",
              transition: "background 0.2s",
            }}
            onMouseOver={(e) => (e.currentTarget.style.background = "#fef2f2")}
            onMouseOut={(e) => (e.currentTarget.style.background = "transparent")}
          >
            <span style={{ fontSize: 16 }}>⎗</span> Sign Out
          </button>
          <div style={{ padding: "8px 12px 0", fontSize: 11, color: "#9ca3af" }}>
            Customer Portal
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <main
        style={{
          flex: 1,
          padding: 40,
          overflowY: "auto",
          maxWidth: 700,
        }}
      >
        <h1 style={{ fontSize: 22, fontWeight: 600, marginBottom: 24 }}>
          New service request
        </h1>

        {/* success */}
        {success && (
          <div
            style={{
              background: "#f0fdf4",
              color: "#16a34a",
              padding: 12,
              borderRadius: 8,
              marginBottom: 16,
            }}
          >
            Request submitted successfully
          </div>
        )}

        {/* error */}
        {error && (
          <div
            style={{
              background: "#fef2f2",
              color: "#dc2626",
              padding: 12,
              borderRadius: 8,
              marginBottom: 16,
            }}
          >
            {error}
          </div>
        )}

        {/* FORM */}
        <div
          style={{
            background: "white",
            padding: 24,
            borderRadius: 12,
            border: "1px solid #e5e7eb",
            boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
          }}
        >
          {/* type + priority */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 16,
              marginBottom: 16,
            }}
          >
            <div>
              <label style={labelStyle}>Request Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                style={inputStyle}
              >
                <option value="outage">Outage</option>
                <option value="billing">Billing</option>
                <option value="start_service">Start service</option>
                <option value="stop_service">Stop service</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label style={labelStyle}>Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                style={inputStyle}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          {/* description */}
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={6}
              placeholder="Describe your issue..."
              style={{ ...inputStyle, resize: "none" }}
            />
            <div style={{ fontSize: 12, color: isValid ? "#94a3b8" : "#dc2626", marginTop: 4 }}>
              {charCount} / 2000 characters (min 10)
            </div>
          </div>

          {/* buttons */}
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 10,
              marginTop: 16,
            }}
          >
            <button
              onClick={() => setDescription("")}
              style={secondaryBtn}
            >
              Clear
            </button>

            <button
              disabled={!isValid || create.isPending}
              onClick={() =>
                create.mutate({
                  type: type as any,
                  priority: priority as any,
                  description,
                })
              }
              style={{
                ...primaryBtn,
                opacity: !isValid || create.isPending ? 0.6 : 1,
                cursor: !isValid || create.isPending ? "not-allowed" : "pointer",
              }}
            >
              {create.isPending ? "Submitting..." : "Submit request"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

const labelStyle = {
  display: "block",
  fontSize: 12,
  fontWeight: 600,
  color: "#64748b",
  marginBottom: 6,
  textTransform: "uppercase" as const,
  letterSpacing: "0.025em",
};

const inputStyle = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: 8,
  border: "1px solid #e5e7eb",
  fontSize: 14,
  background: "white",
  outline: "none",
};

const primaryBtn = {
  padding: "10px 18px",
  background: "#2563eb",
  color: "white",
  border: "none",
  borderRadius: 8,
  fontWeight: 600,
  fontSize: 14,
};

const secondaryBtn = {
  padding: "10px 18px",
  background: "white",
  border: "1px solid #e5e7eb",
  borderRadius: 8,
  fontSize: 14,
  fontWeight: 500,
  cursor: "pointer",
};

function SideLink({
  label,
  href,
  active,
  icon,
}: {
  label: string;
  href: string;
  active: boolean;
  icon: string;
}) {
  return (
    <a
      href={href}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "10px 12px",
        borderRadius: 8,
        textDecoration: "none",
        fontSize: 14,
        fontWeight: active ? 600 : 400,
        color: active ? "#2563eb" : "#374151",
        background: active ? "#eff6ff" : "transparent",
      }}
    >
      <span style={{ fontSize: 16 }}>{icon}</span> {label}
    </a>
  );
}