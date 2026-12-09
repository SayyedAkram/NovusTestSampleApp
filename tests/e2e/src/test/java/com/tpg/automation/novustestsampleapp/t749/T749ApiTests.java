package com.tpg.automation.novustestsampleapp.t749;

import com.tpg.annotations.Description;
import com.tpg.annotations.MetaData;
import com.tpg.annotations.Outcome;
import com.tpg.methods.Get;
import com.tpg.automation.novustestsampleapp.ApiTestBase;
import com.tpg.automation.novustestsampleapp.actors.AppUser;
import com.tpg.verification.NovusHardAssert;
import org.testng.annotations.Test;

import static org.hamcrest.Matchers.equalTo;

public class T749ApiTests extends ApiTestBase {

    private final AppUser actor = new AppUser();

    // aire:novus TC-API-03 case=e8d7ffa679cf8ebffd1a5da39c75dc1b472e177ba4e88c2dfe415458b2ff998b body=c6d0a8d288e3e5541b2687b32f94154133dfc7a18c097741e7c7a4e6e2d9e2f1
    @MetaData(author = "AIRE novus-automate", testCaseId = "TC-API-03", stories = {"749"}, category = "749-API")
    @Description("Folder paths return 404 with no listing — AC-3 / REQ-NF-06")
    @Outcome("Every request returns `404` with the short `Not Found` message.; No body lists file or folder names.")
    @Test(groups = "P1")
    public void tcApi03FolderPathsReturn404WithNoListing() {
        step("Precondition: Server running");
        Get.atUrl(urlService.apiBaseUrl() + "/").execute().isOk();
        step("For each path, run `curl -i <base URL><path>`.");
        for (String path : new String[] {"/site/", "/src/", "/tests/", "/node_modules/", "//"}) {
            Get response = Get.atUrl(urlService.apiBaseUrl() + path).execute();
            response.statusCodeMatches(404);
            actor.wantsTo(NovusHardAssert.verify(response.getContent(), equalTo("Not Found")).describedAs(path + " returns only the short Not Found message, no listing"));
        }
    }

    // aire:novus TC-API-04 case=1cb15a44112889245760bb8461329fa9fbaedb8d898fdd4bf0c303e0359821ce body=19f9191b357dee7fb252a55e0e96d30d8da6c03ae4abed7dd80a20eb6c29de14
    @MetaData(author = "AIRE novus-automate", testCaseId = "TC-API-04", stories = {"749"}, category = "749-API")
    @Description("Root / is the only folder-style path that is served (boundary) — AC-3 / REQ-F-03")
    @Outcome("Status `200` with the home page HTML — not a listing.")
    @Test(groups = "P3")
    public void tcApi04RootIsTheOnlyFolderStylePathThatIsServedBoundary() {
        step("Precondition: Server running");
        Get.atUrl(urlService.apiBaseUrl() + "/").execute().isOk();
        step("Run `curl -i <base URL>/`.");
        Get response = Get.atUrl(urlService.apiBaseUrl() + "/").execute();
        response.statusCodeMatches(200);
        response.bodyContains("<!DOCTYPE html>");
        response.bodyContains("<h1>Welcome User</h1>");
    }
}
