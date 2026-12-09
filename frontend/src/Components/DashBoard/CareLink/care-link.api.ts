import api from "../../../lib/axios";

export interface CareLink {
  elderId: string;
  caregiverId: string;
  approved: boolean;
  createdAt?: string;
  caregiverName?: string;
  caregiverEmail?: string;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const extractLinks = (payload: unknown): unknown[] => {
  if (Array.isArray(payload)) return payload;
  if (!isRecord(payload)) return [];

  if (Array.isArray(payload.links)) return payload.links;
  if (Array.isArray(payload.careLinks)) return payload.careLinks;
  if (Array.isArray(payload.data)) return payload.data;

  if (isRecord(payload.data)) {
    if (Array.isArray(payload.data.links)) return payload.data.links;
    if (Array.isArray(payload.data.careLinks)) return payload.data.careLinks;
    if (Array.isArray(payload.data.data)) return payload.data.data;
  }

  return [];
};

const normalizeLink = (value: unknown): CareLink | null => {
  if (!isRecord(value)) return null;

  const caregiver = isRecord(value.caregiver) ? value.caregiver : null;
  const elder = isRecord(value.elder) ? value.elder : null;

  const caregiverId =
    value.caregiverId ??
    value.caregiver_id ??
    caregiver?.id ??
    caregiver?.publicId;

  const elderId =
    value.elderId ?? value.elder_id ?? elder?.id ?? elder?.publicId;

  if (
    typeof caregiverId !== "string" ||
    typeof elderId !== "string" ||
    typeof value.approved !== "boolean"
  ) {
    return null;
  }

  return {
    caregiverId,
    elderId,
    approved: value.approved,
    createdAt:
      typeof value.createdAt === "string" ? value.createdAt : undefined,
    caregiverName:
      typeof caregiver?.name === "string" ? caregiver.name : undefined,
    caregiverEmail:
      typeof caregiver?.email === "string" ? caregiver.email : undefined,
  };
};

export const careLinkApi = {
  async getMyCareLinks(): Promise<CareLink[]> {
    const response = await api.get("/care-links/");

    return extractLinks(response.data)
      .map(normalizeLink)
      .filter((link): link is CareLink => link !== null);
  },

  async createCareLink(caregiverId: string): Promise<void> {
    await api.post("/care-links/", { caregiverId });
  },

  async removeCareLink(otherUserId: string): Promise<void> {
    await api.delete(`/care-links/${encodeURIComponent(otherUserId)}`);
  },
};
