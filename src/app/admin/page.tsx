import { auth } from "~/server/auth";
import { redirect } from "next/navigation";

export default async function AdminPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "admin") redirect("/portal");

  // Just redirect to the requests queue directly
  redirect("/admin/requests");
}