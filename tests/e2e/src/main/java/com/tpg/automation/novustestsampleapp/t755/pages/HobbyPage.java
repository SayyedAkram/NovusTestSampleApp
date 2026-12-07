package com.tpg.automation.novustestsampleapp.t755.pages;

import com.tpg.locatorstrategy.LocateBy;

public final class HobbyPage {

    private HobbyPage() {
    }

    public static final String HEADING = LocateBy.withExactCssText("h1", "Hobby");
    public static final String BODY = LocateBy.css("body");
    public static final String LINKS = LocateBy.css("a");
    public static final String STYLESHEET_LINKS = LocateBy.css("link[rel=stylesheet]");
    public static final String SCRIPTS_STYLES_INLINE = LocateBy.css("script, style, [style]");
}
