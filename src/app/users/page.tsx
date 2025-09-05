import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import type { AppUser } from "@/types";
import { sessionOptions } from "@/lib/session";
import ProtectedLayout from "../{protected}/layout";
import { redirect } from "next/navigation";
import UsersList from "../views/Users/UsersList";

export default async function UsersPage() {
    const session = await getIronSession<{ user?: AppUser }>(await cookies(), sessionOptions);

    if (!session.user) {
        redirect("/login");
    }

    return (
        <ProtectedLayout user={session.user}>
            <h2 className="text-xl font-bold mb-4">Users</h2>
            <UsersList user={session.user} />
        </ProtectedLayout>
    );
}