'use strict';
// Checks aire-workflow/extensions/testing/novus-automation/novus-syntax-reference.md against real Novus.
// Requires NOVUS_HOME (a Novus clone), Java 17–21 and Maven on PATH. It FAILS — never skips — when they
// are missing, so the Phase 2 / pin-upgrade check cannot pass unverified. CI may exclude this file.
//   NOVUS_HOME=/path/to/Novus node --test framework-tests/check-novus-reference.test.js

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync, spawn } = require('child_process');

const ROOT = path.join(__dirname, '..');
const EXT = path.join(ROOT, 'aire-workflow', 'extensions', 'testing', 'novus-automation');
const REF = fs.readFileSync(path.join(EXT, 'novus-syntax-reference.md'), 'utf8');
const tools = require(path.join(EXT, 'novus-tools.cjs'));
const FIXTURE_APP = path.join(__dirname, 'fixtures', 'novus-acceptance', 'app', 'server.js');

const PIN = (REF.match(/Pinned commit \| `([0-9a-f]{40})`/) || [])[1];
const VERSION = (REF.match(/Installed version \| `(1\.0\.0-aire-[0-9a-f]{7})`/) || [])[1];
const BASE_PACKAGE = 'com.tpg.automation.sample';
const MVN = process.platform === 'win32' ? 'mvn.cmd' : 'mvn';

// Every mvn call runs with cwd inside its own temp folder: Maven 4 writes a project-local repository
// (.mvn/target/project-local-repo) under the launch directory.
// mvn.cmd needs a shell on Windows; nothing passed to it contains shell metacharacters (values with
// <, >, ^ or quotes go through environment variables instead). git never needs a shell.
function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', shell: process.platform === 'win32' && cmd === MVN, ...opts });
  return { code: r.status, out: `${r.stdout || ''}${r.stderr || ''}` };
}

function requireEnv() {
  assert.ok(process.env.NOVUS_HOME, 'NOVUS_HOME is not set — point it at a Novus clone');
  assert.ok(fs.existsSync(path.join(process.env.NOVUS_HOME, 'pom.xml')), 'NOVUS_HOME has no pom.xml');
  assert.strictEqual(run(MVN, ['-v']).code, 0, 'Maven (mvn) is not on PATH');
  assert.ok(PIN && VERSION, 'the reference has no pin header');
}

// Templates: "### 9.x `<name>`" followed by the first fenced block.
function templates() {
  const out = {};
  const rx = /^### 9\.\d+ `([^`]+)`[^\n]*\n[\s\S]*?```[a-z]*\n([\s\S]*?)```/gm;
  let m;
  while ((m = rx.exec(REF))) out[m[1]] = m[2];
  return out;
}

function render(text) {
  return text.replace(/\{\{basePackage\}\}/g, BASE_PACKAGE).replace(/\{\{repo\}\}/g, 'sample')
    .replace(/\{\{novusVersion\}\}/g, VERSION).replace(/\{\{TICKET_ID\}\}/g, '4821').replace(/\{\{title\}\}/g, 'Item management');
}

function javaPath(dir, src) {
  const pkg = (src.match(/^package ([\w.]+);/m) || [])[1];
  const cls = (src.match(/^public (?:final |abstract )?(?:class|interface) (\w+)/m) || src.match(/^(?:final )?class (\w+)/m) || [])[1];
  assert.ok(pkg && cls, 'cannot place Java source');
  return path.join(dir, ...pkg.split('.'), `${cls}.java`);
}

function write(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
}

