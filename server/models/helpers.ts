import mongoose, { InferSchemaType, Model, Schema } from "mongoose";

// Reuses the compiled model across hot reloads and serverless invocations.
export function defineModel<S extends Schema>(name: string, schema: S): Model<InferSchemaType<S>> {
    return (
        (mongoose.models[name] as Model<InferSchemaType<S>> | undefined) ??
        (mongoose.model(name, schema) as unknown as Model<InferSchemaType<S>>)
    );
}

// Plan limits. `-1` for maxLinks / maxCustomDomains / maxTeamSeats means unlimited.
// Plan uses the defaults; User.limitOverrides uses the same fields without defaults.
export function planLimitFields(withDefaults: boolean) {
    const field = <T>(type: T, def: unknown) => (withDefaults ? { type, default: def } : { type });
    return {
        maxLinks: field(Number, -1),
        maxCustomDomains: field(Number, 0),
        maxTeamSeats: field(Number, 1),
        analyticsRetentionDays: field(Number, 7),
        canSchedule: field(Boolean, false),
        canRemoveBranding: field(Boolean, false),
        premiumThemes: field(Boolean, false),
        apiAccess: field(Boolean, false),
    };
}
