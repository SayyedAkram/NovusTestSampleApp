package com.tpg.automation.novustestsampleapp.t752;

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
import com.tpg.automation.novustestsampleapp.t752.impls.WelcomeUserPageImpl;
import com.tpg.automation.novustestsampleapp.t752.pages.WelcomeUserPage;
import com.tpg.verification.NovusHardAssert;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;

import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.is;

public class T752E2eTests extends E2eTestBase {

    @BeforeClass
    public void openBrowser() {
        actor = new AppUser();
        actor.attemptsTo(Open.browser());
    }

    private void openHomePage() {
        actor.attemptsTo(Launch.website(urlService.baseUrl() + "/").withConfigs(pageOptions.getDefaultSetupOptions()));
        actor.wantsTo(NovusHardAssert.verify(actor.is(Waiting.on(WelcomeUserPage.HEADINGS_LEVEL_1).seconds(10)), is(true)).describedAs("home page is open"));
    }

    private String pageUrl(String target) {
        return urlService.baseUrl().replaceAll("/+$", "") + "/" + target;
    }

    // aire:novus TC-E2E-01 case=b3faf1f4d31bc15b98186795b2a87bfa9a9f2d9ca66833fec548a9a1d4c43f56 body=baf8bce9d4a1d680be51fadc78a74b014ffbe98a72e2fb5440ac13d9e2a189b2
    @MetaData(author = "AIRE novus-automate", testCaseId = "TC-E2E-01", stories = {"752"}, category = "752-E2E")
    @Description("Numbered list of exactly three links in the right order — AC-1")
    @Outcome("The list shows numbers 1, 2, 3.; Exactly `3` links, reading `Personal Information`, `Contact Information`, `Hobby`, in that order.")
    @Test(groups = "P1")
    public void tcE2e01NumberedListOfExactlyThreeLinksInTheRightOrder() {
        step("Precondition: Server running");
        Get.atUrl(urlService.apiBaseUrl() + "/").execute().isOk();
        step("Precondition: home page open in Chrome");
        openHomePage();
        step("Look at the list below the heading.");
        actor.wantsTo(NovusHardAssert.verify(actor.is(Waiting.on(WelcomeUserPage.NUMBERED_LISTS).seconds(10)), is(true)).describedAs("the list is shown"));
        step("In the Console, run `document.querySelectorAll('ol a').length` and `[...document.querySelectorAll('ol a')].map(a=>a.textContent.trim())`.");
        actor.wantsTo(NovusHardAssert.verify(Retrieve.count().ofLocator(WelcomeUserPage.NUMBERED_LISTS).getAs(actor), equalTo("1")).describedAs("the list is a numbered (ordered) list"));
        actor.wantsTo(NovusHardAssert.verify(Retrieve.count().ofLocator(WelcomeUserPage.NUMBERED_LIST_ITEMS).getAs(actor), equalTo("3")).describedAs("the list shows items numbered 1, 2, 3"));
        actor.wantsTo(NovusHardAssert.verify(Retrieve.count().ofLocator(WelcomeUserPage.NUMBERED_LIST_LINKS).getAs(actor), equalTo("3")).describedAs("exactly 3 links in the list"));
        actor.wantsTo(NovusHardAssert.verify(Retrieve.text().ofLocator(WelcomeUserPage.NUMBERED_LIST_LINKS).atIndex(0).getAs(actor).trim(), equalTo("Personal Information")).describedAs("link 1 reads Personal Information"));
        actor.wantsTo(NovusHardAssert.verify(Retrieve.text().ofLocator(WelcomeUserPage.NUMBERED_LIST_LINKS).atIndex(1).getAs(actor).trim(), equalTo("Contact Information")).describedAs("link 2 reads Contact Information"));
        actor.wantsTo(NovusHardAssert.verify(Retrieve.text().ofLocator(WelcomeUserPage.NUMBERED_LIST_LINKS).atIndex(2).getAs(actor).trim(), equalTo("Hobby")).describedAs("link 3 reads Hobby"));
    }

    // aire:novus TC-E2E-02 case=e4dba7d1466c4bf4f1e4e50d0ca894109b0f8b43c158f57a5ca689420ce6ec08 body=bbfd3adaa4abcc49a86a62a5afca50b56a8614fa2a5ad53e9054022eb8f1fdda
    @MetaData(author = "AIRE novus-automate", testCaseId = "TC-E2E-02", stories = {"752"}, category = "752-E2E")
    @Description("No extra or bullet-style links (negative) — AC-1")
    @Outcome("`3` links in total on the page; `0` bullet lists — the list is numbered, not bulleted, and there is no fourth link.")
    @Test(groups = "P3")
    public void tcE2e02NoExtraOrBulletStyleLinksNegative() {
        step("Precondition: Home page open");
        openHomePage();
        step("In the Console, run `document.querySelectorAll('a').length` and `document.querySelectorAll('ul').length`.");
        actor.wantsTo(NovusHardAssert.verify(Retrieve.count().ofLocator(WelcomeUserPage.ALL_LINKS).getAs(actor), equalTo("3")).describedAs("3 links in total on the page"));
        actor.wantsTo(NovusHardAssert.verify(Retrieve.count().ofLocator(WelcomeUserPage.BULLET_LISTS).getAs(actor), equalTo("0")).describedAs("0 bullet lists"));
    }

