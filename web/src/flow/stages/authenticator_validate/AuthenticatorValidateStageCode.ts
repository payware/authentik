import "#flow/components/ak-flow-card";
import { formatDeviceChallengeMessage } from "#common/labels";

import { AKFormErrors } from "#components/ak-field-errors";
import { AKLabel } from "#components/ak-label";

import { BaseDeviceStage } from "#flow/stages/authenticator_validate/base";
import { PasswordManagerPrefill } from "#flow/stages/identification/IdentificationStage";

import {
    AuthenticatorValidationChallenge,
    AuthenticatorValidationChallengeResponseRequest,
    DeviceClassesEnum,
} from "@goauthentik/api";

import { msg } from "@lit/localize";
import { html, LitElement, TemplateResult } from "lit";
import { customElement } from "lit/decorators.js";

/**
 * Device classes whose codes are always six digits here: TOTP (our setup stage uses 6 digits),
 * SMS and email (authentik generates 6-digit tokens). Static backup tokens are longer and
 * alphanumeric, so they keep the Continue button.
 */
const AUTO_SUBMIT_CLASSES: ReadonlySet<DeviceClassesEnum> = new Set([
    DeviceClassesEnum.Totp,
    DeviceClassesEnum.Sms,
    DeviceClassesEnum.Email,
]);

const AUTO_SUBMIT_PATTERN = /^\d{6}$/;

@customElement("ak-stage-authenticator-validate-code")
export class AuthenticatorValidateStageWebCode extends BaseDeviceStage<
    AuthenticatorValidationChallenge,
    AuthenticatorValidationChallengeResponseRequest
> {
    static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };

    /** Set once a complete code has been submitted, so one code is never sent twice. */
    #autoSubmitted = false;

    /**
     * Submit the form as soon as a complete code is in the field, whether typed, pasted or
     * filled by a password manager or the phone's one-time-code autofill. Spaces from a pasted
     * "123 456" are removed first. Editing the code after a rejected attempt re-arms it.
     */
    #onCodeInput = (event: Event): void => {
        const deviceClass = this.deviceChallenge?.deviceClass;
        if (!deviceClass || !AUTO_SUBMIT_CLASSES.has(deviceClass)) {
            return;
        }

        const input = event.target as HTMLInputElement;
        const code = input.value.replace(/\s/g, "");

        if (!AUTO_SUBMIT_PATTERN.test(code)) {
            this.#autoSubmitted = false;
            return;
        }
        if (this.#autoSubmitted) {
            return;
        }
        if (input.value !== code) {
            input.value = code;
        }

        this.#autoSubmitted = true;
        input.form?.requestSubmit();
    };

    render(): TemplateResult {
        const staticDevice = this.deviceChallenge?.deviceClass === DeviceClassesEnum.Static;

        return html`<form class="pf-c-form" @submit=${this.submitForm}>
            ${this.renderUserInfo()}
            <fieldset class="ak-c-fieldset pf-c-form__group">
                <legend class="sr-only">${msg("Authentication code")}</legend>
                ${AKLabel(
                    {
                        required: true,
                        htmlFor: "validation-code-input",
                    },
                    staticDevice ? msg("Static token") : msg("Authentication code"),
                )}
                <input
                    ${this.primaryFocusTarget.toRef()}
                    id="validation-code-input"
                    aria-describedby="validation-code-help"
                    type="text"
                    name="code"
                    inputmode=${staticDevice ? "text" : "numeric"}
                    pattern=${staticDevice ? "[0-9a-zA-Z\\-\\s]*" : "[0-9]*"}
                    placeholder=${msg("Type an authentication code...")}
                    autofocus
                    spellcheck="false"
                    autocomplete="one-time-code"
                    @input=${this.#onCodeInput}
                    class="pf-c-form-control pf-m-monospace"
                    value="${PasswordManagerPrefill.totp || ""}"
                    required
                />
                <div class="pf-c-form__helper-text" id="validation-code-help">
                    ${formatDeviceChallengeMessage(this.deviceChallenge)}
                </div>

                ${AKFormErrors({ errors: this.challenge?.responseErrors?.code })}
            </fieldset>

            <fieldset class="ak-c-fieldset pf-c-form__group pf-m-action">
                <legend class="sr-only">${msg("Form actions")}</legend>
                <button name="continue" type="submit" class="pf-c-button pf-m-primary pf-m-block">
                    ${msg("Continue")}
                </button>
                ${this.renderReturnToDevicePicker()}
            </fieldset>
        </form>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "ak-stage-authenticator-validate-code": AuthenticatorValidateStageWebCode;
    }
}
