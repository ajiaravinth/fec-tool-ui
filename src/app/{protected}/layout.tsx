// src/app/(protected)/layout.tsx
"use client";

import { FC, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Menubar } from "primereact/menubar";
import { PanelMenu } from "primereact/panelmenu";
import { Button } from "primereact/button";
import { OverlayPanel } from "primereact/overlaypanel";
import type { AppUser } from "@/types"; // your shared user type

interface ProtectedLayoutProps {
    children: React.ReactNode;
    user: AppUser;
}

interface IMenusModel {
    label: string;
    icon: string;
    command?: () => void;
    items?: IMenusModel[];
}

const ProtectedLayout: FC<ProtectedLayoutProps> = ({ children, user }) => {
    const router = useRouter();
    const op = useRef<OverlayPanel>(null);
    const [collapsed, setCollapsed] = useState(false);

    const commonMenus = [
        { label: "Reports", icon: "pi pi-chart-line", command: () => router.push("/") },
    ];

    const adminMenus = [
        {
            label: "Users",
            icon: "pi pi-users",
            command: () => router.push("/users")
        },
        {
            label: "Roles",
            icon: "pi pi-id-card",
            command: () => router.push("/roles")
        },
    ];

    let model: IMenusModel[] = [...commonMenus];
    if (user.role === "admin") model = [...model, ...adminMenus];

    const rightMenuItems = (
        <div className="flex items-center gap-4">
            <Button
                icon="pi pi-user"
                className="p-button-rounded"
                onClick={(e) => op.current?.toggle(e)}
            />
            <OverlayPanel ref={op} dismissable className="w-64 p-3">
                <h3 className="font-semibold text-lg mb-2">Profile</h3>
                <p><strong>Name:</strong> {user.displayName}</p>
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
        </div>
    );

    return (
        <div className="h-screen">
            {/* Top Menubar */}
            <Menubar
                className="fixed top-0 left-0 right-0 z-50 border-0 shadow-md h-18"
                start={<h1 className="text-xl font-semibold px-8 text-green-700">FEC</h1>}
                end={rightMenuItems}
            />

           

            {/* Main Content */}
            <main className="pt-18 pl-6 h-screen overflow-hidden bg-gray-50">
                <div className="h-full overflow-auto px-6 mt-6 bg-gray-50">
                    {children}
                </div>
            </main>
        </div>
        // <div className="h-screen">
        //     {/* Top Menubar */}
        //     <Menubar
        //         className="fixed top-0 left-0 right-0 z-50 border-0 shadow-md h-18"
        //         start={<h1 className="text-xl font-semibold px-8 text-green-700">FEC</h1>}
        //         end={rightMenuItems}
        //     />

        //     {/* Sidebar */}
        //     <aside className="fixed top-18 left-0 bottom-0 w-64 bg-gray-100 border-r border-gray-300 overflow-y-auto z-40">
        //         {!collapsed && (
        //             <div className="p-3">
        //                 <h3 className="mb-3 font-bold text-blue-700">Navigation</h3>
        //                 <PanelMenu model={model} className="w-full rounded-md" />
        //             </div>
        //         )}
        //     </aside>

        //     {/* Main Content */}
        //     <main className="pt-18 pl-64 h-screen overflow-hidden bg-gray-50">
        //         <div className="h-full overflow-auto px-6 mt-6 bg-gray-50">
        //             {children}
        //         </div>
        //     </main>
        // </div>
    );
};

export default ProtectedLayout;
