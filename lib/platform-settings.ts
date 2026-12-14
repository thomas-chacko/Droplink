import connectDB from "@/server/db/connection";
import SettingModel from "@/server/models/Setting";

export interface PlatformSettings {
  maintenanceMode: boolean;
  maintenanceMessage: string;
  signupsEnabled: boolean;
  googleLoginEnabled: boolean;
  defaultTrialDays: number;
  reservedUsernames: string[];
  supportEmail: string;
}

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  maintenanceMode: false,
  maintenanceMessage: "We are performing scheduled maintenance. Please check back shortly.",
  signupsEnabled: true,
  googleLoginEnabled: true,
  defaultTrialDays: 7,
  reservedUsernames: [],
  supportEmail: "",
};

export async function getPlatformSettings(): Promise<PlatformSettings> {
  await connectDB();
  const docs = (await SettingModel.find().lean()) as unknown as Array<{
    key: string;
    value: unknown;
  }>;

  const merged: PlatformSettings = { ...DEFAULT_PLATFORM_SETTINGS };
  for (const doc of docs) {
    if (doc.key === "maintenanceMode") merged.maintenanceMode = Boolean(doc.value);
    else if (doc.key === "maintenanceMessage" && typeof doc.value === "string") {
      merged.maintenanceMessage = doc.value;
    } else if (doc.key === "signupsEnabled") merged.signupsEnabled = doc.value !== false;
    else if (doc.key === "googleLoginEnabled") merged.googleLoginEnabled = doc.value !== false;
    else if (doc.key === "defaultTrialDays" && typeof doc.value === "number") {
      merged.defaultTrialDays = doc.value;
    } else if (doc.key === "reservedUsernames" && Array.isArray(doc.value)) {
      merged.reservedUsernames = doc.value.map((v) => String(v).trim().toLowerCase()).filter(Boolean);
    } else if (doc.key === "supportEmail" && typeof doc.value === "string") {
      merged.supportEmail = doc.value.trim();
    }
  }

  return merged;
}

export function isExtraReservedUsername(username: string, reserved: string[]): boolean {
  const normalized = username.trim().toLowerCase();
  return reserved.includes(normalized);
}
