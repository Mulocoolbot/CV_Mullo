"use client";

import { useCallback, useEffect, useState } from "react";
import type {
  ProjectDownloadConfig,
  ReleaseAssetInfo,
  ReleasePlatform,
} from "@/types/cv";

export type ReleaseFetchStatus = "loading" | "ready" | "fallback";

export interface ParsedReleaseData {
  version: string;
  publishedAt: string;
  assets: ReleaseAssetInfo[];
}

export interface UseMfitReleaseResult extends ParsedReleaseData {
  status: ReleaseFetchStatus;
  primaryAsset: ReleaseAssetInfo | null;
  retry: () => void;
}

interface GithubReleaseAssetPayload {
  name: string;
  browser_download_url: string;
  size?: number;
}

interface CachedReleaseRecord {
  fetchedAt: number;
  data: ParsedReleaseData;
}

const CACHE_TTL_MS = 15 * 60 * 1000;
const FAILURE_COOLDOWN_MS = 5 * 60 * 1000;
const inFlightRequests = new Map<string, Promise<ParsedReleaseData | null>>();
const failedEndpoints = new Map<string, number>();

export function resetReleaseRequestCache(): void {
  inFlightRequests.clear();
  failedEndpoints.clear();
}

export function formatAssetSizeMb(sizeBytes?: number): string | null {
  if (typeof sizeBytes !== "number" || !Number.isFinite(sizeBytes) || sizeBytes <= 0) {
    return null;
  }
  return `${(sizeBytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isValidGithubAsset(item: unknown): item is GithubReleaseAssetPayload {
  if (typeof item !== "object" || item === null) return false;
  const record = item as Record<string, unknown>;
  return (
    typeof record.name === "string" &&
    record.name.length > 0 &&
    typeof record.browser_download_url === "string" &&
    record.browser_download_url.startsWith("https://")
  );
}

function pickInstallerAsset(
  assets: GithubReleaseAssetPayload[],
  platform: ReleasePlatform
): GithubReleaseAssetPayload | null {
  const ext = platform === "android" ? ".apk" : ".ipa";
  const matching = assets.filter((asset) => asset.name.toLowerCase().endsWith(ext));
  if (matching.length === 0) return null;

  if (platform === "android") {
    return (
      matching.find((a) => a.name.toLowerCase() === "mfit.apk") ??
      matching.find((a) => !a.name.toLowerCase().includes("debug")) ??
      matching[0]
    );
  }
  return (
    matching.find((a) => !a.name.toLowerCase().includes("unsigned")) ??
    matching[0]
  );
}

export function parseGithubReleasePayload(
  payload: unknown,
  config: ProjectDownloadConfig
): ParsedReleaseData | null {
  if (typeof payload !== "object" || payload === null) return null;
  const record = payload as Record<string, unknown>;
  if (typeof record.tag_name !== "string" || !record.tag_name.trim()) return null;
  if (!Array.isArray(record.assets)) return null;

  const validAssets = record.assets.filter(isValidGithubAsset);
  const resolvedAssets: ReleaseAssetInfo[] = [];

  for (const platform of ["android", "ios"] as const) {
    const picked = pickInstallerAsset(validAssets, platform);
    if (!picked) continue;
    const fallbackMeta = config.fallbackAssets.find((a) => a.platform === platform);
    resolvedAssets.push({
      platform,
      label: fallbackMeta?.label ?? {
        id: platform === "android" ? "Android (.apk)" : "iOS (.ipa)",
        en: platform === "android" ? "Android (.apk)" : "iOS (.ipa)",
      },
      fileName: picked.name,
      downloadUrl: picked.browser_download_url,
      sizeBytes: typeof picked.size === "number" ? picked.size : fallbackMeta?.sizeBytes,
      installNote: fallbackMeta?.installNote ?? { id: "", en: "" },
    });
  }

  if (resolvedAssets.length === 0) return null;

  return {
    version: record.tag_name.trim(),
    publishedAt:
      typeof record.published_at === "string"
        ? record.published_at
        : config.fallbackPublishedAt,
    assets: resolvedAssets,
  };
}

function readCachedRelease(cacheKey: string): ParsedReleaseData | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(cacheKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedReleaseRecord>;
    if (
      typeof parsed.fetchedAt !== "number" ||
      Date.now() - parsed.fetchedAt > CACHE_TTL_MS ||
      !parsed.data ||
      typeof parsed.data.version !== "string" ||
      !Array.isArray(parsed.data.assets) ||
      parsed.data.assets.length === 0
    ) {
      window.sessionStorage.removeItem(cacheKey);
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
}

function writeCachedRelease(cacheKey: string, data: ParsedReleaseData): void {
  if (typeof window === "undefined") return;
  try {
    const record: CachedReleaseRecord = { fetchedAt: Date.now(), data };
    window.sessionStorage.setItem(cacheKey, JSON.stringify(record));
  } catch {
    // Ignore storage quota or private-mode access errors.
  }
}

function clearCachedRelease(cacheKey: string): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(cacheKey);
  } catch {
    // Ignore storage access errors.
  }
}

async function fetchAndCacheRelease(
  config: ProjectDownloadConfig
): Promise<ParsedReleaseData | null> {
  const failedAt = failedEndpoints.get(config.apiEndpoint);
  if (failedAt !== undefined && Date.now() - failedAt < FAILURE_COOLDOWN_MS) {
    return null;
  }

  const existing = inFlightRequests.get(config.apiEndpoint);
  if (existing) return existing;

  const task = (async () => {
    try {
      const response = await fetch(config.apiEndpoint, {
        headers: { Accept: "application/vnd.github+json" },
      });
      if (!response.ok) {
        failedEndpoints.set(config.apiEndpoint, Date.now());
        return null;
      }
      const json: unknown = await response.json();
      const parsed = parseGithubReleasePayload(json, config);
      if (parsed) {
        failedEndpoints.delete(config.apiEndpoint);
        writeCachedRelease(config.cacheKey, parsed);
      } else {
        failedEndpoints.set(config.apiEndpoint, Date.now());
      }
      return parsed;
    } catch {
      failedEndpoints.set(config.apiEndpoint, Date.now());
      return null;
    } finally {
      inFlightRequests.delete(config.apiEndpoint);
    }
  })();

  inFlightRequests.set(config.apiEndpoint, task);
  return task;
}

function detectIosDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  return (
    /(iPhone|iPad|iPod)/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

export function useMfitRelease(
  config?: ProjectDownloadConfig
): UseMfitReleaseResult {
  const [data, setData] = useState<ParsedReleaseData>(() => ({
    version: config?.fallbackVersion ?? "",
    publishedAt: config?.fallbackPublishedAt ?? "",
    assets: config?.fallbackAssets ?? [],
  }));
  const [status, setStatus] = useState<ReleaseFetchStatus>("loading");
  const [isIosClient, setIsIosClient] = useState(false);

  useEffect(() => {
    if (!config) return;
    let cancelled = false;

    const loadRelease = async () => {
      await Promise.resolve();
      if (cancelled) return;
      setIsIosClient(detectIosDevice());

      const cached = readCachedRelease(config.cacheKey);
      if (cached) {
        setData(cached);
        setStatus("ready");
        return;
      }

      const fetched = await fetchAndCacheRelease(config);
      if (cancelled) return;
      if (fetched) {
        setData(fetched);
        setStatus("ready");
      } else {
        setData({
          version: config.fallbackVersion,
          publishedAt: config.fallbackPublishedAt,
          assets: config.fallbackAssets,
        });
        setStatus("fallback");
      }
    };

    void loadRelease();
    return () => {
      cancelled = true;
    };
  }, [config]);

  const retry = useCallback(() => {
    if (!config) return;
    clearCachedRelease(config.cacheKey);
    inFlightRequests.delete(config.apiEndpoint);
    failedEndpoints.delete(config.apiEndpoint);
    setStatus("loading");
    void fetchAndCacheRelease(config).then((fetched) => {
      if (fetched) {
        setData(fetched);
        setStatus("ready");
      } else {
        setData({
          version: config.fallbackVersion,
          publishedAt: config.fallbackPublishedAt,
          assets: config.fallbackAssets,
        });
        setStatus("fallback");
      }
    });
  }, [config]);

  const primaryAsset =
    (isIosClient
      ? data.assets.find((a) => a.platform === "ios")
      : data.assets.find((a) => a.platform === "android")) ??
    data.assets[0] ??
    null;

  return { ...data, status, primaryAsset, retry };
}
