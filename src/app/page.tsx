
import { AppSession, sessionOptions } from "@/lib/session";
import { IronSession } from "iron-session";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AppUser } from "@/types/user";
import ProtectedLayout from "./{protected}/layout";
import DocumentTable from "./views/ReactGrid/DocumentTable";

export default async function Home() {
  const cookieStore = await cookies();
  const session: IronSession<AppSession> = await getIronSession(cookieStore, sessionOptions);

  const user: AppUser | null = session.user || null;

  if (!user) {
    redirect("/login");
  }

  return (
    <ProtectedLayout user={user}>
      <h2 className="text-xl font-bold mb-4">Reports</h2>
      <DocumentTable user={user} />
    </ProtectedLayout>
  );
}
