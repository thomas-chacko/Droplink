import { handleError } from "@/lib/errors";
import { getPlatformSettings } from "@/lib/platform-settings";
import { ok } from "@/lib/response";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = await getPlatformSettings();
    return ok(
      {
        maintenanceMode: settings.maintenanceMode,
        maintenanceMessage: settings.maintenanceMessage,
        signupsEnabled: settings.signupsEnabled,
        googleLoginEnabled: settings.googleLoginEnabled,
        supportEmail: settings.supportEmail,
      },
      "Public platform settings fetched"
    );
  } catch (error) {
    return handleError(error);
  }
}
