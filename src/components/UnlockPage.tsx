import React, { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, Check, Lock } from "lucide-react";
import { X_PROFILE_HANDLE, X_PROFILE_URL } from "../data/curriculum";
import {
  clearPendingUnlockSession,
  loadPendingUnlockSession,
  savePendingUnlockSession,
  validateSCR01111PostUrl,
} from "../utils/storage";
import { SiteFooter } from "./SiteFooter";

interface UnlockPageProps {
  initialPostUrl: string;
  onCompleteUnlock: (postUrl: string) => void;
}

export const UnlockPage: React.FC<UnlockPageProps> = ({
  initialPostUrl,
  onCompleteUnlock,
}) => {
  const savedSession = loadPendingUnlockSession();

  const [step, setStep] = useState<1 | 2>(() => (savedSession ? 2 : 1));
  const [postUrl, setPostUrl] = useState<string>(
    () => savedSession?.postUrl || initialPostUrl || ""
  );
  const [sessionToken, setSessionToken] = useState<string | null>(
    () => savedSession?.sessionToken || null
  );
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [profileOpened, setProfileOpened] = useState<boolean>(false);
  const [showWaitModal, setShowWaitModal] = useState<boolean>(false);

  // Allow dismissing the "Almost there!" popup with Escape
  useEffect(() => {
    if (!showWaitModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowWaitModal(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showWaitModal]);

  const handleStepOneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = postUrl.trim();
    const validation = validateSCR01111PostUrl(cleaned);
    if (validation.valid === false) {
      setError((validation as { valid: false; error: string }).error);
      return;
    }

    const normalizedUrl = (validation as { valid: true; normalizedUrl: string }).normalizedUrl;

    // Preserve the exact original session token when returning from Step 2 with the same URL
    const existingSession = sessionToken
      ? { sessionToken, postUrl }
      : loadPendingUnlockSession();
    if (
      existingSession &&
      existingSession.sessionToken &&
      existingSession.postUrl === normalizedUrl
    ) {
      setError(null);
      setSessionToken(existingSession.sessionToken);
      setPostUrl(normalizedUrl);
      setShowWaitModal(false);
      setStep(2);
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/unlock/start", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ postUrl: normalizedUrl }),
      });

      const contentType = response.headers.get("content-type") || "";
      const isJson = contentType.includes("application/json");
      const data = isJson ? await response.json().catch(() => null) : null;

      if (!response.ok) {
        const serverError =
          data && typeof data.error === "string" ? data.error : null;
        if (serverError) {
          setError(serverError);
        } else if (response.status === 404) {
          setError(
            "The unlock service endpoint was not found. Please check your deployment configuration."
          );
        } else {
          setError(
            "Could not start your unlock session right now. Please try again in a moment."
          );
        }
        return;
      }

      if (!data || typeof data.sessionToken !== "string") {
        setError(
          "Could not start your unlock session right now. Please try again in a moment."
        );
        return;
      }

      const verifiedUrl =
        typeof data.postUrl === "string" ? data.postUrl : normalizedUrl;
      savePendingUnlockSession({
        sessionToken: data.sessionToken,
        postUrl: verifiedUrl,
      });
      setSessionToken(data.sessionToken);
      setPostUrl(verifiedUrl);
      setProfileOpened(false);
      setShowWaitModal(false);
      setStep(2);
    } catch {
      setError(
        "Unable to reach the unlock service right now. Please check your connection and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Returning to Step 1 preserves the existing session token unless the user submits a new URL
  const handleEditLink = () => {
    setError(null);
    setShowWaitModal(false);
    setStep(1);
  };

  const handleUnlockClick = async () => {
    const activeToken = sessionToken || loadPendingUnlockSession()?.sessionToken || null;
    if (!activeToken) {
      clearPendingUnlockSession();
      setSessionToken(null);
      setError("No unlock session was found. Please re-enter your X post link.");
      setStep(1);
      return;
    }

    setError(null);
    setIsVerifying(true);

    try {
      const response = await fetch("/api/unlock/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ sessionToken: activeToken }),
      });

      const contentType = response.headers.get("content-type") || "";
      const isJson = contentType.includes("application/json");
      const data = isJson ? await response.json().catch(() => null) : null;

      if (response.status === 425 || data?.reason === "too_early") {
        setShowWaitModal(true);
        return;
      }

      // Temporary server/config failures keep the visitor on Step 2 with their original token
      if (
        response.status >= 500 ||
        data?.reason === "missing_secret" ||
        data?.reason === "server_error"
      ) {
        setError(
          (data && typeof data.error === "string" && data.error) ||
            "Unable to verify your session right now. Please try again in a moment."
        );
        return;
      }

      if (
        response.status === 400 ||
        response.status === 401 ||
        response.status === 410 ||
        data?.reason === "missing_token" ||
        data?.reason === "expired" ||
        data?.reason === "invalid_signature"
      ) {
        clearPendingUnlockSession();
        setSessionToken(null);
        setShowWaitModal(false);
        setError(
          (data && typeof data.error === "string" && data.error) ||
            "Your unlock session could not be verified. Please re-enter your X post link."
        );
        setStep(1);
        return;
      }

      if (!response.ok || !data?.unlocked) {
        setError(
          (data && typeof data.error === "string" && data.error) ||
            "Unable to verify your access right now. Please try again in a moment."
        );
        return;
      }

      clearPendingUnlockSession();
      onCompleteUnlock(typeof data.postUrl === "string" ? data.postUrl : postUrl);
    } catch {
      // Never discard the original session token or leave Step 2 on transient network errors
      setError(
        "Unable to reach the unlock service right now. Please try again in a moment."
      );
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col bg-[#F7F5F0]">
      <main className="flex flex-1 items-center justify-center px-6 py-12 md:py-20">
        <div className="w-full max-w-[560px] animate-editorial-in">
          {/* Editorial Unlock Header */}
          <div className="mb-8 text-center">
            <p className="font-micro text-[#77737C]">
              FDE 2027 · Independent Edition
            </p>
            <p className="mt-2 font-editorial italic text-[1.2rem] text-[#32145C]">
              The Field Guide
            </p>
          </div>

          {/* Centered Unlock Panel */}
          <div className="border border-[#E3DED4] bg-[#FFFFFF] p-7 sm:p-10 md:p-12">
            {/* Two-step header */}
            <div className="flex items-center justify-between gap-4 border-b border-[#E3DED4] pb-5">
              <div className="flex items-center gap-5">
                <button
                  type="button"
                  onClick={handleEditLink}
                  className={`font-micro transition-colors cursor-pointer ${
                    step === 1
                      ? "text-[#32145C]"
                      : "text-[#77737C] hover:text-[#17151B]"
                  }`}
                >
                  Step 01
                </button>
                <span aria-hidden="true" className="text-[#CFC8BA]">
                  /
                </span>
                <span
                  className={`font-micro transition-colors ${
                    step === 2 ? "text-[#32145C]" : "text-[#77737C]"
                  }`}
                >
                  Step 02
                </span>
              </div>

              <span className="inline-flex items-center gap-1.5 text-[12px] text-[#77737C]">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Access gate</span>
              </span>
            </div>

            {step === 1 ? (
              <form onSubmit={handleStepOneSubmit} className="mt-8" noValidate>
                <p className="font-micro text-[#77737C]">Unlock access</p>
                <h1 className="mt-3 font-editorial text-[2.15rem] sm:text-[2.45rem] font-medium leading-[1.08] tracking-[-0.02em] text-[#17151B]">
                  Bring the post link
                </h1>
                <p className="mt-3.5 text-[15px] leading-[1.68] text-[#5B5661]">
                  Paste the X or Twitter post URL that brought you to FDE 2027 to
                  continue to the second step.
                </p>

                <div className="mt-7">
                  <label
                    htmlFor="x-post-url"
                    className="block text-[13px] font-medium text-[#17151B]"
                  >
                    X post status URL
                  </label>
                  <input
                    id="x-post-url"
                    type="url"
                    inputMode="url"
                    autoComplete="off"
                    value={postUrl}
                    onChange={(e) => {
                      setPostUrl(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="https://x.com/SCR01111/status/1234567890"
                    className={`mt-2 w-full min-h-[48px] border bg-[#F7F5F0]/60 px-3.5 py-2.5 text-[14.5px] text-[#17151B] placeholder:text-[#96919B] transition-colors focus:bg-[#FFFFFF] focus:outline-none ${
                      error
                        ? "border-[#8B2635] focus:border-[#8B2635]"
                        : "border-[#CFC8BA] focus:border-[#32145C]"
                    }`}
                  />
                  {error && (
                    <p
                      role="alert"
                      className="mt-2 text-[13px] leading-snug text-[#8B2635]"
                    >
                      {error}
                    </p>
                  )}
                </div>

                <div className="mt-7">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 bg-[#32145C] px-6 py-3 text-[14.5px] font-medium text-[#F7F5F0] transition-colors hover:bg-[#431D78] disabled:opacity-65 cursor-pointer disabled:cursor-wait"
                  >
                    <span>{isSubmitting ? "Preparing…" : "Continue"}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <p className="mt-8 border-t border-[#E3DED4] pt-5 text-[12.5px] leading-[1.6] text-[#77737C]">
                  Note: Validation checks the X/Twitter URL format and{" "}
                  {X_PROFILE_HANDLE} username only—it does not verify post ownership
                  through the X API. Your link and unlock state stay in this browser’s
                  local storage once unlocked.
                </p>
              </form>
            ) : (
              <div className="mt-8">
                <p className="font-micro text-[#77737C]">Final step</p>
                <h1 className="mt-3 font-editorial text-[2.15rem] sm:text-[2.45rem] font-medium leading-[1.08] tracking-[-0.02em] text-[#17151B]">
                  Support the field guide
                </h1>
                <p className="mt-3.5 text-[15px] leading-[1.68] text-[#5B5661]">
                  Visit{" "}
                  <a
                    href={X_PROFILE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setProfileOpened(true)}
                    className="font-medium text-[#32145C] underline underline-offset-4 hover:text-[#17151B]"
                  >
                    {X_PROFILE_URL}
                  </a>{" "}
                  to follow {X_PROFILE_HANDLE} for new chapters, architecture notes,
                  and field reports, then unlock your guide below.
                </p>

                {/* Preserved Post Link from Step 1 */}
                <div className="mt-6 flex items-center justify-between gap-3 border border-[#E3DED4] bg-[#F7F5F0]/70 px-4 py-3 text-[13px]">
                  <span className="truncate text-[#5B5661]" title={postUrl}>
                    {postUrl}
                  </span>
                  <button
                    type="button"
                    onClick={handleEditLink}
                    className="text-[12.5px] font-medium text-[#32145C] hover:underline shrink-0 cursor-pointer"
                  >
                    Edit
                  </button>
                </div>

                {/* Prominent Follow on X Button */}
                <div className="mt-6">
                  <a
                    href={X_PROFILE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setProfileOpened(true)}
                    className="flex min-h-[52px] w-full items-center justify-between bg-[#17151B] px-5 py-3.5 text-[14.5px] font-medium text-[#F7F5F0] transition-colors hover:bg-[#32145C]"
                  >
                    <span>Follow {X_PROFILE_HANDLE} on X</span>
                    {profileOpened ? (
                      <span className="inline-flex items-center gap-1.5 text-[12px] text-[#B89AEF]">
                        <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Opened</span>
                      </span>
                    ) : (
                      <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                  </a>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="mt-4 text-[13px] leading-snug text-[#8B2635]"
                  >
                    {error}
                  </p>
                )}

                {/* Always-clickable Unlock Button (verified strictly server-side, no visible timer) */}
                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    disabled={isVerifying}
                    onClick={handleUnlockClick}
                    className="inline-flex min-h-[50px] flex-1 items-center justify-center gap-2 bg-[#32145C] px-6 py-3 text-[14.5px] font-medium text-[#F7F5F0] transition-colors hover:bg-[#431D78] disabled:opacity-70 cursor-pointer disabled:cursor-wait"
                  >
                    <span>
                      {isVerifying ? "Checking access…" : "Unlock the FDE 2027 Guide"}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={handleEditLink}
                    className="min-h-[44px] px-4 text-[13px] font-medium text-[#77737C] hover:text-[#17151B] transition-colors cursor-pointer"
                  >
                    Back
                  </button>
                </div>

                <p className="mt-7 border-t border-[#E3DED4] pt-5 text-[12.5px] leading-[1.6] text-[#77737C]">
                  Note: We do not automatically verify X follows. Following{" "}
                  {X_PROFILE_HANDLE} is optional and helps support this independent
                  edition.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      <SiteFooter compact />

      {/* Beautiful Editorial Modal Popup when Unlock is clicked too early */}
      {showWaitModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="almost-there-heading"
          className="fixed inset-0 z-50 flex items-center justify-center p-6"
        >
          <button
            type="button"
            aria-label="Close message"
            onClick={() => setShowWaitModal(false)}
            className="fixed inset-0 bg-[#17151B]/50 backdrop-blur-[2px] cursor-pointer"
          />

          <div className="relative z-10 w-full max-w-[440px] animate-editorial-in border border-[#E3DED4] bg-[#FFFFFF] p-8 sm:p-10 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center border border-[#E3DED4] bg-[#F7F5F0] text-[#32145C]">
              <Lock className="h-4 w-4" aria-hidden="true" />
            </div>

            <h2
              id="almost-there-heading"
              className="mt-5 font-editorial text-[2rem] font-medium leading-[1.12] tracking-[-0.02em] text-[#17151B]"
            >
              Almost there!
            </h2>

            <p className="mt-3.5 text-[15px] leading-[1.68] text-[#5B5661]">
              Please wait a moment before accessing your FDE 2027 field guide. Your
              free guide will be ready shortly.
            </p>

            <button
              type="button"
              autoFocus
              onClick={() => setShowWaitModal(false)}
              className="mt-7 inline-flex min-h-[46px] min-w-[140px] items-center justify-center bg-[#32145C] px-7 py-2.5 text-[14px] font-medium text-[#F7F5F0] transition-colors hover:bg-[#431D78] cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
