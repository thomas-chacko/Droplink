import SettingModel from "@/server/models/Setting";

export type CronJobName = "trials" | "weekly-digest" | "analytics";

export interface CronRunRecord {
    lastRunAt: string;
    status: "ok";
    summary?: Record<string, unknown>;
}

const CRON_KEYS: Record<CronJobName, string> = {
    trials: "cronStatus:trials",
    "weekly-digest": "cronStatus:weekly-digest",
    analytics: "cronStatus:analytics",
};

export async function recordCronRun(
    job: CronJobName,
    summary?: Record<string, unknown>
): Promise<void> {
    const key = CRON_KEYS[job];
    const value: CronRunRecord = {
        lastRunAt: new Date().toISOString(),
        status: "ok",
        summary,
    };
    await SettingModel.updateOne(
        { key },
        { $set: { value } },
        { upsert: true }
    );
}

export async function getCronStatuses(): Promise<Record<CronJobName, CronRunRecord | null>> {
    const docs = await SettingModel.find({
        key: { $in: Object.values(CRON_KEYS) },
    })
        .select("key value")
        .lean() as Array<{ key: string; value?: CronRunRecord }>;

    const byKey = new Map(docs.map((d) => [d.key, d.value ?? null]));

    return {
        trials: byKey.get(CRON_KEYS.trials) ?? null,
        "weekly-digest": byKey.get(CRON_KEYS["weekly-digest"]) ?? null,
        analytics: byKey.get(CRON_KEYS.analytics) ?? null,
    };
}
