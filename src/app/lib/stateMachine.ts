import { RequestStatus } from "./types";

const transitions: Record<RequestStatus, RequestStatus[]> = {
  DRAFT: ["SUBMITTED", "CANCELLED"],
  SUBMITTED: ["APPROVED", "REJECTED", "CANCELLED"],
  APPROVED: [],
  REJECTED: [],
  CANCELLED: [],
};

export function canTransition(current: RequestStatus, next: RequestStatus): boolean {
  return transitions[current].includes(next);
}