package com.tpg.automation.novustestsampleapp.t751;

import com.tpg.actions.Launch;
import com.tpg.actions.Open;
import com.tpg.actions.Retrieve;
import com.tpg.actions.Waiting;
import com.tpg.annotations.Description;
import com.tpg.annotations.MetaData;
import com.tpg.annotations.Outcome;
import com.tpg.methods.Get;
import com.tpg.automation.novustestsampleapp.E2eTestBase;
import com.tpg.automation.novustestsampleapp.actors.AppUser;
import com.tpg.automation.novustestsampleapp.t751.pages.WelcomeHomePage;
import com.tpg.verification.NovusHardAssert;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;

import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.is;

public class T751E2eTests extends E2eTestBase {

    @BeforeClass
    public void openBrowser() {
        actor = new AppUser();
        actor.attemptsTo(Open.browser());
    }

    // aire:novus TC-E2E-01 case=614c932db78c22fd0c737ff1a90b782c2d7fec438ad1486121d02945aa1dff2b body=9dd92d25663a21db5d14bbb5ec6d6fccda1a5cca7f9bd381a4867a8d61251c7a
    @MetaData(author = "AIRE novus-automate", testCaseId = "TC-E2E-01", stories = {"751"}, category = "751-E2E")
    @Description("Home page shows one \"Welcome User\" heading and the right title — AC-1")
    @Outcome("The tab title is `Welcome User`.; `lang` is `en`; there is exactly `1` h1; its text is `Welcome User`.")
    @Test(groups = "P1")
    public void tcE2e01HomePageShowsOneWelcomeUserHeadingAndTheRightTitle() {
        step("Precondition: Server running");
        Get.atUrl(urlService.apiBaseUrl() + "/").execute().isOk();
        step("In Chrome, open `<base URL>/`.");
        actor.attemptsTo(Launch.website(urlService.baseUrl() + "/").withConfigs(pageOptions.getDefaultSetupOptions()));
        actor.wantsTo(NovusHardAssert.verify(actor.is(Waiting.on(WelcomeHomePage.HEADINGS_LEVEL_1).seconds(10)), is(true)).describedAs("server running — the home page is served"));
        step("Read the browser tab title.");
        actor.wantsTo(NovusHardAssert.verify(actor.usesBrowser().title(), equalTo("Welcome User")).describedAs("tab title is Welcome User"));
        step("Open developer tools, Console, and run `document.documentElement.lang` and `document.querySelectorAll('h1').length` and `document.querySelector('h1').textContent.trim()`.");
        actor.wantsTo(NovusHardAssert.verify(Retrieve.attribute("lang").ofLocator(WelcomeHomePage.DOCUMENT_ROOT).getAs(actor), equalTo("en")).describedAs("lang is en"));
        actor.wantsTo(NovusHardAssert.verify(Retrieve.count().ofLocator(WelcomeHomePage.HEADINGS_LEVEL_1).getAs(actor), equalTo("1")).describedAs("exactly 1 h1"));
        actor.wantsTo(NovusHardAssert.verify(Retrieve.text().ofLocator(WelcomeHomePage.HEADINGS_LEVEL_1).getAs(actor).trim(), equalTo("Welcome User")).describedAs("h1 text is Welcome User"));
    }

    // aire:novus TC-E2E-02 case=90c8d76f71310d6a0d2830c0eefc690e2346b4bff73943b5c0d9566da0411f21 body=f1789b1a244a241771545955f014fcd9bc11f2b6b39c69518e96f73b5b508edb
    @MetaData(author = "AIRE novus-automate", testCaseId = "TC-E2E-02", stories = {"751"}, category = "751-E2E")
    @Description("Heading text is exact (negative) — AC-1")
    @Outcome("It reads exactly `Welcome User` — not `Welcome, User`, `Welcome user`, `Welcome Back` or a name.")
    @Test(groups = "P3")
    public void tcE2e02HeadingTextIsExactNegative() {
        step("Precondition: Home page open");
        actor.attemptsTo(Launch.website(urlService.baseUrl() + "/").withConfigs(pageOptions.getDefaultSetupOptions()));
        actor.wantsTo(NovusHardAssert.verify(actor.is(Waiting.on(WelcomeHomePage.HEADINGS_LEVEL_1).seconds(10)), is(true)).describedAs("home page is open"));
        step("Look at the heading on the page.");
        actor.wantsTo(NovusHardAssert.verify(Retrieve.text().ofLocator(WelcomeHomePage.HEADINGS_LEVEL_1).getAs(actor).trim(), equalTo("Welcome User")).describedAs("heading reads exactly Welcome User"));
    }
}
