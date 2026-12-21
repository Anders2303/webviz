import { Tune } from "@mui/icons-material";

import { Button } from "@lib/components/Button";
import { Tooltip } from "@lib/components/Tooltip";
import { resolveClassNames } from "@lib/utils/resolveClassNames";

export type DashboardSettingIndicatorProps = {
    isControlled: boolean;
    dashboardSettingLabel: string;
    // Whether the dashboard value is available in the context of the setting it controls. @default true
    isValueValidHere?: boolean;

    onAddToDashboardSettings?: () => void;
};

/**
 * Shown after the label of a module's own setting (DPF or regular) while it is controlled by a dashboard
 * setting, so a controlled value is marked the same way everywhere.
 */
export function DashboardSettingIndicator(props: DashboardSettingIndicatorProps): React.ReactNode {
    const isValueValidHere = props.isValueValidHere ?? true;

    const tooltip = isValueValidHere
        ? `Controlled by the dashboard setting "${props.dashboardSettingLabel}"`
        : `Controlled by the dashboard setting "${props.dashboardSettingLabel}", whose value is not available here`;

    if (!props.isControlled) {
        return (
            <Tooltip delay="long" content="Add this as a dashboard settings" side="right">
                <Button
                    layoutClassName="opacity-0 focus-visible:opacity-100 hover:opacity-100 transition-opacity"
                    size="small"
                    iconOnly
                    variant="ghost"
                    tone="neutral"
                    onClick={props.onAddToDashboardSettings}
                >
                    <Tune fontSize="inherit" />
                </Button>
            </Tooltip>
        );
    }

    return (
        <Tooltip content={tooltip} side="right">
            {/* Using a span to ensure the tooltip has a child with enabled pointer-events */}
            <span
                aria-label={tooltip}
                className={resolveClassNames("inline-flex items-center", {
                    "text-accent-subtle": isValueValidHere,
                    "text-info-subtle": !isValueValidHere,
                })}
            >
                <Tune fontSize="inherit" />
            </span>
        </Tooltip>
    );
}
