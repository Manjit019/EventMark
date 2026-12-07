import  { useState } from "react";
import { useUsers } from "../../hooks/useUsers";
import { useAuth } from "../../providers/AuthProvider";
import { Icon } from "@iconify/react";
import { useForm } from "react-hook-form";
import type { Role, User } from "../../types";
import { Button } from "../../components/ui/Button";
import { Header } from "../../components/layout/Header";
import { Table } from "../../components/ui/Table";
import { Badge, type BadgeVariant } from "../../components/ui/Badge";
import { Modal } from "../../components/ui/Modal";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";

export function UsersPage() {
  const { user: currentUser } = useAuth();
  const { usersQuery, createUser, updateUser, deleteUser } = useUsers();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const handleEdit = (user: User) => {
    setEditingUser(user);

    reset({
      name : user.name,
      email : user.email,
      role : user.role,
    });
    setIsModalOpen(true);
  };

  const handleClose = () => {
    setIsModalOpen(false);
    setEditingUser(null);
    reset({
      name: "",
      email: "",
      password: "",
      role: "STAFF",
    });
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const onSubmit = async (data: any) => {
    if (editingUser) {
      await updateUser.mutateAsync({ id: editingUser.id, data });
    } else {
      await createUser.mutateAsync(data);
    }
    handleClose();
  };

  const handleDelete = async () => {
    const id = deletingUser?.id;
    if (!id) return;
    setDeletingUser(null);
    await deleteUser.mutateAsync(id);
  };

  const roleColors: Record<Role, BadgeVariant> = {
    SUPER_ADMIN: "danger",
    ADMIN: "info",
    STAFF: "default",
  };

  return (
    <div className="space-y-6">
      <Header
        title="User Management"
        description="Manage team members and their access levels"
        actions={
          <Button
            onClick={() => setIsModalOpen(true)}
            icon={<Icon icon="mingcute:user-add-line" />}
          >
            Add User
          </Button>
        }
      />

      <Table<User>
        loading={usersQuery.isLoading}
        data={usersQuery.data ?? []}
        keyExtractor={(u) => u.id}
        columns={[
          {
            key: "user",
            header: "User",
            render: (u) => (
              <div>
                <div className="font-medium text-slate-900">{u.name}</div>
                <div className="text-xs text-slate-500">{u.email}</div>
              </div>
            ),
          },
          {
            key: "role",
            header: "Role",
            render: (u) => (
              <Badge variant={roleColors[u.role]}>
                {u.role.replace("_", " ")}
              </Badge>
            ),
          },
          {
            key: "actions",
            header: "",
            className: "text-right",
            render: (u) => (
              <div
                className="flex justify-end gap-2"
                onClick={(e) => e.stopPropagation()}
              >
                <button onClick={() => handleEdit(u)}>
                  <Icon icon="mingcute:edit-line" className="w-5 h-5" />
                </button>

                {u.id !== currentUser?.id && (
                  <button onClick={() => setDeletingUser(u)}>
                    <Icon
                      icon="mingcute:delete-2-line"
                      className="w-5 h-5 text-red-500"
                    />
                  </button>
                )}
              </div>
            ),
          },
        ]}
      />

      <Modal
        open={isModalOpen}
        onClose={handleClose}
        title={editingUser ? "Edit User" : "Create New User"}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Full Name"
            {...register("name", { required: "Name is required" })}
            error={errors.name?.message as string}
          />
          <Input
            label="Email Address"
            type="email"
            {...register("email", { required: "Email is required" })}
            error={errors.email?.message as string}
          />
          {!editingUser && (
            <Input
              label="Password"
              type="password"
              {...register("password", {
                required: "Password is required",
                minLength: 6,
              })}
              error={errors.password?.message as string}
            />
          )}
          <Select
            label="System Role"
            {...register("role", { required: "Role is required" })}
            error={errors.role?.message as string}
            options={[
              { label: "Staff", value: "STAFF" },
              { label: "Admin", value: "ADMIN" },
              { label: "Super Admin", value: "SUPER_ADMIN" },
            ]}
          />
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="secondary" onClick={handleClose} type="button">
              Cancel
            </Button>
            <Button
              type="submit"
              loading={createUser.isPending || updateUser.isPending}
            >
              {editingUser ? "Update User" : "Create User"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deletingUser}
        title="Delete User"
        description={`Are you sure you want to remove ${deletingUser?.name}? This action cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeletingUser(null)}
      />
    </div>
  );
}
