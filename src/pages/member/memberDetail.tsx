import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Camera,
  Eye,
  FileText,
  IdCard,
  Mail,
  Pencil,
  Phone,
  RefreshCw,
  Trash2,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
import { useNavigate, useParams } from "react-router";

import { Button } from "@/components/button";
import Text from "@/components/text";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DateInput } from "@/components/ui/date-input";
import { useGetMembers, useUpdateMember } from "@/hook/members";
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

function MemberDetailPage() {
  const { memberId } = useParams();
  const navigate = useNavigate();
  const {
    data: memberRecords = [],
    isLoading,
    isError,
    error: queryError,
    refetch,
  } = useGetMembers();
  const { mutate: updateMember, isPending: isUpdatingMember } = useUpdateMember();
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
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [documents, setDocuments] = useState<Record<DocumentKey, MemberDocument>>({
    citizenshipFront: { title: documentTitles.citizenshipFront, url: null, isPdf: false },
    citizenshipBack: { title: documentTitles.citizenshipBack, url: null, isPdf: false },
    birthCertificate: {
      title: documentTitles.birthCertificate,
      optional: true,
      url: null,
      isPdf: false,
    },
  });
  const [previewDocument, setPreviewDocument] = useState<MemberDocument | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [draftMember, setDraftMember] = useState<MemberDisplay | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const documentInputRefs = useRef<Partial<Record<DocumentKey, HTMLInputElement | null>>>({});
  const documentsRef = useRef(documents);

  useEffect(() => {
    documentsRef.current = documents;
  }, [documents]);

  useEffect(() => {
    if (!photoUrl) return;
    return () => URL.revokeObjectURL(photoUrl);
  }, [photoUrl]);

  useEffect(
    () => () => {
      Object.values(documentsRef.current).forEach(({ url }) => {
        if (url) URL.revokeObjectURL(url);
      });
    },
    [],
  );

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

  const visibleMember = draftMember ?? member;
  const initials = visibleMember.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const details = [
    { label: "Member ID", value: visibleMember.id, icon: UserRound, field: null },
    { label: "Email Address", value: visibleMember.email, icon: Mail, field: "email" as const },
    {
      label: "Date of Birth",
      value: formatDate(visibleMember.dob),
      icon: CalendarDays,
      field: "dob" as const,
    },
    { label: "Phone Number", value: visibleMember.phone, icon: Phone, field: "phone" as const },
    { label: "Group", value: visibleMember.group, icon: UsersRound, field: "group" as const },
    {
      label: "Citizenship Number",
      value: visibleMember.citizenshipNumber || "Not provided",
      icon: IdCard,
      field: "citizenshipNumber" as const,
    },
  ];

  const setDocumentFile = (key: DocumentKey, file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/") && file.type !== "application/pdf") return;
    const previousUrl = documents[key].url;
    if (previousUrl) URL.revokeObjectURL(previousUrl);
    const url = URL.createObjectURL(file);
    setDocuments((current) => ({
      ...current,
      [key]: { ...current[key], url, isPdf: file.type === "application/pdf" },
    }));
  };

  const startEditing = () => {
    setDraftMember({ ...member });
    setIsEditing(true);
  };

  const saveMember = () => {
    if (!draftMember) return;

    updateMember(
      {
        id: Number(member.id),
        memberData: {
          name: draftMember.name,
          email: draftMember.email,
          phone: draftMember.phone,
          dob: draftMember.dob,
          join_date: draftMember.joined,
          group: draftMember.group,
        },
      },
      {
        onSuccess: () => {
          setIsEditing(false);
          setDraftMember(null);
        },
      },
    );
  };

  const updateMemberField = (field: keyof MemberDisplay, value: string) => {
    setDraftMember((current) => (current ? { ...current, [field]: value } : current));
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
        <Button
          type="button"
          variant="ghost"
          onClick={() => photoInputRef.current?.click()}
          className="group relative !grid !size-28 shrink-0 place-items-center overflow-hidden !rounded-full !bg-emerald-600 !p-0 text-4xl font-semibold text-white shadow-md hover:!bg-emerald-700 focus-visible:!ring-4 focus-visible:!ring-emerald-200 sm:!size-32"
          aria-label="Upload member photo"
        >
          {photoUrl || member.photoUrl ? (
            <img
              src={photoUrl || member.photoUrl || undefined}
              alt={`${visibleMember.name} profile`}
              className="size-full object-cover"
            />
          ) : (
            initials
          )}
          <span className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
            <Camera size={22} aria-hidden="true" />
          </span>
        </Button>
        <Input
          ref={photoInputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          aria-label="Choose member photo"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file?.type.startsWith("image/")) setPhotoUrl(URL.createObjectURL(file));
            event.target.value = "";
          }}
        />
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
          {isEditing ? (
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsEditing(false);
                  setDraftMember(null);
                }}
                className="gap-2 rounded-xl border-slate-200 px-3 py-2 text-sm"
              >
                <X size={15} />
                Cancel
              </Button>
              <Button
                type="button"
                onClick={saveMember}
                disabled={isUpdatingMember}
                className="gap-2 rounded-xl !bg-emerald-600 px-4 py-2 text-sm text-white hover:!bg-emerald-700"
              >
                {isUpdatingMember ? "Saving..." : "Save"}
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              variant="outline"
              onClick={startEditing}
              className="gap-2 rounded-xl border-emerald-300 px-4 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
            >
              <Pencil size={16} aria-hidden="true" />
              Edit
            </Button>
          )}
        </div>
        <div className="grid gap-x-8 px-5 pb-4 pt-2 sm:grid-cols-2 sm:px-6">
          {details.map(({ label, value, icon: Icon, field }) => (
            <div key={label} className="border-b border-slate-100 py-3 last:border-0">
              <Text size="sm" className="mb-1 text-slate-500">
                {label}
              </Text>
              <div className="flex items-center gap-3 text-slate-800">
                <Icon size={17} className="shrink-0 text-emerald-600" aria-hidden="true" />
                {isEditing && field ? (
                  field === "dob" ? (
                    <DateInput
                      value={visibleMember.dob}
                      onChange={(date) => updateMemberField("dob", date)}
                      className="h-9 min-w-0 flex-1 rounded-lg border border-slate-200 px-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
                      aria-label={label}
                    />
                  ) : (
                    <Input
                      type="text"
                      value={String(visibleMember[field] ?? "")}
                      onChange={(event) => updateMemberField(field, event.target.value)}
                      className="h-9 min-w-0 flex-1 rounded-lg border border-slate-200 px-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
                      aria-label={label}
                    />
                  )
                ) : (
                  <Text weight="medium" className="break-all text-slate-900">
                    {value}
                  </Text>
                )}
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
                  onClick={() =>
                    document.url
                      ? setPreviewDocument(document)
                      : documentInputRefs.current[key]?.click()
                  }
                  className="!grid h-28 w-full place-items-center overflow-hidden !rounded-lg !border !border-slate-100 !bg-white !p-0 text-emerald-700 hover:!bg-slate-50 focus-visible:!ring-2 focus-visible:!ring-emerald-500"
                  aria-label={
                    document.url ? `Preview ${document.title}` : `Upload ${document.title}`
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
                        <span className="text-xs">Upload document</span>
                      </div>
                    </div>
                  )}
                </Button>
                <Input
                  ref={(element) => {
                    documentInputRefs.current[key] = element;
                  }}
                  type="file"
                  accept="image/*,application/pdf"
                  className="sr-only"
                  aria-label={`Choose ${document.title}`}
                  onChange={(event) => {
                    setDocumentFile(key, event.target.files?.[0]);
                    event.target.value = "";
                  }}
                />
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
                    <span className="px-2.5 text-xs text-slate-400">No file selected</span>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => documentInputRefs.current[key]?.click()}
                    className="h-8 gap-1.5 rounded-lg border-emerald-200 px-2.5 py-1 text-xs text-emerald-700 hover:bg-emerald-50"
                  >
                    <RefreshCw size={14} />
                    {document.url ? "Replace" : "Upload"}
                  </Button>
                  {document.url && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        if (document.url) URL.revokeObjectURL(document.url);
                        setDocuments((current) => ({
                          ...current,
                          [key]: { ...current[key], url: null, isPdf: false },
                        }));
                        if (previewDocument?.url === document.url) setPreviewDocument(null);
                      }}
                      className="h-8 gap-1.5 rounded-lg border-red-200 px-2.5 py-1 text-xs text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={14} />
                      Delete
                    </Button>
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