    // aire:novus TC-E2E-03 case=ff97f7bbb9712ac387815b82461c1bf91fa8ad9b05ab1ccc868849a0bac9e383 body=8741e2a0c9ce7909bbd13e1d7ecc5db2beee00687b736cde4cb2ee3ae5f83b27
    @MetaData(author = "AIRE novus-automate", testCaseId = "TC-E2E-03", stories = {"752"}, category = "752-E2E")
    @Description("Each link points to its page — AC-2")
    @Outcome("The targets are `personal-information.html`, `contact-information.html`, `hobby.html`, in list order.; Each click opens the page at `<base URL>/<target>`.")
    @Test(groups = "P1")
    public void tcE2e03EachLinkPointsToItsPage() {
        step("Precondition: Home page open");
        openHomePage();
        step("Hover each link and read the address in the browser's status bar, or run `[...document.querySelectorAll('ol a')].map(a=>a.getAttribute('href'))`.");
        actor.wantsTo(NovusHardAssert.verify(Retrieve.attribute("href").ofLocator(WelcomeUserPage.NUMBERED_LIST_LINKS).atIndex(0).getAs(actor), equalTo("personal-information.html")).describedAs("link 1 targets personal-information.html"));
        actor.wantsTo(NovusHardAssert.verify(Retrieve.attribute("href").ofLocator(WelcomeUserPage.NUMBERED_LIST_LINKS).atIndex(1).getAs(actor), equalTo("contact-information.html")).describedAs("link 2 targets contact-information.html"));
        actor.wantsTo(NovusHardAssert.verify(Retrieve.attribute("href").ofLocator(WelcomeUserPage.NUMBERED_LIST_LINKS).atIndex(2).getAs(actor), equalTo("hobby.html")).describedAs("link 3 targets hobby.html"));
        step("Click each link in turn, then return home.");
        actor.attemptsTo(WelcomeUserPageImpl.clickPersonalInformation());
        actor.wantsTo(NovusHardAssert.verify(actor.is(Waiting.on(WelcomeUserPage.PERSONAL_INFORMATION_HEADING).seconds(10)), is(true)).describedAs("Personal Information page opened"));
        actor.wantsTo(NovusHardAssert.verify(Retrieve.currentUrl().getAs(actor), equalTo(pageUrl("personal-information.html"))).describedAs("click opens personal-information.html"));
        openHomePage();
        actor.attemptsTo(WelcomeUserPageImpl.clickContactInformation());
        actor.wantsTo(NovusHardAssert.verify(actor.is(Waiting.on(WelcomeUserPage.CONTACT_INFORMATION_HEADING).seconds(10)), is(true)).describedAs("Contact Information page opened"));
        actor.wantsTo(NovusHardAssert.verify(Retrieve.currentUrl().getAs(actor), equalTo(pageUrl("contact-information.html"))).describedAs("click opens contact-information.html"));
        openHomePage();
        actor.attemptsTo(WelcomeUserPageImpl.clickHobby());
        actor.wantsTo(NovusHardAssert.verify(actor.is(Waiting.on(WelcomeUserPage.HOBBY_HEADING).seconds(10)), is(true)).describedAs("Hobby page opened"));
        actor.wantsTo(NovusHardAssert.verify(Retrieve.currentUrl().getAs(actor), equalTo(pageUrl("hobby.html"))).describedAs("click opens hobby.html"));
        openHomePage();
    }

    // aire:novus TC-E2E-05 case=8b0e6a3c0401991bf60ef1f83f3b3c20f0a955a3c2b795ff199e9117212a2995 body=df6d5b74eea23bf75bcd4620e0a84791ef9056af399cefe952a3870abda3cfb8
    @MetaData(author = "AIRE novus-automate", testCaseId = "TC-E2E-05", stories = {"752"}, category = "752-E2E")
    @Description("Links carry no target attribute (negative) — AC-3")
    @Outcome("`0` — no link has a `target` attribute.")
    @Test(groups = "P2")
    public void tcE2e05LinksCarryNoTargetAttributeNegative() {
        step("Precondition: Home page open");
        openHomePage();
        step("In the Console, run `document.querySelectorAll('a[target]').length`.");
        actor.wantsTo(NovusHardAssert.verify(Retrieve.count().ofLocator(WelcomeUserPage.LINKS_WITH_TARGET).getAs(actor), equalTo("0")).describedAs("no link has a target attribute"));
    }
}
