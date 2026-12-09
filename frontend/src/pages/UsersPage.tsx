import React, { useEffect, useState } from "react";
import { KeyRound, Pencil, Plus, Shield, Trash2 } from "lucide-react";
import api from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import { useAuth } from "@/context/AuthContext";
import { PageHeader } from "@/components/PageHeader";
import { GridColumn, CommonDataGrid } from "@/components/CommonDataGrid";
import { CodePill } from "@/components/CodePill";
import { SlideOverDrawer } from "@/components/SlideOverDrawer";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { COMMON_UI } from "@/theme/tokens";

export const UsersPage: React.FC = () => {
  const toast = useToast();
  const { hasPermission } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [modules, setModules] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any | null>(null);
  const [form, setForm] = useState({
    employeeCode: "", fullName: "", email: "", phoneNumber: "", department: "Production",
    shift: "Day", role: "", password: "", isActive: true, grantedPermissions: [] as string[], revokedPermissions: [] as string[],
  });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [uRes, rRes, mRes] = await Promise.all([
        api.get("/users", { params: { limit: 100, search: search || undefined } }),
        api.get("/roles", { params: { limit: 100 } }),
        api.get("/roles/matrix"),
      ]);
      setUsers(uRes.data?.data || []);
      setRoles(rRes.data?.data || []);
      setModules(mRes.data?.data?.modules || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [search]);

  const selectedRoleObj = roles.find((r) => r._id === form.role);
  const roleInheritedPerms = new Set((selectedRoleObj?.permissions || []).map((p: any) => (typeof p === "object" ? p.name : p)));
  const isOwnerRole = selectedRoleObj?.name?.toLowerCase() === "admin/owner";

  const isEffectiveChecked = (permName: string) => {
    if (isOwnerRole) return true;
    if (form.revokedPermissions.includes(permName)) return false;
    if (form.grantedPermissions.includes(permName)) return true;
    return roleInheritedPerms.has(permName);
  };

  const toggleUserAction = (permName: string) => {
    if (isOwnerRole) return;
    const inherited = roleInheritedPerms.has(permName);
    const active = isEffectiveChecked(permName);
    if (active) {
      if (inherited) setForm((p) => ({ ...p, revokedPermissions: Array.from(new Set([...p.revokedPermissions, permName])), grantedPermissions: p.grantedPermissions.filter((x) => x !== permName) }));
      else setForm((p) => ({ ...p, grantedPermissions: p.grantedPermissions.filter((x) => x !== permName) }));
    } else {
      if (inherited) setForm((p) => ({ ...p, revokedPermissions: p.revokedPermissions.filter((x) => x !== permName) }));
      else setForm((p) => ({ ...p, grantedPermissions: Array.from(new Set([...p.grantedPermissions, permName])), revokedPermissions: p.revokedPermissions.filter((x) => x !== permName) }));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingUser) await api.put(`/users/${editingUser._id}`, form);
      else await api.post("/users", form);
      toast.success("Employee & user-wise permissions saved");
      setDrawerOpen(false);
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const ALL_ACTIONS = ["view", "create", "edit", "delete", "submit", "approve", "post", "cancel", "import", "export", "print"];

  const columns: GridColumn[] = [
    { key: "employeeCode", title: "Emp ID", width: 120, pinned: true, locked: true, render: (r) => <CodePill code={r.employeeCode} /> },
    { key: "fullName", title: "Employee", width: 220, render: (r) => <div><div className="font-bold">{r.fullName}</div><div className="text-[11px] text-[var(--text-muted)]">{r.email}</div></div> },
    { key: "role", title: "Assigned Role", width: 170, render: (r) => <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#10B981]/12 text-[#059669] dark:text-[#34D399] text-xs font-bold"><Shield size={12} /> {r.role?.name}</span> },
    { key: "department", title: "Dept / Shift", width: 160, render: (r) => `${r.department} (${r.shift})` },
    {
      key: "overrides", title: "User-Wise Overrides", width: 210,
      render: (r) => {
        const g = (r.grantedPermissions || []).length;
        const rev = (r.revokedPermissions || []).length;
        if (!g && !rev) return <span className="text-xs text-[var(--text-muted)]">Inherited from Role</span>;
        return (
          <div className="flex items-center gap-1.5 text-[11px] font-bold">
            {g > 0 && <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600">+{g} Extra</span>}
            {rev > 0 && <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-600">-{rev} Restricted</span>}
          </div>
        );
      },
    },
    {
      key: "actions", title: "Actions", width: 110, align: "right",
      render: (r) => (
        <div className="inline-flex items-center gap-1.5">
          {hasPermission("users.edit") && (
            <button type="button" onClick={() => { setEditingUser(r); setForm({ employeeCode: r.employeeCode, fullName: r.fullName, email: r.email, phoneNumber: r.phoneNumber || "", department: r.department || "Production", shift: r.shift || "Day", role: r.role?._id || "", password: "", isActive: r.isActive !== false, grantedPermissions: r.grantedPermissions || [], revokedPermissions: r.revokedPermissions || [] }); setDrawerOpen(true); }} className="p-1.5 rounded-full hover:bg-[var(--bg-subtle)] text-[#059669] cursor-pointer"><Pencil size={14} /></button>
          )}
          {hasPermission("users.delete") && <button type="button" onClick={() => setDeleteTarget(r)} className="p-1.5 rounded-full hover:bg-rose-500/10 text-rose-500 cursor-pointer"><Trash2 size={14} /></button>}
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="USER-WISE ACCESS CONTROL"
        title="Employees & User-Wise Permissions"
        description="Assign primary factory roles and customize individual user permissions (grant extra actions or restrict specific module actions)."
        actions={hasPermission("users.create") && <button type="button" onClick={() => { setEditingUser(null); setForm({ employeeCode: "", fullName: "", email: "", phoneNumber: "", department: "Production", shift: "Day", role: roles[0]?._id || "", password: "", isActive: true, grantedPermissions: [], revokedPermissions: [] }); setDrawerOpen(true); }} className={COMMON_UI.pillBtnPrimary}><Plus size={15} /> Add Employee</button>}
      />
      <CommonDataGrid gridId="hmq_users_list" columns={columns} data={users} loading={loading} searchValue={search} onSearchChange={setSearch} onRefresh={loadData} />

      <SlideOverDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title={editingUser ? `Edit Employee: ${editingUser.fullName}` : "Register Factory Employee"} widthClass="max-w-4xl">
        <form onSubmit={handleSave} className="flex flex-col gap-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className="block text-xs font-bold mb-1">Employee ID *</label><input required disabled={Boolean(editingUser)} value={form.employeeCode} onChange={(e) => setForm({ ...form, employeeCode: e.target.value })} placeholder="HMQ-102" className={COMMON_UI.inputBase} /></div>
            <div><label className="block text-xs font-bold mb-1">Full Name *</label><input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className={COMMON_UI.inputBase} /></div>
            <div><label className="block text-xs font-bold mb-1">Email *</label><input type="email" required disabled={Boolean(editingUser)} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={COMMON_UI.inputBase} /></div>
            <div><label className="block text-xs font-bold mb-1">Password</label><input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder={editingUser ? "Leave blank to keep" : "Default: Hmq@12345"} className={COMMON_UI.inputBase} /></div>
            <div>
              <label className="block text-xs font-bold mb-1">Primary Role *</label>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value, grantedPermissions: [], revokedPermissions: [] })} className={COMMON_UI.inputBase}>
                {roles.map((r) => <option key={r._id} value={r._id}>{r.name}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div><label className="block text-xs font-bold mb-1">Department</label><select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className={COMMON_UI.inputBase}><option>Production</option><option>Store & Purchase</option><option>Packing & Dispatch</option><option>Accounts</option><option>Management</option></select></div>
              <div><label className="block text-xs font-bold mb-1">Shift</label><select value={form.shift} onChange={(e) => setForm({ ...form, shift: e.target.value })} className={COMMON_UI.inputBase}><option>Day</option><option>Night</option><option>General</option></select></div>
            </div>
          </div>

          <div className="border-t border-[var(--border-color)] pt-4">
            <div className="text-xs font-extrabold flex items-center gap-1.5 mb-2"><KeyRound size={14} className="text-[#10B981]" /><span>User-Wise Module Permission Overrides</span></div>
            <div className="overflow-x-auto rounded-2xl border border-[var(--border-color)] max-h-80">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="sticky top-0 bg-[var(--grid-header)] text-[#065F46] dark:text-[#A7F3D0]">
                  <tr>
                    <th className="p-2.5 font-bold">Module</th>
                    {ALL_ACTIONS.map((a) => <th key={a} className="p-2 text-center font-bold uppercase text-[10px]">{a}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-color)]">
                  {modules.map((mod: any) => (
                    <tr key={mod.key} className="hover:bg-[var(--bg-subtle)]/50">
                      <td className="p-2.5 font-semibold whitespace-nowrap">{mod.label}</td>
                      {ALL_ACTIONS.map((act) => {
                        const supported = mod.actions.includes(act);
                        const permName = `${mod.key}.${act}`;
                        const checked = supported ? isEffectiveChecked(permName) : false;
                        const isOverridden = form.grantedPermissions.includes(permName) || form.revokedPermissions.includes(permName);
                        return (
                          <td key={act} className={`p-2 text-center ${isOverridden ? "bg-amber-500/10" : ""}`}>
                            {supported ? <input type="checkbox" checked={checked} disabled={isOwnerRole} onChange={() => toggleUserAction(permName)} className="accent-[#10B981] w-3.5 h-3.5 rounded cursor-pointer" /> : <span className="opacity-30">—</span>}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border-color)]">
            <button type="button" onClick={() => setDrawerOpen(false)} className={COMMON_UI.pillBtnGhost}>Cancel</button>
            <button type="submit" disabled={saving} className={COMMON_UI.pillBtnPrimary}>{saving ? "Saving..." : "Save Employee Access"}</button>
          </div>
        </form>
      </SlideOverDrawer>

      <ConfirmDialog open={Boolean(deleteTarget)} title="Remove Employee" message={`Deactivate ${deleteTarget?.fullName}?`} onCancel={() => setDeleteTarget(null)} onConfirm={async () => { await api.delete(`/users/${deleteTarget._id}`); toast.success("Removed"); setDeleteTarget(null); loadData(); }} />
    </div>
  );
};
