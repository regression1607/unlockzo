"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { deletePost, setPostStatus } from "@/actions/posts";
import { btn } from "@/components/ui/button";

export function PostActions({
  id,
  status,
  unlocks,
}: {
  id: string;
  status: "live" | "hidden";
  unlocks: number;
}) {
  const [pending, start] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState("");

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Link href={`/dashboard/posts/${id}`} className={btn("outline", "sm")}>
        Edit
      </Link>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            setMessage("");
            const res = await setPostStatus(
              id,
              status === "live" ? "hidden" : "live",
            );
            if (res.message) setMessage(res.message);
          })
        }
        className={btn("outline", "sm")}
      >
        {status === "live" ? "Hide" : "Make live"}
      </button>
      {unlocks === 0 &&
        (confirming ? (
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              start(async () => {
                const res = await deletePost(id);
                if (res.message) setMessage(res.message);
                setConfirming(false);
              })
            }
            className={btn("ember", "sm")}
          >
            Really delete?
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className={btn("ghost", "sm")}
          >
            Delete
          </button>
        ))}
      {message && (
        <span className="text-[12px] text-ember-deep">{message}</span>
      )}
    </div>
  );
}
