"use client";

import { useEffect, useState } from "react";
import { Request, RequestStatus } from "../lib/types";
import { createRequest, updateStatus } from "../lib/service";
import { canCreate, canSubmit, canCancel } from "../lib/authorization";
import "../style.css";

const CURRENT_USER_ID = "user-1";

export default function CreatorPage() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  // Load requests safely
  useEffect(() => {
    const loadRequests = async () => {
      const saved = localStorage.getItem("requests");
      if (saved) {
        // wrap in timeout to avoid sync setState warning
        setTimeout(() => setRequests(JSON.parse(saved) as Request[]), 0);
      }
    };
    loadRequests();
  }, []);

  // Save requests on update
  useEffect(() => {
    localStorage.setItem("requests", JSON.stringify(requests));
  }, [requests]);

  const createDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canCreate("CREATOR")) return alert("Not allowed");
    if (title.trim().length < 3) return alert("Title min 3 chars");
    if (description.trim().length < 5) return alert("Description min 5 chars");

    const newReq = createRequest(title, description, CURRENT_USER_ID);
    setRequests((prev) => [...prev, newReq]);
    setTitle("");
    setDescription("");
  };

  const handleStatus = (reqId: string, status: RequestStatus) => {
    const req = requests.find((r) => r.id === reqId);
    if (!req) return alert("Request not found");

    if (
      (status === "SUBMITTED" && !canSubmit("CREATOR", req, CURRENT_USER_ID)) ||
      (status === "CANCELLED" && !canCancel("CREATOR", req, CURRENT_USER_ID))
    ) {
      return alert("Not authorized");
    }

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
      <h1>Creator Dashboard</h1>
      <form onSubmit={createDraft} className="form">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title"
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description"
        />
        <button type="submit">Create Draft</button>
      </form>

      <div className="card-container">
        {requests
          .filter((r) => r.createdBy === CURRENT_USER_ID)
          .map((req) => (
            <div key={req.id} className="card">
              <h3>{req.title}</h3>
              <p>{req.description}</p>
              <span className={`status ${statusClass(req.status)}`}>
                {req.status}
              </span>
              {req.status === "DRAFT" && (
                <div className="actions">
                  <button onClick={() => handleStatus(req.id, "SUBMITTED")}>
                    Submit
                  </button>
                  <button onClick={() => handleStatus(req.id, "CANCELLED")}>
                    Cancel
                  </button>
                </div>
              )}
            </div>
          ))}
      </div>
    </div>
  );
}