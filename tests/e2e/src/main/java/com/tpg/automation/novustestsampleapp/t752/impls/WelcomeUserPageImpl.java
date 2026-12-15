package com.tpg.automation.novustestsampleapp.t752.impls;

import com.tpg.actions.Click;
import com.tpg.actions.Perform;
import com.tpg.actions.Performable;
import com.tpg.automation.novustestsampleapp.t752.pages.WelcomeUserPage;

public final class WelcomeUserPageImpl {

    private WelcomeUserPageImpl() {
    }

    public static Performable clickPersonalInformation() {
        return Perform.actions(Click.on(WelcomeUserPage.PERSONAL_INFORMATION_LINK)).log("clickPersonalInformation", "Click Personal Information");
    }

    public static Performable clickContactInformation() {
        return Perform.actions(Click.on(WelcomeUserPage.CONTACT_INFORMATION_LINK)).log("clickContactInformation", "Click Contact Information");
    }

    public static Performable clickHobby() {
        return Perform.actions(Click.on(WelcomeUserPage.HOBBY_LINK)).log("clickHobby", "Click Hobby");
    }
}
