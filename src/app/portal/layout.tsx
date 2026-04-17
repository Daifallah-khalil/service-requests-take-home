import { auth } from "~/server/auth";
import { redirect } from "next/navigation";
//import Sidebar from "~/components/Sidebar";

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session) redirect("/login");
  if (session.user.role !== "customer") redirect("/admin/requests");

  return (
    <div className="flex min-h-screen">
     
      <main className="ml-56 flex-1 p-8">{children}</main>
    </div>
  );
}