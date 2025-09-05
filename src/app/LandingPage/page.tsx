// import { cookies } from "next/headers";
// import { getIronSession } from "iron-session";
// import { type AppSession } from "@/lib/session";
// import { redirect } from "next/navigation";

// const sessionOptions = {
//     password: process.env.SESSION_PASSWORD!,
//     cookieName: process.env.SESSION_COOKIE_NAME!,
//     cookieOptions: { secure: process.env.SESSION_COOKIE_SECURE === "true" },
// };

// export default async function Dashboard() {
//     // @ts-ignore
//     const session = await getIronSession<AppSession>(cookies(), sessionOptions);
//     const user = session.user;

//     if (!user) {
//         redirect("/login");
//     }

//     // const handleLogout = () => {

//     // }

//     return (
//         <div className="p-6 space-y-2">
//             <h2 className="text-xl font-semibold">Welcome, {user.displayName ?? user.email}</h2>
//             <div>Roles: {user.roles.join(", ") || "none"}</div>
//             <form action="/api/auth/logout" method="post">
//                 <button className="border px-3 py-1" formMethod="POST">Logout</button>
//             </form>
//         </div>
//     );
// }

"use client";

import { useRouter } from "next/navigation";
import { FC, useRef, useState } from "react";
import { Menubar } from "primereact/menubar";
import { PanelMenu } from "primereact/panelmenu";
import { Button } from "primereact/button";
import { OverlayPanel } from "primereact/overlaypanel";
import DocumentTable from "../views/ReactGrid/DocumentTable";
import { AppUser } from "@/types";

interface ILandingPageProps {
    user: AppUser;
}

const LandingPage: FC<ILandingPageProps> = ({ user }) => {
    const router = useRouter();
    const op = useRef<OverlayPanel>(null);

    const [collapsed, setCollapsed] = useState(false);

    // 🔹 Header menu items
    // const headerItems = [
    //     {
    //         label: "Profile",
    //         icon: "pi pi-user",
    //         command: () => router.push("/profile"),
    //     },
    //     {
    //         label: "Logout",
    //         icon: "pi pi-sign-out",
    //         command: async () => {
    //             await fetch("/api/logout", { method: "POST" });
    //             router.push("/login");
    //         },
    //     },
    // ];
    const commonMenus = [
        { label: 'Reports', icon: 'pi pi-chart-line', command: () => router.push("/") },
    ];

    const adminMenus = [
        {
            label: 'Users',
            icon: 'pi pi-users',
            items: [
                { label: 'List', icon: 'pi pi-list', command: () => router.push("/users") }
            ],
            command: () => {}
        },
        { label: 'Roles', icon: 'pi pi-id-card', command: () => console.log("Go Roles") },
    ]

    let model = [...commonMenus];

    if (user.role === 'admin' || user.role === 'user') model = [...model, ...adminMenus];

    const rightMenuItems = (
        <div className="flex items-center gap-4">
            <Button
                icon="pi pi-user"
                className="p-button-rounded"
                aria-label="Profile"
                onClick={(e) => op.current?.toggle(e)}
            />
            <OverlayPanel ref={op} dismissable className="w-64 p-3">
                <h3 className="font-semibold text-lg mb-2">Profile</h3>
                <p><strong>Name:</strong> {user.name}</p>
                <p><strong>Email:</strong> {user.email}</p>
                <p><strong>Role:</strong> {user.role}</p>
            </OverlayPanel>
            <Button
                label="Logout"
                icon="pi pi-sign-out"
                className="p-button-text"
                onClick={async () => {
                    await fetch("/api/auth/logout", { method: "POST" });
                    router.push("/login");
                }}
            />
            {/* collapsed side menu */}
            {/* <Button
                icon={collapsed ? "pi pi-bars" : "pi pi-times"}
                className="p-button-text"
                onClick={() => setCollapsed(!collapsed)}
            /> */}
        </div>
    );

    return (
        <div className="h-screen">
            <Menubar
                // model={mainMenuItems}
                className="fixed top-0 left-0 right-0 z-50 border-0 shadow-md h-18"
                start={<h1 className="text-xl font-semibold px-8 text-green-700">FEC</h1>}
                end={rightMenuItems}
            />
            <aside className="fixed top-18 left-0 bottom-0 w-64 bg-gray-100 border-r border-gray-300 overflow-y-auto z-40">
                {!collapsed && (
                    <div className="p-3">
                        <h3 className="mb-3 font-bold text-blue-700">Navigation</h3>
                        <PanelMenu model={model} className="w-full rounded-md" />
                    </div>
                )}
            </aside>
            <main className="pt-18 pl-64 h-screen overflow-hidden">
                <div className="sticky top-0 z-30 bg-gray-50 p-4 border-b border-b-gray-300 shadow-sm">
                    <h2 className="text-xl font-bold">Report</h2>
                </div>

                <div className="h-full overflow-auto p-6 bg-gray-50">
                    <div className="space-y-4">
                        <DocumentTable />
                    </div>
                </div>
            </main>
        </div>
    );
}


export default LandingPage;
