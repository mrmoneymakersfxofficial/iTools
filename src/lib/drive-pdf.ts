export interface ResolvedTechnicalSheet {
  isExternal: boolean;
  isGoogleDrive: boolean;
  downloadUrl: string;
  previewUrl: string;
}

const DRIVE_FILE_REGEX = /\/file\/d\/([a-zA-Z0-9_-]+)/;
const DRIVE_PARAM_REGEX = /[?&]id=([a-zA-Z0-9_-]+)/;

export function extractGoogleDriveFileId(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed.includes("drive.google.com") && !trimmed.includes("docs.google.com")) {
    return null;
  }
  const pathMatch = trimmed.match(DRIVE_FILE_REGEX);
  if (pathMatch?.[1]) return pathMatch[1];

  const paramMatch = trimmed.match(DRIVE_PARAM_REGEX);
  if (paramMatch?.[1]) return paramMatch[1];

  return null;
}

export function resolveTechnicalSheet(
  technicalSheetUrl?: string | null,
  sku?: string | null
): ResolvedTechnicalSheet {
  const fallbackUrl = `/api/pdf/ficha-tecnica?sku=${encodeURIComponent(sku || "")}`;
  const raw = technicalSheetUrl?.trim();
  if (!raw) {
    return {
      isExternal: false,
      isGoogleDrive: false,
      downloadUrl: fallbackUrl,
      previewUrl: fallbackUrl,
    };
  }

  const driveId = extractGoogleDriveFileId(raw);
  if (driveId) {
    return {
      isExternal: true,
      isGoogleDrive: true,
      downloadUrl: `https://drive.google.com/uc?export=download&id=${driveId}`,
      previewUrl: `https://drive.google.com/file/d/${driveId}/preview`,
    };
  }

  return {
    isExternal: true,
    isGoogleDrive: false,
    downloadUrl: raw,
    previewUrl: raw,
  };
}
