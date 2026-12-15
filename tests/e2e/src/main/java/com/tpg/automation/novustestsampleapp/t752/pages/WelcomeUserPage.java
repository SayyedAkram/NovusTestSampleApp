package com.tpg.automation.novustestsampleapp.t752.pages;

import com.tpg.locatorstrategy.LocateBy;

public final class WelcomeUserPage {

    private WelcomeUserPage() {
    }

    public static final String HEADINGS_LEVEL_1 = LocateBy.css("h1");
    public static final String NUMBERED_LISTS = LocateBy.css("ol");
    public static final String NUMBERED_LIST_ITEMS = LocateBy.css("ol > li");
    public static final String NUMBERED_LIST_LINKS = LocateBy.css("ol a");
    public static final String ALL_LINKS = LocateBy.css("a");
    public static final String BULLET_LISTS = LocateBy.css("ul");
    public static final String LINKS_WITH_TARGET = LocateBy.css("a[target]");
    public static final String PERSONAL_INFORMATION_LINK = LocateBy.withExactCssText("a", "Personal Information");
    public static final String CONTACT_INFORMATION_LINK = LocateBy.withExactCssText("a", "Contact Information");
    public static final String HOBBY_LINK = LocateBy.withExactCssText("a", "Hobby");
    public static final String PERSONAL_INFORMATION_HEADING = LocateBy.withExactCssText("h1", "Personal Information");
    public static final String CONTACT_INFORMATION_HEADING = LocateBy.withExactCssText("h1", "Contact Information");
    public static final String HOBBY_HEADING = LocateBy.withExactCssText("h1", "Hobby");
}
