import type { DashboardSettingDefinition } from "@framework/DashboardSettings/DashboardSettingDefinition";

export type DashboardSettingUsageDefinition = {
    provides?: DashboardSettingDefinition<any, any>[];
    highlights?: DashboardSettingDefinition<any, any>[];
};
