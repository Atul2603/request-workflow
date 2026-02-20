import { Role, Request } from "./types";

// Creator can create
export function canCreate(role: Role) {
  return role === "CREATOR";
}

// Creator can submit/cancel own requests
export function canSubmit(role: Role, request: Request, userId: string) {
  return role === "CREATOR" && request.createdBy === userId;
}
export function canCancel(role: Role, request: Request, userId: string) {
  return role === "CREATOR" && request.createdBy === userId;
}

// Reviewer can approve/reject
export function canReview(role: Role) {
  return role === "REVIEWER";
}