// A class that references every catalogue entry, so a missing or changed signature fails compilation.
const PROBE = `package ${BASE_PACKAGE};

import com.microsoft.playwright.options.WaitForSelectorState;
import com.tpg.actions.Alert;
import com.tpg.actions.BrowserRefresh;
import com.tpg.actions.CheckBox;
import com.tpg.actions.Clear;
import com.tpg.actions.Click;
import com.tpg.actions.DoubleClick;
import com.tpg.actions.Enter;
import com.tpg.actions.Keyboard;
import com.tpg.actions.Launch;
import com.tpg.actions.Open;
import com.tpg.actions.Perform;
import com.tpg.actions.Performable;
import com.tpg.actions.Retrieve;
import com.tpg.actions.Select;
import com.tpg.actions.Take;
import com.tpg.actions.Type;
import com.tpg.actions.Waiting;
import com.tpg.actor.Actor;
import com.tpg.browser.PageOptions;
import com.tpg.locatorstrategy.LocateBy;
import com.tpg.methods.Delete;
import com.tpg.methods.Get;
import com.tpg.methods.Post;
import com.tpg.methods.Put;
import com.tpg.verification.NovusHardAssert;
import com.tpg.verification.Verify;

import java.nio.file.Paths;
import java.util.List;
import java.util.Map;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.is;

final class CatalogueProbe {

    private CatalogueProbe() {
    }

    static void ui(Actor a, PageOptions po) {
        Performable p = Perform.actions(Click.on("x")).log("m", "l");
        p.byWaitingFor(1);
        a.attemptsTo(Open.browser(), Launch.website("u").withConfigs(po.getDefaultSetupOptions()),
                BrowserRefresh.refreshBrowser().times(1), Take.screenshot(Paths.get("s.jpg")),
                Click.on("x").nth(1), Click.on("x").last(), DoubleClick.on("x"),
                Enter.text("t").on("x").nth(0), Enter.text(1).on("x"), Enter.text(1.5).on("x"),
                Type.text("t").on("x").withDelay(), Clear.locator("x"),
                Select.option("o").on("x"), Select.options("a", "b").on("x"),
                CheckBox.check("x"), CheckBox.uncheck("x"), Keyboard.press("Enter").on("x").times(1),
                Alert.accept(), Alert.dismiss(), p);
        boolean v1 = a.is(Waiting.on("x").seconds(1));
        boolean v2 = a.is(Waiting.on("x").toBe(WaitForSelectorState.VISIBLE).within(1));
        String t = Retrieve.text().ofLocator("x").atIndex(0).getAs(a)
                + Retrieve.currentUrl().getAs(a) + Retrieve.attribute("href").ofLocator("x").getAs(a)
                + Retrieve.value().ofLocator("x").getAs(a) + Retrieve.inputValue().ofLocator("x").getAs(a)
                + Retrieve.count().ofLocator("x").getAs(a);
        a.wantsTo(Verify.uiElement("x").describedAs("d").containsText("t"));
        a.wantsTo(Verify.uiElement("x").hasText("t"));
        a.wantsTo(Verify.uiElement("x").doesNotContainText("t"));
        a.wantsTo(Verify.uiElement("x").isNotVisible());
        a.wantsTo(Verify.uiElement("x").isDisabled());
        a.wantsTo(Verify.page().url().contains("x"));
        a.wantsTo(NovusHardAssert.verify(a.usesBrowser().title(), containsString("t")).describedAs("d"));
        a.wantsTo(NovusHardAssert.verify(v1 && v2, is(true)));
        a.wantsTo(NovusHardAssert.verify(t, equalTo("t")));
        String l = LocateBy.css("c") + LocateBy.id("i") + LocateBy.name("n") + LocateBy.withExactCssText("b", "t");
    }

    static void api() {
        Get g = Get.atUrl("u").withHeader("k", "v").withParam("k", "v").withParam("k", 1).withBasicAuth("u", "p").execute();
        g.statusCodeMatches(200).bodyContains("x").isOk().isNotOk();
        boolean ok = g.statusOk();
        int status = g.getResponse().status();
        String content = g.getContent();
        String one = g.mapToObject(String.class);
        List<String> many = g.mapToList(String.class);
        Post post = Post.atUrl("u").withBody("{}").jsonBody(Map.of("a", "b")).withFormData(Map.<String, String>of()).execute();
        Put put = Put.atUrl("u").execute();
        Delete del = Delete.atUrl("u").execute();
    }
}
`;

