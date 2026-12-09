
import api from "../../lib/axios";

export type CareLink = {
  elderId: string;
  caregiverId: string;
  approved: boolean;
  createdAt: string;
};

export type RequestStatus =
  | "pending"
  | "approved"
  | "cancelled"
  | "completed";

export type AssistanceRequest = {
  id: string;
  elderId: string;
  taskType: string;
  area: string;
  privateAddress?: string;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
};

export type AvailableRequest = {
  id: string;
  elderId: string;
  taskType: string;
  area: string;
  createdAt: string;
};

export type AssignmentStatus =
  | "pending_caregiver_approval"
  | "pending_volunteer_acceptance"
  | "approved"
  | "rejected"
  | "cancelled"
  | "completed";

export type AssignmentType = "volunteer_claim" | "caregiver_direct";

export type Assignment = {
  requestId: string;
  volunteerId: string;
  assignmentType: AssignmentType;
  status: AssignmentStatus;
  assignedBy: string | null;
  approvedBy: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AssignmentWithRequest = {
  assignment: Assignment;
  request: {
    id: string;
    elderId: string;
    taskType: string;
    area: string;
    status: RequestStatus;
  };
};

type ApiEnvelope<T> = {
  status: string;
  message?: string;
  results?: number;
  data: T;
};

const unwrap = <T,>(response: { data: ApiEnvelope<T> }) =>
  response.data.data;

export const platformApi = {
  // Care links
  async getCareLinks() {
    const response = await api.get<ApiEnvelope<CareLink[]>>("/care-links");
    return unwrap(response);
  },

  async approveCareLink(elderId: string) {
    const response = await api.patch<ApiEnvelope<CareLink>>(
      `/care-links/${elderId}/approve`,
    );
    return unwrap(response);
  },

  async removeCareLink(otherUserId: string) {
    await api.delete(`/care-links/${otherUserId}`);
  },

  // Assistance requests
  async getRequests() {
    const response =
      await api.get<ApiEnvelope<AssistanceRequest[]>>("/requests");
    return unwrap(response);
  },

  async approveRequest(requestId: string) {
    const response = await api.patch<ApiEnvelope<AssistanceRequest>>(
      `/requests/${requestId}/approve`,
    );
    return unwrap(response);
  },

  // Assignments
  async getMyAssignments() {
    const response =
      await api.get<ApiEnvelope<AssignmentWithRequest[]>>("/assignments/my");
    return unwrap(response);
  },

  async getAvailableRequests() {
    const response =
      await api.get<ApiEnvelope<AvailableRequest[]>>("/assignments/available");
    return unwrap(response);
  },

  async claimRequest(requestId: string) {
    const response = await api.post<ApiEnvelope<Assignment>>(
      `/assignments/claim/${requestId}`,
    );
    return unwrap(response);
  },

  async directlyAssignVolunteer(requestId: string, volunteerId: string) {
    const response = await api.post<ApiEnvelope<Assignment>>(
      "/assignments/direct",
      { requestId, volunteerId },
    );
    return unwrap(response);
  },

  async approveClaim(requestId: string, volunteerId: string) {
    const response = await api.patch<ApiEnvelope<Assignment>>(
      `/assignments/${requestId}/${volunteerId}/approve`,
    );
    return unwrap(response);
  },

  async rejectClaim(requestId: string, volunteerId: string) {
    const response = await api.patch<ApiEnvelope<Assignment>>(
      `/assignments/${requestId}/${volunteerId}/reject`,
    );
    return unwrap(response);
  },

  async acceptAssignment(requestId: string, volunteerId: string) {
    const response = await api.patch<ApiEnvelope<Assignment>>(
      `/assignments/${requestId}/${volunteerId}/accept`,
    );
    return unwrap(response);
  },

  async declineAssignment(requestId: string, volunteerId: string) {
    const response = await api.patch<ApiEnvelope<Assignment>>(
      `/assignments/${requestId}/${volunteerId}/decline`,
    );
    return unwrap(response);
  },

  async completeAssignment(requestId: string, volunteerId: string) {
    const response = await api.patch<ApiEnvelope<Assignment>>(
      `/assignments/${requestId}/${volunteerId}/complete`,
    );
    return unwrap(response);
  },
};
