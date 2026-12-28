"use client";

import { useState } from "react";
import { AdminButton, AdminInput, StatusBadge } from "@/components/admin/ui/AdminPrimitives";
import { useToast } from "@/components/admin/ui/ToastProvider";
import type { AuthUser } from "@/types/backend";

export function ProfileForm({ user }: { user: AuthUser }) {
  const { pushToast } = useToast();
  const [name, setName] = useState(user.name);
  const [avatar, setAvatar] = useState(user.avatar ?? "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);

    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          avatar,
          ...(newPassword ? { currentPassword, newPassword } : {}),
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        pushToast("error", payload?.error?.message || "Failed to update profile.");
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      pushToast("success", "Profile updated successfully.");
    } catch {
      pushToast("error", "Network error while updating profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl space-y-6 border border-border bg-bg p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
        <div>
          <h2 className="font-serif text-xl font-bold text-ink">{user.name}</h2>
          <p className="text-xs text-ink-muted">{user.email}</p>
        </div>
        <StatusBadge value={user.role} />
      </div>

      <div className="space-y-4">
        <div>
          <label
            htmlFor="profile-name"
            className="mb-1.5 block text-xs font-bold tracking-wider text-ink uppercase"
          >
            Full Name
          </label>
          <AdminInput
            id="profile-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div>
          <label
            htmlFor="profile-avatar"
            className="mb-1.5 block text-xs font-bold tracking-wider text-ink uppercase"
          >
            Avatar URL
          </label>
          <AdminInput
            id="profile-avatar"
            type="url"
            value={avatar}
            onChange={(e) => setAvatar(e.target.value)}
            placeholder="https://..."
          />
        </div>

        <div className="border-t border-border pt-4">
          <h3 className="text-xs font-bold tracking-wider text-ink uppercase">
            Change Password (Optional)
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="current-password"
                className="mb-1 block text-xs text-ink-secondary"
              >
                Current Password
              </label>
              <AdminInput
                id="current-password"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>
            <div>
              <label
                htmlFor="new-password"
                className="mb-1 block text-xs text-ink-secondary"
              >
                New Password (min 10 chars)
              </label>
              <AdminInput
                id="new-password"
                type="password"
                minLength={10}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end border-t border-border pt-4">
        <AdminButton type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save Profile"}
        </AdminButton>
      </div>
    </form>
  );
}
