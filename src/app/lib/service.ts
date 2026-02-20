import { Request, RequestStatus } from "./types";

// Create new request
export function createRequest(title: string, description: string, userId: string): Request {
  return {
    id: crypto.randomUUID(),
    title,
    description,
    status: "DRAFT",
    createdBy: userId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

// Status transitions
const transitions: Record<RequestStatus, RequestStatus[]> = {
  DRAFT: ["SUBMITTED", "CANCELLED"],
  SUBMITTED: ["APPROVED", "REJECTED", "CANCELLED"],
  APPROVED: [],
  REJECTED: [],
  CANCELLED: [],
};

// Check valid transition
export function canTransition(current: RequestStatus, next: RequestStatus): boolean {
  return transitions[current].includes(next);
}

// Update request status
export function updateStatus(request: Request, newStatus: RequestStatus): Request {
  if (!canTransition(request.status, newStatus)) {
    throw new Error("Invalid status transition");
  }
  request.status = newStatus;
  request.updatedAt = new Date().toISOString();
  return request;
}