import { useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Eye,
  FileText,
  IdCard,
  Mail,
  Phone,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
import { useNavigate, useParams } from "react-router";

import { Button } from "@/components/button";
import Text from "@/components/text";
import { Card } from "@/components/ui/card";
import { useGetMembers } from "@/hook/members";
import type { MemberDisplay } from "@/schema/members";

type DocumentKey = "citizenshipFront" | "citizenshipBack" | "birthCertificate";
type MemberDocument = { title: string; optional?: boolean; url: string | null; isPdf: boolean };

const documentTitles: Record<DocumentKey, string> = {
  citizenshipFront: "Citizenship Card (Front)",
  citizenshipBack: "Citizenship Card (Back)",
  birthCertificate: "Date of Birth Document",
};

function formatDate(value: string) {
  const date = new Date(value.includes("-") ? `${value}T00:00:00` : value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });
}

function isPdfUrl(url?: string | null) {
  return url?.toLowerCase().split("?")[0]?.endsWith(".pdf") ?? false;
}

function resolveMemberAssetUrl(url?: string | null) {
  if (!url) return null;

  try {
    const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
    const apiOrigin = new URL(apiUrl, window.location.origin).origin;
    return new URL(url, apiOrigin).toString();
  } catch {
    return url;
  }
}

function MemberDetailPage() {
  const { memberId } = useParams();
  const navigate = useNavigate();
  const {
    data: paginatedMembers,
    isLoading,
    isError,
    error: queryError,
    refetch,
  } = useGetMembers(1, 1000);
  const memberRecords = paginatedMembers?.data ?? [];
  const memberRecord = memberRecords.find(
    (item) => String(item.id) === memberId,
  );
  const member: MemberDisplay | undefined = memberRecord
    ? {
        ...memberRecord,
        id: String(memberRecord.id),
        dob: memberRecord.dob.slice(0, 10),
        joined: memberRecord.join_date.slice(0, 10),
        status: "Active",
      }
    : undefined;
  const [previewDocument, setPreviewDocument] = useState<MemberDocument | null>(null);

  if (isLoading) {
    return (
      <section className="space-y-5" aria-label="Loading member details">
        <Button type="button" variant="outline" onClick={() => navigate("/members")} className="gap-2">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Members
        </Button>
        <Card className="p-8 text-center">
          <Text className="text-slate-500">Loading member details...</Text>
        </Card>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="space-y-5" aria-label="Unable to load member details">
        <Button type="button" variant="outline" onClick={() => navigate("/members")} className="gap-2">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Members
        </Button>
        <Card className="space-y-3 p-8 text-center">
          <Text className="text-red-600">{queryError.message || "Unable to load member details."}</Text>
          <Button type="button" variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </Card>
      </section>
    );
  }

  if (!member) {
    return (
      <section className="space-y-5" aria-label="Member not found">
        <Button
          type="button"
          variant="outline"
          onClick={() => navigate("/members")}
          className="gap-2"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Members
        </Button>
        <Card className="p-8 text-center">
          <Text as="h2" size="xl" weight="semibold" className="text-heading">
            Member not found
          </Text>
          <Text className="mt-2 text-slate-500">
            This member record may have been removed or the link is invalid.
          </Text>
        </Card>
      </section>
    );
  }

  const visibleMember = member;
  const initials = visibleMember.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const details = [
    { label: "Member ID", value: visibleMember.id, icon: UserRound },
    { label: "Email Address", value: visibleMember.email, icon: Mail },
    {
      label: "Date of Birth",
      value: formatDate(visibleMember.dob),
      icon: CalendarDays,
    },
    { label: "Phone Number", value: visibleMember.phone, icon: Phone },
    { label: "Group", value: visibleMember.group, icon: UsersRound },
    {
      label: "Citizenship Number",
      value: visibleMember.citizenshipNumber || "Not provided",
      icon: IdCard,
    },
  ];

  const memberPhoto = resolveMemberAssetUrl(
    visibleMember.photo_url ?? visibleMember.photoUrl,
  );
  const documents: Record<DocumentKey, MemberDocument> = {
    citizenshipFront: {
      title: documentTitles.citizenshipFront,
      url: resolveMemberAssetUrl(member.citizenship_front_url),
      isPdf: isPdfUrl(member.citizenship_front_url),
    },
    citizenshipBack: {
      title: documentTitles.citizenshipBack,
      url: resolveMemberAssetUrl(member.citizenship_back_url),
      isPdf: isPdfUrl(member.citizenship_back_url),
    },
    birthCertificate: {
      title: documentTitles.birthCertificate,
      optional: true,
      url: resolveMemberAssetUrl(member.dob_url),
      isPdf: isPdfUrl(member.dob_url),
    },
  };

  return (
    <section className="space-y-4 text-left" aria-label={`${visibleMember.name} member details`}>
      <div className="flex items-center justify-between gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => navigate("/members")}
          className="gap-2 rounded-xl border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50"
        >
          <ArrowLeft size={17} aria-hidden="true" />
          Back
        </Button>
      </div>

      <div className="flex items-center gap-6 px-4 pb-1 sm:px-6">
        <div className="relative grid size-28 shrink-0 place-items-center overflow-hidden rounded-full bg-emerald-600 text-4xl font-semibold text-white shadow-md sm:size-32">
          {memberPhoto ? (
            <img
              src={memberPhoto}
              alt={`${visibleMember.name} profile`}
              className="size-full object-cover"
            />
          ) : (
            initials
          )}
        </div>
        <div className="min-w-0">
          <Text as="h1" size="3xl" weight="bold" className="truncate text-slate-900">
            {visibleMember.name}
          </Text>
        </div>
      </div>

      <Card className="rounded-2xl border border-slate-200 bg-white !p-0 shadow-sm !ring-0">
        <div className="flex items-center justify-between gap-4 px-5 pt-4 sm:px-6">
          <div className="flex items-center gap-3">
            <UserRound
              className="text-emerald-600"
              size={22}
              fill="currentColor"
              aria-hidden="true"
            />
            <Text as="h2" size="lg" weight="bold" className="text-slate-900">
              Member Information
            </Text>
          </div>
        </div>
        <div className="grid gap-x-8 px-5 pb-4 pt-2 sm:grid-cols-2 sm:px-6">
          {details.map(({ label, value, icon: Icon }) => (
            <div key={label} className="border-b border-slate-100 py-3 last:border-0">
              <Text size="sm" className="mb-1 text-slate-500">
                {label}
              </Text>
              <div className="flex items-center gap-3 text-slate-800">
                <Icon size={17} className="shrink-0 text-emerald-600" aria-hidden="true" />
                <Text weight="medium" className="break-all text-slate-900">
                  {value}
                </Text>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="rounded-2xl border border-slate-200 bg-white !p-0 shadow-sm !ring-0">
        <div className="flex items-center gap-3 px-5 pt-4 sm:px-6">
          <FileText className="text-emerald-600" size={22} fill="currentColor" aria-hidden="true" />
          <Text as="h2" size="lg" weight="bold" className="text-slate-900">
            Personal Documents
          </Text>
        </div>
        <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-3">
          {(Object.keys(documentTitles) as DocumentKey[]).map((key) => {
            const document = documents[key];
            return (
              <div
                key={key}
                className="min-w-0 rounded-xl border border-slate-200 bg-slate-50/80 p-3"
              >
                <Text as="h3" size="sm" weight="semibold" className="mb-2 text-slate-800">
                  {document.title}
                  {document.optional ? " (Optional)" : ""}
                </Text>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => document.url && setPreviewDocument(document)}
                  disabled={!document.url}
                  className="!grid h-28 w-full place-items-center overflow-hidden !rounded-lg !border !border-slate-100 !bg-white !p-0 text-emerald-700 hover:!bg-slate-50 focus-visible:!ring-2 focus-visible:!ring-emerald-500"
                  aria-label={
                    document.url ? `Preview ${document.title}` : `${document.title} not uploaded`
                  }
                >
                  {document.url ? (
                    document.isPdf ? (
                      <span className="flex flex-col items-center gap-2 text-sm font-medium">
                        <FileText size={30} />
                        PDF document uploaded
                      </span>
                    ) : (
                      <img
                        src={document.url}
                        alt={document.title}
                        className="size-full object-contain"
                      />
                    )
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_25%_30%,#e0f2fe,transparent_35%),radial-gradient(circle_at_75%_70%,#d1fae5,transparent_40%),linear-gradient(135deg,#f8fafc,#e2e8f0)] text-center text-slate-400">
                      <div>
                        <IdCard className="mx-auto mb-1 text-emerald-600/70" size={30} />
                        <span className="text-xs">No document uploaded</span>
                      </div>
                    </div>
                  )}
                </Button>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-1">
                  {document.url ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setPreviewDocument(document)}
                      className="h-8 gap-1.5 rounded-lg border-slate-200 px-2.5 py-1 text-xs text-slate-700"
                    >
                      <Eye size={14} />
                      Preview
                    </Button>
                  ) : (
                    <span className="px-2.5 text-xs text-slate-400">Not uploaded</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {previewDocument && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`${previewDocument.title} preview`}
          onClick={() => setPreviewDocument(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-4xl rounded-2xl bg-white p-4 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between gap-4">
              <Text as="h2" size="lg" weight="semibold" className="text-slate-900">
                {previewDocument.title}
              </Text>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setPreviewDocument(null)}
                aria-label="Close document preview"
                className="!size-9 p-0"
              >
                <X size={20} />
              </Button>
            </div>
            {previewDocument.isPdf ? (
              <iframe
                src={previewDocument.url ?? ""}
                title={previewDocument.title}
                className="h-[75vh] w-full"
              />
            ) : (
              <img
                src={previewDocument.url ?? ""}
                alt={previewDocument.title}
                className="mx-auto max-h-[75vh] max-w-full object-contain"
              />
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default MemberDetailPage;
