import "#elements/Divider";
import "#flow/components/ak-flow-card";
import PFAlert from "@patternfly/patternfly/components/Alert/alert.css";
import PFButton from "@patternfly/patternfly/components/Button/button.css";
import PFCheck from "@patternfly/patternfly/components/Check/check.css";
import PFContent from "@patternfly/patternfly/components/Content/content.css";
import PFForm from "@patternfly/patternfly/components/Form/form.css";
import PFFormControl from "@patternfly/patternfly/components/FormControl/form-control.css";
import PFInputGroup from "@patternfly/patternfly/components/InputGroup/input-group.css";
import PFLogin from "@patternfly/patternfly/components/Login/login.css";
import PFTitle from "@patternfly/patternfly/components/Title/title.css";

import { WithCapabilitiesConfig } from "#elements/mixins/capabilities";
import { SlottedTemplateResult } from "#elements/types";

import { AKFormErrors } from "#components/ak-field-errors";
import { AKLabel } from "#components/ak-label";

import { BaseStage } from "#flow/stages/base";
import { LocalePrompt } from "#flow/stages/prompt/components/locale";

import {
    CapabilitiesEnum,
    PromptChallenge,
    PromptChallengeResponseRequest,
    PromptTypeEnum,
    StagePrompt,
} from "@goauthentik/api";

import { msg } from "@lit/localize";
import { css, CSSResult, html } from "lit";
import { customElement } from "lit/decorators.js";
import { unsafeHTML } from "lit/directives/unsafe-html.js";

/**
 * payware: translates the prompt labels our blueprints set, which reach the page in English.
 * Translates common prompt labels to the current locale.
 * Falls back to the original label if no translation is found.
 * Uses case-insensitive matching for robustness.
 */
export function translatePromptLabel(label: string): string {
    const normalizedLabel = label.trim();
    const translations: Record<string, () => string> = {
        // Password variations
        "Password": () => msg("Password", { id: "prompt-label-password" }),
        "password": () => msg("Password", { id: "prompt-label-password" }),
        "New Password": () => msg("New Password", { id: "prompt-label-new-password" }),
        "New password": () => msg("New Password", { id: "prompt-label-new-password" }),
        "new password": () => msg("New Password", { id: "prompt-label-new-password" }),
        // Repeat password variations
        "Repeat New Password": () =>
            msg("Repeat New Password", { id: "prompt-label-repeat-new-password" }),
        "Repeat new password": () =>
            msg("Repeat New Password", { id: "prompt-label-repeat-new-password" }),
        "Password (repeat)": () =>
            msg("Password (repeat)", { id: "prompt-label-password-repeat" }),
        "password (repeat)": () =>
            msg("Password (repeat)", { id: "prompt-label-password-repeat" }),
        "Repeat Password": () => msg("Repeat Password", { id: "prompt-label-repeat-password" }),
        "Repeat password": () => msg("Repeat Password", { id: "prompt-label-repeat-password" }),
        "repeat password": () => msg("Repeat Password", { id: "prompt-label-repeat-password" }),
        "Confirm Password": () => msg("Repeat Password", { id: "prompt-label-repeat-password" }),
        "Confirm password": () => msg("Repeat Password", { id: "prompt-label-repeat-password" }),
        "confirm password": () => msg("Repeat Password", { id: "prompt-label-repeat-password" }),
        // Name fields
        "First Name": () => msg("First Name", { id: "prompt-label-first-name" }),
        "First name": () => msg("First Name", { id: "prompt-label-first-name" }),
        "first name": () => msg("First Name", { id: "prompt-label-first-name" }),
        "Last Name": () => msg("Last Name", { id: "prompt-label-last-name" }),
        "Last name": () => msg("Last Name", { id: "prompt-label-last-name" }),
        "last name": () => msg("Last Name", { id: "prompt-label-last-name" }),
        // Other fields
        "Email": () => msg("Email", { id: "prompt-label-email" }),
        "email": () => msg("Email", { id: "prompt-label-email" }),
        "Username": () => msg("Username", { id: "prompt-label-username" }),
        "username": () => msg("Username", { id: "prompt-label-username" }),
        // Language preference
        "Preferred Language": () =>
            msg("Preferred Language", { id: "prompt-label-preferred-language" }),
        "preferred language": () =>
            msg("Preferred Language", { id: "prompt-label-preferred-language" }),
    };
    return translations[normalizedLabel]?.() ?? label;
}

