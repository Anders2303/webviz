import React from "react";

import { useAtomValue } from "jotai";

import type { SettingAnnotation } from "@lib/components/Setting";
import { useSettingReportFieldAnnotations, useSettingReportFieldStatus } from "@lib/components/Setting";
import { TextInput } from "@lib/components/TextInput";
import { resolveClassNames } from "@lib/utils/resolveClassNames";

import type { DashboardSettingDefinition } from "../DashboardSettingDefinition";
import { DashboardSettingsServiceAtom } from "../DashboardSettingsServiceAtom";

import { DashboardSettingIndicator } from "./DashboardSettingIndicator";

export type DashboardControlledSettingProps<TValue> = {
    // The label of the setting
    label: string;
    // The dashboard value
    value: TValue;
    // The value to use when quick-adding the value
    currentLocalValue?: TValue;
    // Whether the dashboard value is valid in the context of the setting it controls
    isValueValidHere: boolean;
    // Whether the setting is currently controlled by the dashboard setting
    isControlled: boolean;
    // Whether the setting is disabled (e.g. not applicable in the current mode) - the dashboard value is still shown,
    // muted, but an invalid value is not reported
    isDisabled?: boolean;
    // The dashboard setting controlling the value - provides the default representation of it
    controlledBy: DashboardSettingDefinition<TValue, any>;
    // Opt-out of the dashboard setting's value representation
    valueRepresentation?: (value: TValue) => string;
    // Render prop receiving the label (with the dashboard setting indicator while controlled) and a function wrapping
    // the setting's regular editor - which is replaced by the dashboard value while the setting is controlled
    children: (label: React.ReactNode, wrapSetting: (editor: React.ReactNode) => React.ReactNode) => React.ReactNode;
};

/**
 * Handles a setting that can be controlled by a dashboard setting: provides the label with the dashboard setting
 * indicator, and wraps the regular editor so the dashboard value is shown as text (or a message when it is not
 * valid here) while controlled.
 */
export function DashboardControlledSetting<TValue>(props: DashboardControlledSettingProps<TValue>): React.ReactNode {
    const dashboardSettingsService = useAtomValue(DashboardSettingsServiceAtom);

    const isInvalidDashboardValue = props.isControlled && !props.isValueValidHere;
    const shouldReportInvalidDashboardValue = isInvalidDashboardValue && !props.isDisabled;

    const annotations = React.useMemo<SettingAnnotation[] | null>(
        () =>
            shouldReportInvalidDashboardValue
                ? [
                      {
                          type: "info",
                          message: `Dashboard setting value for "${props.label}" is not valid here`,
                          source: "dashboardSetting",
                      },
                  ]
                : null,
        [shouldReportInvalidDashboardValue, props.label],
    );
    const fieldStatus = shouldReportInvalidDashboardValue
        ? { hasInvalidValue: false, hasError: false, hasWarning: false, hasInfo: true }
        : null;

    // Reported on behalf of the field the children render.
    useSettingReportFieldAnnotations(annotations);
    useSettingReportFieldStatus(fieldStatus);

    const label = (
        <span className="gap-x-2xs flex items-center">
            {props.label}
            <DashboardSettingIndicator
                isControlled={props.isControlled}
                dashboardSettingLabel={props.controlledBy.label}
                isValueValidHere={props.isValueValidHere}
                onAddToDashboardSettings={() => {
                    dashboardSettingsService?.addSetting(props.controlledBy, { value: props.currentLocalValue });
                }}
            />
        </span>
    );

    function wrapSetting(editor: React.ReactNode): React.ReactNode {
        if (!props.isControlled) {
            return editor;
        }

        if (!props.isValueValidHere) {
            return (
                <div
                    className={resolveClassNames(
                        // Should match height of text-input
                        "min-h-selectable-md text-warning-subtle text-body-sm flex items-center",
                        {
                            "opacity-50": props.isDisabled,
                        },
                    )}
                >
                    <i>Dashboard value not valid here</i>
                </div>
            );
        }

        return (
            <TextInput
                layoutClassName="text-accent-subtle"
                readOnly
                value={
                    props.valueRepresentation
                        ? props.valueRepresentation(props.value)
                        : props.controlledBy.valueRepresentation(props.value)
                }
            />
        );
    }

    return props.children(label, wrapSetting);
}
