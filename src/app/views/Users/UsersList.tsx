
"use client";

import React, { FC, useEffect, useState } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import { AppUser } from "@/types";
import moment from "moment";

interface IUsersPageProps {
    user: AppUser;
}

interface INewUser {
    email: string,
    displayName: string,
    role: string
}

const UsersList: FC<IUsersPageProps> = ({ user }) => {
    const [users, setUsers] = useState<AppUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [showDialog, setShowDialog] = useState(false);
    const [newUser, setNewUser] = useState<INewUser>({
        email: "",
        displayName: "",
        role: ""
    });

    const fetchUsers = async () => {
        try {
            let res = await fetch("/api/users", {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                },
            });

            let data = await res.json();

            if (res.ok) {
                setUsers(data.users);
            } else {
                setUsers([])
            }
        } catch (error) {
            console.log({ error });

        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleAddUser = async () => {
        const res = await fetch("/api/users", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newUser),
        });

        if (res.ok) {
            fetchUsers();
            setShowDialog(false);
            setNewUser({ email: "", displayName: "", role: "" });
        } else {
            alert("Unauthorized or failed to add user");
        }
    };

    const rolesOptions: { label: string; value: string }[] = [
        { label: "Admin", value: "admin" },
        { label: "Manager", value: "manager" },
        { label: "User", value: "user" },
    ];

    return (
        <div className="p-6">
            {user?.role === "admin" && (
                <Button
                    label="Add User"
                    icon="pi pi-user-plus"
                    className="mb-4"
                    onClick={() => setShowDialog(true)}
                />
            )}

            <DataTable value={users} loading={loading} paginator rows={5} stripedRows>
                <Column field="id" header="ID" />
                <Column field="email" header="Email" />
                <Column field="displayName" header="Display Name" />
                <Column
                    field="role"
                    header="Role"
                //   body={(rowData: AppUser) => rowData.roles.join(", ")}
                />
                <Column
                    field="isActive"
                    header="Status"
                    body={(rowData) => rowData.isActive ? "Active" : "InActive"}
                />
                <Column
                    field="createdAt"
                    header="CreatedAt"
                    body={(rowData) => rowData.createdAt && moment(rowData).format("DD MMM YYYY")}
                />
            </DataTable>

            <Dialog
                header="Add New User"
                visible={showDialog}
                onHide={() => setShowDialog(false)}
            >
                <div className="flex flex-col gap-4">
                    <span className="p-float-label">
                        <InputText
                            id="email"
                            value={newUser.email}
                            onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                        />
                        <label htmlFor="email">Email</label>
                    </span>

                    <span className="p-float-label">
                        <InputText
                            id="displayName"
                            value={newUser.displayName}
                            onChange={(e) =>
                                setNewUser({ ...newUser, displayName: e.target.value })
                            }
                        />
                        <label htmlFor="displayName">Display Name</label>
                    </span>

                    <span className="p-float-label">
                        <Dropdown
                            id="role"
                            value={newUser.role}
                            options={rolesOptions}
                            onChange={(e) =>
                                setNewUser({ ...newUser, role: e.value })
                            }
                        />
                        <label htmlFor="role">Role</label>
                    </span>

                    <Button label="Save" icon="pi pi-check" onClick={handleAddUser} />
                </div>
            </Dialog>
        </div>
    );
}


export default UsersList;