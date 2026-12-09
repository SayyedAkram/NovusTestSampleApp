package com.tpg.automation.novustestsampleapp.t751.pages;

import com.tpg.locatorstrategy.LocateBy;

public final class WelcomeHomePage {

    private WelcomeHomePage() {
    }

    public static final String HEADING = LocateBy.withExactCssText("h1", "Welcome User");
    public static final String HEADINGS_LEVEL_1 = LocateBy.css("h1");
    public static final String DOCUMENT_ROOT = LocateBy.css("html");
}
