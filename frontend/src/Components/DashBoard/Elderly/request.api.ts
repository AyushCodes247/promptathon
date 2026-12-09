import api from "../../../lib/axios";
import type { CreateRequestValues } from "./request.schema";

export type RequestStatus = "pending" | "approved" | "cancelled" | "completed";

export interface AssistanceRequest {
  id: string;
  taskType: string;
  area: string;
  status: RequestStatus;
  createdAt: string;
}

const validStatuses: RequestStatus[] = [
  "pending",
  "approved",
  "cancelled",
  "completed",
];

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const extractRequests = (payload: unknown): unknown[] => {
  if (Array.isArray(payload)) return payload;

  if (!isRecord(payload)) return [];

  if (Array.isArray(payload.requests)) return payload.requests;

  if (Array.isArray(payload.data)) return payload.data;

  if (isRecord(payload.data)) {
    if (Array.isArray(payload.data.requests)) {
      return payload.data.requests;
    }

    if (Array.isArray(payload.data.data)) {
      return payload.data.data;
    }
  }

  return [];
};

const normalizeRequest = (value: unknown): AssistanceRequest | null => {
  if (!isRecord(value)) return null;

  const id = value.id ?? value.publicId;

  if (
    typeof id !== "string" ||
    typeof value.taskType !== "string" ||
    typeof value.area !== "string" ||
    typeof value.status !== "string" ||
    !validStatuses.includes(value.status as RequestStatus) ||
    typeof value.createdAt !== "string"
  ) {
    return null;
  }

  return {
    id,
    taskType: value.taskType,
    area: value.area,
    status: value.status as RequestStatus,
    createdAt: value.createdAt,
  };
};

export const requestApi = {
  async createRequest(values: CreateRequestValues): Promise<void> {
    await api.post("/requests", values);
  },

  async getMyRequests(): Promise<AssistanceRequest[]> {
    const response = await api.get("/requests");

    return extractRequests(response.data)
      .map(normalizeRequest)
      .filter((request): request is AssistanceRequest => request !== null);
  },

  async cancelRequest(requestId: string): Promise<void> {
    await api.patch(`/requests/${requestId}/cancel`);
  },
};
