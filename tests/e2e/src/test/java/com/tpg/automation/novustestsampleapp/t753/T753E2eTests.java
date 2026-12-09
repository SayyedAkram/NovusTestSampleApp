package com.tpg.automation.novustestsampleapp.t753;

import com.tpg.actions.Launch;
import com.tpg.actions.Open;
import com.tpg.actions.Retrieve;
import com.tpg.actions.Waiting;
import com.tpg.annotations.Description;
import com.tpg.annotations.MetaData;
import com.tpg.annotations.Outcome;
import com.tpg.automation.novustestsampleapp.E2eTestBase;
import com.tpg.automation.novustestsampleapp.actors.AppUser;
import com.tpg.automation.novustestsampleapp.t753.pages.PersonalInformationPage;
import com.tpg.verification.NovusHardAssert;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;

import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.is;

public class T753E2eTests extends E2eTestBase {

    @BeforeClass
    public void openBrowser() {
        actor = new AppUser();
        actor.attemptsTo(Open.browser());
    }

    // aire:novus TC-E2E-02 case=24e6d8a068c0757cbd4f4ddb871a3d78c35deef4573ef4754d69e464d71700b9 body=fe3e79def9a1f747ce6c799e6e29684b6668bb54274dc11b68e580616827cffa
    @MetaData(author = "AIRE novus-automate", testCaseId = "TC-E2E-02", stories = {"753"}, category = "753-E2E")
    @Description("Heading text is exact (negative) — AC-1")
    @Outcome("Both read exactly `Personal Information` — no misspelling, different case or extra words.")
    @Test(groups = "P3")
    public void tcE2e02HeadingTextIsExactNegative() {
        step("Precondition: Page open");
        actor.attemptsTo(Launch.website(urlService.baseUrl() + "/personal-information.html").withConfigs(pageOptions.getDefaultSetupOptions()));
        actor.wantsTo(NovusHardAssert.verify(actor.is(Waiting.on(PersonalInformationPage.HEADING).seconds(10)), is(true)).describedAs("Personal Information page is open"));
        step("Read the heading and the tab title.");
        actor.wantsTo(NovusHardAssert.verify(Retrieve.text().ofLocator(PersonalInformationPage.HEADING).getAs(actor), equalTo("Personal Information")).describedAs("heading reads exactly Personal Information"));
        actor.wantsTo(NovusHardAssert.verify(actor.usesBrowser().title(), equalTo("Personal Information")).describedAs("tab title reads exactly Personal Information"));
    }

    // aire:novus TC-E2E-06 case=b1da792fda2a3eb6d5b56b56fc757fb845f468d52ae49c45a8c77d3d716949d6 body=bd1bb756f6ab1d6a4eba8dffd6756bda70e37b40b1bb6b219f9d9a252ab950be
    @MetaData(author = "AIRE novus-automate", testCaseId = "TC-E2E-06", stories = {"753"}, category = "753-E2E")
    @Description("Page holds only the heading and the link, styled by the shared stylesheet — AC-4")
    @Outcome("The visible content is only `Back to Home` and `Personal Information`; exactly `1` link.; One stylesheet link to `styles.css`; `0` scripts, style blocks or inline styles.")
    @Test(groups = "P2")
    public void tcE2e06PageHoldsOnlyTheHeadingAndTheLinkStyledByTheSharedStylesheet() {
        step("Precondition: Page open in Chrome");
        actor.attemptsTo(Launch.website(urlService.baseUrl() + "/personal-information.html").withConfigs(pageOptions.getDefaultSetupOptions()));
        actor.wantsTo(NovusHardAssert.verify(actor.is(Waiting.on(PersonalInformationPage.HEADING).seconds(10)), is(true)).describedAs("Personal Information page is open"));
        step("Look at the page content.");
        step("In the Console run `document.querySelectorAll('a').length`, `document.body.innerText.trim()`, `document.querySelectorAll('link[rel=stylesheet]').length`, `document.querySelector('link[rel=stylesheet]').getAttribute('href')`, `document.querySelectorAll('script, style, [style]').length`.");
        actor.wantsTo(NovusHardAssert.verify(Retrieve.text().ofLocator(PersonalInformationPage.BODY).getAs(actor).replaceAll("\\s+", " ").trim(), equalTo("Back to Home Personal Information")).describedAs("visible content is only Back to Home and Personal Information"));
        actor.wantsTo(NovusHardAssert.verify(Retrieve.count().ofLocator(PersonalInformationPage.LINKS).getAs(actor), equalTo("1")).describedAs("exactly 1 link"));
        actor.wantsTo(NovusHardAssert.verify(Retrieve.count().ofLocator(PersonalInformationPage.STYLESHEET_LINKS).getAs(actor), equalTo("1")).describedAs("exactly 1 stylesheet link"));
        actor.wantsTo(NovusHardAssert.verify(Retrieve.attribute("href").ofLocator(PersonalInformationPage.STYLESHEET_LINKS).getAs(actor), equalTo("styles.css")).describedAs("stylesheet link points to styles.css"));
        actor.wantsTo(NovusHardAssert.verify(Retrieve.count().ofLocator(PersonalInformationPage.SCRIPTS_STYLES_INLINE).getAs(actor), equalTo("0")).describedAs("no scripts, style blocks or inline styles"));
    }
}
