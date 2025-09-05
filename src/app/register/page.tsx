"use client";
import { useState } from "react";

export default function RegisterPage() {
  const [form, setForm] = useState({ email: "", password: "", displayName: "" });
  const [msg, setMsg] = useState<string>("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setMsg(res.ok ? "Registered & logged in!" : data.error ?? "Error");
  };

  return (
    <form onSubmit={submit} className="p-6 space-y-3">
      <input className="border p-2 w-80" placeholder="Email" value={form.email}
        onChange={e=>setForm({...form,email:e.target.value})}/>
      <input className="border p-2 w-80" placeholder="Display name" value={form.displayName}
        onChange={e=>setForm({...form,displayName:e.target.value})}/>
      <input className="border p-2 w-80" type="password" placeholder="Password (min 8)"
        value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/>
      <button className="border px-4 py-2">Register</button>
      <div>{msg}</div>
    </form>
  );
}