const SMOKE_E2E = `package ${BASE_PACKAGE};

import com.tpg.actions.Launch;
import com.tpg.actions.Open;
import com.tpg.actions.Waiting;
import com.tpg.annotations.Description;
import com.tpg.annotations.MetaData;
import com.tpg.annotations.Outcome;
import com.tpg.automation.sample.actors.AppUser;
import com.tpg.locatorstrategy.LocateBy;
import com.tpg.verification.NovusHardAssert;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;

import static org.hamcrest.Matchers.is;

public class SmokeE2eTests extends E2eTestBase {

    @BeforeClass
    public void openBrowser() {
        actor = new AppUser();
        actor.attemptsTo(Open.browser());
    }

    @MetaData(author = "AIRE reference test", testCaseId = "SMOKE-E2E", category = "SMOKE")
    @Description("Spring context starts and a page loads")
    @Outcome("The probe element is visible")
    @Test
    public void smokeE2e() {
        step("Open the probe page");
        actor.attemptsTo(Launch.website(urlService.baseUrl()).withConfigs(pageOptions.getDefaultSetupOptions()));
        actor.wantsTo(NovusHardAssert.verify(actor.is(Waiting.on(LocateBy.css("[data-testid='ok']")).seconds(10)), is(true)).describedAs("probe element"));
    }
}
`;

const SMOKE_API = `package ${BASE_PACKAGE};

import com.tpg.annotations.Description;
import com.tpg.annotations.MetaData;
import com.tpg.annotations.Outcome;
import com.tpg.automation.sample.support.Credentials;
import com.tpg.methods.Get;
import org.testng.annotations.Test;

public class SmokeApiTests extends ApiTestBase {

    @MetaData(author = "AIRE reference test", testCaseId = "SMOKE-API", category = "SMOKE")
    @Description("Spring context starts and an API call succeeds")
    @Outcome("status 200 with items")
    @Test
    public void smokeApi() {
        step("GET /api/items");
        Get.atUrl(urlService.apiBaseUrl() + "/api/items")
                .withHeader("Authorization", "Bearer " + Credentials.token("ADMIN"))
                .execute()
                .statusCodeMatches(200)
                .bodyContains("items");
    }
}
`;

function localRepo() {
  const r = run(MVN, ['-q', 'help:evaluate', '-Dexpression=settings.localRepository', '-DforceStdout'], { cwd: os.tmpdir() });
  assert.strictEqual(r.code, 0, r.out);
  return r.out.trim().split(/\r?\n/).pop();
}

function ensurePinInstalled() {
  const marker = path.join(localRepo(), 'com', '3pillarglobal', 'novus-core-ui', VERSION);
  if (fs.existsSync(marker)) return;
  const home = process.env.NOVUS_HOME;
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'novus-pin-'));
  fs.rmSync(temp, { recursive: true, force: true });
  try {
    assert.strictEqual(run('git', ['-C', home, 'worktree', 'add', temp, PIN]).code, 0, 'git worktree add failed');
    const set = run(MVN, ['-q', '-f', path.join(temp, 'pom.xml'), 'versions:set', `-DnewVersion=${VERSION}`, '-DgenerateBackupPoms=false'], { cwd: temp });
    assert.strictEqual(set.code, 0, set.out);
    const install = run(MVN, ['-q', '-f', path.join(temp, 'pom.xml'), 'install', '-DskipTests', '-pl', 'novus-core,novus-core-ui,novus-core-api', '-am'], { cwd: temp });
    assert.strictEqual(install.code, 0, install.out);
  } finally {
    run('git', ['-C', home, 'worktree', 'remove', '--force', temp]);
    run('git', ['-C', home, 'worktree', 'prune']);
  }
}

