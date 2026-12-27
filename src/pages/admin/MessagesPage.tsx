import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState } from "react";
import {
  Mail,
  Trash2,
  Search,
  Calendar,
  User,
  Building,
  Briefcase,
  Eye,
  CheckCircle2,
  Archive,
} from "lucide-react";
import { toast } from "sonner";
import type { Id } from "../../convex/_generated/dataModel";

interface ContactMessageRow {
  _id: Id<"cms_contacts">;
  name: string;
  email: string;
  company?: string;
  service?: string;
  message: string;
  createdAt: string;
  phone?: string;
  inquiryType?: string;
  formKey?: string;
  status?: "new" | "reviewed" | "archived";
}

export default function MessagesPage() {
  const messages = useQuery(api.cms.listContactMessages) as ContactMessageRow[] | undefined;
  const deleteMessage = useMutation(api.cms.deleteContactMessage);
  const updateStatus = useMutation(api.cms.updateContactMessageStatus);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "new" | "reviewed" | "archived">("all");
  const [selectedMessage, setSelectedMessage] = useState<ContactMessageRow | null>(null);

  const filteredMessages = (messages || []).filter((msg) => {
    const search = searchTerm.toLowerCase();
    const matchesSearch =
      msg.name.toLowerCase().includes(search) ||
      msg.email.toLowerCase().includes(search) ||
      (msg.company && msg.company.toLowerCase().includes(search)) ||
      (msg.service && msg.service.toLowerCase().includes(search)) ||
      msg.message.toLowerCase().includes(search);
    const effectiveStatus = msg.status || "new";
    const matchesStatus = statusFilter === "all" || effectiveStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleDelete = async (id: Id<"cms_contacts">, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Delete this inquiry permanently?")) return;
    try {
      await deleteMessage({ id });
      toast.success("Inquiry deleted");
      if (selectedMessage?._id === id) setSelectedMessage(null);
    } catch {
      toast.error("Failed to delete inquiry");
    }
  };

  const handleStatusChange = async (
    id: Id<"cms_contacts">,
    status: "new" | "reviewed" | "archived",
  ) => {
    try {
      await updateStatus({ id, status });
      setSelectedMessage((prev) => (prev && prev._id === id ? { ...prev, status } : prev));
      toast.success(`Marked as ${status}`);
    } catch {
      toast.error("Could not update inquiry status");
    }
  };

  const formatDate = (isoString: string) => {
    try {
      return new Date(isoString).toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#101828]">
            Contact Inquiries & Submissions
          </h1>
          <p className="text-sm text-[#667085] mt-1">
            Review Student, College, Hackathon Cohort, and Business inquiries routed to support@aibility.co.in.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(["all", "new", "reviewed", "archived"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize border ${
                statusFilter === st
                  ? "bg-[#101828] text-white border-[#101828]"
                  : "bg-white text-[#475467] border-[#E4E8F0]"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3 bg-white rounded-xl border border-[#E4E8F0] px-4 py-2.5 max-w-md">
        <Search className="h-4 w-4 text-[#667085]" />
        <input
          type="text"
          placeholder="Search inquiries..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="text-sm w-full outline-none text-[#101828] placeholder-[#667085]"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E4E8F0] overflow-hidden flex flex-col h-[580px]">
          <div className="overflow-y-auto flex-1">
            {messages === undefined ? (
              <div className="flex items-center justify-center h-full text-sm text-[#667085]">
                Loading inquiries...
              </div>
            ) : filteredMessages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center p-8">
                <Mail className="h-8 w-8 text-[#667085]/40 mb-3" />
                <p className="text-sm text-[#667085]">No inquiries match this filter.</p>
              </div>
            ) : (
              <div className="divide-y divide-[#E4E8F0]">
                {filteredMessages.map((msg) => (
                  <div
                    key={msg._id}
                    onClick={() => setSelectedMessage(msg)}
                    className={`p-4 hover:bg-[#F8FAFC] cursor-pointer transition-colors text-left flex justify-between gap-4 ${
                      selectedMessage?._id === msg._id ? "bg-[#F5F7FA]" : ""
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm text-[#101828] truncate">
                          {msg.name}
                        </span>
                        <span className="text-xs text-[#667085]">({msg.email})</span>
                        <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-[#C99A2E]/15 text-[#101828]">
                          {msg.status || "new"}
                        </span>
                      </div>
                      {msg.service && (
                        <div className="text-xs text-[#C99A2E] font-medium">
                          {msg.service}
                        </div>
                      )}
                      <p className="text-xs text-[#667085] truncate max-w-md">
                        {msg.message}
                      </p>
                      <div className="text-[10px] text-[#667085] flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {formatDate(msg.createdAt)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleDelete(msg._id, e)}
                      className="text-red-400 hover:text-red-600 self-center p-2 rounded-full hover:bg-red-50 transition-colors"
                      title="Delete inquiry"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E4E8F0] p-6 h-[580px] flex flex-col">
          {selectedMessage ? (
            <div className="space-y-5 flex-1 flex flex-col text-left overflow-y-auto">
              <div className="flex items-center justify-between border-b border-[#E4E8F0] pb-3">
                <h2 className="text-base font-bold text-[#101828]">Inquiry Details</h2>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleStatusChange(selectedMessage._id, "reviewed")}
                    className="px-2.5 py-1 rounded text-xs font-medium bg-emerald-50 text-emerald-700 inline-flex items-center gap-1"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Reviewed
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStatusChange(selectedMessage._id, "archived")}
                    className="px-2.5 py-1 rounded text-xs font-medium bg-slate-100 text-slate-700 inline-flex items-center gap-1"
                  >
                    <Archive className="h-3.5 w-3.5" /> Archive
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <User className="h-4 w-4 text-[#667085] mt-0.5" />
                  <div>
                    <div className="text-xs text-[#667085]">From</div>
                    <div className="text-sm font-semibold text-[#101828]">
                      {selectedMessage.name}
                    </div>
                    <a
                      href={`mailto:${selectedMessage.email}`}
                      className="text-xs text-[#C99A2E] hover:underline"
                    >
                      {selectedMessage.email}
                    </a>
                  </div>
                </div>

                {selectedMessage.company && (
                  <div className="flex items-start gap-3">
                    <Building className="h-4 w-4 text-[#667085] mt-0.5" />
                    <div>
                      <div className="text-xs text-[#667085]">Organisation / College</div>
                      <div className="text-sm font-medium text-[#101828]">
                        {selectedMessage.company}
                      </div>
                    </div>
                  </div>
                )}

                {selectedMessage.service && (
                  <div className="flex items-start gap-3">
                    <Briefcase className="h-4 w-4 text-[#667085] mt-0.5" />
                    <div>
                      <div className="text-xs text-[#667085]">Track / Topic</div>
                      <div className="text-sm font-medium text-[#101828]">
                        {selectedMessage.service}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex-1 flex flex-col border-t border-[#E4E8F0] pt-4">
                <div className="text-xs text-[#667085] mb-2">Message</div>
                <div className="bg-[#F5F7FA] p-4 text-sm text-[#101828] rounded-xl overflow-y-auto flex-1 whitespace-pre-wrap leading-relaxed">
                  {selectedMessage.message}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center text-[#667085]">
              <Eye className="h-8 w-8 text-[#667085]/40 mb-2" />
              <p className="text-sm">Select an inquiry to inspect details.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
