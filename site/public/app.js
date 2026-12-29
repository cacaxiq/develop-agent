(function () {
  "use strict";
  var doc = document;
  doc.documentElement.classList.add("js");
  var $ = function (s, el) { return (el || doc).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(s)); };
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Tabs: the five stops and the tool picker. Without this script every panel stays visible. */
  function tabs(list, onChange) {
    if (!list) return;
    var all = $$('[role="tab"]', list);
    function select(tab, focus) {
      all.forEach(function (t) {
        var on = t === tab;
        var panel = doc.getElementById(t.getAttribute("aria-controls"));
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        if (panel) {
          panel.hidden = !on;
          panel.classList.toggle("on", on);
        }
      });
      if (focus) tab.focus();
      if (onChange) onChange(tab);
    }
    all.forEach(function (tab, i) {
      tab.addEventListener("click", function () { select(tab); });
      tab.addEventListener("keydown", function (e) {
        var to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: all.length - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        select(all[(to + all.length) % all.length], true);
      });
    });
    select(all.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0] || all[0]);
  }
  tabs($("#stations .rail"));
  tabs($("#tools .tool-tabs"), function (tab) {
    var foot = $("#tool-foot");
    if (foot) foot.hidden = /claude|dsh/.test(tab.id);
  });

  /* The button that does nothing. It counts, so you can see that it heard you. */
  var dud = $("#dud"), dudRead = $("#dud-read"), presses = 0;
  if (dud) dud.addEventListener("click", function () {
    presses += 1;
    dudRead.textContent = "Pressed " + presses + (presses === 1 ? " time" : " times") + ", nothing saved";
  });

  /* The gate: the same lines scripts/check-cycle.sh prints. */
  var words = {
    PASSED: { ok: "passed", no: "failed", none: "missing" },
    APPROVED: { ok: "approved", no: "rejected", none: "missing" }
  };
  var next = { ok: "no", no: "none", none: "ok" };
  var out = $("#gate-out code");
  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function gate() {
    var fail = false;
    var lines = ['<span class="t-dim">$ sh scripts/check-cycle.sh 03</span>'];
    $$("#gate-rows .gate-row").forEach(function (row) {
      var state = $(".verdict", row).dataset.state;
      var file = ".develop/cycles/03/" + row.dataset.file;
      var good = row.dataset.ok;
      if (state === "ok") lines.push('<span class="t-ok">OK       </span>' + esc(file) + " (VERDICT: " + good + ")");
      else {
        fail = true;
        if (state === "no") lines.push('<span class="t-no">BLOCKED  </span>' + esc(file) + " (VERDICT: " + (good === "PASSED" ? "FAILED" : "REJECTED") + ")");
        else lines.push('<span class="t-no">MISSING  </span>' + esc(file));
      }
    });
    lines.push(fail ? '<span class="t-no">Cycle 03: gate NOT passed.</span>' : '<span class="t-ok">Cycle 03: gate passed.</span>');
    out.innerHTML = lines.join("\n");
  }
  $$("#gate-rows .gate-row").forEach(function (row) {
    var btn = $(".verdict", row), who = $(".gate-who", row).textContent;
    btn.addEventListener("click", function () {
      var state = next[btn.dataset.state], word = words[row.dataset.ok][state];
      btn.dataset.state = state;
      btn.textContent = word;
      btn.setAttribute("aria-label", who + ": " + word + ". Change the verdict");
      gate();
    });
  });
  if (out) gate();

  /* Copy buttons on every command. */
  $$(".cmd").forEach(function (cmd) {
    if (!navigator.clipboard) return;
    var btn = doc.createElement("button");
    btn.type = "button";
    btn.className = "copy";
    btn.textContent = "Copy";
    btn.addEventListener("click", function () {
      navigator.clipboard.writeText($("code", cmd).textContent).then(function () {
        btn.textContent = "Copied";
        btn.classList.add("done");
        setTimeout(function () { btn.textContent = "Copy"; btn.classList.remove("done"); }, 1600);
      });
    });
    cmd.appendChild(btn);
  });

  /* Your project folder, written into the install commands. */
  var path = $("#project-path");
  if (path) path.addEventListener("input", function () {
    var v = path.value.trim() || "/path/to/your/project";
    if (/\s/.test(v)) v = '"' + v + '"';
    $$(".cmd .path").forEach(function (el) { el.textContent = v; });
  });

  /* The live board in the hero. The picture stays until the board is really drawing, and
     stays for good on small screens, with reduced motion, on a data saver, or with no build. */
  var mine = $("#mine"), frame = mine && $(".mine-frame", mine);
  var saver = navigator.connection && navigator.connection.saveData;
  function live() {
    if (!frame || calm || saver || frame.clientWidth < 960 || $("iframe", frame)) return;
    var f = doc.createElement("iframe");
    f.title = "The live board of Develop Agent, replaying an invented project";
    f.src = "mine/#demo";
    f.addEventListener("load", function () {
      var d;
      try { d = f.contentDocument; } catch (e) { d = null; }
      var stage = d && d.querySelector("#stage");
      if (!stage) { f.remove(); return; }
      var css = d.createElement("style");
      css.textContent =
        "header,.mine-foot,.grid,#view-prefs{display:none!important}" +
        "html,body{background:transparent!important;overflow:hidden}" +
        "main{padding:0!important;max-width:none!important;gap:0!important}" +
        ".card.mine{border:0!important;border-radius:0!important;padding:0!important;margin:0!important;box-shadow:none!important;background:transparent!important}" +
        "#pit{overflow:hidden!important}#stage{min-width:0!important}";
      d.head.appendChild(css);
      var card = d.querySelector(".card.mine");
      function fit() {
        var h = card.getBoundingClientRect().height;
        if (h > 100) frame.style.height = Math.round(h) + "px";
      }
      setTimeout(function () {
        if (d.querySelector("#pit").hidden) { f.remove(); return; }
        fit();
        mine.classList.add("live");
        $("#mine-note").textContent = "This is the board every project gets, replaying an invented 60-second project. Select a robot or a gem.";
        if (window.ResizeObserver) new ResizeObserver(fit).observe(card);
        window.addEventListener("resize", fit);
      }, 1200);
    });
    frame.appendChild(f);
  }
  if (mine) {
    if (doc.readyState === "complete") live();
    else window.addEventListener("load", live);
  }
})();