function scaffold() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'novus-ref-'));
  const t = templates();
  for (const name of ['tests/e2e/pom.xml', 'UrlService.java', 'Credentials.java', 'AppUser.java', 'E2eTestBase.java',
    'ApiTestBase.java', 'application-test.properties', 'application-local.properties']) {
    assert.ok(t[name], `template ${name} not found in section 9`);
  }
  write(path.join(dir, 'pom.xml'), render(t['tests/e2e/pom.xml']));
  for (const name of ['UrlService.java', 'Credentials.java', 'AppUser.java']) {
    const src = render(t[name]);
    write(javaPath(path.join(dir, 'src', 'main', 'java'), src), src);
  }
  for (const name of ['E2eTestBase.java', 'ApiTestBase.java']) {
    const src = render(t[name]);
    write(javaPath(path.join(dir, 'src', 'test', 'java'), src), src);
  }
  write(path.join(dir, 'src', 'test', 'resources', 'application-test.properties'), render(t['application-test.properties']));
  write(path.join(dir, 'src', 'test', 'resources', 'application-local.properties'), render(t['application-local.properties']));
  return dir;
}

test('the pin commit exists in NOVUS_HOME', () => {
  requireEnv();
  const r = run('git', ['-C', process.env.NOVUS_HOME, 'cat-file', '-e', `${PIN}^{commit}`]);
  assert.strictEqual(r.code, 0, `commit ${PIN} not found — run git -C "$NOVUS_HOME" fetch origin`);
});

test('templates, worked examples and the catalogue probe compile against the pin; the Spring smoke tests pass', async () => {
  requireEnv();
  ensurePinInstalled();
  const dir = scaffold();
  const testJava = path.join(dir, 'src', 'test', 'java');
  const mainJava = path.join(dir, 'src', 'main', 'java');
  const examples = [...REF.matchAll(/```java novus-example\n([\s\S]*?)```/g)].map((m) => m[1]);
  assert.ok(examples.length >= 4, 'expected at least four worked examples');
  for (const src of examples) {
    const isTest = /extends (E2eTestBase|ApiTestBase)/.test(src);
    write(javaPath(isTest ? testJava : mainJava, src), src);
  }
  write(javaPath(testJava, PROBE), PROBE);
  const compile = run(MVN, ['-q', '-f', path.join(dir, 'pom.xml'), 'test-compile'], { cwd: dir });
  assert.strictEqual(compile.code, 0, compile.out);

  // Smoke run: the Spring context must start for a GUI test and an API test.
  write(javaPath(testJava, SMOKE_E2E), SMOKE_E2E);
  write(javaPath(testJava, SMOKE_API), SMOKE_API);
  write(path.join(dir, 'suites', 'smoke.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE suite SYSTEM "https://testng.org/testng-1.0.dtd">
<suite name="smoke" configfailurepolicy="continue">
    <test name="smoke">
        <classes>
            <class name="${BASE_PACKAGE}.SmokeE2eTests"/>
            <class name="${BASE_PACKAGE}.SmokeApiTests"/>
        </classes>
    </test>
</suite>
`);
  const app = spawn(process.execPath, [FIXTURE_APP, '0'], { env: { ...process.env, FIXTURE_TOKEN: 'ref-token' } });
  const port = await new Promise((resolve, reject) => {
    app.stdout.on('data', (d) => { const m = String(d).match(/listening on (\d+)/); if (m) resolve(m[1]); });
    app.on('error', reject);
  });
  try {
    // URLs and the token go through environment variables (application-test.properties and Credentials read them).
    const env = {
      ...process.env,
      AUT_BASE_URL: 'data:text/html,<p data-testid="ok">ok</p>',
      AUT_API_BASE_URL: `http://127.0.0.1:${port}`,
      AUT_ADMIN_TOKEN: 'ref-token',
    };
    const smoke = run(MVN, ['-q', '-f', path.join(dir, 'pom.xml'), 'test', '-Dsurefire.suiteXmlFiles=suites/smoke.xml'], { cwd: dir, env });
    assert.strictEqual(smoke.code, 0, smoke.out);
  } finally {
    app.kill();
  }
});

test('novus-tools scan: worked examples are clean and every do-not-use example is flagged', () => {
  const examples = [...REF.matchAll(/```java novus-example\n([\s\S]*?)```/g)].map((m) => m[1]);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'novus-scan-'));
  examples.forEach((src, i) => write(path.join(dir, `E${i}.java`), src));
  assert.deepStrictEqual(tools.scanDir(dir).findings, []);
  assert.strictEqual(tools.doNotUsePatterns().length, 6);
});
