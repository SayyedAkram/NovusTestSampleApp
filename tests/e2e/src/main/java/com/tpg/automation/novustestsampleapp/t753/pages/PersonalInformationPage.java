package com.tpg.automation.novustestsampleapp.t753.pages;

import com.tpg.locatorstrategy.LocateBy;

public final class PersonalInformationPage {

    private PersonalInformationPage() {
    }

    public static final String HEADING = LocateBy.withExactCssText("h1", "Personal Information");
    public static final String BODY = LocateBy.css("body");
    public static final String LINKS = LocateBy.css("a");
    public static final String STYLESHEET_LINKS = LocateBy.css("link[rel=stylesheet]");
    public static final String SCRIPTS_STYLES_INLINE = LocateBy.css("script, style, [style]");
}
