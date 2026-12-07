import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import { useParticipants, useDeleteParticipant } from "../../hooks/useParticipants";
import { Header } from "../../components/layout/Header";
import { Button } from "../../components/ui/Button";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { PageSpinner } from "../../components/ui/Spinner";
import type { Participant } from "../../types";
import { Table } from "../../components/ui/Table";

export function ParticipantsPage() {
  const [search, setSearch] = useState("");
  const {
    data: participants,
    isLoading,
    error,
  } = useParticipants(search || undefined);
  const deleteParticipant = useDeleteParticipant();
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState<Participant | null>(null);

  const columns = [
    {
      key: "name",
      header: "Name",
      render: (p: Participant) => (
        <div>
          <Link
            to={`/participants/${p.id}`}
            className="font-medium text-gray-900 hover:text-brand-600 transition-colors"
          >
            {p.name}
          </Link>

          <p className="text-xs text-gray-400">{p.email}</p>
        </div>
      ),
    },

    {
      key: "organization",
      header: "Organization",
      render: (p: Participant) =>
        p.organization ?? <span className="text-gray-300">—</span>,
    },

    {
      key: "phone",
      header: "Phone",
      mobileHidden: true,
      render: (p: Participant) =>
        p.phone ?? <span className="text-gray-300">—</span>,
    },

    {
      key: "events",
      header: "Events",
      render: (p: Participant) => (
        <span className="text-gray-600">{p.registrationCount ?? 0}</span>
      ),
    },

    {
      key: "actions",
      header: "",
      className: "text-right",
      mobileHidden: true,
      render: (p: Participant) => (
        <div
          className="flex items-center justify-end gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <Button
            size="sm"
            variant="ghost"
            onClick={() => navigate(`/participants/${p.id}/edit`)}
          >
            <Icon icon="mingcute:edit-2-line" className="h-3.5 w-3.5" />
          </Button>

          <Button size="sm" variant="ghost" onClick={() => setDeleting(p)}>
            <Icon
              icon="mingcute:delete-2-line"
              className="h-3.5 w-3.5 text-red-400"
            />
          </Button>
        </div>
      ),
    },
  ];

  if (isLoading) return <PageSpinner />;

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Icon icon="mingcute:warning-line" className="h-10 w-10 text-red-300" />
        <p className="mt-3 text-sm text-gray-500">
          Failed to load participants
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Header
        title="Participants"
        description={`${participants?.length ?? 0} total participants`}
        actions={
          <Button onClick={() => navigate("/participants/new")}>
            <Icon icon="mingcute:user-add-2-line" className="h-4 w-4" />
            New Participant
          </Button>
        }
      />

      <div className="flex items-center gap-3">
        <div className="relative max-w-xs w-full">
          <Icon
            icon="mingcute:search-2-line"
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, org..."
            className="w-full rounded-md border border-gray-200 bg-white pl-9 pr-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 hover:border-gray-300 transition-colors"
          />
        </div>
        {search && (
          <button
            onClick={() => setSearch("")}
            className="text-xs text-gray-400 hover:text-gray-600"
          >
            Clear
          </button>
        )}
      </div>

      {!participants?.length ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-gray-200 bg-white py-16">
          <Icon
            icon="mingcute:group-3-line"
            className="h-10 w-10 text-gray-300"
          />
          <p className="mt-3 text-sm font-medium text-gray-500">
            {search
              ? "No participants match your search"
              : "No participants yet"}
          </p>
          {!search && (
            <Button
              className="mt-5"
              size="sm"
              onClick={() => navigate("/participants/new")}
            >
              <Icon icon="mingcute:add-circle-fill" className="h-4 w-4" />
              Add Participant
            </Button>
          )}
        </div>
      ) : (
        <Table<Participant>
          columns={columns}
          data={participants}
          keyExtractor={(participant) => participant.id}
          onRowClick={(participant) =>
            navigate(`/participants/${participant.id}`)
          }
          
        />
      )}

      <ConfirmDialog
        open={!!deleting}
        title="Delete participant"
        description={`"${deleting?.name ?? ""}" will be permanently deleted along with all their registrations.`}
        loading={deleteParticipant.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={async () => {
          const id = deleting?.id;
          if (!id) return;
          setDeleting(null);
          await deleteParticipant.mutateAsync(id);
        }}
      />
    </div>
  );
}
