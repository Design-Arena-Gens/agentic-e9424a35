'use client';

import { useState } from "react";
import type { AgentStatus } from "@/lib/agent";

type Props = {
  initialStatus: AgentStatus;
};

type RunResponse =
  | {
      ok: true;
      status: "uploaded" | "idle";
      fileId?: string;
      videoId?: string;
      title?: string;
      youtubeLink?: string;
      publishAt?: string;
      message?: string;
    }
  | {
      ok: false;
      message: string;
    };

function formatNumber(value: number) {
  return new Intl.NumberFormat().format(value);
}

function formatDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatBytes(size?: number) {
  if (!size) return "—";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let index = 0;
  let value = size;
  while (value >= 1024 && index < units.length - 1) {
    value /= 1024;
    index += 1;
  }
  return `${value.toFixed(value >= 10 ? 0 : 1)} ${units[index]}`;
}

export function AgentDashboard({ initialStatus }: Props) {
  const [status, setStatus] = useState(initialStatus);
  const [isRunning, setIsRunning] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refreshStatus = async () => {
    try {
      const response = await fetch("/api/agent/status", {
        credentials: "same-origin",
      });
      if (!response.ok) {
        throw new Error("Failed to refresh status.");
      }
      const nextStatus = (await response.json()) as AgentStatus;
      setStatus(nextStatus);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to refresh status.");
    }
  };

  const runAgent = async () => {
    setIsRunning(true);
    setMessage(null);
    setError(null);
    try {
      const response = await fetch("/api/agent/run", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const payload = (await response.json()) as RunResponse;

      if (!response.ok || !payload.ok) {
        throw new Error(payload.message ?? "Failed to trigger agent.");
      }

      if (payload.status === "uploaded") {
        setMessage(
          payload.youtubeLink
            ? `Uploaded video ${payload.youtubeLink}`
            : `Video uploaded successfully: ${payload.title ?? "Untitled"}`,
        );
      } else {
        setMessage(payload.message ?? "Agent has no work to do.");
      }

      await refreshStatus();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to execute agent.");
    } finally {
      setIsRunning(false);
    }
  };

  const hasErrors = status.errors && status.errors.length > 0;

  return (
    <div className="flex w-full flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold text-zinc-900">Daily YouTube Uploader Agent</h1>
        <p className="text-sm text-zinc-600">
          Automates uploading the next video from Google Drive to YouTube every day. Configure the
          required Google API credentials in the environment and schedule the{" "}
          <code>api/agent/run</code> route via Vercel Cron for hands-free publishing.
        </p>
      </header>

      {hasErrors ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <p className="font-semibold">Configuration issue</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {status.errors!.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm">
          <p className="text-xs uppercase tracking-wide text-zinc-500">Pending Videos</p>
          <p className="mt-2 text-3xl font-semibold text-zinc-900">
            {formatNumber(status.pendingVideos)}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Total: {formatNumber(status.totalVideos)} · Uploaded: {formatNumber(status.uploadedVideos)}
          </p>
        </article>
        <article className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm">
          <p className="text-xs uppercase tracking-wide text-zinc-500">Next Video</p>
          <p className="mt-2 text-lg font-medium text-zinc-900">
            {status.nextVideo?.name ?? "No pending video"}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            {status.nextVideo ? `ID: ${status.nextVideo.id}` : "Add videos to the configured folder."}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Size {formatBytes(status.nextVideo?.size)} · Created {formatDate(status.nextVideo?.createdTime)}
          </p>
        </article>
        <article className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm">
          <p className="text-xs uppercase tracking-wide text-zinc-500">Last Upload</p>
          <p className="mt-2 text-lg font-medium text-zinc-900">
            {status.lastUploaded?.name ?? "No uploads yet"}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            {status.lastUploaded
              ? `Uploaded ${formatDate(status.lastUploaded.uploadedAt)}`
              : "Pending first automation run."}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            {status.lastUploaded?.videoId ? `YouTube ID: ${status.lastUploaded.videoId}` : "—"}
          </p>
        </article>
      </section>

      <section className="flex flex-col gap-3 rounded-lg border border-zinc-200 bg-white p-4 shadow-sm md:flex-row">
        <button
          onClick={runAgent}
          disabled={isRunning || Boolean(status.errors?.length)}
          className="inline-flex items-center justify-center rounded-md bg-black px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
        >
          {isRunning ? "Running…" : "Run Agent Now"}
        </button>
        <button
          onClick={refreshStatus}
          className="inline-flex items-center justify-center rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:border-zinc-400 hover:text-zinc-900"
        >
          Refresh Status
        </button>
        <div className="flex-1 text-sm text-zinc-500">
          {status.folderId ? (
            <p>
              Monitoring Google Drive folder <code>{status.folderId}</code>. Ensure the API user has
              write access to mark uploads as complete.
            </p>
          ) : (
            <p>Set environment variables to view the monitored Drive folder.</p>
          )}
        </div>
      </section>

      {message ? (
        <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          {message}
        </div>
      ) : null}
      {error ? (
        <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      ) : null}
    </div>
  );
}
