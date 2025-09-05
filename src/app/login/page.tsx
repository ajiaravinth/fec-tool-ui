"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { InputText } from 'primereact/inputtext';
import { Password } from "primereact/password";
import { Button } from "primereact/button";

export default function LoginPage() {
    const router = useRouter();
    const [form, setForm] = useState({ email: "", password: "" });
    const [msg, setMsg] = useState<string>("");

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();

        console.log({len: Object.entries(form)});
        

        if (!form.email || !form.password) return;
        const res = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(form),
        });
        const data = await res.json();
        if (res.ok) {
            router.push("/"); // ✅ go to dashboard after login
        } else {
            setMsg(data?.error?.message ?? "Error");
        }
    };

    return (
        <div>
            <div className="flex h-screen items-center justify-center bg-gray-100">
                <div className="p-8 rounded-lg shadow-lg bg-white w-96 space-y-6">
                    <h2 className="text-2xl font-bold text-center">Login</h2>
                    <span className="p-float-label w-full pb-2">
                        <InputText
                            id="email"
                            name="email"
                            value={form.email}
                            onChange={(e: any) => setForm({ ...form, email: e.target.value })}
                            className="w-full"
                        />
                        <label htmlFor="username">Username</label>
                    </span>
                    <span className="p-float-label w-full">
                        <Password
                            id="password"
                            name="password"
                            value={form.password}
                            onChange={(e: any) => setForm({ ...form, password: e.target.value })}
                            feedback={false}
                            toggleMask
                            className="w-full"
                            pt={{
                                iconField: {
                                    root: {
                                        style: { width: "100%" },
                                    },
                                },
                                input: {
                                    style: { width: "100%" },
                                },
                            }}
                        />
                        <label htmlFor="password">Password</label>
                    </span>
                    <Button label="Login" icon="pi pi-sign-in" className="w-full" onClick={handleLogin} />
                    <div>{msg}</div>
                </div>
            </div>
        </div>
    );
}
