import { isUserRoute } from "#elements/router/utils";

import { CurrentBrand, UiThemeEnum } from "@goauthentik/api";

import { deepmerge } from "deepmerge-ts";

export const DefaultBrand = {
    brandingLogo: "/static/dist/assets/icons/icon_left_brand.svg",
    brandingLogoThemedUrls: null,
    brandingFavicon: "/static/dist/assets/icons/icon.png",
    brandingFaviconThemedUrls: null,
    brandingTitle: "authentik",
    brandingCustomCss: "",
    // Empty string selects the bundled hexworld basemap (no tile server needed).
    brandingMapTiles: "",
    uiFooterLinks: [],
    uiTheme: UiThemeEnum.Automatic,
    matchedDomain: "",
    defaultLocale: "",
    flags: {
        flowsContinuousLogin: false,
    },
} as const satisfies CurrentBrand;

export enum UserDisplay {
    username = "username",
    name = "name",
    email = "email",
    none = "none",
}

export enum LayoutType {
    row = "row",
    column_2 = "2-column",
    column_3 = "3-column",
}

export interface UIConfig {
    enabledFeatures: {
        // API Request drawer in navbar
        apiDrawer: boolean;
        // Notification drawer in navbar
        notificationDrawer: boolean;
        // Settings in user dropdown
        settings: boolean;
        // Application edit in library (only shown when user is superuser)
        applicationEdit: boolean;
        // Search bar
        search: boolean;
        // Requests
        requests: boolean;
        // Agents
        agents: boolean;
        // "My applications" title on library page
        libraryTitle: boolean;
        // App group headers on library page
        appGroupHeaders: boolean;
    };
    userSettingsTabs: {
        // User details tab (always shown if flow configured)
        details: boolean;
        // Sessions tab
        sessions: boolean;
        // Consent tab
        consents: boolean;
        // MFA Devices tab
        mfa: boolean;
        // Connected services tab
        sources: boolean;
        // Tokens and App passwords tab
        tokens: boolean;
    };
    navbar: {
        userDisplay: UserDisplay;
    };
    theme: {
        base: UiThemeEnum;
        background: string;
        cardBackground: string;
    };
    pagination: {
        perPage: number;
    };
    layout: {
        type: LayoutType;
    };
    locale: string;
    defaults: {
        userPath: string;
    };
}

export const DefaultUIConfig = {
    enabledFeatures: {
        apiDrawer: true,
        notificationDrawer: true,
        settings: true,
        applicationEdit: true,
        search: true,
        requests: true,
        agents: true,
        libraryTitle: true,
        appGroupHeaders: true,
    },
    userSettingsTabs: {
        details: true,
        sessions: true,
        consents: true,
        mfa: true,
        sources: true,
        tokens: true,
    },
    layout: {
        type: LayoutType.row,
    },
    navbar: {
        userDisplay: UserDisplay.username,
    },
    theme: {
        base: UiThemeEnum.Automatic,
        background: "",
        cardBackground: "",
    },
    pagination: {
        perPage: 20,
    },
    locale: "",
    defaults: {
        userPath: "users",
    },
} as const satisfies UIConfig;

export function createUIConfig(overrides: Partial<UIConfig> = {}): UIConfig {
    return deepmerge(
        { ...DefaultUIConfig },
        {
            enabledFeatures: {
                apiDrawer: !isUserRoute(),
            },
        },
        overrides,
    );
}
