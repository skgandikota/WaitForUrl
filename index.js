const core = require("@actions/core");

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function run() {
  try {
    const url = core.getInput("url", { required: true });
    const expectedStatus = parseInt(core.getInput("expected_status") || "200", 10);
    const expectedBody = core.getInput("expected_body") || "";
    const method = core.getInput("method") || "GET";
    const headers = JSON.parse(core.getInput("headers") || "{}");
    const interval = parseInt(core.getInput("interval") || "5", 10) * 1000;
    const timeout = parseInt(core.getInput("timeout") || "120", 10) * 1000;
    const followRedirect = core.getInput("follow_redirect") !== "false";

    const startTime = Date.now();
    let attempts = 0;
    let lastStatus = 0;
    let lastBody = "";

    while (Date.now() - startTime < timeout) {
      attempts++;
      core.info(`Attempt ${attempts}: ${method} ${url}`);

      try {
        const response = await fetch(url, {
          method,
          headers,
          redirect: followRedirect ? "follow" : "manual",
        });

        lastStatus = response.status;
        lastBody = await response.text();

        const statusMatch = lastStatus === expectedStatus;
        const bodyMatch = !expectedBody || lastBody.includes(expectedBody);

        if (statusMatch && bodyMatch) {
          const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
          core.info(`Success after ${attempts} attempt(s) in ${elapsed}s`);
          core.setOutput("status", lastStatus);
          core.setOutput("body", lastBody);
          core.setOutput("time_elapsed", elapsed);
          core.setOutput("attempts", attempts);
          core.setOutput("success", "true");
          return;
        }

        core.info(`Status: ${lastStatus} (expected ${expectedStatus})${expectedBody ? `, body match: ${bodyMatch}` : ""}`);
      } catch (err) {
        core.info(`Request failed: ${err.message}`);
      }

      if (Date.now() - startTime + interval < timeout) {
        await sleep(interval);
      } else {
        break;
      }
    }

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    core.setOutput("status", lastStatus);
    core.setOutput("body", lastBody);
    core.setOutput("time_elapsed", elapsed);
    core.setOutput("attempts", attempts);
    core.setOutput("success", "false");
    core.setFailed(`Timed out after ${elapsed}s and ${attempts} attempts. Last status: ${lastStatus}`);
  } catch (error) {
    core.setFailed(error.message);
  }
}

run();
