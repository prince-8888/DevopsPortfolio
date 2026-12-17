(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, reduceMotion ? 0 : ms); }); };

  /* ---------- mobile nav ---------- */
  var navToggle = document.getElementById("navToggle");
  var navList = document.getElementById("navList");
  navToggle.addEventListener("click", function () {
    var open = navList.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
  });
  navList.addEventListener("click", function (e) {
    if (e.target.tagName === "A") {
      navList.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    }
  });

  /* ---------- hero terminal ---------- */
  var term = document.getElementById("term");
  var script = [
    { cmd: "whoami", out: "<b>prince-prajapati</b>" },
    { cmd: "cat role.txt", out: "<b>DevOps engineer</b>: cloud, CI/CD, containers, Linux" },
    { cmd: "cat stack.txt", out: "<b>aws azure-devops gitlab github-actions jenkins docker kubernetes linux</b>" }
  ];

  function line(html) {
    var el = document.createElement("span");
    el.className = "out";
    el.innerHTML = html;
    term.appendChild(el);
    return el;
  }

  async function runTerminal() {
    term.innerHTML = "";
    for (var i = 0; i < script.length; i++) {
      var row = line('<span class="prompt">$</span> <span class="typed"></span><span class="cursor"></span>');
      var typed = row.querySelector(".typed");
      var cursor = row.querySelector(".cursor");
      var cmd = script[i].cmd;
      for (var c = 0; c < cmd.length; c++) {
        typed.textContent += cmd[c];
        await sleep(45);
      }
      cursor.remove();
      await sleep(180);
      line(script[i].out);
      await sleep(260);
    }
    line('<span class="prompt">$</span> <span class="cursor"></span>');
  }
  runTerminal();

  /* ---------- pipeline demo ---------- */
  var stages = Array.prototype.slice.call(document.querySelectorAll(".stage"));
  var log = document.getElementById("log");
  var rerun = document.getElementById("rerun");

  var steps = [
    { stage: "commit", lines: ["git push origin main", "webhook received, pipeline #128 queued"] },
    { stage: "build", lines: ["docker build -t app:1.4.2 .", "image built and pushed to registry"] },
    { stage: "test", lines: ["running unit tests and linters", "all checks passed"] },
    { stage: "scan", lines: ["scanning image and dependencies", "no blocking issues found"] },
    { stage: "deploy", lines: ["kubectl rollout status deployment/app", "deployment successful, 3/3 pods ready"] }
  ];

  var running = false;

  function logLine(text, cls) {
    var div = document.createElement("div");
    if (cls) div.className = cls;
    div.textContent = text;
    log.appendChild(div);
  }

  function reset() {
    stages.forEach(function (s) { s.classList.remove("running", "passed"); });
    log.innerHTML = "";
  }

  async function runPipeline() {
    if (running) return;
    running = true;
    rerun.disabled = true;
    reset();

    for (var i = 0; i < steps.length; i++) {
      var step = steps[i];
      var el = stages[i];
      el.classList.add("running");
      logLine("[" + step.stage + "] " + step.lines[0], "wait");
      await sleep(850);
      logLine("[" + step.stage + "] " + step.lines[1], "ok");
      el.classList.remove("running");
      el.classList.add("passed");
      await sleep(250);
    }
    logLine("Pipeline #128 finished: all 5 stages passed.", "done");
    running = false;
    rerun.disabled = false;
  }

  rerun.addEventListener("click", runPipeline);

  // Start the demo the first time the pipeline section is on screen.
  var section = document.getElementById("pipeline");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) {
        io.disconnect();
        runPipeline();
      }
    }, { threshold: 0.35 });
    io.observe(section);
  } else {
    runPipeline();
  }

  /* ---------- certificate lightbox ---------- */
  var box = document.getElementById("lightbox");
  var boxImg = document.getElementById("lightboxImg");
  document.addEventListener("click", function (e) {
    var btn = e.target.closest("button[data-full]");
    if (!btn) return;
    boxImg.src = btn.getAttribute("data-full");
    boxImg.alt = btn.querySelector("img").alt;
    if (typeof box.showModal === "function") box.showModal();
  });
  box.addEventListener("click", function (e) {
    if (e.target === box) box.close();
  });
})();
