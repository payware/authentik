import { TargetLanguageTag } from "#common/ui/locale/definitions";
import { applyLocaleChange } from "#common/ui/locale/persist";

import { AKElement } from "#elements/Base";
import Styles from "#elements/locale/ak-locale-links.css";
import { WithLocale } from "#elements/mixins/locale";

import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";

/**
 * payware-specific locale selector with text links
 * Displays: English | Български | Español
 * Positioned at bottom-left to match portal design
 *
 * The locale is fixed for the lifetime of a page: a click persists the choice in the Django
 * language cookie and reloads, as upstream's ak-locale-select does, so server-rendered flow
 * strings come back in the new language too.
 */
@customElement("ak-locale-links")
export class AKLocaleLinks extends WithLocale(AKElement) {
    public static readonly styles = [Styles];

    // Languages supported by payware (EN, BG, ES)
    private readonly supportedLocales: Array<{ tag: TargetLanguageTag; label: string }> = [
        { tag: "en", label: "English" },
        { tag: "bg-BG", label: "Български" },
        { tag: "es-ES", label: "Español" },
    ];

    private handleLocaleChange(event: Event, tag: TargetLanguageTag) {
        event.preventDefault();

        if (tag === this.activeLanguageTag) return;

        applyLocaleChange(tag);
    }

    protected override render() {
        const activeLocaleTag = this.activeLanguageTag;

        return html`
            <div class="locale-links">
                <svg
                    class="icon"
                    role="img"
                    aria-hidden="true"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 32 32"
                >
                    <path
                        d="M27.85 29H30l-6-15h-2.35l-6 15h2.15l1.6-4h6.85Zm-7.65-6 2.62-6.56L25.45 23ZM18 7V5h-7V2H9v3H2v2h10.74a14.7 14.7 0 0 1-3.19 6.18A13.5 13.5 0 0 1 7.26 9h-2.1a16.5 16.5 0 0 0 3 5.58A16.8 16.8 0 0 1 3 18l.75 1.86A18.5 18.5 0 0 0 9.53 16a16.9 16.9 0 0 0 5.76 3.84L16 18a14.5 14.5 0 0 1-5.12-3.37A17.64 17.64 0 0 0 14.8 7Z"
                    />
                </svg>
                ${this.supportedLocales.map((locale, index) => {
                    const isActive = activeLocaleTag === locale.tag;
                    return html`
                        ${index > 0 ? html`<span class="separator">|</span>` : ""}
                        <a
                            href="#"
                            role="button"
                            lang=${locale.tag}
                            aria-current=${isActive ? "true" : "false"}
                            class=${classMap({ active: isActive })}
                            @click=${(event: Event) => this.handleLocaleChange(event, locale.tag)}
                        >
                            ${locale.label}
                        </a>
                    `;
                })}
            </div>
        `;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "ak-locale-links": AKLocaleLinks;
    }
}