/**
 * Translates common prompt placeholder text to the current locale.
 * Falls back to the original text if no translation is found.
 */
function translatePromptPlaceholder(placeholder: string): string {
    const normalizedPlaceholder = placeholder.trim();
    const translations: Record<string, () => string> = {
        // Password placeholders
        "Password": () => msg("Password", { id: "prompt-placeholder-password" }),
        "password": () => msg("Password", { id: "prompt-placeholder-password" }),
        "New Password": () => msg("New Password", { id: "prompt-placeholder-new-password" }),
        "New password": () => msg("New Password", { id: "prompt-placeholder-new-password" }),
        "Password (repeat)": () =>
            msg("Password (repeat)", { id: "prompt-placeholder-password-repeat" }),
        "Repeat New Password": () =>
            msg("Repeat New Password", { id: "prompt-placeholder-repeat-new-password" }),
        "Repeat Password": () =>
            msg("Repeat Password", { id: "prompt-placeholder-repeat-password" }),
        // Name placeholders
        "First Name": () => msg("First Name", { id: "prompt-placeholder-first-name" }),
        "Last Name": () => msg("Last Name", { id: "prompt-placeholder-last-name" }),
    };
    return translations[normalizedPlaceholder]?.() ?? placeholder;
}

/**
 * Translates common prompt sub_text/help text to the current locale.
 * Falls back to the original text if no translation is found.
 */
function translatePromptSubText(subText: string): string {
    const translations: Record<string, () => string> = {
        "Password must be at least 8 characters and include uppercase, lowercase, number, and special character.":
            () =>
                msg(
                    "Password must be at least 8 characters and include uppercase, lowercase, number, and special character.",
                    { id: "prompt-subtext-password-requirements" },
                ),
    };
    return translations[subText]?.() ?? subText;
}

// Fixes horizontal rule <hr> warning in select dropdowns.

/**
 * @property {PromptChallenge} challenge - The challenge provided to this stage.
 * @property {StageHost} host - The host managing this stage.
 */
