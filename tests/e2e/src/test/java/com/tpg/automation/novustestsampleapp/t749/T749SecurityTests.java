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

public class T749SecurityTests extends ApiTestBase {

    private final AppUser actor = new AppUser();

    // aire:novus TC-SEC-03 case=65e0a56862000095d1e8472a43b0d253ee85a82518f451a8407d459b494b01b4 body=8c5a32cbfd0bc9ab2f0ff3c27fcb2e70a1210a8b3ba4badac33b41a3f09f988e
    @MetaData(author = "AIRE novus-automate", testCaseId = "TC-SEC-03", stories = {"749"}, category = "749-SECURITY")
    @Description("Windows drive and absolute paths are refused — AC-2 / REQ-NF-06")
    @Outcome("Every request returns `404` with no file content.")
    @Test(groups = "P2")
    public void tcSec03WindowsDriveAndAbsolutePathsAreRefused() {
        step("Precondition: Server running (on Windows for the drive variant)");
        Get.atUrl(urlService.apiBaseUrl() + "/").execute().isOk();
        step("For each path, run `curl -i --path-as-is <base URL><path>`.");
        for (String path : new String[] {"/C:/Windows/win.ini", "/%2fetc%2fpasswd", "//etc/passwd"}) {
            Get response = Get.atUrl(urlService.apiBaseUrl() + path).execute();
            response.statusCodeMatches(404);
            actor.wantsTo(NovusHardAssert.verify(response.getContent(), equalTo("Not Found")).describedAs(path + " returns 404 with no file content"));
        }
    }
}
