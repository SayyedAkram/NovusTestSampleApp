package com.tpg.automation.novustestsampleapp.t754;

import com.tpg.actions.Launch;
import com.tpg.actions.Open;
import com.tpg.actions.Retrieve;
import com.tpg.actions.Waiting;
import com.tpg.annotations.Description;
import com.tpg.annotations.MetaData;
import com.tpg.annotations.Outcome;
import com.tpg.automation.novustestsampleapp.E2eTestBase;
import com.tpg.automation.novustestsampleapp.actors.AppUser;
import com.tpg.automation.novustestsampleapp.t754.pages.ContactInformationPage;
import com.tpg.verification.NovusHardAssert;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;

import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.is;

public class T754E2eTests extends E2eTestBase {

    @BeforeClass
    public void openBrowser() {
        actor = new AppUser();
        actor.attemptsTo(Open.browser());
    }

    // aire:novus TC-E2E-02 case=b63f9488d3910cad37225fa4d6f0452e82eeb8c4acc0e2590ddd88ae270e5e3c body=8fb879c2331a6493fd8337afb5893fc58995af722fa0805f1121a88035e01075
    @MetaData(author = "AIRE novus-automate", testCaseId = "TC-E2E-02", stories = {"754"}, category = "754-E2E")
    @Description("Heading text is exact (negative) — AC-1")
    @Outcome("Both read exactly `Contact Information` — no misspelling, different case or extra words.")
    @Test(groups = "P3")
    public void tcE2e02HeadingTextIsExactNegative() {
        step("Precondition: Page open");
        actor.attemptsTo(Launch.website(urlService.baseUrl() + "/contact-information.html").withConfigs(pageOptions.getDefaultSetupOptions()));
        actor.wantsTo(NovusHardAssert.verify(actor.is(Waiting.on(ContactInformationPage.HEADING).seconds(10)), is(true)).describedAs("Contact Information page is open"));
        step("Read the heading and the tab title.");
        actor.wantsTo(NovusHardAssert.verify(Retrieve.text().ofLocator(ContactInformationPage.HEADING).getAs(actor), equalTo("Contact Information")).describedAs("heading reads exactly Contact Information"));
        actor.wantsTo(NovusHardAssert.verify(actor.usesBrowser().title(), equalTo("Contact Information")).describedAs("tab title reads exactly Contact Information"));
    }

    // aire:novus TC-E2E-06 case=d1a416332774c205cdf7ee5fb1abb6a4ac27575aca5b05524dcfcbb344957148 body=339b48c52b2f52cf083d4a132026a270ab0b15b8ebe39a974819fa91090ddac8
    @MetaData(author = "AIRE novus-automate", testCaseId = "TC-E2E-06", stories = {"754"}, category = "754-E2E")
    @Description("Page holds only the heading and the link, styled by the shared stylesheet — AC-4")
    @Outcome("The visible content is only `Back to Home` and `Contact Information`; exactly `1` link.; One stylesheet link to `styles.css`; `0` scripts, style blocks or inline styles.")
    @Test(groups = "P2")
    public void tcE2e06PageHoldsOnlyTheHeadingAndTheLinkStyledByTheSharedStylesheet() {
        step("Precondition: Page open in Chrome");
        actor.attemptsTo(Launch.website(urlService.baseUrl() + "/contact-information.html").withConfigs(pageOptions.getDefaultSetupOptions()));
        actor.wantsTo(NovusHardAssert.verify(actor.is(Waiting.on(ContactInformationPage.HEADING).seconds(10)), is(true)).describedAs("Contact Information page is open"));
        step("Look at the page content.");
        step("In the Console run `document.querySelectorAll('a').length`, `document.body.innerText.trim()`, `document.querySelectorAll('link[rel=stylesheet]').length`, `document.querySelector('link[rel=stylesheet]').getAttribute('href')`, `document.querySelectorAll('script, style, [style]').length`.");
        actor.wantsTo(NovusHardAssert.verify(Retrieve.text().ofLocator(ContactInformationPage.BODY).getAs(actor).replaceAll("\\s+", " ").trim(), equalTo("Back to Home Contact Information")).describedAs("visible content is only Back to Home and Contact Information"));
        actor.wantsTo(NovusHardAssert.verify(Retrieve.count().ofLocator(ContactInformationPage.LINKS).getAs(actor), equalTo("1")).describedAs("exactly 1 link"));
        actor.wantsTo(NovusHardAssert.verify(Retrieve.count().ofLocator(ContactInformationPage.STYLESHEET_LINKS).getAs(actor), equalTo("1")).describedAs("exactly 1 stylesheet link"));
        actor.wantsTo(NovusHardAssert.verify(Retrieve.attribute("href").ofLocator(ContactInformationPage.STYLESHEET_LINKS).getAs(actor), equalTo("styles.css")).describedAs("stylesheet link points to styles.css"));
        actor.wantsTo(NovusHardAssert.verify(Retrieve.count().ofLocator(ContactInformationPage.SCRIPTS_STYLES_INLINE).getAs(actor), equalTo("0")).describedAs("no scripts, style blocks or inline styles"));
    }
}