@customElement("ak-stage-prompt")
export class PromptStage extends WithCapabilitiesConfig(
    BaseStage<PromptChallenge, PromptChallengeResponseRequest>,
) {
    static shadowRootOptions: ShadowRootInit = BaseStage.shadowRootOptions;

    static styles: CSSResult[] = [
        PFLogin,
        PFAlert,
        PFContent,
        PFForm,
        PFFormControl,
        PFInputGroup,
        PFTitle,
        PFButton,
        PFCheck,
        css`
            textarea {
                min-height: 4em;
                max-height: 15em;
                resize: vertical;
            }
        `,
    ];

    protected isAlertPromptType(prompt: StagePrompt): boolean {
        return (
            prompt.type === PromptTypeEnum.AlertInfo ||
            prompt.type === PromptTypeEnum.AlertWarning ||
            prompt.type === PromptTypeEnum.AlertDanger
        );
    }

    protected renderPromptAlert(
        prompt: StagePrompt,
        level: "info" | "warning" | "danger",
        icon: string,
    ): SlottedTemplateResult {
        return html`<div class="pf-c-alert pf-m-${level} pf-m-inline">
            <div class="pf-c-alert__icon">
                <i class="fas fa-fw ${icon}" aria-hidden="true"></i>
            </div>
            ${prompt.label ? html`<h4 class="pf-c-alert__title">${prompt.label}</h4>` : null}
            <div class="pf-c-alert__description pf-c-content">
                ${unsafeHTML(prompt.initialValue)}
            </div>
        </div>`;
    }

    protected renderPromptInner(prompt: StagePrompt): SlottedTemplateResult {
        const fieldId = `field-${prompt.fieldKey}`;

        switch (prompt.type) {
            case PromptTypeEnum.Text:
                return html`<input
                    type="text"
                    id=${fieldId}
                    name="${prompt.fieldKey}"
                    placeholder="${translatePromptPlaceholder(prompt.placeholder)}"
                    autocomplete="off"
                    class="pf-c-form-control"
                    ?required=${prompt.required}
                    value="${prompt.initialValue}"
                />`;
            case PromptTypeEnum.TextArea:
                return html`<textarea
                    id=${fieldId}
                    name="${prompt.fieldKey}"
                    placeholder="${prompt.placeholder}"
                    autocomplete="off"
                    class="pf-c-form-control"
                    ?required=${prompt.required}
                >
${prompt.initialValue}</textarea>`;
            case PromptTypeEnum.TextReadOnly:
                return html`<input
                    type="text"
                    id=${fieldId}
                    name="${prompt.fieldKey}"
                    placeholder="${prompt.placeholder}"
                    class="pf-c-form-control"
                    readonly
                    value="${prompt.initialValue}"
                />`;
            case PromptTypeEnum.TextAreaReadOnly:
                return html`<textarea
                    id=${fieldId}
                    name="${prompt.fieldKey}"
                    placeholder="${prompt.placeholder}"
                    class="pf-c-form-control"
                    readonly
                >
${prompt.initialValue}</textarea>`;
            case PromptTypeEnum.Username:
                return html`<input
                    type="text"
                    id=${fieldId}
                    name="${prompt.fieldKey}"
                    placeholder="${prompt.placeholder}"
                    autocomplete="username"
                    spellcheck="false"
                    class="pf-c-form-control"
                    ?required=${prompt.required}
                    value="${prompt.initialValue}"
                />`;
            case PromptTypeEnum.Email:
                return html`<input
                    type="email"
                    id=${fieldId}
                    autocomplete="email"
                    name="${prompt.fieldKey}"
                    placeholder="${prompt.placeholder}"
                    class="pf-c-form-control"
                    ?required=${prompt.required}
                    value="${prompt.initialValue}"
                />`;
            case PromptTypeEnum.Password:
                return html`<input
                    type="password"
                    id=${fieldId}
                    name="${prompt.fieldKey}"
                    placeholder="${translatePromptPlaceholder(prompt.placeholder)}"
                    autocomplete="new-password"
                    class="pf-c-form-control"
                    ?required=${prompt.required}
                />`;
            case PromptTypeEnum.Number:
                return html`<input
                    type="number"
                    id=${fieldId}
                    name="${prompt.fieldKey}"
                    placeholder="${prompt.placeholder}"
                    class="pf-c-form-control"
                    ?required=${prompt.required}
                    value="${prompt.initialValue}"
                />`;
            case PromptTypeEnum.Date:
                return html`<input
                    type="date"
                    id=${fieldId}
                    name="${prompt.fieldKey}"
                    placeholder="${prompt.placeholder}"
                    class="pf-c-form-control"
                    ?required=${prompt.required}
                    value="${prompt.initialValue}"
                />`;
            case PromptTypeEnum.DateTime:
                return html`<input
                    type="datetime"
                    id=${fieldId}
                    name="${prompt.fieldKey}"
                    placeholder="${prompt.placeholder}"
                    class="pf-c-form-control"
                    ?required=${prompt.required}
                    value="${prompt.initialValue}"
                />`;
            case PromptTypeEnum.File:
                return html`<input
                    type="file"
                    id=${fieldId}
                    name="${prompt.fieldKey}"
                    placeholder="${prompt.placeholder}"
                    class="pf-c-form-control"
                    ?required=${prompt.required}
                    value="${prompt.initialValue}"
                />`;
            case PromptTypeEnum.Separator:
                return html`<ak-divider>${prompt.placeholder}</ak-divider>`;
            case PromptTypeEnum.Hidden:
                return html`<input
                    type="hidden"
                    id=${fieldId}
                    name="${prompt.fieldKey}"
                    value="${prompt.initialValue}"
                    class="pf-c-form-control"
                    ?required=${prompt.required}
                />`;
            case PromptTypeEnum.Static:
                return html`<p>${unsafeHTML(prompt.initialValue)}</p>`;
            case PromptTypeEnum.AlertInfo:
                return this.renderPromptAlert(prompt, "info", "fa-info-circle");
            case PromptTypeEnum.AlertWarning:
                return this.renderPromptAlert(prompt, "warning", "fa-exclamation-triangle");
            case PromptTypeEnum.AlertDanger:
                return this.renderPromptAlert(prompt, "danger", "fa-exclamation-circle");
            case PromptTypeEnum.Dropdown:
                return html`<select class="pf-c-form-control" name="${prompt.fieldKey}">
                    ${prompt.choices?.map((choice) => {
                        return html`<option
                            value="${choice.value}"
                            ?selected=${prompt.initialValue === choice.value}
                        >
                            ${choice.label}
                        </option>`;
                    })}
                </select>`;
            case PromptTypeEnum.RadioButtonGroup:
                return html`${(prompt.choices || []).map((choice) => {
                    const id = `${prompt.fieldKey}-${choice.value}`;

                    return html`<div class="pf-c-check">
                        <input
                            type="radio"
                            class="pf-c-check__input"
                            name="${prompt.fieldKey}"
                            id="${id}"
                            ?checked="${prompt.initialValue === choice.value}"
                            ?required="${prompt.required}"
                            value="${choice.value}"
                        />
                        <label class="pf-c-check__label" for=${id}>${choice.label}</label>
                    </div> `;
                })}`;
            case PromptTypeEnum.AkLocale: {
                return LocalePrompt({
                    activeLanguageTag: this.activeLanguageTag,
                    prompt,
                    fieldId,
                    debug: this.can(CapabilitiesEnum.CanDebug),
                });
            }
            default:
                return html`<p>invalid type '${prompt.type}'</p>`;
        }
    }

    protected renderPromptHelpText(prompt: StagePrompt): SlottedTemplateResult {
        if (!prompt.subText) {
            return null;
        }

        const translatedSubText = translatePromptSubText(prompt.subText);
        return html`<p class="pf-c-form__helper-text">${unsafeHTML(translatedSubText)}</p>`;
    }

    protected shouldRenderInWrapper(prompt: StagePrompt): boolean {
        // Special types that aren't rendered in a wrapper
        return !(
            prompt.type === PromptTypeEnum.Static ||
            prompt.type === PromptTypeEnum.Hidden ||
            prompt.type === PromptTypeEnum.Separator ||
            this.isAlertPromptType(prompt)
        );
    }

    protected renderField(prompt: StagePrompt): SlottedTemplateResult {
        const translatedLabel = translatePromptLabel(prompt.label);
        // Checkbox is rendered differently
        if (prompt.type === PromptTypeEnum.Checkbox) {
            const translatedSubText = prompt.subText ? translatePromptSubText(prompt.subText) : "";
            return html`<div class="pf-c-check">
                <input
                    type="checkbox"
                    class="pf-c-check__input"
                    id="${prompt.fieldKey}"
                    name="${prompt.fieldKey}"
                    ?checked=${prompt.initialValue !== ""}
                    ?required=${prompt.required}
                />
                <label class="pf-c-check__label" for="${prompt.fieldKey}">${translatedLabel}</label>
                ${
                    prompt.required
                        ? html`<p class="pf-c-form__helper-text">${msg("Required.")}</p>`
                        : null
                }
                <p class="pf-c-form__helper-text">${unsafeHTML(translatedSubText)}</p>
            </div>`;
        }

        if (this.shouldRenderInWrapper(prompt)) {
            const errors = this.challenge?.responseErrors?.[prompt.fieldKey];

            return html`<div class="pf-c-form__group">
                ${AKLabel(
                    {
                        required: prompt.required,
                        htmlFor: `field-${prompt.fieldKey}`,
                    },
                    translatedLabel,
                )}
                ${this.renderPromptInner(prompt)} ${this.renderPromptHelpText(prompt)}
                ${AKFormErrors({ errors })}
            </div>`;
        }

        return html`${this.renderPromptInner(prompt)} ${this.renderPromptHelpText(prompt)}`;
    }

    protected renderContinue(): SlottedTemplateResult {
        return html`<fieldset class="ak-c-fieldset pf-c-form__group pf-m-action">
            <legend class="sr-only">${msg("Form actions")}</legend>
            <button name="continue" type="submit" class="pf-c-button pf-m-primary pf-m-block">
                ${msg("Continue")}
            </button>
        </fieldset>`;
    }

    protected override render(): SlottedTemplateResult {
        return html`<ak-flow-card .challenge=${this.challenge}>
            <form class="pf-c-form" @submit=${this.submitForm}>
                ${Array.from(this.challenge?.fields || [], (prompt) => {
                    return this.renderField(prompt);
                })}
                ${this.renderNonFieldErrors()} ${this.renderContinue()}
            </form>
        </ak-flow-card>`;
    }
}

export default PromptStage;

declare global {
    interface HTMLElementTagNameMap {
        "ak-stage-prompt": PromptStage;
    }
}
