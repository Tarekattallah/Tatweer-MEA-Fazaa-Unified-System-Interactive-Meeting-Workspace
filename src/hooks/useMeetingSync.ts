"use client";

import { useEffect, type Dispatch, type MutableRefObject, type SetStateAction } from "react";
import type { MeetingWorkspacePayload, PublicUser } from "@/types/meeting";

interface SyncPayload {
  meetingStatus: MeetingWorkspacePayload["meeting"]["status"];
  presentation: MeetingWorkspacePayload["presentation"];
  participants: MeetingWorkspacePayload["participants"];
  notes: MeetingWorkspacePayload["notes"];
  decisions: MeetingWorkspacePayload["decisions"];
  actions: MeetingWorkspacePayload["actions"];
  agenda: MeetingWorkspacePayload["agenda"];
  isReadOnly: boolean;
}

interface UseMeetingSyncOptions {
  user: PublicUser | null;
  activeMeetingId: string;
  followPresenter: boolean;
  activeMeetingIdRef: MutableRefObject<string>;
  noteDraftDirtyRef: MutableRefObject<boolean>;
  lastAppliedPresentationTimestampRef: MutableRefObject<string>;
  setConnectionOk: Dispatch<SetStateAction<boolean>>;
  setWorkspace: Dispatch<SetStateAction<MeetingWorkspacePayload | null>>;
  setActiveMeetingId: Dispatch<SetStateAction<string>>;
  setActiveTopicId: Dispatch<SetStateAction<string>>;
  setActiveRequirementId: Dispatch<SetStateAction<string>>;
  setActiveStep: Dispatch<SetStateAction<number>>;
  setExpandAll: Dispatch<SetStateAction<boolean>>;
  setActiveWorkflowStep: Dispatch<SetStateAction<number>>;
  setPresenterMovedWhileDrafting: Dispatch<SetStateAction<boolean>>;
}

export function useMeetingSync({
  user,
  activeMeetingId,
  followPresenter,
  activeMeetingIdRef,
  noteDraftDirtyRef,
  lastAppliedPresentationTimestampRef,
  setConnectionOk,
  setWorkspace,
  setActiveMeetingId,
  setActiveTopicId,
  setActiveRequirementId,
  setActiveStep,
  setExpandAll,
  setActiveWorkflowStep,
  setPresenterMovedWhileDrafting,
}: UseMeetingSyncOptions): void {
  useEffect(() => {
    if (!user || !activeMeetingId) return;

    const meetingIdAtStart = activeMeetingId;
    const controller = new AbortController();
    const sync = async () => {
      try {
        const res = await fetch(`/api/meetings/${encodeURIComponent(meetingIdAtStart)}/sync`, {
          signal: controller.signal,
        });
        if (activeMeetingIdRef.current !== meetingIdAtStart) return;
        if (!res.ok) {
          if (res.status === 403 || res.status === 404) {
            setWorkspace(null);
            setActiveMeetingId("");
            return;
          }
          setConnectionOk(false);
          return;
        }

        const payload = (await res.json()) as SyncPayload;
        setConnectionOk(true);
        setWorkspace((previous) =>
          previous
            ? {
                ...previous,
                meeting: { ...previous.meeting, status: payload.meetingStatus },
                presentation: payload.presentation,
                participants: payload.participants,
                notes: payload.notes,
                decisions: payload.decisions,
                actions: payload.actions,
                agenda: payload.agenda,
                isReadOnly: payload.isReadOnly,
              }
            : previous
        );

        const presentation = payload.presentation;
        if (
          presentation?.updatedAt &&
          presentation.updatedAt !== lastAppliedPresentationTimestampRef.current &&
          presentation.updatedByUserId !== user.id
        ) {
          lastAppliedPresentationTimestampRef.current = presentation.updatedAt;
          if (followPresenter) {
            if (noteDraftDirtyRef.current) {
              setPresenterMovedWhileDrafting(true);
            } else {
              if (presentation.activeTopicId) setActiveTopicId(presentation.activeTopicId);
              if (presentation.activeRequirementId) {
                setActiveRequirementId(presentation.activeRequirementId);
              }
              if (typeof presentation.activeStep === "number") setActiveStep(presentation.activeStep);
              if (typeof presentation.expandAll === "boolean") setExpandAll(presentation.expandAll);
              if (typeof presentation.activeWorkflowStep === "number") {
                setActiveWorkflowStep(presentation.activeWorkflowStep);
              }
            }
          }
        }
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        if (activeMeetingIdRef.current === meetingIdAtStart) setConnectionOk(false);
      }
    };

    void sync();
    const timer = setInterval(() => void sync(), 2500);
    return () => {
      clearInterval(timer);
      controller.abort();
    };
  }, [
    user,
    activeMeetingId,
    followPresenter,
    activeMeetingIdRef,
    noteDraftDirtyRef,
    lastAppliedPresentationTimestampRef,
    setConnectionOk,
    setWorkspace,
    setActiveMeetingId,
    setActiveTopicId,
    setActiveRequirementId,
    setActiveStep,
    setExpandAll,
    setActiveWorkflowStep,
    setPresenterMovedWhileDrafting,
  ]);
}
