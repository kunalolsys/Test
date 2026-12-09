import React, { useEffect, useState } from "react";
import { CheckSquare, Pencil, Plus, ShieldCheck, Trash2 } from "lucide-react";
import api from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import { useAuth } from "@/context/AuthContext";
import { PageHeader } from "@/components/PageHeader";
import { GridColumn, CommonDataGrid } from "@/components/CommonDataGrid";
import { SlideOverDrawer } from "@/components/SlideOverDrawer";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { COMMON_UI } from "@/theme/tokens";

export const RolesPage: React.FC = () => {
  const toast = useToast();
  const { hasPermission } = useAuth();
  const [roles, setRoles] = useState<any[]>([]);
  const [modules, setModules] = useState<any[]>([]);
  const [permMap, setPermMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<any | null>(null);
  const [roleName, setRoleName] = useState("");
  const [selectedPermIds, setSelectedPermIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [rRes, mRes] = await Promise.all([
        api.get("/roles", { params: { limit: 100, search: search || undefined } }),
        api.get("/roles/matrix"),
      ]);
      setRoles(rRes.data?.data || []);
      setModules(mRes.data?.data?.modules || []);
      const map: Record<string, string> = {};
      (mRes.data?.data?.permissions || []).forEach((p: any) => { map[p.name] = p._id; });
      setPermMap(map);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, [search]);

  const togglePerm = (permId?: string) => {
    if (!permId) return;
    setSelectedPermIds((prev) => (prev.includes(permId) ? prev.filter((id) => id !== permId) : [...prev, permId]));
  };

  const toggleModuleRow = (mod: any) => {
    const rowIds = mod.actions.map((act: string) => permMap[`${mod.key}.${act}`]).filter(Boolean);
    const allChecked = rowIds.every((id: string) => selectedPermIds.includes(id));
    setSelectedPermIds((prev) => (allChecked ? prev.filter((id) => !rowIds.includes(id)) : Array.from(new Set([...prev, ...rowIds]))));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleName.trim()) return toast.error("Role name is required");
    setSaving(true);
    try {
      if (editingRole) await api.put(`/roles/${editingRole._id}`, { name: roleName, permissions: selectedPermIds });
      else await api.post("/roles", { name: roleName, permissions: selectedPermIds });
      toast.success("Role matrix saved");
      setDrawerOpen(false);
      fetchAll();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const ALL_ACTIONS = ["view", "create", "edit", "delete", "submit", "approve", "post", "cancel", "import", "export", "print"];

  const columns: GridColumn[] = [
    { key: "srNo", title: "Sr.", width: 70, pinned: true, locked: true },
    { key: "name", title: "Role Name", width: 220, render: (row) => <div className="flex items-center gap-2 font-bold"><ShieldCheck size={15} className="text-[#10B981]" /><span>{row.name}</span></div> },
    {
      key: "permissions", title: "Module Permissions Granted", width: 420,
      render: (row) => row.name.toLowerCase() === "admin/owner"
        ? <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-600 text-xs font-bold">Full Unrestricted Access (*)</span>
        : <span className="text-xs font-semibold text-[var(--text-secondary)]">{(row.permissions || []).length} granular actions active</span>
    },
    {
      key: "actions", title: "Actions", width: 120, align: "right",
      render: (row) => (
        <div className="inline-flex items-center gap-1.5">
          {hasPermission("roles.edit") && (
            <button type="button" onClick={() => { setEditingRole(row); setRoleName(row.name); setSelectedPermIds((row.permissions || []).map((p: any) => p._id || p)); setDrawerOpen(true); }} className="p-1.5 rounded-full hover:bg-[var(--bg-subtle)] text-[#059669] cursor-pointer"><Pencil size={14} /></button>
          )}
          {hasPermission("roles.delete") && row.name.toLowerCase() !== "admin/owner" && (
            <button type="button" onClick={() => setDeleteTarget(row)} className="p-1.5 rounded-full hover:bg-rose-500/10 text-rose-500 cursor-pointer"><Trash2 size={14} /></button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="RBAC & MODULE MATRIX"
        title="Roles & Module Action Matrix"
        description="Configure module-wise View, Create, Edit, Delete, Submit, Approve, Post, Import, and Export permissions per role."
        actions={hasPermission("roles.create") && <button type="button" onClick={() => { setEditingRole(null); setRoleName(""); setSelectedPermIds([]); setDrawerOpen(true); }} className={COMMON_UI.pillBtnPrimary}><Plus size={15} /> Create Role</button>}
      />
      <CommonDataGrid gridId="hmq_roles_matrix" columns={columns} data={roles} loading={loading} searchValue={search} onSearchChange={setSearch} onRefresh={fetchAll} />

      <SlideOverDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title={editingRole ? `Edit Matrix: ${editingRole.name}` : "Create New Role"} widthClass="max-w-4xl">
        <form onSubmit={handleSave} className="flex flex-col gap-5">
          <div>
            <label className="block text-xs font-bold mb-1.5">Role Name *</label>
            <input type="text" value={roleName} onChange={(e) => setRoleName(e.target.value)} className={COMMON_UI.inputBase} />
          </div>
          <div className="overflow-x-auto rounded-2xl border border-[var(--border-color)]">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[var(--grid-header)] text-[#065F46] dark:text-[#A7F3D0]">
                <tr>
                  <th className="p-3 font-bold">Module (Click row to toggle all)</th>
                  {ALL_ACTIONS.map((a) => <th key={a} className="p-2.5 text-center font-bold uppercase text-[10px]">{a}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)]">
                {modules.map((mod: any) => (
                  <tr key={mod.key} className="hover:bg-[var(--bg-subtle)]/50">
                    <td className="p-3 font-bold whitespace-nowrap">
                      <button type="button" onClick={() => toggleModuleRow(mod)} className="inline-flex items-center gap-1.5 hover:text-[#10B981] cursor-pointer">
                        <CheckSquare size={13} className="text-[#10B981]" /><span>{mod.label}</span>
                      </button>
                    </td>
                    {ALL_ACTIONS.map((act) => {
                      const supported = mod.actions.includes(act);
                      const permId = permMap[`${mod.key}.${act}`];
                      return (
                        <td key={act} className="p-2.5 text-center">
                          {supported && permId ? (
                            <input type="checkbox" checked={selectedPermIds.includes(permId)} onChange={() => togglePerm(permId)} className="accent-[#10B981] w-3.5 h-3.5 rounded cursor-pointer" />
                          ) : <span className="opacity-30">—</span>}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border-color)]">
            <button type="button" onClick={() => setDrawerOpen(false)} className={COMMON_UI.pillBtnGhost}>Cancel</button>
            <button type="submit" disabled={saving} className={COMMON_UI.pillBtnPrimary}>{saving ? "Saving..." : "Save Role Matrix"}</button>
          </div>
        </form>
      </SlideOverDrawer>

      <ConfirmDialog open={Boolean(deleteTarget)} title="Delete Role" message={`Delete role "${deleteTarget?.name}"?`} onCancel={() => setDeleteTarget(null)} onConfirm={async () => { await api.delete(`/roles/${deleteTarget._id}`); toast.success("Deleted"); setDeleteTarget(null); fetchAll(); }} />
    </div>
  );
};
