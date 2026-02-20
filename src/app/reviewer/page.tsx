"use client";

import { useEffect, useState } from "react";
import { Request, RequestStatus } from "../lib/types";
import { updateStatus } from "../lib/service";
import { canReview } from "../lib/authorization";
import "../style.css";

export default function ReviewerPage() {
  const [requests, setRequests] = useState<Request[]>([]);

  useEffect(() => {
    const loadRequests = async () => {
      const saved = localStorage.getItem("requests");
      if (saved) setTimeout(() => setRequests(JSON.parse(saved) as Request[]), 0);
    };
    loadRequests();
  }, []);

  useEffect(() => {
    localStorage.setItem("requests", JSON.stringify(requests));
  }, [requests]);

  const handleStatus = (reqId: string, status: RequestStatus) => {
    const req = requests.find((r) => r.id === reqId);
    if (!req) return alert("Request not found");

    if (!canReview("REVIEWER")) return alert("Not authorized");

    try {
      const updated = updateStatus(req, status);
      setRequests((prev) => prev.map((r) => (r.id === reqId ? updated : r)));
    } catch (err: unknown) {
      if (err instanceof Error) alert(err.message);
      else alert("Update failed");
    }
  };

  const statusClass = (status: RequestStatus) => {
    switch (status) {
      case "DRAFT":
        return "draft";
      case "SUBMITTED":
        return "submitted";
      case "APPROVED":
        return "approved";
      case "REJECTED":
        return "rejected";
      case "CANCELLED":
        return "cancelled";
    }
  };

  return (
    <div className="container">
      <h1>Reviewer Dashboard</h1>
      <div className="card-container">
        {requests
          .filter((r) => r.status === "SUBMITTED")
          .map((req) => (
            <div key={req.id} className="card">
              <h3>{req.title}</h3>
              <p>{req.description}</p>
              <span className={`status ${statusClass(req.status)}`}>
                {req.status}
              </span>
              <div className="actions">
                <button onClick={() => handleStatus(req.id, "APPROVED")}>
                  Approve
                </button>
                <button onClick={() => handleStatus(req.id, "REJECTED")}>
                  Reject
                </button>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}