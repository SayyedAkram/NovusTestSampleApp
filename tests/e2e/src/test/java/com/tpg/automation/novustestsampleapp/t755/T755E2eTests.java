package com.tpg.automation.novustestsampleapp.t755;

import com.tpg.actions.Launch;
import com.tpg.actions.Open;
import com.tpg.actions.Retrieve;
import com.tpg.actions.Waiting;
import com.tpg.annotations.Description;
import com.tpg.annotations.MetaData;
import com.tpg.annotations.Outcome;
import com.tpg.automation.novustestsampleapp.E2eTestBase;
import com.tpg.automation.novustestsampleapp.actors.AppUser;
import com.tpg.automation.novustestsampleapp.t755.pages.HobbyPage;
import com.tpg.verification.NovusHardAssert;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;

import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.is;

public class T755E2eTests extends E2eTestBase {

    @BeforeClass
    public void openBrowser() {
        actor = new AppUser();
        actor.attemptsTo(Open.browser());
    }

    // aire:novus TC-E2E-02 case=1b3bee2a68f5fa97324e90512602d83157a5662362013f6b777a50cd0f4b4a4a body=0f945bd30f43dfd774b3bdfa62742c29b753094d013507fc7f897dad90172916
    @MetaData(author = "AIRE novus-automate", testCaseId = "TC-E2E-02", stories = {"755"}, category = "755-E2E")
    @Description("Heading text is exact (negative) — AC-1")
    @Outcome("Both read exactly `Hobby` — no misspelling, different case or extra words.")
    @Test(groups = "P3")
    public void tcE2e02HeadingTextIsExactNegative() {
        step("Precondition: Page open");
        actor.attemptsTo(Launch.website(urlService.baseUrl() + "/hobby.html").withConfigs(pageOptions.getDefaultSetupOptions()));
        actor.wantsTo(NovusHardAssert.verify(actor.is(Waiting.on(HobbyPage.HEADING).seconds(10)), is(true)).describedAs("Hobby page is open"));
        step("Read the heading and the tab title.");
        actor.wantsTo(NovusHardAssert.verify(Retrieve.text().ofLocator(HobbyPage.HEADING).getAs(actor), equalTo("Hobby")).describedAs("heading reads exactly Hobby"));
        actor.wantsTo(NovusHardAssert.verify(actor.usesBrowser().title(), equalTo("Hobby")).describedAs("tab title reads exactly Hobby"));
    }

    // aire:novus TC-E2E-06 case=dc06290a90f71618dbd3ec6573c380c8cb82eb8fc340ba11d8130f8a92ae813f body=9eeb83875ed17fdec929435b01b652c3587c42032a8bafe7ceb9bab7fb046cbc
    @MetaData(author = "AIRE novus-automate", testCaseId = "TC-E2E-06", stories = {"755"}, category = "755-E2E")
    @Description("Page holds only the heading and the link, styled by the shared stylesheet — AC-4")
    @Outcome("The visible content is only `Back to Home` and `Hobby`; exactly `1` link.; One stylesheet link to `styles.css`; `0` scripts, style blocks or inline styles.")
    @Test(groups = "P2")
    public void tcE2e06PageHoldsOnlyTheHeadingAndTheLinkStyledByTheSharedStylesheet() {
        step("Precondition: Page open in Chrome");
        actor.attemptsTo(Launch.website(urlService.baseUrl() + "/hobby.html").withConfigs(pageOptions.getDefaultSetupOptions()));
        actor.wantsTo(NovusHardAssert.verify(actor.is(Waiting.on(HobbyPage.HEADING).seconds(10)), is(true)).describedAs("Hobby page is open"));
        step("Look at the page content.");
        step("In the Console run `document.querySelectorAll('a').length`, `document.body.innerText.trim()`, `document.querySelectorAll('link[rel=stylesheet]').length`, `document.querySelector('link[rel=stylesheet]').getAttribute('href')`, `document.querySelectorAll('script, style, [style]').length`.");
        actor.wantsTo(NovusHardAssert.verify(Retrieve.text().ofLocator(HobbyPage.BODY).getAs(actor).replaceAll("\\s+", " ").trim(), equalTo("Back to Home Hobby")).describedAs("visible content is only Back to Home and Hobby"));
        actor.wantsTo(NovusHardAssert.verify(Retrieve.count().ofLocator(HobbyPage.LINKS).getAs(actor), equalTo("1")).describedAs("exactly 1 link"));
        actor.wantsTo(NovusHardAssert.verify(Retrieve.count().ofLocator(HobbyPage.STYLESHEET_LINKS).getAs(actor), equalTo("1")).describedAs("exactly 1 stylesheet link"));
        actor.wantsTo(NovusHardAssert.verify(Retrieve.attribute("href").ofLocator(HobbyPage.STYLESHEET_LINKS).getAs(actor), equalTo("styles.css")).describedAs("stylesheet link points to styles.css"));
        actor.wantsTo(NovusHardAssert.verify(Retrieve.count().ofLocator(HobbyPage.SCRIPTS_STYLES_INLINE).getAs(actor), equalTo("0")).describedAs("no scripts, style blocks or inline styles"));
    }
}
