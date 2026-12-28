"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AdminButton,
  AdminInput,
  AdminSelect,
  EmptyState,
  StatusBadge,
  TableSkeleton,
} from "@/components/admin/ui/AdminPrimitives";
import { useToast } from "@/components/admin/ui/ToastProvider";
import { USER_ROLES, USER_STATUSES, type UserRole, type UserStatus } from "@/types/backend";

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
}

export function UsersClient({
  currentUserId,
  currentUserRole,
}: {
  currentUserId: string;
  currentUserRole: UserRole;
}) {
  const { pushToast } = useToast();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("JOURNALIST");
  const [creating, setCreating] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/users");
      const payload = await res.json();
      if (!res.ok) {
        pushToast("error", payload?.error?.message || "Failed to load users.");
        return;
      }
      setUsers(payload.data ?? []);
    } catch {
      pushToast("error", "Unable to reach /api/users.");
    } finally {
      setLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    const id = setTimeout(() => {
      void loadUsers();
    }, 0);
    return () => clearTimeout(id);
  }, [loadUsers]);

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });
      const payload = await res.json();
      if (!res.ok) {
        pushToast("error", payload?.error?.message || "Failed to create user.");
        return;
      }
      pushToast("success", "User account created.");
      setName("");
      setEmail("");
      setPassword("");
      loadUsers();
    } catch {
      pushToast("error", "Network error.");
    } finally {
      setCreating(false);
    }
  }

  async function handleUpdateUser(
    id: string,
    patch: { role?: UserRole; status?: UserStatus },
  ) {
    try {
      const res = await fetch(`/api/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const payload = await res.json();
      if (!res.ok) {
        pushToast("error", payload?.error?.message || "Update rejected.");
        return;
      }
      pushToast("success", "User updated.");
      loadUsers();
    } catch {
      pushToast("error", "Network error.");
    }
  }

  const assignableRoles = USER_ROLES.filter(
    (r) => currentUserRole === "SUPER_ADMIN" || r !== "SUPER_ADMIN",
  );

  const filtered = users.filter((u) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    const matchesRole = !roleFilter || u.role === roleFilter;
    const matchesStatus = !statusFilter || u.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <form
        onSubmit={handleCreateUser}
        className="space-y-4 border border-border bg-bg p-5 lg:col-span-4"
      >
        <h2 className="border-b border-border pb-3 font-serif text-lg font-bold text-ink">
          Create Staff Account
        </h2>

        <div>
          <label className="mb-1 block text-xs font-bold uppercase">Full Name</label>
          <AdminInput
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase">Email</label>
          <AdminInput
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase">
            Initial Password (min 10 chars)
          </label>
          <AdminInput
            type="password"
            required
            minLength={10}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase">Role</label>
          <AdminSelect
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
          >
            {assignableRoles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </AdminSelect>
        </div>

        <AdminButton type="submit" disabled={creating} className="w-full">
          {creating ? "Creating..." : "Create User"}
        </AdminButton>
      </form>

      <div className="space-y-4 lg:col-span-8">
        <div className="grid grid-cols-1 gap-3 border border-border bg-bg p-4 sm:grid-cols-3">
          <AdminInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email..."
          />
          <AdminSelect
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="">All Roles</option>
            {USER_ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </AdminSelect>
          <AdminSelect
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            {USER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </AdminSelect>
        </div>

        {loading ? (
          <TableSkeleton rows={5} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No matching users"
            description="Adjust filters or create a new staff account."
          />
        ) : (
          <div className="border border-border bg-bg p-4">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-[11px] font-bold tracking-wider text-ink-muted uppercase">
                    <th className="py-2 pr-3">User</th>
                    <th className="py-2 pr-3">Role</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((u) => {
                    const isSelf = u.id === currentUserId;
                    const lockedSuperAdmin =
                      u.role === "SUPER_ADMIN" && currentUserRole !== "SUPER_ADMIN";

                    return (
                      <tr key={u.id}>
                        <td className="py-3 pr-3">
                          <p className="font-semibold text-ink">{u.name}</p>
                          <p className="text-[11px] text-ink-muted">{u.email}</p>
                        </td>
                        <td className="py-3 pr-3">
                          <AdminSelect
                            aria-label={`Role for ${u.name}`}
                            value={u.role}
                            disabled={isSelf || lockedSuperAdmin}
                            onChange={(e) =>
                              handleUpdateUser(u.id, {
                                role: e.target.value as UserRole,
                              })
                            }
                            className="h-8 text-xs"
                          >
                            {assignableRoles.map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </AdminSelect>
                        </td>
                        <td className="py-3 pr-3">
                          <StatusBadge value={u.status} />
                        </td>
                        <td className="py-3 text-right">
                          <AdminButton
                            type="button"
                            variant="secondary"
                            size="sm"
                            disabled={isSelf || lockedSuperAdmin}
                            onClick={() =>
                              handleUpdateUser(u.id, {
                                status: u.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE",
                              })
                            }
                          >
                            {u.status === "ACTIVE" ? "Suspend" : "Activate"}
                          </AdminButton>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
