# run_test.ps1 - Automated verification suite for Cider IDE Lyrics Visualizer
$ErrorActionPreference = "Stop"
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition

Write-Host "Running Cider IDE Lyrics Verification Suite..." -ForegroundColor Cyan

# 0. Bundle Parity: verify styles.css, index.js, and plugin.js match src/
Write-Host "`n[Check 0] Checking built bundles against src/ (scripts/build.py --check)..." -ForegroundColor Yellow
& python (Join-Path $ScriptDir "scripts\build.py") --check
if ($LASTEXITCODE -ne 0) {
    throw "Built bundles are out of sync with src/ (scripts/build.py --check failed)"
}
Write-Host "  [PASS] styles.css, index.js, and plugin.js match src/ cleanly" -ForegroundColor Green

# 1. Static Checks: Verify absence of destructive rule in all CSS / JS files
Write-Host "`n[Check 1] Checking for destructive CSS rule removal..." -ForegroundColor Yellow
$DestructivePattern = "\.cider-ide-host-active\s*>\s*\*:not\(#cider-ide-visualizer-root\)"
$FilesToCheck = @(
    "index.js",
    "plugin.js",
    "styles.css"
)
if (Test-Path (Join-Path $ScriptDir "cider-ide-lyrics-visualizer")) {
    $FilesToCheck += @(
        "cider-ide-lyrics-visualizer\index.js",
        "cider-ide-lyrics-visualizer\plugin.js",
        "cider-ide-lyrics-visualizer\styles.css"
    )
}

$AllClean = $true
foreach ($file in $FilesToCheck) {
    $fullPath = Join-Path $ScriptDir $file
    $content = Get-Content -Raw $fullPath
    if ($content -match $DestructivePattern) {
        Write-Host "  [FAIL] Destructive CSS rule still present in $file!" -ForegroundColor Red
        $AllClean = $false
    } else {
        Write-Host "  [PASS] Clean: $file" -ForegroundColor Green
    }
}
if (-not $AllClean) {
    throw "Destructive CSS rule was found in one or more files!"
}

# 2. Check for targeted lyric line hiding
Write-Host "`n[Check 2] Checking for targeted lyric line hiding (.clp-word, etc.)..." -ForegroundColor Yellow
$TargetPattern = "body\.cider-ide-lyrics-active\s+\.clp-word"
foreach ($file in @("styles.css", "index.js", "plugin.js")) {
    $content = Get-Content -Raw (Join-Path $ScriptDir $file)
    if ($content -match $TargetPattern) {
        Write-Host "  [PASS] Targeted .clp-word hiding present in $file" -ForegroundColor Green
    } else {
        Write-Host "  [FAIL] Missing .clp-word hiding in $file!" -ForegroundColor Red
        throw "Missing .clp-word hiding in $file"
    }
}

# 2.5 Check INJECTED_CSS synchronization in all JS files
Write-Host "`n[Check 2.5] Checking INJECTED_CSS synchronization in all JS bundles..." -ForegroundColor Yellow
$RequiredRules = @(
    "#cider-ide-lock-overlay",
    "#cider-ide-screensaver-clock",
    "\.cider-settings-btn-group",
    "\.cider-lock-pulse-dot"
)
$JsFilesToCheck = @(
    "index.js",
    "plugin.js"
)
if (Test-Path (Join-Path $ScriptDir "cider-ide-lyrics-visualizer")) {
    $JsFilesToCheck += @(
        "cider-ide-lyrics-visualizer\index.js",
        "cider-ide-lyrics-visualizer\plugin.js"
    )
}
foreach ($file in $JsFilesToCheck) {
    $content = Get-Content -Raw (Join-Path $ScriptDir $file)
    $m = [regex]::Match($content, 'const INJECTED_CSS = `([\s\S]*?)`;')
    if (-not $m.Success) {
        throw "INJECTED_CSS not found in $file"
    }
    $injected = $m.Groups[1].Value
    foreach ($rule in $RequiredRules) {
        if ($injected -notmatch $rule) {
            Write-Host "  [FAIL] Missing rule '$rule' in INJECTED_CSS of $file" -ForegroundColor Red
            throw "Missing rule '$rule' in INJECTED_CSS of $file"
        }
    }
    Write-Host "  [PASS] Injected CSS synchronized in $file" -ForegroundColor Green
}

# 3. Headless Edge Verification Harness
Write-Host "`n[Check 3] Running Headless Edge DOM & Runtime Simulation..." -ForegroundColor Yellow
$EdgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
if (-not (Test-Path $EdgePath)) {
    $EdgePath = "C:\Program Files\Microsoft\Edge\Application\msedge.exe"
}
if (-not (Test-Path $EdgePath)) {
    throw "msedge.exe not found on system!"
}

$TestHtml = @'
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Cider Visualizer Test Suite</title>
  <style>
    body { margin: 0; background: #111; color: #fff; font-family: sans-serif; }
    #app { width: 100%; height: 100vh; position: relative; }
    #titlebar { height: 40px; background: #222; }
    #sidebar { width: 220px; float: left; height: 100%; background: #181818; }
    #main-content { margin-left: 220px; height: 100%; }
    .split-pane--lyrics { width: 400px; height: 500px; }
    .lyric-line { height: 30px; }
  </style>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <div id="app">
    <div id="titlebar"><button id="cider-btn">Cider Window Button</button></div>
    <div id="sidebar">Sidebar Nav</div>
    <div id="main-content">
      <h2>Cider Main View</h2>
      <div id="lyric-container" class="split-pane--lyrics" style="display: none;">
        <div class="lyric-line">Mock Lyric Line 1</div>
        <div class="lyric-line active">Mock Lyric Line 2</div>
      </div>
    </div>
  </div>

  <div id="test-results">RUNNING</div>

  <script type="module">
    import pluginContext from './index.js';

    const testResults = [];
    window.onerror = function(msg, url, line, col, err) {
      const resultsEl = document.getElementById("test-results");
      resultsEl.textContent = JSON.stringify([{ name: "GlobalError", pass: false, error: msg + " at " + line + ":" + col + " " + (err ? err.stack : "") }]);
    };
    window.onunhandledrejection = function(e) {
      const resultsEl = document.getElementById("test-results");
      resultsEl.textContent = JSON.stringify([{ name: "UnhandledRejection", pass: false, error: (e.reason ? (e.reason.message || e.reason) : "rejection") }]);
    };
    function assert(name, condition, message) {
      if (condition) {
        testResults.push({ name, pass: true });
      } else {
        testResults.push({ name, pass: false, error: message });
      }
    }

    try {
      // 1. Instantiate the plugin via Cider PluginKit setup()
      const plugin = pluginContext.setup();

      // Check 3.1: document.body MUST NOT have 'cider-ide-host-active'
      const bodyHasHostActive = document.body.classList.contains("cider-ide-host-active");
      assert("NoHostActiveClassOnBody", !bodyHasHostActive, "document.body should never have cider-ide-host-active");

      // Check 3.2: Cider's #app UI must not have opacity 0 or pointer-events none
      const appEl = document.getElementById("app");
      const appComputed = window.getComputedStyle(appEl);
      assert("AppUIVisible", appComputed.opacity !== "0", "#app opacity must not be 0");
      assert("AppUIPointerEvents", appComputed.pointerEvents !== "none", "#app pointer-events must not be none");

      // Check 3.3: plugin.root should exist in memory but NOT have 'is-fullscreen' by default
      const rootEl = plugin.root;
      assert("VisualizerRootCreated", !!rootEl, "Visualizer root element must exist");
      assert("RootNotFullscreenByDefault", !rootEl.classList.contains("is-fullscreen"), "Root must not be fullscreen by default");

      // Check 3.4: With no lyrics active, root should be hidden and not mounted to body or DOM
      assert("RootHiddenInitially", rootEl.style.display === "none", "Visualizer should be hidden when lyrics not open");
      assert("RootNotMountedToBodyInitially", rootEl.parentElement !== document.body, "Visualizer root must not be attached to document.body when not fullscreen");
      assert("RootNotInDOMInitially", !document.getElementById("cider-ide-visualizer-root"), "Visualizer must not be in DOM initially");

      // Check 3.5: Test activating lyrics view
      const lyricContainer = document.getElementById("lyric-container");
      lyricContainer.style.display = "block";

      // Trigger mutation or scheduleCheck
      plugin.observeCiderLyricDOM();
      plugin.mountStage(lyricContainer);

      // Check 3.6: When lyric view is active, container receives host active, NOT document.body
      const bodyHostActiveAfterLyrics = document.body.classList.contains("cider-ide-host-active");
      assert("BodyStillNoHostActiveWhenLyricsOpen", !bodyHostActiveAfterLyrics, "Body must still not have host-active class");

      // Check 3.7: Visualizer root mounted in lyric host, not body (when not fullscreen)
      assert("RootMountedInLyricHost", rootEl.parentElement === lyricContainer, "Visualizer must mount inside lyricContainer");
      assert("LyricContainerHasHostActive", lyricContainer.classList.contains("cider-ide-host-active"), "Lyric container should have cider-ide-host-active");

      // Check 3.8: Toggle fullscreen
      plugin.toggleFullscreenMode();
      assert("FullscreenModeActive", plugin.isFullscreen === true, "Plugin should be in fullscreen mode");
      assert("RootHasFullscreenClass", rootEl.classList.contains("is-fullscreen"), "Root should have is-fullscreen class");
      assert("FullscreenMountedOnBody", rootEl.parentElement === document.body, "Fullscreen root should mount on document.body");
      assert("BodyStillNoHostActiveInFullscreen", !document.body.classList.contains("cider-ide-host-active"), "Body must not have host-active in fullscreen");

      // Check 3.9: Exit fullscreen
      plugin.toggleFullscreenMode();
      assert("FullscreenModeInactive", plugin.isFullscreen === false, "Plugin should exit fullscreen");
      assert("RootNoFullscreenClass", !rootEl.classList.contains("is-fullscreen"), "Root should not have is-fullscreen class");

      // Check 3.10: Hide lyrics
      lyricContainer.style.display = "none";
      plugin.mountStage(null);

      // Check 3.11: Body and lyric container automatic class cleanup (no manual removal!)
      assert("BodyCleanWhenVisualizerHidden", 
        !document.body.classList.contains("cider-ide-host-active") && 
        !document.body.classList.contains("cider-ide-lyrics-active"), 
        "Body must have neither cider-ide-host-active nor cider-ide-lyrics-active when hidden"
      );
      assert("LyricHostCleanWhenVisualizerHidden",
        !lyricContainer.classList.contains("cider-ide-host-active"),
        "Lyric container must have cider-ide-host-active removed when hidden"
      );
      assert("RootHiddenWhenLyricsClosed",
        rootEl.style.display === "none",
        "Root element must have style display: none when lyrics closed"
      );

      // Check 3.12: Rapid mutations inside visualizer root must be ignored by MutationObserver
      let checkCalledCount = 0;
      const originalMountStage = plugin.mountStage.bind(plugin);
      plugin.mountStage = function(...args) {
        checkCalledCount++;
        return originalMountStage(...args);
      };

      // Mutate visualizer root children rapidly 50 times
      for (let i = 0; i < 50; i++) {
        const testChild = document.createElement("div");
        testChild.className = "test-inner-child";
        rootEl.appendChild(testChild);
        rootEl.classList.toggle("test-class");
        testChild.remove();
      }

      assert("VisualizerMutationsIgnored", checkCalledCount === 0, "Mutations inside visualizer root must not trigger observer");

      // Check 3.13: Toggling enable when lyrics are inactive does not mount to body
      const toggleBtn = plugin.pill?.querySelector('button[data-act="toggle-enable"]');
      if (toggleBtn) {
        toggleBtn.click(); // toggle off
        toggleBtn.click(); // toggle back on
        assert("RootStaysHiddenOnToggleWhenNoLyrics", rootEl.style.display === "none", "Visualizer root must stay hidden when toggled on without active lyrics");
        assert("BodyStaysCleanOnToggleWhenNoLyrics", !document.body.classList.contains("cider-ide-lyrics-active"), "Body must not have lyrics-active when no lyrics present");
      }

          // Check 3.14: Compiled lyrics contain ONLY real song words (no fake 'try', 'catch', 'true' injected)
          const sampleCompiled = plugin.compileLyricsArray([
            { text: "i hope you find some peace of mind in this lifetime", startTime: 0, endTime: 4, hasRealTimestamp: true },
            { text: "tell them the truth", startTime: 4, endTime: 7, hasRealTimestamp: true },
            { text: "i been going through something", startTime: 7, endTime: 10, hasRealTimestamp: true },
            { text: "be afraid", startTime: 10, endTime: 12, hasRealTimestamp: true }
          ]);
          const allTokensText = sampleCompiled.flatMap(l => l.tokens.map(t => t.text.trim()));
          const hasFakeKeywords = allTokensText.some(t => t === "try" || t === "catch" || t === "true" || t === "{" || t === "}");
          assert("NoFakeKeywordsInLyrics", !hasFakeKeywords, "Lyric lines must not inject fake try/catch/true/{/} tokens: " + allTokensText.join(" "));

          // Check 3.15: Non-breaking .cider-word-cluster elements keep words + trailing punctuation together
          plugin.compiledLines = sampleCompiled;
          plugin.buildCodeDOM();
          const clusterEls = plugin.codePlane.querySelectorAll(".cider-word-cluster");
          assert("WordClustersCreated", clusterEls.length === 11 + 4 + 5 + 2, "Every lyric word and its trailing punctuation must be grouped into a .cider-word-cluster");
          const firstClusterStyle = window.getComputedStyle(clusterEls[0]);
          assert("WordClusterNoWrap", firstClusterStyle.whiteSpace === "nowrap", ".cider-word-cluster must have white-space: nowrap so commas never wrap to the start of a line");

          // Check 3.16: Live typing hides untyped clusters and highlights only the active spoken word
          plugin.syncWordCursor(1.2, true);
          const activeWordsAt1_2 = plugin.codePlane.querySelectorAll(".cider-code-token.active-word");
          assert("SingleActiveVocalWordHighlighted", activeWordsAt1_2.length === 1, "Exactly one active spoken word should be highlighted during vocal playback");

          // Check 3.17: High-contrast palette generation on dark brown input (rgb(95, 48, 32))
          const darkBrownHsl = plugin.rgbToHsl(95, 48, 32);
          const liftedHex = plugin.hslToHex(darkBrownHsl.h, Math.max(0.75, darkBrownHsl.s), 0.78);
          const rVal = parseInt(liftedHex.slice(1, 3), 16);
          const gVal = parseInt(liftedHex.slice(3, 5), 16);
          const bVal = parseInt(liftedHex.slice(5, 7), 16);
          const lum = (0.299 * rVal + 0.587 * gVal + 0.114 * bVal) / 255;
          assert("HighContrastPaletteLuminance", lum > 0.60, "Lifted syntax token color from dark brown cover must be bright and readable, got " + liftedHex);

          // Check 3.18: Track change records stale DOM signature and rejects stale lyrics from previous song
          const staleSigBefore = plugin.getDomLyricsTextSignature(lyricContainer.querySelectorAll(".lyric-line"));
          plugin.handleTrackChange("track::new song::new artist::", { attributes: { name: "New Song", artistName: "New Artist" } });
          assert("StaleDomSigRecordedOnTrackChange", plugin.staleDomLyricsSig === staleSigBefore, "handleTrackChange must record staleDomLyricsSig to reject previous track DOM lyrics");
          assert("DomSyncedTimeResetToNullOnTrackChange", plugin.domSyncedTime === null, "handleTrackChange must reset domSyncedTime to null so playback doesn't freeze at 0");

          // Check 3.19: Player dock non-overlap & centering at 1366x768 fullscreen
          plugin.toggleFullscreenMode();
          plugin.updatePlayerDockUI();
          const dockRect = plugin.playerDock.getBoundingClientRect();
          const trackRect = plugin.playerDock.querySelector(".cider-dock-track").getBoundingClientRect();
          const transportRect = plugin.playerDock.querySelector(".cider-dock-transport").getBoundingClientRect();
          const extraRect = plugin.playerDock.querySelector(".cider-dock-extra-controls").getBoundingClientRect();
          const dockCenter = (dockRect.left + dockRect.right) / 2;
          const transportCenter = (transportRect.left + transportRect.right) / 2;
          assert(
            "PlayerDockNoLeftOverlap",
            trackRect.right <= transportRect.left + 1,
            "Track info right (" + trackRect.right.toFixed(1) + ") must not overlap transport left (" + transportRect.left.toFixed(1) + ")"
          );
          assert(
            "PlayerDockNoRightOverlap",
            transportRect.right <= extraRect.left + 1,
            "Transport right (" + transportRect.right.toFixed(1) + ") must not overlap extra controls left (" + extraRect.left.toFixed(1) + ")"
          );
          assert(
            "PlayerDockTransportCentered",
            Math.abs(transportCenter - dockCenter) <= 10,
            "Transport center (" + transportCenter.toFixed(1) + ") must align with dock center (" + dockCenter.toFixed(1) + ")"
          );

          // Check 3.20: Library track ID mutation (i.xxx -> catalogId) does NOT trigger false track change
          const libTrack = { id: "i.lib999", attributes: { name: "I Hope You're Happy", artistName: "Blue October", albumName: "I Hope You're Happy" } };
          const resolvedTrack = { id: "1626191234", attributes: { name: "I Hope You're Happy", artistName: "Blue October", albumName: "I Hope You're Happy" } };
          assert(
            "StableTrackKeyAcrossIdMutation",
            plugin.getTrackUniqueKey(libTrack) === plugin.getTrackUniqueKey(resolvedTrack),
            "getTrackUniqueKey must remain stable when Cider mutates track.id from i.xxx to catalogId"
          );

          // Check 3.21: Skipping Track A -> Track B -> back to Track A does not lock out Track A's lyrics
          const trackAKey = plugin.getTrackUniqueKey(libTrack);
          plugin.handleTrackChange(trackAKey, libTrack);
          lyricContainer.innerHTML = '<div class="lyric-line">i hope you find some peace</div><div class="lyric-line">in this lifetime</div>';
          plugin.scrapeVisibleCiderLyrics(true);
          assert("TrackALyricsLoadedInitially", plugin.compiledLines.length === 2, "Track A lyrics must load initially");
          const trackB = { id: "999888", attributes: { name: "Second Song", artistName: "Other Artist", albumName: "Album B" } };
          plugin.handleTrackChange(plugin.getTrackUniqueKey(trackB), trackB);
          // Immediately skip back to Track A (|<<) while Track A's lyrics are still in DOM
          plugin.handleTrackChange(trackAKey, libTrack);
          plugin.scrapeVisibleCiderLyrics(true);
          assert("TrackALyricsReloadOnSkipBack", plugin.compiledLines.length === 2 && plugin.compiledLines[0].tokens[0].text === "i", "Returning to Track A must immediately restore Track A's lyrics instead of rejecting them as stale");

          // Check 3.22: Cider 400.2 .clp-live active line detection and .clp-ts timestamp stripping
          lyricContainer.innerHTML = '<div class="clp-line"><span class="clp-ts">0:12</span><div class="clp-main">hello world</div></div><div class="clp-line clp-live"><span class="clp-ts">0:16</span><div class="clp-main">live active line now</div></div>';
          const extractedClpWords = plugin.extractWordsFromLyricNode(lyricContainer.querySelector(".clp-line"));
          assert("ClpTsStrippedFromWords", extractedClpWords.join(" ") === "hello world", ".clp-ts timestamp must not be scraped as lyric words, got: " + extractedClpWords.join(" "));
          plugin.scrapeVisibleCiderLyrics(true);
          plugin.syncActiveLineFromCiderDOM();
          assert("ClpLiveClassDetectedAsActiveLine", plugin.lastDomActiveIdx === 1, "Cider 400.2 .clp-live class must be recognized as the active DOM line");

          // Check 3.23: .cider-ide-line uses fit-content width instead of full-width empty bar
          const firstRowRect = plugin.codePlane.querySelector(".cider-ide-line").getBoundingClientRect();
          const planeRect = plugin.codePlane.getBoundingClientRect();
          assert("IdeLineFitContentWidth", firstRowRect.width < planeRect.width * 0.85, ".cider-ide-line width (" + firstRowRect.width.toFixed(1) + ") should fit its tokens rather than spanning full plane width (" + planeRect.width.toFixed(1) + ")");

          // Check 3.24: Side drawer narrow width (320px) bounds the floating pill without left-edge clipping
          if (plugin.isFullscreen) {
            plugin.toggleFullscreenMode();
          }
          lyricContainer.style.display = "block";
          lyricContainer.style.width = "320px";
          lyricContainer.style.height = "600px";
          plugin.mountStage(lyricContainer);
          plugin.resizeCanvas();
          const rootSideRect = plugin.root.getBoundingClientRect();
          const pillRect = plugin.pill.getBoundingClientRect();
          assert("SideDrawerPillNotClippedLeft", pillRect.left >= rootSideRect.left - 1, "Pill left edge (" + pillRect.left.toFixed(1) + ") must not spill beyond left container boundary (" + rootSideRect.left.toFixed(1) + ")");
          assert("SideDrawerPillBoundedRight", pillRect.right <= rootSideRect.right + 1, "Pill right edge (" + pillRect.right.toFixed(1) + ") must stay within container (" + rootSideRect.right.toFixed(1) + ")");

          // Check 3.25: Side drawer narrow width hides player dock to avoid colliding with Cider native controls
          const dockComputed = window.getComputedStyle(plugin.playerDock);
          assert("SideDrawerPlayerDockHidden", dockComputed.display === "none", "Player dock must be display: none in narrow side drawer mode to prevent colliding with Cider's native audio controls");

          // Check 3.26: Side drawer compact pill hides verbose title and cover toggle, shortening buttons
          const pillTitleEl = plugin.pill.querySelector(".cider-pill-title");
          const pillTitleStyle = window.getComputedStyle(pillTitleEl);
          const pillCoverBtn = plugin.pill.querySelector('button[data-act="toggle-cover"]');
          const pillCoverStyle = window.getComputedStyle(pillCoverBtn);
          assert("SideDrawerPillTitleHidden", pillTitleStyle.display === "none", "Pill title must be hidden in compact side drawer mode");
          assert("SideDrawerPillCoverHidden", pillCoverStyle.display === "none", "Pill cover button must be hidden in compact side drawer mode");

          // Check 3.27: Font scaling in narrow side drawer scales down appropriately
          const planeFontSize = parseFloat(window.getComputedStyle(plugin.codePlane).fontSize);
          assert("SideDrawerResponsiveFontSize", planeFontSize <= 16, "Code plane font size in 320px drawer must scale down (<= 16px) instead of 36px+, got " + planeFontSize);

          // Check 3.28: Screenshot width (251px) bounds pill without scroll clipping
          lyricContainer.style.width = "251px";
          plugin.resizeCanvas();
          const pill251 = plugin.pill;
          const root251Rect = plugin.root.getBoundingClientRect();
          const pill251Rect = pill251.getBoundingClientRect();
          assert("SideDrawer251pxPillWithinBounds", pill251Rect.left >= root251Rect.left - 1 && pill251Rect.right <= root251Rect.right + 1, "Pill must stay within 251px container");
          assert("SideDrawer251pxPillNoScrollClip", pill251.scrollWidth <= pill251.clientWidth + 1, "Pill buttons must not require scroll at 251px (scrollWidth: " + pill251.scrollWidth + ", clientWidth: " + pill251.clientWidth + ")");

          // Check 3.29: Ultra-narrow width (220px) bounds pill and preserves Fullscreen button visibility
          lyricContainer.style.width = "220px";
          plugin.resizeCanvas();
          const pill220 = plugin.pill;
          const root220Rect = plugin.root.getBoundingClientRect();
          const pill220Rect = pill220.getBoundingClientRect();
          assert("SideDrawer220pxPillWithinBounds", pill220Rect.left >= root220Rect.left - 1 && pill220Rect.right <= root220Rect.right + 1, "Pill must stay within 220px container");
          assert("SideDrawer220pxPillNoScrollClip", pill220.scrollWidth <= pill220.clientWidth + 1, "Pill buttons must not clip at 220px (scrollWidth: " + pill220.scrollWidth + ", clientWidth: " + pill220.clientWidth + ")");

          // Check 3.29b: Small screen / compact drawer mode has zero fancy 3D / zoom / pan / blur / canvas
          lyricContainer.style.width = "320px";
          plugin.resizeCanvas();
          plugin.applyVisualSettings();
          const compactStageStyle = window.getComputedStyle(plugin.stage);
          const compactCanvasStyle = window.getComputedStyle(plugin.canvas);
          assert("CompactModePerspectiveNone", compactStageStyle.perspective === "none", "Stage perspective must be none in compact mode, got " + compactStageStyle.perspective);
          assert("CompactModeCanvasHidden", compactCanvasStyle.display === "none", "Wave canvas must be display: none in compact mode");
          assert("CompactModeFlatTransform", !plugin.codePlane.style.transform.includes("rotateX") && !plugin.codePlane.style.transform.includes("translateX"), "Transform must be pure 2D translateY without rotateX or translateX in compact mode: " + plugin.codePlane.style.transform);

          // Check 3.30: Wide non-fullscreen drawer (600px) still suppresses player dock to prevent Cider native overlap
          lyricContainer.style.width = "600px";
          plugin.resizeCanvas();
          const wideDockComputed = window.getComputedStyle(plugin.playerDock);
          assert("WideDrawerNonFullscreenDockHidden", wideDockComputed.display === "none", "Player dock must stay hidden in wide non-fullscreen container (600px), got " + wideDockComputed.display);

          // Check 3.31: Fullscreen toggle cleanly reveals player dock (when showcase disabled) and exiting cleanly hides it again
          plugin.showCoverShowcase = false;
          plugin.resizeCanvas();
          plugin.toggleFullscreenMode();
          assert("FullscreenShowsPlayerDock", window.getComputedStyle(plugin.playerDock).display === "flex", "Player dock must be flex in fullscreen mode when showcase is disabled");
          plugin.toggleFullscreenMode();
          assert("ExitFullscreenHidesPlayerDock", window.getComputedStyle(plugin.playerDock).display === "none", "Player dock must return to display: none after exiting fullscreen");
          plugin.showCoverShowcase = true;
          plugin.resizeCanvas();

          // Check 3.32: Non-fullscreen stage padding uses compact padding rather than huge dock void
          const stagePaddingBottom = parseFloat(window.getComputedStyle(plugin.stage).paddingBottom);
          assert("NonFullscreenStagePaddingTight", stagePaddingBottom <= 24, "Stage padding-bottom in non-fullscreen must be <= 24px (got " + stagePaddingBottom + "px)");

          // Check 3.33: Turning off in lyrics view hides visualizer stage but leaves floating pill visible and compact
          lyricContainer.style.display = "block";
          plugin.mountStage(lyricContainer);
          const toggleBtnLyrics = plugin.pill.querySelector('button[data-act="toggle-enable"]');
          toggleBtnLyrics.click(); // turn off

          assert("DisabledVisualizerStageHidden", rootEl.style.display === "none", "Visualizer root must be display: none when turned off");
          assert("DisabledPillRemainsVisibleInHost", plugin.pill.style.display !== "none" && plugin.pill.parentElement === lyricContainer, "Floating pill must remain visible as sibling in targetHost when disabled");
          assert("DisabledPillNotChildOfRoot", plugin.pill.parentElement !== rootEl, "Floating pill must NEVER be a child of visualizer root");
          assert("DisabledPillZIndex", window.getComputedStyle(plugin.pill).zIndex === "9995", "Floating pill must have z-index: 9995");
          assert("DisabledPillHasDisabledClass", plugin.pill.classList.contains("is-disabled"), "Floating pill must receive .is-disabled class");
          assert("DisabledBodyCleanFromLyricsClass", !document.body.classList.contains("cider-ide-lyrics-active") && !document.body.classList.contains("cider-ide-host-active"), "Body classes must be removed when disabled so native lyrics work");
          assert("DisabledHostCleanFromHostActiveClass", !lyricContainer.classList.contains("cider-ide-host-active"), "Lyric container must not have cider-ide-host-active when disabled");
          assert("DisabledButtonDisplaysOffLabel", toggleBtnLyrics.textContent.includes("OFF"), "Toggle button should display OFF text when disabled: " + toggleBtnLyrics.textContent);
          assert("DisabledSavedInLocalStorage", localStorage.getItem("cider_ide_lyrics_enabled") === "false", "localStorage must record false when disabled");

          // Check 3.33b: Compact mode short-label vs long-label behavior
          plugin.pill.classList.add("is-compact");
          const shortLabel = plugin.pill.querySelector(".pill-short-label");
          const longLabel = plugin.pill.querySelector(".pill-long-label");
          assert("DisabledCompactShortLabelVisible", window.getComputedStyle(shortLabel).display !== "none", "Short label (OFF) must be visible in compact mode");
          assert("DisabledCompactLongLabelHidden", window.getComputedStyle(longLabel).display === "none", "Long label (OFF) must be hidden in compact mode");
          plugin.pill.classList.remove("is-compact");

          // Check 3.33c: Re-mounting control pill never puts it inside rootEl
          plugin.mountFloatingControlPill();
          assert("ReMountedPillSiblingInHost", plugin.pill.parentElement === lyricContainer && plugin.pill.parentElement !== rootEl, "mountFloatingControlPill must mount pill as sibling in targetHost and never inside rootEl");

          // Check 3.34: In disabled mode, other pill controls (Theme, Style, Cover, FS, title) are hidden
          const pillTitleElDis = plugin.pill.querySelector(".cider-pill-title");
          const pillThemeDis = plugin.pill.querySelector('button[data-act="toggle-theme"]');
          const pillStyleDis = plugin.pill.querySelector('button[data-act="cycle-style"]');
          const pillFsDis = plugin.pill.querySelector('button[data-act="toggle-fs"]');
          assert("DisabledModeHidesTitle", window.getComputedStyle(pillTitleElDis).display === "none", "Title must be hidden in disabled mode");
          assert("DisabledModeHidesThemeBtn", window.getComputedStyle(pillThemeDis).display === "none", "Theme button must be hidden in disabled mode");
          assert("DisabledModeHidesStyleBtn", window.getComputedStyle(pillStyleDis).display === "none", "Style button must be hidden in disabled mode");
          assert("DisabledModeHidesFsBtn", window.getComputedStyle(pillFsDis).display === "none", "Fullscreen button must be hidden in disabled mode");

          // Check 3.35: Clicking OFF button turns visualizer back ON and restores full controls
          const toggleBtnReenable = plugin.pill.querySelector('button[data-act="toggle-enable"]');
          toggleBtnReenable.click(); // turn back on
          assert("ReenabledVisualizerStageVisible", rootEl.style.display === "flex", "Visualizer root must be display: flex when turned back on");
          assert("ReenabledBodyHasLyricsActive", document.body.classList.contains("cider-ide-lyrics-active"), "Body must regain cider-ide-lyrics-active when turned back on");
          assert("ReenabledHostHasHostActive", lyricContainer.classList.contains("cider-ide-host-active"), "Lyric container must regain cider-ide-host-active when turned back on");
          assert("ReenabledPillNoDisabledClass", !plugin.pill.classList.contains("is-disabled"), "Floating pill must remove .is-disabled class when turned back on");
          assert("ReenabledToggleShowsOn", toggleBtnReenable.textContent.trim() === "ON" && toggleBtnReenable.classList.contains("is-on"), "Toggle button must display ON with is-on class");
          assert("ReenabledSavedInLocalStorage", localStorage.getItem("cider_ide_lyrics_enabled") === "true", "localStorage must record true when re-enabled");

          // Check 3.36: Closing lyrics view hides BOTH visualizer root and floating pill
          lyricContainer.style.display = "none";
          plugin.mountStage(null);
          assert("ClosedLyricsHidesBothRootAndPill", rootEl.style.display === "none" && plugin.pill.style.display === "none", "Both root and pill must be hidden when lyrics view is closed");

          // Check 3.37: Keyboard shortcuts Ctrl+Alt+L and Ctrl+Shift+L
          lyricContainer.style.display = "block";
          plugin.mountStage(lyricContainer);
          // Ctrl + Alt + L toggles off
          window.dispatchEvent(new KeyboardEvent("keydown", { key: "l", ctrlKey: true, altKey: true, bubbles: true }));
          assert("KeyboardShortcutTogglesOff", plugin.enabled === false && rootEl.style.display === "none", "Ctrl+Alt+L must toggle visualizer OFF");
          // Ctrl + Shift + L turns ON if off, and activates fullscreen
          window.dispatchEvent(new KeyboardEvent("keydown", { key: "l", ctrlKey: true, shiftKey: true, bubbles: true }));
          assert("KeyboardFullscreenEnablesVisualizer", plugin.enabled === true && plugin.isFullscreen === true, "Ctrl+Shift+L must enable visualizer and activate fullscreen");
          // Exit fullscreen and restore clean state
          plugin.toggleFullscreenMode();
          lyricContainer.style.display = "none";
          plugin.mountStage(null);

          // Check 3.37b: Full keyboard playback navigation without hover constraint
          lyricContainer.style.display = "block";
          plugin.mountStage(lyricContainer);
          plugin.currentTime = 30;

          let playPauseCalls = 0;
          let nextCalls = 0;
          let prevCalls = 0;
          let seekTargets = [];
          let lineJumpDeltas = [];
          let volumeCalls = [];
          let muteCalls = 0;

          plugin.togglePlayPause = () => { playPauseCalls++; };
          plugin.skipNextTrack = () => { nextCalls++; };
          plugin.skipPrevTrack = () => { prevCalls++; };
          plugin.seekToTime = (t) => { seekTargets.push(t); plugin.currentTime = t; };
          plugin.jumpRelativeLine = (d) => { lineJumpDeltas.push(d); };
          plugin.setVolume = (v) => { volumeCalls.push(v); };
          plugin.toggleMute = () => { muteCalls++; };

          // 1. Play/Pause via Space, KeyK, and MediaPlayPause without hovering root
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "Space", key: " ", bubbles: true }));
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyK", key: "k", bubbles: true }));
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "MediaPlayPause", key: "MediaPlayPause", bubbles: true }));
          assert("KeybindPlayPause", playPauseCalls === 3, "Space, KeyK, and MediaPlayPause must trigger togglePlayPause (got " + playPauseCalls + ")");

          // 2. Next track via Shift+Right, Ctrl+Right, KeyN, and MediaTrackNext
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "ArrowRight", key: "ArrowRight", shiftKey: true, bubbles: true }));
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "ArrowRight", key: "ArrowRight", ctrlKey: true, bubbles: true }));
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyN", key: "n", bubbles: true }));
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "MediaTrackNext", key: "MediaTrackNext", bubbles: true }));
          assert("KeybindNextTrack", nextCalls === 4, "Shift+Right, Ctrl+Right, KeyN, and MediaTrackNext must trigger skipNextTrack (got " + nextCalls + ")");

          // 3. Prev track via Shift+Left, Ctrl+Left, KeyP, and MediaTrackPrevious
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "ArrowLeft", key: "ArrowLeft", shiftKey: true, bubbles: true }));
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "ArrowLeft", key: "ArrowLeft", ctrlKey: true, bubbles: true }));
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyP", key: "p", bubbles: true }));
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "MediaTrackPrevious", key: "MediaTrackPrevious", bubbles: true }));
          assert("KeybindPrevTrack", prevCalls === 4, "Shift+Left, Ctrl+Left, KeyP, and MediaTrackPrevious must trigger skipPrevTrack (got " + prevCalls + ")");

          // 4. Seek forward / backward via Arrow keys (unmodified) and KeyJ / KeyL
          seekTargets = [];
          plugin.currentTime = 30;
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "ArrowRight", key: "ArrowRight", bubbles: true }));
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyL", key: "l", bubbles: true }));
          assert("KeybindSeekForward", seekTargets.length === 2 && seekTargets[0] === 35 && seekTargets[1] === 40, "ArrowRight and KeyL must seek forward by 5s (got " + JSON.stringify(seekTargets) + ")");

          seekTargets = [];
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "ArrowLeft", key: "ArrowLeft", bubbles: true }));
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyJ", key: "j", bubbles: true }));
          assert("KeybindSeekBackward", seekTargets.length === 2 && seekTargets[0] === 35 && seekTargets[1] === 30, "ArrowLeft and KeyJ must seek backward by 5s (got " + JSON.stringify(seekTargets) + ")");

          // 5. Line jump via ArrowUp / ArrowDown (unmodified)
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "ArrowUp", key: "ArrowUp", bubbles: true }));
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "ArrowDown", key: "ArrowDown", bubbles: true }));
          assert("KeybindLineJump", lineJumpDeltas.length === 2 && lineJumpDeltas[0] === -1 && lineJumpDeltas[1] === 1, "ArrowUp and ArrowDown must jump lines by -1 and +1");

          // 6. Volume via Shift+ArrowUp / Shift+ArrowDown
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "ArrowUp", key: "ArrowUp", shiftKey: true, bubbles: true }));
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "ArrowDown", key: "ArrowDown", shiftKey: true, bubbles: true }));
          assert("KeybindVolume", volumeCalls.length === 2, "Shift+ArrowUp/Down must adjust volume (got " + volumeCalls.length + " calls)");

          // 7. Input focus protection: typing into an input field must ignore shortcuts
          const testInput = document.createElement("input");
          document.body.appendChild(testInput);
          testInput.focus();
          const playBeforeInput = playPauseCalls;
          testInput.dispatchEvent(new KeyboardEvent("keydown", { code: "Space", key: " ", bubbles: true }));
          assert("KeybindInputIgnored", playPauseCalls === playBeforeInput, "Shortcuts must be ignored when focused on an input element");
          testInput.remove();

          // 8. Hardware media keys allowed when input is focused
          const testInput2 = document.createElement("input");
          document.body.appendChild(testInput2);
          testInput2.focus();
          const nextBeforeInput = nextCalls;
          testInput2.dispatchEvent(new KeyboardEvent("keydown", { code: "MediaTrackNext", key: "MediaTrackNext", bubbles: true }));
          assert("KeybindMediaKeyInInputAllowed", nextCalls === nextBeforeInput + 1, "Hardware media keys must work even when input element is focused");
          testInput2.remove();

          // 9. Keybinds work when lyrics are active even if visualizer stage is disabled
          plugin.enabled = false;
          plugin.root.style.display = "none";
          const playBeforeDisabled = playPauseCalls;
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "Space", key: " ", bubbles: true }));
          assert("KeybindPlayPauseWorksWhenDisabledInLyrics", playPauseCalls === playBeforeDisabled + 1, "Play/Pause shortcut must fire when lyrics are active even if visualizer is disabled");
          plugin.enabled = true;
          plugin.root.style.display = "flex";

          // 10. Escape exits fullscreen even if visualizer is disabled
          plugin.isFullscreen = true;
          plugin.enabled = false;
          plugin.root.style.display = "none";
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "Escape", key: "Escape", bubbles: true }));
          assert("KeybindEscapeExitsFullscreenWhenDisabled", plugin.isFullscreen === false, "Escape must exit fullscreen even when visualizer is disabled");
          plugin.enabled = true;

          lyricContainer.style.display = "none";
          plugin.mountStage(null);

          // Check 3.38: Fresh load with stored disabled preference
          localStorage.setItem("cider_ide_lyrics_enabled", "false");
          const testPrefEngine = new plugin.constructor();
          assert("FreshLoadRespectsStoredDisabled", testPrefEngine.enabled === false, "Fresh engine constructor must respect stored enabled=false");
          testPrefEngine.mountStage();
          testPrefEngine.mountFloatingControlPill();
          assert("FreshLoadPillHasDisabledClass", testPrefEngine.pill.classList.contains("is-disabled"), "Fresh engine pill must have .is-disabled");
          lyricContainer.style.display = "block";
          testPrefEngine.mountStage(lyricContainer);
          assert("FreshLoadStageHiddenWhenOpened", testPrefEngine.root.style.display === "none", "Stage must remain hidden when opening lyrics in disabled mode");
          assert("FreshLoadPillVisibleInHost", testPrefEngine.pill.style.display !== "none" && testPrefEngine.pill.parentElement === lyricContainer, "Pill must be visible in lyric host on fresh load");
          testPrefEngine.pill.querySelector('button[data-act="toggle-enable"]').click();
          assert("FreshLoadTurnOnWorks", testPrefEngine.enabled === true && testPrefEngine.root.style.display === "flex", "Clicking OFF on fresh load engine turns visualizer back on");
          lyricContainer.style.display = "none";
          testPrefEngine.mountStage(null);
          testPrefEngine.pill?.remove();
          testPrefEngine.root?.remove();
          localStorage.setItem("cider_ide_lyrics_enabled", "true");

          // Check 3.39: Shuffle & Repeat buttons have Apple Music SVG icons
          const dockShufSvg = plugin.playerDock.querySelector('button[data-act="shuffle"] svg');
          const dockRepSvg = plugin.playerDock.querySelector('button[data-act="repeat"] svg');
          assert("ShuffleButtonHasSvgIcon", !!dockShufSvg, "Shuffle button must contain SVG icon instead of text 'Shuf'");
          assert("RepeatButtonHasInfinitySvgIcon", !!dockRepSvg, "Repeat button must contain SVG infinity icon instead of text 'Rep'");

          // Check 3.40: Floating pill top right does NOT display "IDE Lyrics" title text
          const pillTitleComputed = window.getComputedStyle(plugin.pill.querySelector(".cider-pill-title"));
          assert("PillTitleRemovedFromTopRight", pillTitleComputed.display === "none", "Floating pill title 'IDE Lyrics' must be hidden/removed");

          // Check 3.41: Cover showcase contains Apple Music player controls under album
          lyricContainer.style.display = "block";
          plugin.mountStage(lyricContainer);
          plugin.mountCoverShowcase();
          plugin.updatePlayerDockUI();
          const coverControls = plugin.coverShowcase?.querySelector(".cider-cover-controls");
          const coverScrubber = plugin.coverShowcase?.querySelector('[data-showcase="scrubber"]');
          const coverPlayBtn = plugin.coverShowcase?.querySelector('.cider-cover-trans-btn.is-play-main');
          const coverShufSvg = plugin.coverShowcase?.querySelector('button[data-act="shuffle"] svg');
          const coverRepSvg = plugin.coverShowcase?.querySelector('button[data-act="repeat"] svg');
          assert("CoverShowcaseHasControls", !!coverControls, "Cover showcase must contain Apple Music controls (.cider-cover-controls) under album");
          assert("CoverShowcaseHasScrubber", !!coverScrubber, "Cover showcase must contain scrubber bar under album");
          assert("CoverShowcaseHasMainTransport", !!coverPlayBtn, "Cover showcase must contain main play/pause button");
          assert("CoverShowcaseHasAppleIcons", !!coverShufSvg && !!coverRepSvg, "Cover showcase must contain shuffle and infinity repeat SVGs");

          // Check 3.42: Cover showcase omits Lossless badge & Hide/Show Others button, puts Shuffle on the right, and keeps dock hidden in fullscreen
          assert("LosslessBadgeRemoved", !plugin.coverShowcase?.querySelector(".cider-cover-badge"), "Lossless badge under album cover must be removed");
          assert("HideOthersButtonRemoved", !plugin.coverShowcase?.querySelector('[data-act="toggle-hide-others"]') && !plugin.playerDock?.querySelector('[data-act="toggle-hide-others"]'), "Show/Hide Others button and dependencies must be removed");
          const subTransportBtns = Array.from(plugin.coverShowcase?.querySelectorAll(".cider-cover-sub-transport .cider-cover-sub-btn") || []).map(b => b.dataset.act);
          assert("SubTransportRepeatThenShuffle", subTransportBtns.length === 2 && subTransportBtns[0] === "repeat" && subTransportBtns[1] === "shuffle", "Cover showcase sub-transport must place repeat then shuffle on the right, got " + JSON.stringify(subTransportBtns));
          assert("FloatingPillHiddenUntilHover", window.getComputedStyle(plugin.pill).opacity === "0", "Top floating pill must be hidden (opacity: 0) until hovered, got " + window.getComputedStyle(plugin.pill).opacity);
          plugin.toggleFullscreenMode();
          assert("DockHiddenByDefaultWithCoverShowcase", window.getComputedStyle(plugin.playerDock).display === "none", "In fullscreen with cover showcase, bottom player dock must be hidden by default to avoid duplicate controls and clutter");
          plugin.toggleFullscreenMode();

          // Check 3.43: Future lyrics are completely hidden until singer sings them
          plugin.compiledLines = plugin.compileLyricsArray([
            { text: "first sung line here", startTime: 0, endTime: 5, hasRealTimestamp: true },
            { text: "second sung line now", startTime: 5, endTime: 10, hasRealTimestamp: true },
            { text: "third sung line future", startTime: 10, endTime: 15, hasRealTimestamp: true }
          ]);
          plugin.buildCodeDOM();
          plugin.syncWordCursor(1.5, true);
          const line0 = plugin.cachedLineNodes[0].row;
          const line1 = plugin.cachedLineNodes[1].row;
          const line2 = plugin.cachedLineNodes[2].row;

          assert("Line0ActiveAndVisible", line0.classList.contains("is-active-line") && window.getComputedStyle(line0).visibility !== "hidden", "Active line 0 must be visible and active");
          assert("FutureLine1Hidden", line1.classList.contains("is-future-line") && window.getComputedStyle(line1).visibility === "hidden", "Future line 1 must be visibility: hidden");
          assert("FutureLine2Hidden", line2.classList.contains("is-future-line") && window.getComputedStyle(line2).visibility === "hidden", "Future line 2 must be visibility: hidden");

          // Check 3.44: Moving to line 1 makes line 0 stay on screen, line 1 appear, and line 2 stay hidden
          plugin.syncWordCursor(6.0, true);
          assert("PastLine0StaysVisible", line0.classList.contains("is-past-line") && window.getComputedStyle(line0).visibility !== "hidden", "Past line 0 must stay on screen");
          assert("Line1NowActiveAndVisible", line1.classList.contains("is-active-line") && window.getComputedStyle(line1).visibility !== "hidden", "Line 1 must now be active and visible");
          assert("Line1InlineOpacityIs1", line1.style.opacity === "1", "Line 1 inline style.opacity must be 1 when active (was: '" + line1.style.opacity + "')");
          assert("Line2StillHidden", line2.classList.contains("is-future-line") && window.getComputedStyle(line2).visibility === "hidden", "Future line 2 must still remain hidden until sung");

          // Check 3.45: Visual Customization Panel and Sliders
          // 1. Settings button exists in both pill and dock
          const pillSettingsBtn = plugin.pill?.querySelector('button[data-act="toggle-settings"]');
          const dockSettingsBtn = plugin.playerDock?.querySelector('button[data-act="toggle-settings"]');
          assert("PillSettingsButtonExists", !!pillSettingsBtn, "Settings button must exist in floating pill");
          assert("DockSettingsButtonExists", !!dockSettingsBtn, "Settings button must exist in player dock");

          // 2. Toggling settings via pill opens modal and backdrop
          assert("SettingsPanelInitiallyHidden", plugin.settingsPanel.style.display === "none", "Settings panel must initially be hidden");
          pillSettingsBtn.click();
          assert("SettingsPanelOpenedViaPill", plugin.settingsPanel.style.display === "flex" && plugin.settingsPanelOpen === true, "Settings panel must open when pill settings button is clicked");
          assert("SettingsBackdropVisible", plugin.settingsBackdrop.style.display === "block", "Settings backdrop must be visible when open");
          assert("PillSettingsBtnActive", pillSettingsBtn.classList.contains("is-on"), "Pill settings button must have is-on class when open");

          // 3. All 10 visual customization sliders exist with correct ranges
          const expectedSliders = [
            { id: "rotX", min: -30, max: 45, step: 1 },
            { id: "rotY", min: -45, max: 45, step: 1 },
            { id: "rotZ", min: -20, max: 20, step: 1 },
            { id: "fontSize", min: 14, max: 64, step: 1 },
            { id: "lineSpacing", min: 0.8, max: 2.5, step: 0.05 },
            { id: "tokenPadding", min: 0, max: 16, step: 1 },
            { id: "lineGutter", min: 0, max: 25, step: 1 },
            { id: "waveAmplitude", min: 0.0, max: 3.0, step: 0.05 },
            { id: "dofStrength", min: 0.0, max: 8.0, step: 0.1 },
            { id: "glowIntensity", min: 0.2, max: 2.5, step: 0.05 }
          ];

          let allSlidersValid = true;
          for (const s of expectedSliders) {
            const el = plugin.settingsPanel.querySelector(`input[data-setting="${s.id}"]`);
            if (!el || Number(el.min) !== s.min || Number(el.max) !== s.max || Math.abs(Number(el.step) - s.step) > 0.001) {
              allSlidersValid = false;
              break;
            }
          }
          assert("AllVisualSlidersPresentWithCorrectRanges", allSlidersValid, "All 10 sliders (Tilt X/Y/Z, Font, Spacing, Padding, Gutter, Wave, Blur, Glow) must exist with exact requested ranges");

          // 4. Live update on slider input: change rotX, fontSize, lineSpacing, tokenPadding, lineGutter, waveAmplitude, glowIntensity, dofStrength
          const rotXInput = plugin.settingsPanel.querySelector('input[data-setting="rotX"]');
          rotXInput.value = "25";
          rotXInput.dispatchEvent(new Event("input", { bubbles: true }));
          assert("SliderRotXUpdatesSetting", plugin.settings.rotX === 25, "Slider rotX must update plugin.settings.rotX to 25");
          assert("BadgeRotXUpdates", plugin.settingsPanel.querySelector('[data-badge="rotX"]').textContent.startsWith("25"), "Badge for rotX must display 25");

          const fontInput = plugin.settingsPanel.querySelector('input[data-setting="fontSize"]');
          fontInput.value = "52";
          fontInput.dispatchEvent(new Event("input", { bubbles: true }));
          assert("SliderFontSizeUpdatesSetting", plugin.settings.fontSize === 52, "Slider fontSize must update plugin.settings.fontSize to 52");

          const spaceInput = plugin.settingsPanel.querySelector('input[data-setting="lineSpacing"]');
          spaceInput.value = "1.8";
          spaceInput.dispatchEvent(new Event("input", { bubbles: true }));
          assert("SliderLineSpacingUpdatesCSS", plugin.root.style.getPropertyValue("--ide-line-height").includes("2.664"), "Slider lineSpacing must update --ide-line-height on root");

          const padInput = plugin.settingsPanel.querySelector('input[data-setting="tokenPadding"]');
          padInput.value = "8";
          padInput.dispatchEvent(new Event("input", { bubbles: true }));
          assert("SliderTokenPaddingUpdatesCSS", plugin.root.style.getPropertyValue("--ide-token-padding").includes("8px"), "Slider tokenPadding must update --ide-token-padding on root");

          const gutterInput = plugin.settingsPanel.querySelector('input[data-setting="lineGutter"]');
          gutterInput.value = "12";
          gutterInput.dispatchEvent(new Event("input", { bubbles: true }));
          assert("SliderGutterUpdatesCodePlane", plugin.codePlane.style.paddingLeft === "12%", "Slider lineGutter must update codePlane paddingLeft to 12%");

          const glowInput = plugin.settingsPanel.querySelector('input[data-setting="glowIntensity"]');
          glowInput.value = "2.0";
          glowInput.dispatchEvent(new Event("input", { bubbles: true }));
          assert("SliderGlowUpdatesSetting", plugin.settings.glowIntensity === 2.0, "Slider glowIntensity must update plugin.settings.glowIntensity to 2.0");
          assert("SliderGlowUpdatesCSSMult", plugin.root.style.getPropertyValue("--ide-glow-mult") === "2.00", "Slider glowIntensity must set --ide-glow-mult to 2.00");

          // 5. Persistence in localStorage (cider_ide_lyrics_visual_settings)
          const storedSettingsJson = localStorage.getItem("cider_ide_lyrics_visual_settings");
          assert("SettingsSavedToLocalStorage", !!storedSettingsJson, "Settings must be persisted to localStorage under cider_ide_lyrics_visual_settings");
          const storedObj = JSON.parse(storedSettingsJson);
          assert("StoredValuesMatchSliderState", storedObj.rotX === 25 && storedObj.fontSize === 52 && storedObj.lineGutter === 12, "localStorage must store current slider values: " + storedSettingsJson);

          // 6. Reset to Defaults button
          const resetBtn = plugin.settingsPanel.querySelector('button[data-act="reset-defaults"]');
          resetBtn.click();
          assert("ResetRestoresDefaultRotX", plugin.settings.rotX === 14, "Reset button must restore default rotX (14)");
          assert("ResetRestoresDefaultFontSize", plugin.settings.fontSize === 40, "Reset button must restore default fontSize (40)");
          assert("ResetRestoresDefaultGutter", plugin.settings.lineGutter === 4, "Reset button must restore default lineGutter (4)");
          assert("ResetUpdatesLocalStorage", JSON.parse(localStorage.getItem("cider_ide_lyrics_visual_settings")).rotX === 14, "Reset button must update localStorage");

          // 7. Closing via close button and Escape key
          const closeBtn = plugin.settingsPanel.querySelector('button[data-act="close-settings"]');
          closeBtn.click();
          assert("CloseButtonHidesSettingsPanel", plugin.settingsPanel.style.display === "none" && plugin.settingsPanelOpen === false, "Close button must hide settings panel");

          // Reopen and test Escape key closes panel without exiting fullscreen
          plugin.openSettingsPanel();
          assert("SettingsReopened", plugin.settingsPanelOpen === true, "Settings panel reopened");
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "Escape", key: "Escape", bubbles: true }));
          assert("EscapeKeyClosesSettingsPanel", plugin.settingsPanelOpen === false && plugin.settingsPanel.style.display === "none", "Escape key must close settings panel");

          // Test Escape key when an input slider is focused
          plugin.openSettingsPanel();
          assert("SettingsReopenedForFocusTest", plugin.settingsPanelOpen === true, "Settings panel opened for focus test");
          const testSlider = plugin.settingsPanel.querySelector('input[data-setting="rotX"]');
          testSlider.focus();
          testSlider.dispatchEvent(new KeyboardEvent("keydown", { code: "Escape", key: "Escape", bubbles: true }));
          assert("EscapeKeyFromFocusedSliderClosesSettings", plugin.settingsPanelOpen === false && plugin.settingsPanel.style.display === "none", "Escape key must close settings panel even when a slider input is focused");

          // 8. Re-instantiating visualizer loads saved visual settings from localStorage
          localStorage.setItem("cider_ide_lyrics_visual_settings", JSON.stringify({ rotX: -8, rotY: 16, rotZ: 5, fontSize: 32, lineSpacing: 1.4, tokenPadding: 6, lineGutter: 8, waveAmplitude: 2.1, dofStrength: 3.5, glowIntensity: 1.7 }));
          const freshVisualsEngine = new plugin.constructor();
          assert("FreshEngineLoadsSavedVisualSettings", freshVisualsEngine.settings.rotX === -8 && freshVisualsEngine.settings.fontSize === 32 && freshVisualsEngine.settings.waveAmplitude === 2.1, "New visualizer engine must load saved visual settings from localStorage");
          freshVisualsEngine.root?.remove();
          freshVisualsEngine.pill?.remove();
          localStorage.removeItem("cider_ide_lyrics_visual_settings");

          // Check 3.46: Multi-language lyrics visualizer support (Persian Shabooneh, Japanese, Cyrillic, Spanish)
          const persianCompiled = plugin.compileLyricsArray([
            { text: "\u0634\u0628\u0648\u0646\u0647 \u0634\u0631\u0648\u06CC\u0646", startTime: 0, endTime: 4 },
            { text: "\u3053\u3093\u306B\u3061\u306F \u4E16\u754C", startTime: 4, endTime: 8 },
            { text: "\u041F\u0440\u0438\u0432\u0435\u0442 \u043C\u0438\u0440", startTime: 8, endTime: 12 },
            { text: "\u00BFD\u00F3nde est\u00E1s mi coraz\u00F3n?", startTime: 12, endTime: 16 }
          ]);
          const line0Words = persianCompiled[0].tokens.filter(t => t.isWord).map(t => t.text);
          assert("PersianLyricsPreservedNotW0", line0Words.length >= 2 && !line0Words.includes("w0") && line0Words[0] === "\u0634\u0628\u0648\u0646\u0647", "Persian lyrics for Shabooneh must preserve real Persian words instead of w0, got: " + line0Words.join(" "));

          const line1Words = persianCompiled[1].tokens.filter(t => t.isWord).map(t => t.text);
          assert("JapaneseLyricsPreserved", line1Words[0] === "\u3053\u3093\u306B\u3061\u306F" && line1Words[1] === "\u4E16\u754C", "Japanese lyrics must be preserved, got: " + line1Words.join(" "));

          const line2Words = persianCompiled[2].tokens.filter(t => t.isWord).map(t => t.text);
          assert("CyrillicLyricsPreserved", line2Words[0] === "\u043F\u0440\u0438\u0432\u0435\u0442", "Cyrillic lyrics must be preserved in lowercase, got: " + line2Words.join(" "));

          const line3Words = persianCompiled[3].tokens.filter(t => t.isWord).map(t => t.text);
          assert("SpanishAccentedLyricsPreserved", line3Words[0] === "d\u00F3nde", "Spanish accented words must be preserved without punctuation, got: " + line3Words.join(" "));

          // Check 3.47: Pure punctuation/symbol words fallback to raw word instead of w0, and Persian ZWNJ is preserved
          const symbolFallback = plugin.cleanIdent("---", "w0");
          assert("SymbolFallbackPreservesRawNotW0", symbolFallback === "---", "Pure symbol words must fall back to original raw word rather than w0, got: " + symbolFallback);
          const persianZwnj = plugin.cleanIdent("\u0645\u06CC\u200C\u062E\u0648\u0627\u0645");
          assert("PersianZwnjPreserved", persianZwnj === "\u0645\u06CC\u200C\u062E\u0648\u0627\u0645", "Persian ZWNJ must be preserved, got: " + persianZwnj);

          // Check 3.48: Safeguards fall back to Cider defaults without crashing
          document.body.classList.add("cider-ide-lyrics-active");
          lyricContainer.classList.add("cider-ide-host-active");
          plugin.root.style.display = "flex";
          plugin.settings.rotX = 35;
          plugin.fallbackToNativeLyrics(new Error("Test intentional error"));
          assert("SafeguardHidesVisualizerRoot", plugin.root.style.display === "none", "Safeguard must hide visualizer root when an error occurs");
          assert("SafeguardCleansBodyClasses", !document.body.classList.contains("cider-ide-lyrics-active") && !document.body.classList.contains("cider-ide-host-active"), "Safeguard must remove active classes from document.body");
          assert("SafeguardCleansHostClass", !lyricContainer.classList.contains("cider-ide-host-active"), "Safeguard must remove cider-ide-host-active from lyric host");
          assert("SafeguardRestoresDefaultSettings", plugin.settings.rotX === 14, "Safeguard must restore default visual settings (rotX=14, got " + plugin.settings.rotX + ")");

          // Check 3.49: Decluttered player dock hides redundant buttons and prevents squishing
          plugin.toggleFullscreenMode();
          plugin.mountCoverShowcase();
          assert("DockHiddenByDefaultInCheck349", window.getComputedStyle(plugin.playerDock).display === "none", "Dock must be hidden by default when showcase is active");
          plugin.updatePlayerDockUI();
          const dockFsBtn = plugin.playerDock.querySelector('.cider-dock-btn[data-act="fullscreen"]');
          const dockCoverBtn = plugin.playerDock.querySelector('.cider-dock-btn[data-act="toggle-cover"]');
          const dockStyleBtn = plugin.playerDock.querySelector('.cider-dock-btn[data-act="cycle-style"]');
          const dockThemeBtn = plugin.playerDock.querySelector('.cider-dock-btn[data-act="toggle-theme"]');
          assert("DockFullscreenHiddenInFullscreen", window.getComputedStyle(dockFsBtn).display === "none", "Fullscreen button in dock must be hidden in fullscreen mode");
          assert("DockCoverHiddenInFullscreen", window.getComputedStyle(dockCoverBtn).display === "none", "Cover button in dock must be hidden in fullscreen mode");
          assert("DockStyleHiddenWhenCoverShowcaseActive", window.getComputedStyle(dockStyleBtn).display === "none", "Style button in dock must be hidden when cover showcase is active");
          assert("DockThemeHiddenWhenCoverShowcaseActive", window.getComputedStyle(dockThemeBtn).display === "none", "Theme button in dock must be hidden when cover showcase is active");
          assert("DockHideOthersRemoved", !plugin.playerDock.querySelector('.cider-dock-btn[data-act="toggle-hide-others"]'), "Hide-others button in dock must be removed");
          plugin.toggleFullscreenMode();

          // Check 3.50: Beat & Word Bounce and Dynamic Word Zoom
          assert("DefaultSettingsIncludeZoomAndBounce", plugin.settings.dynamicWordZoom === true && plugin.settings.beatBounce === true, "Dynamic word zoom and beat bounce must be enabled by default");
          assert("DefaultZoomScale125", plugin.settings.wordZoomScale === 1.25, "Default word zoom scale must be 1.25x");
          assert("DefaultBounceIntensity12", plugin.settings.bounceIntensity === 1.2, "Default bounce intensity must be 1.2x");

          // Pill focus toggle button
          const pillFocusBtn = plugin.pill?.querySelector('button[data-act="toggle-focus"]');
          assert("PillFocusButtonExists", !!pillFocusBtn, "Pill must have a toggle-focus button for instant 1-click zoom focus");
          pillFocusBtn.click();
          assert("PillFocusTogglesOff", plugin.settings.dynamicWordZoom === false, "Clicking focus button in pill toggles dynamicWordZoom to false");
          pillFocusBtn.click();
          assert("PillFocusTogglesOn", plugin.settings.dynamicWordZoom === true, "Clicking focus button in pill toggles dynamicWordZoom back to true");

          // Settings panel focus & bounce controls
          plugin.openSettingsPanel();
          const zoomToggleBtn = plugin.settingsPanel.querySelector('button[data-toggle-setting="dynamicWordZoom"]');
          const bounceToggleBtn = plugin.settingsPanel.querySelector('button[data-toggle-setting="beatBounce"]');
          const zoomSlider = plugin.settingsPanel.querySelector('input[data-setting="wordZoomScale"]');
          const bounceSlider = plugin.settingsPanel.querySelector('input[data-setting="bounceIntensity"]');
          assert("SettingsPanelHasZoomAndBounceControls", !!zoomToggleBtn && !!bounceToggleBtn && !!zoomSlider && !!bounceSlider, "Settings panel must contain toggles and sliders for zoom and bounce");

          zoomToggleBtn.click();
          assert("SettingsZoomTogglesOff", plugin.settings.dynamicWordZoom === false, "Settings panel zoom toggle switches dynamicWordZoom off");
          zoomToggleBtn.click();
          assert("SettingsZoomTogglesOn", plugin.settings.dynamicWordZoom === true, "Settings panel zoom toggle switches dynamicWordZoom back on");

          plugin.closeSettingsPanel();

          // Word onset bounce test
          lyricContainer.style.display = "block";
          plugin.mountStage(lyricContainer);
          plugin.compiledLines = plugin.compileLyricsArray([
            { text: "rhythm bounces here", startTime: 1.0, endTime: 4.0, hasRealTimestamp: true },
            { text: "instrumental gap follows", startTime: 10.0, endTime: 13.0, hasRealTimestamp: true }
          ]);
          plugin.buildCodeDOM();

          // Active singing at time 1.2s
          plugin.syncWordCursor(1.2, true);
          assert("SpeakingDetectedDuringVocalWord", plugin.isCurrentlySpeaking === true, "Plugin must detect singing during active lyric word timing");
          const activeWordEl = plugin.cachedLineNodes[0].row.querySelector(".cider-code-token.active-word");
          assert("ActiveWordHasBounceClass", activeWordEl?.classList.contains("is-word-bounce"), "Active word must have is-word-bounce class on onset");

          // Silence / Instrumental break at time 6.0s (between lines)
          plugin.syncWordCursor(6.0, true);
          assert("SilenceDetectedDuringInstrumentalBreak", plugin.isCurrentlySpeaking === false, "Plugin must detect silence / vocal pause during instrumental break");

          // Check 3.51: Screensaver & Ambient Lock Screen Controls & Interactions
          // 1. Pill lock button
          const pillLockBtn = plugin.pill?.querySelector('button[data-act="toggle-lock"]');
          assert("PillLockButtonExists", !!pillLockBtn, "Pill must have a toggle-lock button for 1-click lock / screensaver preview");

          // 2. Settings Panel controls
          plugin.openSettingsPanel();
          const modeGroup = plugin.settingsPanel.querySelector('[data-group="idleMode"]');
          const timeoutGroup = plugin.settingsPanel.querySelector('[data-group="idleTimeout"]');
          const previewBtn = plugin.settingsPanel.querySelector('button[data-act="preview-lock"]');
          assert("SettingsPanelHasLockAndScreensaverControls", !!modeGroup && !!timeoutGroup && !!previewBtn, "Settings panel must contain controls for screensaver/lock mode and idle timeout");

          // Mode toggle in settings
          const screensaverModeBtn = modeGroup.querySelector('button[data-val="screensaver"]');
          screensaverModeBtn.click();
          assert("SettingsModeUpdatesToScreensaver", plugin.settings.idleMode === "screensaver", "Clicking screensaver button sets idleMode to screensaver");

          const lockModeBtn = modeGroup.querySelector('button[data-val="lock"]');
          lockModeBtn.click();
          assert("SettingsModeUpdatesToLock", plugin.settings.idleMode === "lock", "Clicking lock button sets idleMode to lock");

          // Timeout toggle in settings
          const timeout30Btn = timeoutGroup.querySelector('button[data-val="30"]');
          timeout30Btn.click();
          assert("SettingsTimeoutUpdatesTo30", plugin.settings.idleTimeout === 30, "Clicking 30s timeout sets idleTimeout to 30");

          const timeout60Btn = timeoutGroup.querySelector('button[data-val="60"]');
          timeout60Btn.click();
          assert("SettingsTimeoutUpdatesTo60", plugin.settings.idleTimeout === 60, "Clicking 60s timeout sets idleTimeout to 60");
          plugin.closeSettingsPanel();

          // 3. Ctrl+Alt+S manual keybind activates Ambient Lock Screen
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyS", key: "s", ctrlKey: true, altKey: true, bubbles: true }));
          assert("LockScreenActivatedViaCtrlAltS", plugin.isLockActive === true && plugin.currentLockMode === "lock", "Ctrl+Alt+S must activate Ambient Lock Screen mode");
          assert("LockOverlayMountedAndVisible", !!plugin.lockOverlay && plugin.lockOverlay.style.display === "flex", "Lock overlay must be mounted and visible");
          assert("LockClockAndDatePopulated", plugin.lockOverlay.querySelector("#cider-lock-clock")?.textContent?.length > 0 && plugin.lockOverlay.querySelector("#cider-lock-date")?.textContent?.length > 0, "Lock screen clock and date must be populated with current time");
          assert("LockBadgePresent", !!plugin.lockOverlay.querySelector(".cider-lock-badge"), "Lock screen badge must be present");
          assert("LockPulseDotPresent", !!plugin.lockOverlay.querySelector(".cider-lock-pulse-dot"), "Lock screen pulse dot must be present");

          // Test paused state in lock overlay
          plugin.isPlaying = false;
          plugin.updateLockClockAndTrack();
          assert("LockStatusLabelPaused", plugin.lockOverlay.querySelector(".cider-lock-status-label")?.textContent === "Paused", "Lock status label must say Paused when track is paused");
          assert("LockPulseDotPaused", plugin.lockOverlay.querySelector(".cider-lock-pulse-dot")?.classList.contains("is-paused"), "Pulse dot must have is-paused class when paused");

          plugin.isPlaying = true;
          plugin.updateLockClockAndTrack();
          assert("LockStatusLabelPlaying", plugin.lockOverlay.querySelector(".cider-lock-status-label")?.textContent === "Now Playing", "Lock status label must say Now Playing when playing");
          assert("LockPulseDotPlaying", !plugin.lockOverlay.querySelector(".cider-lock-pulse-dot")?.classList.contains("is-paused"), "Pulse dot must not have is-paused class when playing");

          // 4. Escape key dismisses lock screen
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "Escape", key: "Escape", bubbles: true }));
          assert("EscapeKeyDismissesLockScreen", plugin.isLockActive === false && plugin.lockOverlay.style.display === "none", "Escape key must immediately dismiss Lock Screen");

          // 5. Pill button activates lock screen, overlay click dismisses it
          pillLockBtn.click();
          assert("PillLockActivatesLockScreen", plugin.isLockActive === true, "Clicking pill lock button must activate lock screen");
          plugin.lockOverlay.click();
          assert("LockOverlayClickDismissesLock", plugin.isLockActive === false && plugin.lockOverlay.style.display === "none", "Clicking lock overlay dismisses lock screen");

          // 6. Clean Screensaver mode activation & wake
          plugin.settings.idleMode = "screensaver";
          plugin.activateLockOrScreensaver(true);
          assert("ScreensaverModeActive", plugin.isLockActive === true && plugin.currentLockMode === "screensaver", "Screensaver mode activated when idleMode is screensaver");
          assert("ScreensaverClockVisible", !!plugin.screensaverClock && plugin.screensaverClock.style.display === "flex", "Screensaver minimal clock must be visible");
          assert("RootHasScreensaverClass", plugin.root.classList.contains("is-screensaver-active"), "Visualizer root must have is-screensaver-active class");
          assert("BodyHasScreensaverClass", document.body.classList.contains("cider-ide-screensaver-active"), "document.body must have cider-ide-screensaver-active class");

          // Keydown wake dismisses screensaver
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "Space", key: " ", bubbles: true }));
          assert("WakeDismissesScreensaver", plugin.isLockActive === false && !plugin.root.classList.contains("is-screensaver-active") && plugin.screensaverClock.style.display === "none", "Wake activity dismisses screensaver");
          assert("BodyCleanFromScreensaverClass", !document.body.classList.contains("cider-ide-screensaver-active"), "document.body must not have cider-ide-screensaver-active class after wake");

          // Keydown updates idle activity timer
          plugin._lastActivityTime = 1000;
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyQ", key: "q", bubbles: true }));
          assert("KeydownUpdatesIdleActivity", plugin._lastActivityTime > 1000, "Keydown must reset _lastActivityTime so idle timer does not trigger during typing");

          // Cross-Platform macOS Keybind Tests
          // 1. Cmd + Alt + S activates lock screen
          plugin.deactivateLockOrScreensaver();
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyS", key: "s", metaKey: true, altKey: true, bubbles: true }));
          assert("MacCmdAltSActivatesLock", plugin.isLockActive === true, "Cmd+Alt+S on macOS must activate lock/screensaver");
          plugin.deactivateLockOrScreensaver();

          // 2. Cmd + Alt + L toggles visualizer enable
          const curEnabled = plugin.enabled;
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyL", key: "l", metaKey: true, altKey: true, bubbles: true }));
          assert("MacCmdAltLTogglesEnable", plugin.enabled === !curEnabled, "Cmd+Alt+L on macOS must toggle visualizer enabled");
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyL", key: "l", metaKey: true, altKey: true, bubbles: true }));

          // 3. Cmd + Shift + L toggles fullscreen
          const curFs = plugin.isFullscreen;
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyL", key: "l", metaKey: true, shiftKey: true, bubbles: true }));
          assert("MacCmdShiftLTogglesFullscreen", plugin.isFullscreen === !curFs, "Cmd+Shift+L on macOS must toggle fullscreen");
          if (plugin.isFullscreen !== curFs) plugin.toggleFullscreenMode();

          // 4. Cmd + ArrowRight skips next track
          let nextSkipped = false;
          plugin.skipNextTrack = () => { nextSkipped = true; };
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "ArrowRight", key: "ArrowRight", metaKey: true, bubbles: true }));
          assert("MacCmdRightSkipsNext", nextSkipped === true, "Cmd+ArrowRight on macOS must trigger next track");

          // 5. Cmd + ArrowLeft skips prev track
          let prevSkipped = false;
          plugin.skipPrevTrack = () => { prevSkipped = true; };
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "ArrowLeft", key: "ArrowLeft", metaKey: true, bubbles: true }));
          assert("MacCmdLeftSkipsPrev", prevSkipped === true, "Cmd+ArrowLeft on macOS must trigger previous track");

          // 6. Cross-platform monospaced font stack verification in CSS
          const cssVarVal = window.getComputedStyle(document.documentElement).getPropertyValue("--ide-font-stack");
          assert("CrossPlatformFontStackSFMono", cssVarVal.includes("SF Mono"), "CSS --ide-font-stack must include SF Mono for macOS");
          assert("CrossPlatformFontStackUbuntuMono", cssVarVal.includes("Ubuntu Mono"), "CSS --ide-font-stack must include Ubuntu Mono for Linux");
          assert("CrossPlatformFontStackDejaVuSans", cssVarVal.includes("DejaVu Sans Mono"), "CSS --ide-font-stack must include DejaVu Sans Mono for Linux");

          // 7. RTL Script Detection & Direction Flow Test
          const persianLyrics = [
            { startTime: 0.0, endTime: 3.0, text: "\u0634\u0628\u0648\u0646\u0647 \u0628\u0627 \u062A\u0648 \u062A\u0648\u06CC \u062E\u06CC\u0627\u0628\u0648\u0646\u0627" },
            { startTime: 3.0, endTime: 6.0, text: "\u0642\u062F\u0645 \u0632\u062F\u0646 \u0632\u06CC\u0631 \u0646\u0645 \u0628\u0627\u0631\u0648\u0646\u0627" }
          ];
          const compiledPersian = plugin.compileLyricsArray(persianLyrics);
          assert("PersianLine0IsRtl", compiledPersian[0].isRtl === true, "Persian line must be flagged as isRtl=true");
          assert("PersianSongDetectedAsRtl", plugin.isRtlSong === true, "Song with Persian text must set isRtlSong=true");

          plugin.compiledLines = compiledPersian;
          plugin.buildCodeDOM();
          assert("CodePlaneHasIsRtlClass", plugin.codePlane.classList.contains("is-rtl"), "Code plane must have .is-rtl class for RTL song");
          assert("LineNodeHasIsRtlClass", plugin.codePlane.querySelectorAll(".cider-ide-line")[0].classList.contains("is-rtl"), "Lyric line node must have .is-rtl class for Persian lyrics");

          // 8. Word-Tracking Camera Physics Test
          assert("WordTrackingEnabledByDefault", plugin.settings.wordTracking !== false, "wordTracking setting must be true by default");
          plugin.applyVisualSettings();
          assert("CodePlaneTransformContainsTranslateX", plugin.codePlane.style.transform.includes("translate3d("), "codePlane transform must include translate3d for camera panning");

          // Mock active vocal word tracking
          plugin.isCurrentlySpeaking = true;
          plugin.currentPanX = -45.5;
          plugin.applyVisualSettings();
          assert("CodePlaneTransformAppliesCurrentPanX", plugin.codePlane.style.transform.includes("translate3d(-45.5px"), "codePlane transform must format translate3d with pan value");

          // Instrumental break / silence resets pan to neutral 0
          plugin.isCurrentlySpeaking = false;
          plugin.syncWordCursor(100.0, true);
          assert("SilenceResetsTargetPanXToZero", plugin.targetPanX === 0, "Silence or pause must ease targetPanX back to 0");

          // 9. Text Direction Setting Override
          plugin.settings.textDirection = "ltr";
          plugin.compileLyricsArray(persianLyrics);
          assert("ForceLtrOverridesPersianSong", plugin.isRtlSong === false, "settings.textDirection='ltr' must override RTL script");
          plugin.settings.textDirection = "auto";

          // Text direction override, sync offset, and custom keybind recording

          // 1. textDirection UI toggle must not crash on cachedLineNodes ({row})
          plugin.openSettingsPanel();
          const rtlDirBtn = plugin.settingsPanel.querySelector('[data-group="textDirection"] [data-val="rtl"]');
          const ltrDirBtn = plugin.settingsPanel.querySelector('[data-group="textDirection"] [data-val="ltr"]');
          const autoDirBtn = plugin.settingsPanel.querySelector('[data-group="textDirection"] [data-val="auto"]');
          let dirToggleThrew = false;
          try {
            rtlDirBtn.click();
          } catch (e) {
            dirToggleThrew = true;
          }
          assert("TextDirectionToggleNoCrash", !dirToggleThrew && plugin.isRtlSong === true, "Clicking textDirection RTL button must not throw TypeError");
          assert("TextDirectionRtlAppliedToRow", plugin.cachedLineNodes[0]?.row?.classList?.contains("is-rtl"), "cachedLineNodes[0].row must have is-rtl after RTL toggle");
          ltrDirBtn.click();
          assert("TextDirectionLtrRemovesRowRtl", !plugin.cachedLineNodes[0]?.row?.classList?.contains("is-rtl"), "cachedLineNodes[0].row must remove is-rtl after LTR toggle");
          autoDirBtn.click();

          // 2. syncOffsetMs slider + badge + localStorage + getSyncAdjustedTime
          const syncSlider = plugin.settingsPanel.querySelector("#cider-slider-syncOffsetMs");
          const syncBadge = plugin.settingsPanel.querySelector('[data-badge="syncOffsetMs"]');
          assert("SyncOffsetSliderExists", !!syncSlider && syncSlider.min === "-1000" && syncSlider.max === "1000" && syncSlider.step === "25", "syncOffsetMs slider must exist with -1000..1000 step 25");
          syncSlider.value = "250";
          syncSlider.dispatchEvent(new Event("input", { bubbles: true }));
          assert("SyncOffsetUpdatesSettingAndBadge", plugin.settings.syncOffsetMs === 250 && syncBadge.textContent === "+250ms", "syncOffsetMs slider must update setting and +250ms badge");
          assert("SyncAdjustedTimePositiveOffset", Math.abs(plugin.getSyncAdjustedTime(10.0) - 10.25) < 0.001, "getSyncAdjustedTime(10.0) with +250ms must equal 10.25");
          const savedVisualsSync = JSON.parse(localStorage.getItem("cider_ide_lyrics_visual_settings") || "{}");
          assert("SyncOffsetSavedToLocalStorage", savedVisualsSync.syncOffsetMs === 250, "syncOffsetMs must persist in localStorage");
          syncSlider.value = "-200";
          syncSlider.dispatchEvent(new Event("input", { bubbles: true }));
          assert("SyncOffsetNegativeBadge", syncBadge.textContent === "-200ms" && Math.abs(plugin.getSyncAdjustedTime(10.0) - 9.8) < 0.001, "syncOffsetMs -200ms must format badge and subtract 0.2s");
          syncSlider.value = "0";
          syncSlider.dispatchEvent(new Event("input", { bubbles: true }));

          // 3. Keybind recording, matching, and toggleSettings ('S')
          plugin.closeSettingsPanel();
          assert("ToggleSettingsClosedInitially", plugin.settingsPanelOpen === false, "Settings panel closed before S keybind test");
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyS", key: "s", bubbles: true }));
          assert("KeybindSOpensSettings", plugin.settingsPanelOpen === true, "Pressing S must open settings panel");

          const toggleSettingsBadge = plugin.settingsPanel.querySelector('.cider-keybind-badge[data-act-key="toggleSettings"]');
          assert("ToggleSettingsKeybindBadgeExists", !!toggleSettingsBadge, "toggleSettings keybind badge must exist");
          toggleSettingsBadge.click();
          assert("KeybindRecordingStateActive", plugin.recordingKeybindAction === "toggleSettings", "Clicking keybind badge must enter recording state");
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyG", key: "g", bubbles: true }));
          assert("KeybindRecordingSavedAndCleared", plugin.recordingKeybindAction === null && plugin.keybinds.toggleSettings.code === "KeyG", "Pressing KeyG while recording must save custom keybind");
          const savedKbJson = JSON.parse(localStorage.getItem("cider_ide_lyrics_keybinds") || "{}");
          assert("CustomKeybindPersisted", savedKbJson.toggleSettings?.code === "KeyG", "Custom keybind must persist to localStorage");

          window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyS", key: "s", bubbles: true }));
          assert("OldKeybindSNoLongerToggles", plugin.settingsPanelOpen === true, "Old S bind must not close settings after rebind to G");
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyG", key: "g", bubbles: true }));
          assert("CustomKeybindGTogglesSettingsClosed", plugin.settingsPanelOpen === false, "New G bind must close settings panel");

          // Reset keybinds back to defaults
          plugin.openSettingsPanel();
          const resetKbBtn = plugin.settingsPanel.querySelector('[data-act="reset-keybinds"]');
          resetKbBtn.click();
          assert("ResetKeybindsRestoresDefaults", plugin.keybinds.toggleSettings.code === "KeyS" && plugin.keybinds.nextTrack.label === "Shift + →", "Reset keybinds must restore S and Shift + →");
          plugin.closeSettingsPanel();

          // Restore default mode
          plugin.settings.idleMode = "lock";

          // Zoom transform order, transformOrigin, live edge & anticipate lookahead
          plugin.settings.dynamicWordZoom = true;
          plugin.settings.wordZoomScale = 1.25;
          plugin.settings.wordTracking = true;
          plugin.settings.textDirection = "ltr";
          plugin.isRtlSong = false;
          plugin.currentCameraZoom = 1.25;
          plugin.currentScrollRem = -120;
          plugin.currentPanX = -25;
          plugin.applyVisualSettings();

          const tfStr = plugin.codePlane.style.transform;
          const idxT3d = tfStr.indexOf("translate3d(");
          const idxScale = tfStr.indexOf("scale(");
          assert("CodePlaneTransformOrderTranslate3dBeforeScale", idxT3d !== -1 && idxScale !== -1 && idxT3d < idxScale, "translate3d must appear before scale in codePlane.style.transform: " + tfStr);

          const computedOrigin = window.getComputedStyle(plugin.codePlane).transformOrigin.split(" ").map(parseFloat);
          const expectedOriginX = plugin.codePlane.offsetWidth / 2;
          const expectedOriginY = plugin.codePlane.offsetHeight / 2;
          assert("CodePlaneTransformOriginCentered", computedOrigin.length >= 2 && Math.abs(computedOrigin[0] - expectedOriginX) < 2 && Math.abs(computedOrigin[1] - expectedOriginY) < 2, "transformOrigin must be centered, got " + window.getComputedStyle(plugin.codePlane).transformOrigin);

          // Build a multi-word LTR song with explicit wordTimings for single-word edge & anticipate tests
          const trackingLyrics = [
            {
              startTime: 0.0,
              endTime: 4.0,
              text: "extraordinary supercalifragilistic",
              wordTimings: [
                { start: 0.0, end: 2.0 },
                { start: 2.0, end: 4.0 }
              ]
            },
            {
              startTime: 4.0,
              endTime: 8.0,
              text: "future line",
              wordTimings: [
                { start: 4.0, end: 6.0 },
                { start: 6.0, end: 8.0 }
              ]
            }
          ];
          plugin.compiledLines = plugin.compileLyricsArray(trackingLyrics);
          plugin.buildCodeDOM();
          plugin._trackedLineIdx = -1;

          // (b) Live mode: single-word typed-edge tracking across wordProgress (0.1 -> 0.5 -> 0.9)
          plugin.settings.wordTrackingMode = "live";
          plugin.syncWordCursor(0.2, true);
          const panEarly = plugin.targetPanX;
          plugin.syncWordCursor(1.0);
          const panMid = plugin.targetPanX;
          plugin.syncWordCursor(1.8);
          const panLate = plugin.targetPanX;
          assert("LiveModeTracksSingleWordEdge", panLate < panMid && panMid < panEarly, `Live mode must smoothly pan left as single word progresses (early=${panEarly.toFixed(2)}, mid=${panMid.toFixed(2)}, late=${panLate.toFixed(2)})`);

          // Verify untyped cluster on active line keeps layout geometry (visibility: hidden, offsetWidth > 0) while future line stays hidden
          const activeLineClusters = plugin.cachedLineNodes[0].row.querySelectorAll(".cider-word-cluster");
          assert("ActiveLineNextWordHasRealGeometry", activeLineClusters.length >= 2 && activeLineClusters[1].offsetWidth > 0 && window.getComputedStyle(activeLineClusters[1]).visibility === "hidden", "Untyped next word on active line must have offsetWidth > 0 and visibility: hidden");
          assert("FutureLineRemainsHiddenInTrackingTest", plugin.cachedLineNodes[1].row.classList.contains("is-future-line") && window.getComputedStyle(plugin.cachedLineNodes[1].row).visibility === "hidden", "Future line must remain hidden");

          // (c) Anticipate mode: smoothly transitions toward next word without snapping to 0
          plugin._trackedLineIdx = -1;
          plugin.settings.wordTrackingMode = "anticipate";
          plugin.syncWordCursor(0.4, true); // wordProgress = 0.2 (< 0.35)
          const antEarly = plugin.targetPanX;
          plugin.syncWordCursor(1.4); // wordProgress = 0.7 (blending toward next word)
          const antMid = plugin.targetPanX;
          plugin.syncWordCursor(1.9); // wordProgress = 0.95 (near next word center)
          const antLate = plugin.targetPanX;
          assert("AnticipateModeTransitionsWithoutSnapToZero", antLate < antMid && antMid < antEarly && antLate !== 0, `Anticipate mode must glide toward next word without snapping to 0 (early=${antEarly.toFixed(2)}, mid=${antMid.toFixed(2)}, late=${antLate.toFixed(2)})`);

          // (d) Stable mode: keeps targetPanX at 0
          plugin.settings.wordTrackingMode = "stable";
          plugin.syncWordCursor(1.0, true);
          assert("StableModeTargetPanXZero", plugin.targetPanX === 0, "Stable mode must keep targetPanX === 0, got " + plugin.targetPanX);

          // (e) Wrapped same-bar multi-line tracking: resets monotonic pan guard & updates vertical sub-line focus when wrapping
          lyricContainer.style.width = "640px";
          plugin.resizeCanvas();
          plugin.isRtlSong = false;
          plugin.settings.wordTracking = true;
          plugin.settings.wordTrackingMode = "live";
          plugin.settings.dynamicWordZoom = true;
          plugin._trackedLineIdx = -1;
          plugin._trackedVisualTop = undefined;
          plugin.compiledLines = plugin.compileLyricsArray([
            {
              startTime: 0,
              endTime: 4,
              text: "Superlongbarfirstpart wrapsontosecondlineword",
              wordTimings: [
                { start: 0, end: 2.0 },
                { start: 2.0, end: 4.0 }
              ]
            }
          ]);
          plugin.buildCodeDOM();
          const wrapRow = plugin.cachedLineNodes[0].row;
          const wrapClusters = wrapRow.querySelectorAll(".cider-word-cluster");
          // Force narrow line-tokens width so word 1+ wraps onto a second visual sub-line
          const wrapTokensEl = wrapRow.querySelector(".cider-line-tokens");
          if (wrapTokensEl) wrapTokensEl.style.maxWidth = "220px";
          plugin.syncWordCursor(1.8, true); // end of word 0 on sub-line 1
          const wrapSub1Pan = plugin.targetPanX;
          const wrapSub1Scroll = plugin.targetScrollRem;
          plugin.syncWordCursor(2.1, true); // start of word 1 on sub-line 2
          const wrapSub2Pan = plugin.targetPanX;
          const wrapSub2Scroll = plugin.targetScrollRem;
          const wrappedOffsetsDiffer = wrapClusters.length >= 2 && Math.abs(plugin.getOffsetTopInPlane(wrapClusters[1]) - plugin.getOffsetTopInPlane(wrapClusters[0])) > 10;
          assert("WrappedBarSubLinePanResets", !wrappedOffsetsDiffer || wrapSub2Pan > wrapSub1Pan, `Wrapped sub-line 2 must reset monotonic pan back toward left edge (sub1=${wrapSub1Pan.toFixed(2)}, sub2=${wrapSub2Pan.toFixed(2)}, wrapped=${wrappedOffsetsDiffer})`);
          assert("WrappedBarSubLineScrollCenters", !wrappedOffsetsDiffer || wrapSub2Scroll < wrapSub1Scroll, `Wrapped sub-line 2 must shift vertical targetScrollRem upward to center sub-line 2 (sub1=${wrapSub1Scroll.toFixed(2)}, sub2=${wrapSub2Scroll.toFixed(2)}, wrapped=${wrappedOffsetsDiffer})`);

          // Check 3.35: Focus button (pill & settings) toggles dynamicWordZoom, syncs UI, persists, and resets/applies zoom & pan immediately
          {
            lyricContainer.style.display = "block";
            lyricContainer.style.width = "1024px";
            lyricContainer.style.height = "720px";
            plugin.enabled = true;
            plugin.mountStage(lyricContainer);
            plugin.resizeCanvas();
            plugin.pauseRenderLoop();
            plugin.settings.dynamicWordZoom = true;
            plugin.settings.wordZoomScale = 1.3;
            plugin.settings.wordTracking = true;
            plugin.settings.wordTrackingMode = "live";
            plugin.audioState.bassPulse = 0;
            plugin.isCurrentlySpeaking = true;
            plugin.currentCameraZoom = 1.3;
            plugin.currentPanX = -75;
            plugin.targetPanX = -75;
            plugin.sustainedPanX = -75;
            plugin.root.classList.add("is-vocal-zoomed");
            plugin.updatePillFocusState();
            plugin.syncSettingsPanelInputs();

            const focusPillBtn = plugin.pill.querySelector('button[data-act="toggle-focus"]');
            const settingsFocusBtn = plugin.settingsPanel.querySelector('button[data-toggle-setting="dynamicWordZoom"]');
            const settingsZoomRow = plugin.settingsPanel.querySelector('[data-row-setting="wordZoomScale"]');
            const settingsTrackRow = plugin.settingsPanel.querySelector('[data-row-setting="wordTracking"]');
            const settingsTrackModeRow = plugin.settingsPanel.querySelector('[data-row-setting="wordTrackingMode"]');

            // Click Focus OFF in pill
            focusPillBtn.click();
            const savedAfterFocusOff = JSON.parse(localStorage.getItem("cider_ide_lyrics_visual_settings") || "{}");
            assert("FocusPillClickTogglesOff", plugin.settings.dynamicWordZoom === false && savedAfterFocusOff.dynamicWordZoom === false, "Clicking pill Focus button must toggle dynamicWordZoom off and persist to localStorage");
            assert("FocusPillOffUpdatesButtonUI", !focusPillBtn.classList.contains("is-on") && focusPillBtn.querySelector(".pill-long-label").textContent === "Focus: OFF", "Pill Focus button must remove .is-on and show Focus: OFF");
            assert("FocusPillOffSyncsSettingsUI", !settingsFocusBtn.classList.contains("is-on") && settingsFocusBtn.textContent === "OFF" && settingsZoomRow.style.opacity === "0.4" && settingsTrackRow.style.opacity === "0.4" && settingsTrackModeRow.style.opacity === "0.4", "Pill Focus OFF must sync settings toggle and dim wordZoomScale, wordTracking, and wordTrackingMode rows");
            assert("FocusPillOffResetsZoomAndPan", plugin.currentCameraZoom === 1.0 && plugin.currentPanX === 0 && plugin.targetPanX === 0 && plugin.sustainedPanX === 0 && !plugin.root.classList.contains("is-vocal-zoomed"), "Turning Focus OFF must immediately reset zoom to 1.0, panX to 0, and remove is-vocal-zoomed");
            assert("FocusPillOffUpdatesTransformImmediately", /scale\(1(\.0+)?\)/.test(plugin.codePlane.style.transform) && /translate3d\(0(\.0+)?px/.test(plugin.codePlane.style.transform), "codePlane transform must immediately reset scale(1) and translate3d(0px, ...) when Focus is turned OFF: " + plugin.codePlane.style.transform);

            // Click Focus ON in pill while paused on an active word
            plugin.isCurrentlySpeaking = true;
            focusPillBtn.click();
            const savedAfterFocusOn = JSON.parse(localStorage.getItem("cider_ide_lyrics_visual_settings") || "{}");
            assert("FocusPillClickTogglesOn", plugin.settings.dynamicWordZoom === true && savedAfterFocusOn.dynamicWordZoom === true, "Clicking pill Focus button again must toggle dynamicWordZoom on and persist");
            assert("FocusPillOnUpdatesButtonUI", focusPillBtn.classList.contains("is-on") && focusPillBtn.querySelector(".pill-long-label").textContent === "Focus: ON", "Pill Focus button must add .is-on and show Focus: ON");
            assert("FocusPillOnSyncsSettingsUI", settingsFocusBtn.classList.contains("is-on") && settingsFocusBtn.textContent === "ON" && settingsZoomRow.style.opacity === "1" && settingsTrackRow.style.opacity === "1" && settingsTrackModeRow.style.opacity === "1", "Pill Focus ON must sync settings toggle and enable wordZoomScale, wordTracking, and wordTrackingMode rows");
            assert("FocusPillOnAppliesZoomWhenPaused", plugin.currentCameraZoom === 1.3 && plugin.root.classList.contains("is-vocal-zoomed"), "Turning Focus ON while paused on active word must immediately apply wordZoomScale and is-vocal-zoomed");

            // Toggle wordTracking OFF in Settings -> dims wordTrackingMode only
            const settingsTrackBtn = plugin.settingsPanel.querySelector('button[data-toggle-setting="wordTracking"]');
            settingsTrackBtn.click();
            assert("SettingsWordTrackingOffDimsModeRow", plugin.settings.wordTracking === false && settingsTrackModeRow.style.opacity === "0.4" && settingsTrackModeRow.style.pointerEvents === "none", "Toggling wordTracking OFF in settings must dim wordTrackingMode row");

            // Toggle dynamicWordZoom OFF in Settings -> syncs pill & resets zoom
            settingsFocusBtn.click();
            assert("SettingsFocusOffSyncsPillAndResetsZoom", !focusPillBtn.classList.contains("is-on") && focusPillBtn.querySelector(".pill-long-label").textContent === "Focus: OFF" && plugin.currentCameraZoom === 1.0 && !plugin.root.classList.contains("is-vocal-zoomed"), "Toggling dynamicWordZoom OFF in settings must sync pill button and reset zoom");

            // Restore defaults for subsequent checks
            settingsTrackBtn.click();
            focusPillBtn.click();
            plugin.settings.wordTrackingMode = "stable";
            plugin.isCurrentlySpeaking = false;
            plugin.applyVisualSettings();
          }

      // Cached canvas dimensions, palette gradient invalidation, visibility pause/resume, and destroy()
      lyricContainer.style.display = "block";
      plugin.enabled = true;
      plugin.mountStage(lyricContainer);
      plugin.resizeCanvas();
      assert("CachedCanvasDimensions", plugin._cachedW > 0 && plugin._cachedH > 0 && !!plugin._cachedBgGlow, "resizeCanvas must cache _cachedW, _cachedH, and _cachedBgGlow");

      const prevBgGlow = plugin._cachedBgGlow;
      plugin.applyPaletteToCSS(Object.assign({}, plugin.palette, { waves: ["rgba(255,0,0,0.2)", "rgba(0,255,0,0.2)", "rgba(0,0,255,0.2)", "rgba(255,255,0,0.2)", "rgba(0,255,255,0.2)"] }));
      assert("BgGlowInvalidatedOnPaletteChange", plugin._cachedBgGlow !== prevBgGlow, "applyPaletteToCSS must rebuild _cachedBgGlow");

      plugin.resumeRenderLoop();
      assert("RafActiveWhenVisible", !!plugin.rafId, "rafId must be active when stage is visible and document is not hidden");
      Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
      document.dispatchEvent(new Event("visibilitychange"));
      assert("RafPausedWhenDocumentHidden", plugin.rafId === null, "rafId must be paused (null) when document.hidden is true");
      Object.defineProperty(document, "hidden", { configurable: true, get: () => false });
      document.dispatchEvent(new Event("visibilitychange"));
      assert("RafResumedWhenDocumentVisible", !!plugin.rafId, "rafId must resume when document becomes visible again");

      // Check Active Line Only, Quick Sync Nudge, Stage Progress Hairline, Fullscreen Idle Cursor
      plugin.compiledLines = plugin.compileLyricsArray([
        { startTime: 0, endTime: 1, text: "past line" },
        { startTime: 1, endTime: 2, text: "active line" },
        { startTime: 2, endTime: 3, text: "future line" }
      ]);
      plugin.buildCodeDOM();
      plugin.syncWordCursor(1.2, true);
      plugin.openSettingsPanel();
      const activeOnlyBtn = plugin.settingsPanel.querySelector('button[data-toggle-setting="activeLineOnly"]');
      assert("ActiveLineOnlyButtonExists", !!activeOnlyBtn, "Active Line Only toggle button must exist in settings panel");
      if (activeOnlyBtn) {
        activeOnlyBtn.click();
        assert("ActiveLineOnlyEnabled", plugin.settings.activeLineOnly === true && plugin.root.classList.contains("is-active-line-only"), "activeLineOnly must enable and add .is-active-line-only to root");
        const r0 = plugin.cachedLineNodes[0]?.row;
        const r1 = plugin.cachedLineNodes[1]?.row;
        const r2 = plugin.cachedLineNodes[2]?.row;
        assert("ActiveLineOnlyHidesPastAndFuture", r0?.style.visibility === "hidden" && r0?.style.opacity === "0" && r2?.style.visibility === "hidden" && r2?.style.opacity === "0", "Past and future lines must be hidden when activeLineOnly is ON");
        assert("ActiveLineOnlyShowsActive", r1?.style.visibility === "visible" && r1?.style.opacity === "1", "Active line must remain visible when activeLineOnly is ON");
        const storedVis = JSON.parse(localStorage.getItem("cider_ide_lyrics_visual_settings") || "{}");
        assert("ActiveLineOnlyPersisted", storedVis.activeLineOnly === true, "activeLineOnly must persist to localStorage");
        activeOnlyBtn.click();
        assert("ActiveLineOnlyToggleOffRestoresPast", plugin.settings.activeLineOnly === false && !plugin.root.classList.contains("is-active-line-only") && r0?.style.visibility === "visible" && r0?.style.opacity === "1" && r2?.style.visibility === "hidden", "Toggling activeLineOnly OFF must restore past lines while keeping future lines hidden");
      }
      plugin.closeSettingsPanel();

      // Quick Sync Nudge ([ / ] / \)
      plugin.settings.syncOffsetMs = 0;
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "]", code: "BracketRight", bubbles: true }));
      assert("QuickSyncNudgeUp", plugin.settings.syncOffsetMs === 25 && plugin.syncHudEl?.classList.contains("is-visible"), "] must nudge syncOffsetMs +25ms and show HUD");
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "[", code: "BracketLeft", bubbles: true }));
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "[", code: "BracketLeft", bubbles: true }));
      assert("QuickSyncNudgeDown", plugin.settings.syncOffsetMs === -25, "[ twice from +25ms must nudge syncOffsetMs to -25ms");
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "\\", code: "Backslash", bubbles: true }));
      assert("QuickSyncNudgeReset", plugin.settings.syncOffsetMs === 0, "\\ must reset syncOffsetMs to 0ms");

      // Minimal Stage Progress Hairline
      plugin.updateStageProgress(45, 180);
      assert("StageProgressHairlineWidth", parseFloat(plugin.progressHairlineEl?.style.width) === 25, "Progress hairline width must reflect currentTime/duration, got " + plugin.progressHairlineEl?.style.width);
      plugin.updateStageProgress(10, 0);
      assert("StageProgressHairlineZeroDuration", parseFloat(plugin.progressHairlineEl?.style.width) === 0, "Progress hairline width must be 0% when duration is 0");

      // Fullscreen Idle Cursor & Pill Auto-Hide
      plugin.isFullscreen = true;
      plugin.root.classList.add("is-fullscreen");
      plugin.pill.classList.add("is-fullscreen");
      plugin.settingsPanelOpen = false;
      plugin.resetCursorIdleTimer();
      assert("CursorIdleTimerArmedInFullscreen", !!plugin._cursorIdleTimer, "resetCursorIdleTimer must arm timer in fullscreen");
      plugin.root.classList.add("is-cursor-idle");
      plugin.pill.classList.add("is-cursor-idle");
      window.dispatchEvent(new MouseEvent("mousemove", { clientX: 50, clientY: 50, bubbles: true }));
      assert("CursorIdleClearedOnMouseMove", !plugin.root.classList.contains("is-cursor-idle") && !plugin.pill.classList.contains("is-cursor-idle"), "mousemove must clear .is-cursor-idle on root and pill");
      plugin.isFullscreen = false;
      plugin.root.classList.remove("is-fullscreen");
      plugin.pill.classList.remove("is-fullscreen");
      plugin.clearCursorIdleState();

      // Edit Studio & Immersion (Cider)
      lyricContainer.style.display = "block";
      lyricContainer.style.width = "1280px";
      lyricContainer.style.height = "720px";
      plugin.mountStage(lyricContainer);
      plugin.resizeCanvas();

      // 1. Default Cinematic FX & Ambient Motes (zero extra DOM nodes)
      assert("EditStudioDefaultCinematicActive", plugin.settings.cinematicFx === true && plugin.root.classList.contains("is-cinematic-fx"), "cinematicFx must default true and apply .is-cinematic-fx on desktop ambient");
      const rootChildCountBeforeMotes = plugin.root.childElementCount;
      plugin.audioState.bassPulse = 0.8;
      plugin.drawVisualizerCanvas(performance.now(), 0.016);
      assert("EditStudioMotesDrawnZeroExtraDom", Array.isArray(plugin._ambientMotes) && plugin._ambientMotes.length > 0 && plugin.root.childElementCount === rootChildCountBeforeMotes, "Ambient motes must initialize and render onto canvas with zero extra DOM nodes");

      // Compact mode auto-disables cinematicFx & hides Clean pill button
      lyricContainer.style.width = "320px";
      plugin.resizeCanvas();
      const pillCleanBtn = plugin.pill.querySelector('button[data-act="toggle-clean-feed"]');
      assert("EditStudioCompactDisablesCinematicAndCleanPill", !plugin.root.classList.contains("is-cinematic-fx") && !!pillCleanBtn && window.getComputedStyle(pillCleanBtn).display === "none", "Compact mode must auto-disable .is-cinematic-fx and hide Clean pill button");
      lyricContainer.style.width = "1280px";
      plugin.resizeCanvas();
      assert("EditStudioDesktopRestoresCinematic", plugin.root.classList.contains("is-cinematic-fx"), "Restoring desktop width must re-enable .is-cinematic-fx");

      // 2. Clean Feed: E key, Pill button, Esc priority (exits Clean Feed BEFORE Fullscreen), hides chrome, non-persistent
      plugin.toggleFullscreenMode();
      assert("EditStudioPreCleanFullscreenOn", plugin.isFullscreen === true, "Fullscreen must be active before Clean Feed Esc priority test");
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "e", code: "KeyE", bubbles: true }));
      assert("EditStudioCleanFeedHotkeyEOn", plugin.settings.cleanFeed === true && plugin.root.classList.contains("is-clean-feed") && plugin.pill.classList.contains("is-clean-feed") && document.body.classList.contains("cider-ide-clean-feed"), "Pressing E must enable cleanFeed across root, pill, and body");
      assert("EditStudioCleanFeedHidesChrome", window.getComputedStyle(plugin.pill).display === "none" && window.getComputedStyle(plugin.playerDock).display === "none" && window.getComputedStyle(plugin.coverShowcase).display === "none" && window.getComputedStyle(plugin.progressHairlineEl).display === "none" && window.getComputedStyle(plugin.interludeEl).display === "none" && window.getComputedStyle(plugin.syncHudEl).display === "none", "Clean Feed must hide pill, dock, cover showcase, hairline, interlude, and sync HUD");

      // First Esc exits Clean Feed WITHOUT exiting Fullscreen
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true }));
      assert("EditStudioEscExitsCleanFeedFirst", plugin.settings.cleanFeed === false && !plugin.root.classList.contains("is-clean-feed") && !plugin.pill.classList.contains("is-clean-feed") && !document.body.classList.contains("cider-ide-clean-feed") && plugin.isFullscreen === true, "First Escape must exit Clean Feed while keeping Fullscreen active");
      // Second Esc exits Fullscreen
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true }));
      assert("EditStudioSecondEscExitsFullscreen", plugin.isFullscreen === false, "Second Escape must exit Fullscreen");

      // Pill button toggles Clean Feed ON, E toggles OFF
      pillCleanBtn.click();
      assert("EditStudioPillButtonEnablesCleanFeed", plugin.settings.cleanFeed === true && plugin.root.classList.contains("is-clean-feed"), "Clicking Clean pill button must enable Clean Feed");
      // Non-persistence check on fresh launch (even if storage has cleanFeed: true)
      const prevVisStorage = localStorage.getItem("cider_ide_lyrics_visual_settings");
      localStorage.setItem("cider_ide_lyrics_visual_settings", JSON.stringify({ ...plugin.getVisualSettings(), cleanFeed: true }));
      const freshCleanEngine = new plugin.constructor();
      assert("EditStudioCleanFeedNotPersisted", freshCleanEngine.settings.cleanFeed === false && plugin.getVisualSettings().cleanFeed === undefined, "cleanFeed must be session-only and forced false on fresh launch");
      if (prevVisStorage !== null) localStorage.setItem("cider_ide_lyrics_visual_settings", prevVisStorage);
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "e", code: "KeyE", bubbles: true }));
      assert("EditStudioCleanFeedHotkeyEOff", plugin.settings.cleanFeed === false && window.getComputedStyle(plugin.pill).display !== "none", "Pressing E again must disable Clean Feed and restore pill");

      // 3. Backdrop / Chroma Key Presets
      plugin.openSettingsPanel();
      const setCiderBackdrop = (mode) => {
        const b = plugin.settingsPanel.querySelector(`[data-group="backdropMode"] button[data-val="${mode}"]`);
        if (b) b.click();
        return b;
      };
      assert("EditStudioBackdropButtonsExist", !!setCiderBackdrop("vignette"), "Backdrop buttons must exist in settings panel");
      assert("EditStudioBackdropVignette", plugin.settings.backdropMode === "vignette" && plugin.root.getAttribute("data-backdrop") === "vignette" && !plugin.root.classList.contains("is-solid-backdrop") && plugin.root.classList.contains("is-cinematic-fx"), "Vignette backdrop must keep cinematic FX active and not set solid class");

      setCiderBackdrop("black");
      assert("EditStudioBackdropBlack", plugin.root.getAttribute("data-backdrop") === "black" && plugin.root.classList.contains("is-solid-backdrop") && window.getComputedStyle(plugin.root).backgroundColor === "rgb(0, 0, 0)" && window.getComputedStyle(plugin.canvas).display === "none" && window.getComputedStyle(plugin.vignette).display === "none" && !plugin.root.classList.contains("is-cinematic-fx"), "Black backdrop must render #000000, hide wave canvas & vignette, and disable cinematic FX");

      setCiderBackdrop("green");
      plugin.updateTokenVisuals(1.2);
      assert("EditStudioBackdropGreen", plugin.root.getAttribute("data-backdrop") === "green" && window.getComputedStyle(plugin.root).backgroundColor === "rgb(0, 255, 0)" && window.getComputedStyle(plugin.canvas).display === "none", "Green chroma backdrop must render #00ff00 and hide canvas");

      setCiderBackdrop("blue");
      const storedAfterBlue = JSON.parse(localStorage.getItem("cider_ide_lyrics_visual_settings") || "{}");
      assert("EditStudioBackdropBluePersisted", plugin.root.getAttribute("data-backdrop") === "blue" && window.getComputedStyle(plugin.root).backgroundColor === "rgb(0, 0, 255)" && storedAfterBlue.backdropMode === "blue", "Blue chroma backdrop must render #0000ff and persist");

      setCiderBackdrop("ambient");
      assert("EditStudioBackdropAmbientRestored", plugin.root.getAttribute("data-backdrop") === "ambient" && !plugin.root.classList.contains("is-solid-backdrop") && plugin.root.classList.contains("is-cinematic-fx"), "Ambient backdrop must restore wave canvas and cinematic FX");

      // 4. Edit Framing Guide (9:16, 16:9, 1:1, off) + showFrameGuide + Clean Feed + RTL + activeLineOnly
      const defaultPlaneWidth = plugin.codePlane.getBoundingClientRect().width;
      const setCiderRatio = (ratio) => {
        const b = plugin.settingsPanel.querySelector(`[data-group="frameRatio"] button[data-val="${ratio}"]`);
        if (b) b.click();
        return b;
      };
      setCiderRatio("9:16");
      const portraitPlaneWidth = plugin.codePlane.getBoundingClientRect().width;
      const guideEl = document.getElementById("cider-ide-frame-guide");
      assert("EditStudioFrame916ClampsAndShowsGuide", plugin.root.classList.contains("has-frame-ratio") && plugin.root.getAttribute("data-frame-ratio") === "9:16" && portraitPlaneWidth < defaultPlaneWidth && !!guideEl && window.getComputedStyle(guideEl).display === "block" && guideEl.textContent.includes("9:16 SAFE FRAME"), "9:16 ratio must clamp code plane narrower than default (" + portraitPlaneWidth.toFixed(0) + " vs " + defaultPlaneWidth.toFixed(0) + ") and display safe frame guide");

      // showFrameGuide toggle hides guide while keeping clamping active
      const guideToggleBtn = plugin.settingsPanel.querySelector('button[data-toggle-setting="showFrameGuide"]');
      guideToggleBtn.click();
      assert("EditStudioShowFrameGuideOff", plugin.settings.showFrameGuide === false && window.getComputedStyle(guideEl).display === "none" && plugin.codePlane.getBoundingClientRect().width < defaultPlaneWidth, "Turning showFrameGuide OFF must hide guide overlay while preserving plane clamping");
      guideToggleBtn.click();
      assert("EditStudioShowFrameGuideOn", plugin.settings.showFrameGuide === true && window.getComputedStyle(guideEl).display === "block", "Turning showFrameGuide ON must restore guide overlay");

      // Clean Feed hides guide overlay while keeping clamping active
      plugin.setCleanFeed(true);
      assert("EditStudioCleanFeedHidesGuideKeepsClamp", window.getComputedStyle(guideEl).display === "none" && plugin.codePlane.getBoundingClientRect().width < defaultPlaneWidth, "Clean Feed must hide frame guide while keeping 9:16 clamping active");
      plugin.setCleanFeed(false);

      // RTL + activeLineOnly compatibility under 9:16 frame
      plugin.openSettingsPanel();
      plugin.settingsPanel.querySelector('[data-group="textDirection"] button[data-val="rtl"]')?.click();
      plugin.settingsPanel.querySelector('button[data-toggle-setting="activeLineOnly"]')?.click();
      assert("EditStudioFrameRtlAndActiveLineCompat", plugin.isRtlSong === true && plugin.codePlane.classList.contains("is-rtl") && plugin.root.classList.contains("is-active-line-only") && plugin.root.classList.contains("has-frame-ratio"), "9:16 framing must remain compatible with RTL and activeLineOnly");
      plugin.settingsPanel.querySelector('button[data-toggle-setting="activeLineOnly"]')?.click();
      plugin.settingsPanel.querySelector('[data-group="textDirection"] button[data-val="auto"]')?.click();

      // Cycle 16:9, 1:1, off
      setCiderRatio("16:9");
      assert("EditStudioFrame169", plugin.root.getAttribute("data-frame-ratio") === "16:9", "16:9 ratio must apply");
      setCiderRatio("1:1");
      assert("EditStudioFrame11", plugin.root.getAttribute("data-frame-ratio") === "1:1", "1:1 ratio must apply");
      setCiderRatio("off");
      assert("EditStudioFrameOff", !plugin.root.classList.contains("has-frame-ratio") && window.getComputedStyle(guideEl).display === "none", "Off ratio must remove .has-frame-ratio and hide guide");

      // Toggle cinematicFx OFF & back ON
      const cinToggleBtn = plugin.settingsPanel.querySelector('button[data-toggle-setting="cinematicFx"]');
      cinToggleBtn.click();
      assert("EditStudioCinematicToggleOff", plugin.settings.cinematicFx === false && !plugin.root.classList.contains("is-cinematic-fx"), "Toggling cinematicFx OFF must remove .is-cinematic-fx");
      cinToggleBtn.click();
      assert("EditStudioCinematicToggleOn", plugin.settings.cinematicFx === true && plugin.root.classList.contains("is-cinematic-fx"), "Toggling cinematicFx ON must restore .is-cinematic-fx");
      plugin.closeSettingsPanel();

      // Layout, media, playback, stage & lifecycle verification
      {
        // Compact settings CSS & RTL selectors (no comma+@media, no row-reverse double-reversal)
        const injectedStyleEl = document.getElementById("cider-ide-lyrics-injected-style");
        const cssText = injectedStyleEl ? injectedStyleEl.textContent : "";
        assert("CompactSettingsMediaQueryValid", !cssText.includes("#cider-ide-settings-panel,\n@media") && !cssText.includes("#cider-ide-settings-panel,\r\n@media") && cssText.includes("#cider-ide-visualizer-root.is-compact #cider-ide-settings-panel {"), "styles.css must split compact settings panel rule from @media (max-width: 480px)");
        assert("RtlSelectorsCleanNoRowReverse", cssText.includes(".cider-ide-plane.is-rtl") && !cssText.includes("#cider-ide-code-plane.is-rtl") && cssText.includes(".cider-ide-line.is-rtl .cider-ide-cursor") && !cssText.includes(".cider-code-cursor") && !cssText.includes("flex-direction: row-reverse"), "RTL CSS must target .cider-ide-plane.is-rtl and .cider-ide-cursor without dead selectors or row-reverse");

        // Settings modal footer is sibling of body (not nested inside body), and bg vocals toggle uses styled class
        const settingsBody = plugin.settingsPanel.querySelector(".cider-settings-body");
        const settingsFooter = plugin.settingsPanel.querySelector(".cider-settings-footer");
        assert("SettingsFooterDirectChildOfPanel", !!settingsBody && !!settingsFooter && settingsFooter.parentElement === plugin.settingsPanel && !settingsBody.contains(settingsFooter), ".cider-settings-footer must be a direct child of #cider-ide-settings-panel");
        const bgToggleBtn = plugin.settingsPanel.querySelector('button[data-toggle-setting="showBackgroundVocals"]');
        assert("BackgroundVocalsToggleStyledClass", !!bgToggleBtn && bgToggleBtn.classList.contains("cider-settings-toggle-btn") && !bgToggleBtn.classList.contains("cider-toggle-btn"), "Background Vocals toggle must use .cider-settings-toggle-btn");

        // NowPlaying artwork replaces {f} -> webp and extractAndApplyArtworkUrl guards stale/off requests
        plugin.settings.matchSongTheme = true;
        window.dispatchEvent(new CustomEvent("cider:NowPlayingItemDidChange", { detail: { artwork: { url: "https://example.invalid/{w}x{h}bb.{f}" } } }));
        assert("ArtworkUrlReplacesFormatPlaceholder", plugin.lastArtworkTrackUrl === "https://example.invalid/128x128bb.webp", "cider:NowPlayingItemDidChange must replace {f} with webp, got=" + plugin.lastArtworkTrackUrl);
        const reqBefore = plugin._artworkReqId || 0;
        plugin.extractAndApplyArtworkUrl("data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7");
        assert("ArtworkRequestIdIncrements", (plugin._artworkReqId || 0) > reqBefore, "extractAndApplyArtworkUrl must increment _artworkReqId for stale-response guarding");

        // textDirection: 'ltr' not overridden on buildCodeDOM() & resetVisualSettings() rebuilds DOM/RTL
        plugin.settings.textDirection = "ltr";
        plugin.compiledLines = plugin.compileLyricsArray([{ startTime: 0, endTime: 4, text: "\u0634\u0628\u0648\u0646\u0647 \u0628\u0627 \u062A\u0648" }]);
        plugin.buildCodeDOM();
        assert("LtrOverridePreservedOnBuildCodeDOM", !plugin.cachedLineNodes[0]?.row?.classList?.contains("is-rtl"), "buildCodeDOM must not force .is-rtl on Persian line when textDirection is ltr");
        plugin.resetVisualSettings();
        assert("ResetVisualSettingsRestoresAutoRtl", plugin.settings.textDirection === "auto" && plugin.isRtlSong === true && plugin.cachedLineNodes[0]?.row?.classList?.contains("is-rtl"), "resetVisualSettings must recompute isRtlSong and rebuild DOM");

        // updateLockClockAndTrack trusts live store isPlaying=false over stale plugin.isPlaying=true
        const prevPluginSys = window.__PLUGINSYS__;
        window.__PLUGINSYS__ = { Stores: { appleMusicStore: { isPlaying: false } } };
        plugin.isPlaying = true;
        plugin.mountLockOverlay();
        plugin.updateLockClockAndTrack();
        assert("LockScreenUsesLiveStorePlaybackState", plugin.lockOverlay.querySelector(".cider-lock-status-label")?.textContent === "Paused", "Lock screen must show Paused when appleMusicStore.isPlaying is false despite stale this.isPlaying=true");
        window.__PLUGINSYS__ = prevPluginSys;
        if (plugin.lockOverlay) plugin.lockOverlay.style.display = "none";

        // Lock screen visible when enabled=false + restored on deactivate + key repeat does not unlock
        plugin.enabled = false;
        plugin.root.style.display = "none";
        plugin.settings.idleMode = "lock";
        plugin.activateLockOrScreensaver(true);
        assert("LockScreenVisibleWhenPluginDisabled", plugin.isLockActive === true && plugin.root.style.display === "flex", "Lock screen must show root even when visualizer enabled=false");
        window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyS", key: "s", ctrlKey: true, altKey: true, repeat: true, bubbles: true }));
        assert("KeyRepeatDoesNotDismissLockScreen", plugin.isLockActive === true, "Held key repeat event must not instantly dismiss Lock Screen");
        plugin.deactivateLockOrScreensaver();
        assert("DeactivateLockRestoresHiddenStage", plugin.isLockActive === false && plugin.root.style.display === "none", "Deactivating lock must restore root display:none when visualizer was disabled");
        plugin.enabled = true;
        plugin.root.style.display = "flex";

        // Pill toggle-theme syncs dock & persists matchSongTheme/syntaxStyle in getVisualSettings()
        const pThemeBtn = plugin.pill.querySelector('button[data-act="toggle-theme"]');
        const dThemeBtn = plugin.playerDock.querySelector('button[data-act="toggle-theme"]');
        const themeBefore = plugin.settings.matchSongTheme;
        pThemeBtn.click();
        const savedAfterTheme = JSON.parse(localStorage.getItem("cider_ide_lyrics_visual_settings") || "{}");
        assert("PillThemeToggleSyncsDockAndPersists", plugin.settings.matchSongTheme === !themeBefore && dThemeBtn.classList.contains("is-active") === plugin.settings.matchSongTheme && savedAfterTheme.matchSongTheme === plugin.settings.matchSongTheme && typeof savedAfterTheme.syntaxStyle === "string", "Pill toggle-theme must sync dock button and persist matchSongTheme & syntaxStyle");
        pThemeBtn.click();

        // Scrubber pointercancel / blur clears isScrubbing
        const dockScrub = plugin.playerDock.querySelector('[data-dock="scrubber"]');
        plugin.isScrubbing = true;
        dockScrub.dispatchEvent(new Event("pointercancel", { bubbles: true }));
        assert("ScrubberPointerCancelClearsScrubbing", plugin.isScrubbing === false, "pointercancel on scrubber must clear isScrubbing");
        plugin.isScrubbing = true;
        dockScrub.dispatchEvent(new Event("blur"));
        assert("ScrubberBlurClearsScrubbing", plugin.isScrubbing === false, "blur on scrubber must clear isScrubbing");

        // closeSettingsPanel does not overwrite in-memory keybinds; disabling visualizer closes settings
        plugin.openSettingsPanel();
        plugin.keybinds.toggleSettings = { ...plugin.keybinds.toggleSettings, code: "KeyZ", key: "z" };
        plugin.closeSettingsPanel();
        assert("CloseSettingsPreservesInMemoryKeybinds", plugin.keybinds.toggleSettings.code === "KeyZ", "closeSettingsPanel must not overwrite this.keybinds from localStorage");
        plugin.keybinds.toggleSettings = { ...plugin.keybinds.toggleSettings, code: "KeyS", key: "s" };
        plugin.openSettingsPanel();
        plugin.toggleVisualizerEnable(false);
        assert("DisablePluginClosesSettingsPanel", plugin.settingsPanelOpen === false, "toggleVisualizerEnable(false) must close an open settings panel");
        plugin.toggleVisualizerEnable(true);

        // Mismatched DOM line count uses seekToTime instead of clicking wrong Cider DOM node
        lyricContainer.innerHTML = '<div class="lyric-line">Only One DOM Line</div>';
        let wrongDomClicked = false;
        lyricContainer.querySelector(".lyric-line").addEventListener("click", () => { wrongDomClicked = true; });
        let soughtSec = null;
        const origSeek = plugin.seekToTime;
        plugin.seekToTime = (t) => { soughtSec = t; };
        plugin.compiledLines = plugin.compileLyricsArray([
          { startTime: 10, endTime: 14, text: "line a", hasRealTimestamp: true },
          { startTime: 15, endTime: 19, text: "line b", hasRealTimestamp: true }
        ]);
        plugin.buildCodeDOM();
        plugin.cachedLineNodes[0].row.click();
        assert("MismatchedDomCountSeeksByTimestamp", !wrongDomClicked && soughtSec === 10, "Clicking line when DOM node count != compiledLines.length must call seekToTime(line.start) instead of clicking wrong DOM node");
        plugin.seekToTime = origSeek;

        // Hidden wave canvas draw is skipped in compact mode
        let drawCallsInCompact = 0;
        const origDrawCanvas = plugin.drawVisualizerCanvas;
        plugin.drawVisualizerCanvas = () => { drawCallsInCompact++; };
        const prevCompactFlag = plugin._isCompact;
        plugin._isCompact = true;
        plugin.enabled = true;
        plugin.root.style.display = "flex";
        plugin.pauseRenderLoop();
        if (typeof plugin._renderCallback === "function") {
          plugin._renderCallback(performance.now() + 16);
        }
        plugin.pauseRenderLoop();
        assert("CompactModeSkipsCanvasDraw", drawCallsInCompact === 0, "startRenderLoop must skip drawVisualizerCanvas when in compact mode, got calls=" + drawCallsInCompact);
        plugin._isCompact = prevCompactFlag;
        plugin.drawVisualizerCanvas = origDrawCanvas;

        // fallbackToNativeLyrics restores in-memory defaults without wiping saved localStorage
        localStorage.setItem("cider_ide_lyrics_visual_settings", JSON.stringify({ rotX: 33, fontSize: 48 }));
        plugin.settings.rotX = 33;
        plugin.fallbackToNativeLyrics(new Error("Transient safeguard test"));
        const preservedStorage = JSON.parse(localStorage.getItem("cider_ide_lyrics_visual_settings") || "{}");
        assert("SafeguardFallbackPreservesLocalStorage", plugin.settings.rotX === 14 && preservedStorage.rotX === 33, "fallbackToNativeLyrics must reset in-memory settings without wiping saved localStorage");
        localStorage.removeItem("cider_ide_lyrics_visual_settings");

        // Version, glow contrast/theme modes, kinetic phrase chunking, command palette, cyclers & performance
        plugin.enabled = true;
        plugin.mountStage(lyricContainer);
        assert("PluginVersionMatchesManifest", Boolean(plugin.version) && /^\d+\.\d+\.\d+$/.test(plugin.version) && plugin.version === pluginContext.version, "Plugin version must match plugin.json manifest: " + plugin.version + " vs " + pluginContext.version);

        // Legacy "album" glow color mode and "word" kinetic mode migrate cleanly; deprecated controls removed
        plugin.openSettingsPanel();
        const impLegacy = plugin.importSettingsPreset(JSON.stringify({ settings: { neonColorMode: "album", kineticMode: "word" } }));
        assert("LegacyGlowAndKineticModesMigrate", impLegacy.ok === true && plugin.settings.neonColorMode === "contrast" && plugin.settings.kineticMode === "phrase", "Legacy album glow mode must migrate to contrast and word kinetic mode to phrase");
        assert("SettingsUiOmitsDeprecatedControls",
          !plugin.settingsPanel.querySelector('[data-group="neonColorMode"] button[data-val="album"]') &&
          !plugin.settingsPanel.querySelector('[data-group="kineticMode"] button[data-val="word"]') &&
          !plugin.settingsPanel.querySelector('button[data-toggle-setting="showHudToasts"]') &&
          !plugin.settingsPanel.querySelector('button[data-toggle-setting="adaptiveScrim"]') &&
          !plugin.settingsPanel.querySelector('button[data-toggle-setting="energyEmphasis"]'),
          "Obsolete album glow button, single-word kinetic button, and clutter toggle rows must be removed from Settings UI");
        plugin.closeSettingsPanel();

        // Border styles ("orbit", "dual-orbit", "prism", "breathe") & color mode ("contrast" / "theme")
        plugin.settings.neonBorder = "vibrant";
        plugin.settings.neonBorderStyle = "dual-orbit";
        plugin.settings.neonColorMode = "contrast";
        plugin.applyVisualSettings();
        assert("NeonBorderStyleAndColorModeAttributes", plugin.root.getAttribute("data-neon-style") === "dual-orbit" && plugin.root.getAttribute("data-neon-color-mode") === "contrast", "data-neon-style and data-neon-color-mode attributes must apply");

        // Solid blue (#0044ff) album cover yields warm complementary glow in --contrast-glow even when matchSongTheme=false
        const cCanvas = document.createElement("canvas");
        cCanvas.width = 8;
        cCanvas.height = 8;
        const cCtx = cCanvas.getContext("2d");
        cCtx.fillStyle = "#0044ff";
        cCtx.fillRect(0, 0, 8, 8);
        const blueCoverUrl = cCanvas.toDataURL("image/png");
        plugin.settings.matchSongTheme = false;
        plugin.settings.neonColorMode = "contrast";
        plugin.lastArtworkTrackUrl = "";
        plugin._albumContrastGlow = null;
        plugin.extractAndApplyArtworkUrl(blueCoverUrl);
        for (let _w = 0; _w < 10 && !plugin._albumContrastGlow; _w++) {
          await new Promise((r) => setTimeout(r, 10));
        }
        const cGlowHex = document.documentElement.style.getPropertyValue("--contrast-glow").trim();
        const nGlowContrastHex = document.documentElement.style.getPropertyValue("--neon-glow").trim();
        const cM = /^#?([0-9a-f]{6})$/i.exec(cGlowHex);
        const cR = cM ? parseInt(cM[1].slice(0, 2), 16) : 0;
        const cB = cM ? parseInt(cM[1].slice(4, 6), 16) : 255;
        assert("AlbumComplementaryContrastGlow", Boolean(cM) && cR > cB && nGlowContrastHex === cGlowHex, "Blue album cover must yield warm contrasting glow (R > B) and contrast mode must bind --neon-glow, got " + cGlowHex);

        // LRU palette cache hit skips Image decode and respects neonColorMode switch
        const OrigImage = window.Image;
        let imageConstructedCount = 0;
        window.Image = function MockSpyImage() {
          imageConstructedCount++;
          return new OrigImage();
        };
        plugin.extractAndApplyArtworkUrl(blueCoverUrl);
        plugin.settings.neonColorMode = "theme";
        plugin.extractAndApplyArtworkUrl(blueCoverUrl);
        const themeGlowHex = document.documentElement.style.getPropertyValue("--neon-glow").trim();
        window.Image = OrigImage;
        assert("ArtworkPaletteLruCacheHit", imageConstructedCount === 0 && themeGlowHex.toLowerCase() === plugin.palette.keyword.toLowerCase(), "LRU palette cache hit must skip Image decode and honor neonColorMode switch");

        plugin.settings.neonColorMode = "contrast";
        plugin.settings.neonBorderStyle = "breathe";
        plugin.settings.neonBorder = "off";
        plugin.settings.matchSongTheme = true;
        plugin.lastArtworkTrackUrl = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
        plugin.compiledLines = plugin.compileLyricsArray([
          { text: "now I wanna feel that kinetic pole", startTime: 0, endTime: 4, hasRealTimestamp: true },
          { text: "waiting through a long interlude here", startTime: 10, endTime: 14, hasRealTimestamp: true }
        ]);
        const phraseChunks = plugin.buildKineticChunks(plugin.compiledLines[0], "phrase");
        assert("KineticPhraseChunking", phraseChunks.length === 2 && phraseChunks[0].text === "now I wanna feel" && phraseChunks[1].text === "that kinetic pole", "buildKineticChunks must group into 'now I wanna feel' + 'that kinetic pole', got " + JSON.stringify(phraseChunks.map(c => c.text)));
        plugin.buildCodeDOM();
        plugin.setStageLayout("kinetic");
        plugin.syncWordCursor(0.5, true);
        const firstPhraseEl = plugin.root.querySelector('.cider-kinetic-word[data-depth="0"]');
        const firstPhraseToks = firstPhraseEl ? Array.from(firstPhraseEl.querySelectorAll(".cider-kinetic-tok")) : [];
        plugin.syncWordCursor(2.0, true);
        const kineticWords = Array.from(plugin.root.querySelectorAll(".cider-kinetic-word"));
        const kineticSides = kineticWords.map((el) => el.getAttribute("data-side"));
        assert("Kinetic3DStageRendersPhraseTokens", plugin.root.classList.contains("is-kinetic-mode") && plugin.root.classList.contains("has-artwork-bg") && kineticWords.length >= 2 && kineticWords[0].getAttribute("data-depth") === "0" && kineticSides.includes("left") && kineticSides.includes("right") && firstPhraseToks.length === 4 && firstPhraseToks.some(t => t.classList.contains("is-active")), "Kinetic 3D mode must render inner .cider-kinetic-tok highlights, alternate left/right data-side, and auto-activate has-artwork-bg");
        plugin.setStageLayout("immersive");
        assert("ImmersiveLayoutClearsKineticStage", plugin.root.classList.contains("is-immersive-mode") && !plugin.root.classList.contains("is-kinetic-mode") && plugin.root.querySelectorAll(".cider-kinetic-word").length === 0, "Immersive layout must set .is-immersive-mode and clear kinetic words");
        plugin.setStageLayout("classic");

        // Hotkeys I (Immersive), G (Kinetic), Shift+G (Cycle Stage), V (Cycle Vibe), T (Cycle Theme), while KeyK stays Play/Pause
        window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyI", key: "i", bubbles: true }));
        assert("HotkeyITogglesImmersiveLayout", plugin.settings.stageLayout === "immersive", "KeyI must toggle Immersive Album mode");
        window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyG", key: "g", bubbles: true }));
        assert("HotkeyGTogglesKineticLayout", plugin.settings.stageLayout === "kinetic", "KeyG must toggle Kinetic 3D stage");
        window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyG", key: "G", shiftKey: true, bubbles: true }));
        assert("HotkeyShiftGCyclesStageLayout", plugin.settings.stageLayout === "classic" && plugin.syncHudEl.classList.contains("is-visible") && plugin.syncHudEl.textContent.includes("Stage:"), "Shift+G must cycle stage layout and show HUD toast");
        window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyV", key: "v", bubbles: true }));
        assert("HotkeyVCyclesVibePreset", plugin.syncHudEl.classList.contains("is-visible") && plugin.syncHudEl.textContent.includes("Vibe:"), "V must cycle vibe preset and show HUD toast");
        window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyT", key: "t", bubbles: true }));
        assert("HotkeyTCyclesTheme", plugin.syncHudEl.classList.contains("is-visible") && plugin.syncHudEl.textContent.includes("Theme:"), "T must cycle theme and show HUD toast");
        let kPlayPauseTriggered = false;
        const origTogglePP = plugin.togglePlayPause;
        plugin.togglePlayPause = () => { kPlayPauseTriggered = true; };
        window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyK", key: "k", bubbles: true }));
        plugin.togglePlayPause = origTogglePP;
        assert("KeyKTriggersPlayPause", kPlayPauseTriggered === true, "Plain KeyK must remain Play/Pause");
        plugin.setStageLayout("classic");

        // Command Palette (Ctrl+K), Esc closes Palette before Fullscreen
        assert("CommandPaletteMounted", !!plugin.commandPaletteEl && plugin.commandPaletteEl.classList.contains("cider-ide-command-palette"), "Command palette must be created during mountStage()");
        plugin.toggleFullscreenMode();
        window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyK", key: "k", ctrlKey: true, bubbles: true }));
        assert("CommandPaletteOpensOnCtrlK", plugin.commandPaletteOpen === true && plugin.commandPaletteEl.style.display === "flex", "Ctrl+K must open command palette");
        window.dispatchEvent(new KeyboardEvent("keydown", { code: "Escape", key: "Escape", bubbles: true }));
        assert("EscapeClosesCommandPaletteBeforeFullscreen", plugin.commandPaletteOpen === false && plugin.isFullscreen === true, "Escape must close Command Palette before exiting Fullscreen");
        plugin.toggleFullscreenMode();

        // Ken Burns & Luminance-Adaptive Scrim (bright white cover vs dark cover)
        const wCanvas = document.createElement("canvas");
        wCanvas.width = 8; wCanvas.height = 8;
        const wCtx = wCanvas.getContext("2d");
        wCtx.fillStyle = "#f5f5f5"; wCtx.fillRect(0, 0, 8, 8);
        const brightUrl = wCanvas.toDataURL("image/png");
        plugin._lastAvgLuminance = null;
        plugin.extractAndApplyArtworkUrl(brightUrl);
        for (let _w = 0; _w < 10 && plugin._lastAvgLuminance === null; _w++) {
          await new Promise((r) => setTimeout(r, 10));
        }
        const brightCenter = parseFloat(plugin.root.style.getPropertyValue("--art-scrim-center"));
        const brightImgB = parseFloat(plugin.root.style.getPropertyValue("--art-img-brightness"));
        assert("KenBurnsAndAdaptiveLuminanceScrim", plugin.root.getAttribute("data-ken-burns") === "true" && brightCenter >= 0.45 && brightImgB <= 0.82, "Ken Burns must be enabled and bright cover must strengthen adaptive scrim, got center=" + brightCenter + " bright=" + brightImgB);

        // Settings Search, Glow Collapse when off, Low-Spec blur guard, Lockscreen progress & SVG fallback
        plugin.openSettingsPanel();
        plugin.settings.neonBorder = "off";
        plugin.syncSettingsPanelInputs();
        const glowStyleRow = plugin.settingsPanel.querySelector('[data-row-setting="neonBorderStyle"]');
        assert("GlowSubControlsCollapseWhenOff", glowStyleRow && glowStyleRow.classList.contains("is-collapsed"), "Glow Style row must collapse when neonBorder === off");
        const sSearch = plugin.settingsPanel.querySelector("[data-settings-search]");
        sSearch.value = "Sync Offset";
        sSearch.dispatchEvent(new Event("input", { bubbles: true }));
        const syncRowVisible = !plugin.settingsPanel.querySelector("#cider-slider-syncOffsetMs")?.closest(".cider-settings-row")?.classList.contains("is-filtered-out");
        const rotRowFiltered = plugin.settingsPanel.querySelector("#cider-slider-rotX")?.closest(".cider-settings-row")?.classList.contains("is-filtered-out");
        assert("SettingsSearchFiltersRows", syncRowVisible && rotRowFiltered, "Settings search must keep matching rows visible and hide non-matching rows");
        sSearch.value = "";
        sSearch.dispatchEvent(new Event("input", { bubbles: true }));
        plugin.closeSettingsPanel();

        plugin.mountLockOverlay();
        plugin.currentTime = 45; plugin.duration = 90;
        plugin.updateLockClockAndTrack();
        const lockArt = plugin.lockOverlay.querySelector("#cider-lock-art");
        const lockProg = plugin.lockOverlay.querySelector("#cider-lock-progress-fill");
        assert("LockScreenFallbackArtAndProgress", lockArt && lockArt.style.display !== "none" && lockProg && parseFloat(lockProg.style.width) === 50, "Lockscreen must always show art fallback and progress bar");
        plugin.lockOverlay.style.display = "none";

        plugin.settings.linuxLowSpecMode = true;
        plugin.applyEditStudioState();
        assert("LowSpecModeAppliesClass", plugin.root.classList.contains("is-low-spec"), "linuxLowSpecMode must apply .is-low-spec");
        plugin.settings.linuxLowSpecMode = false;
        plugin.applyEditStudioState();

        // Vibe preset "kinetic-neon" & preset export/import round-trip
        assert("KineticNeonVibePresetApplies", plugin.applyVibePreset("kinetic-neon") === true && plugin.settings.stageLayout === "kinetic" && plugin.settings.neonBorder === "vibrant" && plugin.settings.curatedTheme === "synthwave" && plugin.settings.waveStyle === "halo" && plugin.settings.backdropMode === "artwork" && plugin.root.getAttribute("data-neon-border") === "vibrant", "kinetic-neon preset must configure Kinetic 3D, vibrant neon border, synthwave theme, halo waves & artwork backdrop");
        const exportedPreset = plugin.exportSettingsPreset();
        plugin.resetVisualSettings();
        assert("ResetVisualSettingsRestoresClassicDefaults", plugin.settings.stageLayout === "classic" && plugin.settings.neonBorder === "off" && plugin.settings.curatedTheme === "song", "resetVisualSettings must restore classic stage, neonBorder=off, curatedTheme=song");
        const impPreset = plugin.importSettingsPreset(exportedPreset);
        assert("SettingsPresetExportImportRoundTrip", impPreset.ok === true && plugin.settings.stageLayout === "kinetic" && plugin.settings.neonBorder === "vibrant", "Preset import must restore exported stage & neon settings");

        // Clean Lyrics (.cider-line-gutter hidden), Font Family, Pill Lyric Contrast (.is-active-line + low-spec blur guard), Spectrum/Halo Draw, Artwork Backdrop & Interlude Threshold
        plugin.setStageLayout("classic");
        plugin.settings.ideMode = false;
        plugin.settings.fontFamily = "sans";
        plugin.settings.lyricContrast = "pill";
        plugin.settings.neonBorder = "subtle";
        plugin.settings.interludeThresholdSec = 5.5;
        plugin.lastArtworkTrackUrl = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
        plugin.settings.backdropMode = "artwork";
        plugin.applyVisualSettings();
        plugin.syncWordCursor(0.5, true);
        assert("CleanLyricsFontContrastAndArtworkBackdrop", plugin.root.classList.contains("is-plain-lyrics") && plugin.root.getAttribute("data-font") === "sans" && plugin.root.getAttribute("data-lyric-contrast") === "pill" && plugin.root.getAttribute("data-neon-border") === "subtle" && plugin.customBgImg.style.display === "block", "Plain lyrics, font, contrast, neonBorder & artwork backdrop attributes must apply");
        const plainGutterEl = plugin.cachedLineNodes[0]?.row?.querySelector(".cider-line-gutter");
        assert("PlainLyricsHidesLineGutter", !!plainGutterEl && window.getComputedStyle(plainGutterEl).display === "none", "Plain lyrics mode (.is-plain-lyrics) must hide .cider-line-gutter");
        const pillActiveRow = plugin.cachedLineNodes[0]?.row;
        const pillActiveStyle = pillActiveRow ? window.getComputedStyle(pillActiveRow) : null;
        assert("PillContrastAppliesToActiveLine", Boolean(pillActiveRow?.classList.contains("is-active-line")) && pillActiveStyle.backgroundColor !== "rgba(0, 0, 0, 0)" && pillActiveStyle.backdropFilter.includes("blur"), "Pill lyric contrast must style .cider-ide-line.is-active-line with background and backdrop blur, got bg=" + pillActiveStyle?.backgroundColor + " blur=" + pillActiveStyle?.backdropFilter);
        plugin.settings.linuxLowSpecMode = true;
        plugin.applyEditStudioState();
        const lowSpecPillStyle = window.getComputedStyle(pillActiveRow);
        assert("LowSpecDisablesPillBackdropBlur", lowSpecPillStyle.backdropFilter === "none", "Low-spec mode must disable backdrop-filter blur on active pill line, got " + lowSpecPillStyle.backdropFilter);
        plugin.settings.linuxLowSpecMode = false;
        plugin.applyEditStudioState();

        plugin.settings.backdropMode = "ambient";
        plugin.settings.waveStyle = "bars";
        plugin.drawVisualizerCanvas(1000, 0.016);
        plugin.settings.waveStyle = "halo";
        plugin.drawVisualizerCanvas(1032, 0.016);
        plugin.updateInterludeIndicator(6.0, 0);
        assert("InterludeThresholdRespected", plugin.interludeEl.classList.contains("is-visible"), "Interlude indicator must appear when gap >= 5.5s");
        plugin.resetVisualSettings();

        // Destroy cleanup: feeder, screensaver class, MusicKit listeners & timers
        const mockFeeder = document.createElement("div");
        mockFeeder.id = "cider-ide-bg-lyric-feeder";
        document.body.appendChild(mockFeeder);
        document.body.classList.add("cider-ide-screensaver-active");
        let mkRemovedCount = 0;
        plugin._mkInstance = { removeEventListener: () => { mkRemovedCount++; } };
        plugin._mkNowPlayingHandler = () => {};
        plugin._mkPlaybackTimeHandler = () => {};
        plugin._trackPollTimers = [setTimeout(() => {}, 60000)];
        plugin.destroy();
        assert("DestroyCleansUpLifecycle", plugin._destroyed === true && plugin.rafId === null && plugin._resizeObserver === null && plugin.domObserver === null && plugin.pollInterval === null && !document.getElementById("cider-ide-visualizer-root") && !document.querySelector(".cider-ide-command-palette") && !window.__CIDER_IDE_LYRICS_ACTIVE__ && plugin.canvas.width === 0 && plugin.canvas.height === 0, "destroy() must clear rafId, observers, timers, DOM, command palette, canvas dimensions, and global reference");
        assert("DestroyRemovesFeederScreensaverAndMkListeners", !document.getElementById("cider-ide-bg-lyric-feeder") && !document.body.classList.contains("cider-ide-screensaver-active") && mkRemovedCount === 2 && plugin._trackPollTimers.length === 0, "destroy() must remove #cider-ide-bg-lyric-feeder, body.cider-ide-screensaver-active, MK listeners, and track poll timers");
      }
    } catch (err) {
      testResults.push({ name: "Exception", pass: false, error: err.stack || err.message });
    } finally {
      // Render results to DOM
      const resultsEl = document.getElementById("test-results");
      resultsEl.textContent = JSON.stringify(testResults);
    }
  </script>
</body>
</html>
'@

$TestHtmlPath = Join-Path $ScriptDir "test_harness.html"
$TestOutputPath = Join-Path $ScriptDir "test_results.txt"
$TempUserDataDir = Join-Path ([System.IO.Path]::GetTempPath()) ("edge_test_" + [System.Guid]::NewGuid().ToString())
Set-Content -Path $TestHtmlPath -Value $TestHtml -Encoding UTF8

try {
    # Edge needs file URL format
    $FileUrl = "file:///" + ($TestHtmlPath -replace "\\", "/")
    & $EdgePath --headless --no-sandbox --disable-gpu "--user-data-dir=$TempUserDataDir" --window-size=1366,768 --allow-file-access-from-files --virtual-time-budget=1500 --dump-dom "$FileUrl" | Out-File -FilePath $TestOutputPath -Encoding utf8

    $domOutput = Get-Content -Raw $TestOutputPath
    if ($domOutput -match '<div id="test-results">(\[.*?\])</div>') {
        $jsonStr = $matches[1]
        # unescape HTML entities if any
        $jsonStr = [System.Net.WebUtility]::HtmlDecode($jsonStr)
        $results = $jsonStr | ConvertFrom-Json
        $failures = 0
        foreach ($r in $results) {
            if ($r.pass) {
                Write-Host "  [PASS] $($r.name)" -ForegroundColor Green
            } else {
                Write-Host "  [FAIL] $($r.name): $($r.error)" -ForegroundColor Red
                $failures++
            }
        }
        if ($failures -gt 0) {
            throw "$failures test assertions failed!"
        }
        Write-Host "`nAll Edge DOM simulation tests passed successfully!" -ForegroundColor Green
    } else {
        Write-Host "Raw output: $domOutput" -ForegroundColor Gray
        throw "Could not parse test results from Headless Edge DOM output!"
    }
} finally {
    Remove-Item $TestHtmlPath, $TestOutputPath -ErrorAction SilentlyContinue
    if (Test-Path $TempUserDataDir) {
        Remove-Item -Recurse -Force $TempUserDataDir -ErrorAction SilentlyContinue
    }
}

Write-Host "`n[Check 4] Checking Linux & macOS Shell Script Syntax (bash -n)..." -ForegroundColor Cyan
$BashPath = "C:\Program Files\Git\bin\bash.exe"
if (Test-Path $BashPath) {
    $ShellScripts = @(
        "install-linux.sh",
        "install-mac.sh",
        "uninstall-linux.sh",
        "uninstall-mac.sh",
        "spicetify-ide-lyrics\install-spicetify.sh",
        "spicetify-ide-lyrics\uninstall-spicetify.sh"
    )
    foreach ($sh in $ShellScripts) {
        $p = Join-Path $ScriptDir $sh
        if (Test-Path $p) {
            $err = & $BashPath -n "$p" 2>&1
            if ($LASTEXITCODE -eq 0) {
                Write-Host "  [PASS] Clean bash syntax: $sh" -ForegroundColor Green
            } else {
                throw "Bash syntax error in $sh`: $err"
            }
        }
    }
} else {
    Write-Host "  [SKIP] Git bash not found for Check 4 syntax validation" -ForegroundColor Yellow
}

Write-Host "`n[Check 5] PowerShell AST Syntax & Installer Contract Validation..." -ForegroundColor Cyan
$PsScriptsToValidate = @(
    "install-windows.ps1",
    "uninstall-windows.ps1"
)
$OptionalSpicetifyPs = @(
    "spicetify-ide-lyrics\install-spicetify.ps1",
    "spicetify-ide-lyrics\uninstall-spicetify.ps1"
)
foreach ($optRel in $OptionalSpicetifyPs) {
    if (Test-Path (Join-Path $ScriptDir $optRel)) {
        $PsScriptsToValidate += $optRel
    }
}
foreach ($psRel in $PsScriptsToValidate) {
    $psFull = Join-Path $ScriptDir $psRel
    if (-not (Test-Path $psFull)) {
        throw "Expected PowerShell script not found for AST validation: $psRel"
    }
    $parseErrors = $null
    $null = [System.Management.Automation.Language.Parser]::ParseFile($psFull, [ref]$null, [ref]$parseErrors)
    if ($parseErrors -and $parseErrors.Count -gt 0) {
        $errMsgs = ($parseErrors | ForEach-Object { "$($_.Extent.StartLineNumber):$($_.Extent.StartColumnNumber) $($_.Message)" }) -join "; "
        throw "PowerShell AST syntax error in $psRel`: $errMsgs"
    }
    Write-Host "  [PASS] Clean PS AST syntax: $psRel" -ForegroundColor Green
}

# Static installer & bundle sync contract checks
$spInstPath = Join-Path $ScriptDir "spicetify-ide-lyrics\install-spicetify.ps1"
$spUninstPath = Join-Path $ScriptDir "spicetify-ide-lyrics\uninstall-spicetify.ps1"
if ((Test-Path $spInstPath) -and (Test-Path $spUninstPath)) {
    $spInstRaw = Get-Content -Raw -Encoding UTF8 $spInstPath
    $spUninstRaw = Get-Content -Raw -Encoding UTF8 $spUninstPath
    if ($spInstRaw -notmatch '\$LASTEXITCODE' -or $spInstRaw -notmatch 'Select-Object -First 1' -or $spUninstRaw -notmatch '\$LASTEXITCODE' -or $spUninstRaw -notmatch 'Select-Object -First 1') {
        throw "Spicetify installer/uninstaller must handle multi-line path -e and check LASTEXITCODE"
    }
}
$winUninstRaw = Get-Content -Raw -Encoding UTF8 (Join-Path $ScriptDir "uninstall-windows.ps1")
if ($winUninstRaw -notmatch 'Remove-Item -Recurse -Force \$TargetDir -ErrorAction Stop') {
    throw "uninstall-windows.ps1 must use -ErrorAction Stop when removing plugin directories"
}
if ($winUninstRaw -notmatch 'C2Windows\\plugins') {
    throw "uninstall-windows.ps1 must include C2Windows\plugins candidate path"
}
Write-Host "  [PASS] Installer & bundle sync static checks passed" -ForegroundColor Green

Write-Host "`n[Check 6] Headless Edge Smoke Test for live-wallpaper.html..." -ForegroundColor Cyan
$LiveWallpaperPath = Join-Path $ScriptDir "live-wallpaper.html"
if (Test-Path $LiveWallpaperPath) {
$LwHtml = Get-Content -Raw -Path $LiveWallpaperPath -Encoding UTF8
$LwHeadHook = @'
<script>
window.__lwTestErrors = [];
window.onerror = function(msg, url, line, col) {
  window.__lwTestErrors.push("onerror: " + msg + " (" + line + ":" + col + ")");
};
window.onunhandledrejection = function(e) {
  window.__lwTestErrors.push("unhandledrejection: " + (e && e.reason ? (e.reason.message || e.reason) : "unknown"));
};
window.fetch = async function() {
  return { ok: false, status: 404, json: async function() { return null; }, text: async function() { return ""; } };
};
</script>
'@
$LwBodySmoke = @'
<div id="lw-test-results">PENDING</div>
<script>
window.addEventListener("DOMContentLoaded", () => {
  setTimeout(async () => {
    const results = [];
    function assert(name, cond, msg) {
      results.push({ name, pass: !!cond, error: cond ? "" : msg });
    }
    try {
      const container = document.getElementById("wallpaper-container");
      const canvas = document.getElementById("wave-canvas");
      const codePlane = document.getElementById("code-plane");
      const drawer = document.getElementById("settings-drawer");
      const gearBtn = document.getElementById("gear-btn");
      const closeBtn = document.getElementById("close-drawer-btn");

      assert("WallpaperMounted", !!(container && canvas && codePlane && drawer && gearBtn), "Core wallpaper DOM elements must exist");

      // Load lyrics via livelyCurrentTrack (offline fetch mocked)
      if (typeof window.livelyCurrentTrack === "function") {
        window.livelyCurrentTrack({ Title: "Demo Track", Artist: "Demo Artist" });
        await new Promise(r => setTimeout(r, 80));
      }
      const loadedLines = codePlane.querySelectorAll(".code-line");
      assert("LyricsLoaded", loadedLines.length > 0, "Lyric lines must render into #code-plane");

      // Toggle settings drawer open & closed + gear button non-overlap & keybind recording cleanup
      gearBtn.click();
      assert("SettingsDrawerOpened", drawer.classList.contains("is-open"), "Clicking #gear-btn must open #settings-drawer");
      document.querySelector('#drawer-keybinds-list .keybind-btn')?.click();
      closeBtn.click();
      assert("SettingsDrawerClosed", !drawer.classList.contains("is-open") && recordingActionKey === null, "Closing drawer must close #settings-drawer and clear recordingActionKey");

      for (const stLayout of ["classic", "immersive", "kinetic"]) {
        setStageLayout(stLayout);
        const gr = gearBtn.getBoundingClientRect();
        const cr = document.getElementById("track-card").getBoundingClientRect();
        const gearOverlapsCard = !(gr.right <= cr.left || gr.left >= cr.right || gr.bottom <= cr.top || gr.top >= cr.bottom);
        const gearHit = document.elementFromPoint(gr.left + gr.width / 2, gr.top + gr.height / 2);
        assert(
          "GearBtnUnobstructed_" + stLayout,
          !gearOverlapsCard && Boolean(gearHit && (gearHit === gearBtn || gearBtn.contains(gearHit))),
          "In " + stLayout + " layout, #gear-btn must not overlap #track-card and must pass hit-testing"
        );
      }
      setStageLayout("classic");

      // Toggle RTL direction
      const rtlBtn = document.querySelector('#group-dir button[data-dir="rtl"]');
      assert("RtlButtonExists", !!rtlBtn, "RTL direction button must exist");
      if (rtlBtn) {
        rtlBtn.click();
        assert("RtlButtonActive", rtlBtn.classList.contains("is-active"), "RTL button must gain .is-active class");
        if (typeof window.livelyCurrentTrack === "function") {
          window.livelyCurrentTrack({ Title: "\u0634\u0628\u0648\u0646\u0647", Artist: "\u0634\u0631\u0648\u06cc\u0646" });
          await new Promise(r => setTimeout(r, 80));
        }
        assert("CodePlaneRtlClass", codePlane.classList.contains("is-rtl"), "#code-plane must have .is-rtl class in RTL mode");
        const rtlLines = codePlane.querySelectorAll(".code-line.is-rtl");
        assert("CodeLinesRtlClass", rtlLines.length > 0, "Rendered .code-line elements must have .is-rtl class");
      }

      // Active Line Only toggle & persistence
      const activeOnlyOnBtn = document.querySelector('#group-active-line-only button[data-activelive="on"]');
      const activeOnlyOffBtn = document.querySelector('#group-active-line-only button[data-activelive="off"]');
      assert("LwActiveLineOnlyButtonsExist", !!activeOnlyOnBtn && !!activeOnlyOffBtn, "Active Line Only buttons must exist in drawer");
      if (activeOnlyOnBtn && activeOnlyOffBtn) {
        activeOnlyOnBtn.click();
        assert("LwActiveLineOnlyOn", codePlane.classList.contains("is-active-line-only") && localStorage.getItem("wp_active_line_only") === "true", "Active Line Only ON must add .is-active-line-only and persist");
        activeOnlyOffBtn.click();
        assert("LwActiveLineOnlyOff", !codePlane.classList.contains("is-active-line-only") && localStorage.getItem("wp_active_line_only") === "false", "Active Line Only OFF must remove .is-active-line-only and persist");
      }

      // Quick Sync Nudge & Stage Progress Hairline
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "]", code: "BracketRight", bubbles: true }));
      const lwHud = document.getElementById("wp-sync-hud");
      assert("LwQuickSyncNudgeHud", !!lwHud && lwHud.classList.contains("is-visible"), "] must show #wp-sync-hud");
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "\\", code: "Backslash", bubbles: true }));
      assert("LwQuickSyncNudgeReset", localStorage.getItem("wp_sync_offset_ms") === "0", "\\ must reset wp_sync_offset_ms to 0");
      const lwHairline = document.getElementById("stage-progress-hairline");
      assert("LwStageProgressHairlineExists", !!lwHairline, "#stage-progress-hairline must exist");

      // Studio state, LRC parser, storage, search & CSS contract checks
      // scheduleRender uses lastFrameTime without leaking global window.lastTime
      assert("LwNoGlobalLastTimeLeak", typeof window.lastTime === "undefined", "scheduleRender must not leak undeclared global lastTime");

      // #group-dir LTR immediately updates RTL classes & persists wp_text_direction without pausing playback
      const ltrDirBtn = document.querySelector('#group-dir button[data-dir="ltr"]');
      if (ltrDirBtn) {
        ltrDirBtn.click();
        assert("LwGroupDirLtrUpdatesImmediately", !codePlane.classList.contains("is-rtl") && codePlane.querySelectorAll(".code-line.is-rtl").length === 0 && localStorage.getItem("wp_text_direction") === "ltr", "Clicking #group-dir LTR must immediately update DOM and persist wp_text_direction");
      }

      // parseLrc supports multi-timestamp lines, empty end markers, and gap capping for mid-song interlude
      const multiLrc = parseLrc("[00:01.00][00:25.00]Chorus line\n[00:04.50]\n[00:15.00]Verse after break");
      assert("LwParseLrcMultiTimestampAndMarker", multiLrc.length === 3 && multiLrc[0].start === 1 && Math.abs(multiLrc[0].end - 4.5) < 0.01 && multiLrc[1].start === 15 && multiLrc[2].start === 25, "parseLrc must parse multi-timestamps chronologically and respect empty end markers, got=" + JSON.stringify(multiLrc));
      const longGapLrc = parseLrc("[00:01.00]First line\n[00:18.00]Second line");
      assert("LwParseLrcCapsLongGapForInterlude", longGapLrc.length === 2 && (longGapLrc[1].start - longGapLrc[0].end) >= 3.5, "parseLrc must cap inferred end time so mid-song interlude gap >= 3.5s, got end=" + longGapLrc[0]?.end);

      // readStoredNum preserves saved 0
      localStorage.setItem("wp_code_offset_x", "0");
      assert("LwReadStoredNumPreservesZero", readStoredNum("wp_code_offset_x", 180) === 0, "readStoredNum must return 0 instead of fallback when '0' is stored");
      localStorage.removeItem("wp_code_offset_x");

      // Cycle Demo Songs exits live sync and playSearchedTrack labels Manual Search
      document.getElementById("btn-cycle-demo")?.click();
      assert("LwCycleDemoExitsLiveSync", livePlayerState.isLiveSynced === false && livePlayerState.source === "demo", "Cycle Demo Songs must clear isLiveSynced and restore demo source");
      await playSearchedTrack("Manual Test Song", "Manual Artist");
      assert("LwManualSearchStatusLabel", document.getElementById("track-status-text")?.textContent === "Manual Search", "playSearchedTrack must label track card as Manual Search, got=" + document.getElementById("track-status-text")?.textContent);

      // No hardcoded Cider token in input and no invalid CSS var(--tok-keyword)44
      const tokenVal = document.getElementById("input-cider-token")?.getAttribute("value");
      const lwStyleText = document.querySelector("style")?.textContent || "";
      assert("LwNoHardcodedTokenAndValidCss", tokenVal === "" && !lwStyleText.includes("var(--tok-keyword)44") && !lwStyleText.includes("var(--font-stack") && !lwStyleText.includes("var(--accent"), "live-wallpaper.html must default ciderToken input to empty and use valid CSS vars/color-mix");

      // Edit Studio & Immersion (Live Wallpaper)
      const lwVignette = document.getElementById("wallpaper-vignette");
      const lwGuide = document.getElementById("edit-frame-guide");
      const lwClock = document.getElementById("clock-hud");
      const lwTrackCard = document.getElementById("track-card");
      const lwInterlude = document.getElementById("interlude-indicator");
      assert("LwEditStudioDomExists", !!(lwVignette && lwGuide), "#wallpaper-vignette and #edit-frame-guide must exist");
      assert("LwCinematicDefaultOn", container.classList.contains("is-cinematic-fx"), "Live Wallpaper must enable .is-cinematic-fx by default on desktop ambient");

      // Clean Feed via hotkey E + Escape priority (close drawer first, then exit Clean Feed)
      const lwChildCountBefore = container.childElementCount;
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "e", code: "KeyE", bubbles: true }));
      assert("LwCleanFeedHotkeyEOn", container.classList.contains("is-clean-feed") && document.body.classList.contains("is-clean-feed"), "Pressing E must enable .is-clean-feed on container and body");
      assert("LwCleanFeedHidesChrome", window.getComputedStyle(lwClock).display === "none" && window.getComputedStyle(lwTrackCard).display === "none" && window.getComputedStyle(gearBtn).display === "none" && window.getComputedStyle(lwHairline).display === "none" && window.getComputedStyle(lwInterlude).display === "none" && window.getComputedStyle(lwHud).display === "none" && window.getComputedStyle(lwGuide).display === "none", "Clean Feed must hide clock, track card, gear button, hairline, interlude, sync HUD, and frame guide");
      // Open drawer via S while in Clean Feed -> first Esc closes drawer, second Esc exits Clean Feed
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "s", code: "KeyS", bubbles: true }));
      assert("LwDrawerOpensDuringCleanFeed", drawer.classList.contains("is-open") && container.classList.contains("is-clean-feed"), "S must still open settings drawer during Clean Feed");
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true }));
      assert("LwFirstEscClosesDrawerKeepsCleanFeed", !drawer.classList.contains("is-open") && container.classList.contains("is-clean-feed"), "First Escape must close settings drawer without exiting Clean Feed");
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true }));
      assert("LwSecondEscExitsCleanFeed", !container.classList.contains("is-clean-feed") && !document.body.classList.contains("is-clean-feed") && window.getComputedStyle(gearBtn).display !== "none", "Second Escape must exit Clean Feed and restore UI chrome");
      assert("LwCleanFeedNotStoredInLocalStorage", localStorage.getItem("wp_clean_feed") === null, "cleanFeed must not be stored in localStorage");

      // Backdrop / Chroma Key via UI buttons & persistence
      const clickLwBackdrop = (m) => document.querySelector(`#group-backdrop-mode button[data-backdrop="${m}"]`)?.click();
      clickLwBackdrop("vignette");
      assert("LwBackdropVignette", container.getAttribute("data-backdrop") === "vignette" && !container.classList.contains("is-solid-backdrop") && container.classList.contains("is-cinematic-fx"), "Vignette backdrop must keep cinematic FX active");
      clickLwBackdrop("black");
      assert("LwBackdropBlack", container.getAttribute("data-backdrop") === "black" && container.classList.contains("is-solid-backdrop") && window.getComputedStyle(container).backgroundColor === "rgb(0, 0, 0)" && window.getComputedStyle(canvas).display === "none" && window.getComputedStyle(lwVignette).display === "none" && !container.classList.contains("is-cinematic-fx"), "Black backdrop must set #000000, hide canvas & vignette, and disable cinematic FX");
      clickLwBackdrop("green");
      assert("LwBackdropGreen", container.getAttribute("data-backdrop") === "green" && window.getComputedStyle(container).backgroundColor === "rgb(0, 255, 0)" && localStorage.getItem("wp_backdrop_mode") === "green", "Green chroma backdrop must set #00ff00 and persist");
      clickLwBackdrop("blue");
      assert("LwBackdropBlue", container.getAttribute("data-backdrop") === "blue" && window.getComputedStyle(container).backgroundColor === "rgb(0, 0, 255)" && localStorage.getItem("wp_backdrop_mode") === "blue", "Blue chroma backdrop must set #0000ff and persist");
      clickLwBackdrop("ambient");
      assert("LwBackdropAmbientRestored", container.getAttribute("data-backdrop") === "ambient" && !container.classList.contains("is-solid-backdrop") && container.classList.contains("is-cinematic-fx"), "Ambient backdrop must restore cinematic FX");

      // Edit Framing Guide (9:16, 16:9, 1:1, off) + showFrameGuide + Clean Feed
      const lwDefaultPlaneW = codePlane.getBoundingClientRect().width;
      document.querySelector('#group-frame-ratio button[data-frame="9:16"]')?.click();
      const lw916PlaneW = codePlane.getBoundingClientRect().width;
      assert("LwFrame916ClampsAndShowsGuide", container.classList.contains("has-frame-ratio") && container.getAttribute("data-frame-ratio") === "9:16" && lw916PlaneW < lwDefaultPlaneW && window.getComputedStyle(lwGuide).display === "block" && lwGuide.textContent.includes("9:16 SAFE FRAME"), "9:16 must clamp #code-plane width (" + lw916PlaneW.toFixed(0) + " vs " + lwDefaultPlaneW.toFixed(0) + ") and show safe frame guide");
      document.querySelector('#group-frame-guide button[data-guide="off"]')?.click();
      assert("LwFrameGuideOffKeepsClamp", window.getComputedStyle(lwGuide).display === "none" && codePlane.getBoundingClientRect().width < lwDefaultPlaneW && localStorage.getItem("wp_show_frame_guide") === "false", "showFrameGuide OFF must hide guide while keeping 9:16 clamping");
      document.querySelector('#group-frame-guide button[data-guide="on"]')?.click();
      document.querySelector('#group-clean-feed button[data-cleanfeed="on"]')?.click();
      assert("LwCleanFeedHidesGuideKeepsClamp", window.getComputedStyle(lwGuide).display === "none" && codePlane.getBoundingClientRect().width < lwDefaultPlaneW, "Clean Feed must hide guide while keeping 9:16 clamping");
      document.querySelector('#group-clean-feed button[data-cleanfeed="off"]')?.click();
      document.querySelector('#group-frame-ratio button[data-frame="off"]')?.click();
      assert("LwFrameOffRestores", !container.classList.contains("has-frame-ratio") && window.getComputedStyle(lwGuide).display === "none", "Off ratio must remove .has-frame-ratio and hide guide");

      // Cinematic FX toggle & zero extra DOM nodes
      document.querySelector('#group-cinematic-fx button[data-cinematic="off"]')?.click();
      assert("LwCinematicToggleOff", !container.classList.contains("is-cinematic-fx") && localStorage.getItem("wp_cinematic_fx") === "false", "cinematicFx OFF must remove .is-cinematic-fx and persist");
      document.querySelector('#group-cinematic-fx button[data-cinematic="on"]')?.click();
      await new Promise(r => setTimeout(r, 60));
      assert("LwCinematicToggleOnZeroExtraDom", container.classList.contains("is-cinematic-fx") && container.childElementCount === lwChildCountBefore, "cinematicFx ON must restore .is-cinematic-fx with zero extra DOM nodes");

      // Kinetic 3D Stage, Neon Screen Edge Glow, Lockscreen & Vibe Presets
      document.querySelector('#group-vibe-presets button[data-vibe="kinetic-neon"]')?.click();
      await new Promise(r => setTimeout(r, 40));
      assert("LwKineticNeonPreset", container.classList.contains("is-kinetic-mode") && container.getAttribute("data-neon-border") === "vibrant" && container.getAttribute("data-backdrop") === "artwork" && container.classList.contains("is-plain-lyrics"), "kinetic-neon vibe preset must activate Kinetic 3D, vibrant neon border & artwork backdrop");
      const lwBlueCanvas = document.createElement("canvas");
      lwBlueCanvas.width = 8;
      lwBlueCanvas.height = 8;
      const lwBlueCtx = lwBlueCanvas.getContext("2d");
      lwBlueCtx.fillStyle = "#0044ff";
      lwBlueCtx.fillRect(0, 0, 8, 8);
      const lwBlueUrl = lwBlueCanvas.toDataURL("image/png");
      extractArtworkTheme(lwBlueUrl);
      await new Promise(r => setTimeout(r, 80));
      const lwGlowHex = document.documentElement.style.getPropertyValue("--contrast-glow").trim();
      const lwGlowM = /^#?([0-9a-f]{6})$/i.exec(lwGlowHex);
      const lwR = lwGlowM ? parseInt(lwGlowM[1].slice(0, 2), 16) : 0;
      const lwB = lwGlowM ? parseInt(lwGlowM[1].slice(4, 6), 16) : 255;
      assert("LwAlbumContrastGlow", Boolean(lwGlowM) && lwR > lwB, "Studio blue album cover must yield warm complementary glow (R > B) even on kinetic-neon preset, got " + lwGlowHex);

      // Glow Styles, Contrast/Theme Mode, Legacy Migration, Command Palette, Kinetic Chunks, Hotkeys & Search
      document.querySelector('#group-neon-style button[data-neonstyle="dual-orbit"]')?.click();
      document.querySelector('#group-neon-color-mode button[data-neoncolor="theme"]')?.click();
      const lwThemeGlow = document.documentElement.style.getPropertyValue("--neon-glow").trim();
      document.querySelector('#group-neon-color-mode button[data-neoncolor="contrast"]')?.click();
      const lwContrastGlow = document.documentElement.style.getPropertyValue("--neon-glow").trim();
      document.querySelector('#group-neon-border button[data-neonborder="off"]')?.click();
      const lwNeonMutedOnOff = Boolean(document.getElementById("neon-subcontrols")?.classList.contains("is-muted"));
      document.querySelector('#group-neon-border button[data-neonborder="vibrant"]')?.click();
      const lwPaletteEl = document.getElementById("wp-command-palette");
      const lwIdlePillEl = document.getElementById("wp-idle-pill");
      const lwScrimCenter = document.documentElement.style.getPropertyValue("--art-scrim-center").trim();
      assert("LwGlowStylesContrastAndPalette",
        container.getAttribute("data-neon-style") === "dual-orbit" &&
        container.getAttribute("data-neon-color-mode") === "contrast" &&
        lwContrastGlow === document.documentElement.style.getPropertyValue("--contrast-glow").trim() &&
        Boolean(lwThemeGlow) &&
        lwNeonMutedOnOff &&
        !document.querySelector('#group-neon-color-mode button[data-neoncolor="album"]') &&
        !document.querySelector('#group-kinetic-mode button[data-kmode="word"]') &&
        normalizeNeonColorMode("album") === "contrast" &&
        normalizeKineticMode("word") === "phrase" &&
        container.childElementCount === 12 &&
        lwPaletteEl?.parentElement === document.body &&
        lwIdlePillEl?.parentElement === document.getElementById("stage-container") &&
        ARTWORK_PALETTE_CACHE.has(lwBlueUrl) &&
        Boolean(lwScrimCenter),
        "Studio v1.0.0 must apply dual-orbit/contrast/theme, mute neon subcontrols on off, migrate album/word, cache artwork palette & scrim, and keep container at 12 children");

      const lwSampleLine = { start: 0, end: 4, words: ["now", "I", "wanna", "feel", "that", "kinetic", "pole"] };
      const lwChunks = buildKineticChunks(lwSampleLine, "phrase");
      setStageLayout("kinetic");
      updateKineticWordStage(lwSampleLine, 0, 1, true, 0.5);
      const lwHasSung = Boolean(document.querySelector("#kinetic-word-stage .kinetic-tok.is-sung"));
      const lwHasActive = Boolean(document.querySelector("#kinetic-word-stage .kinetic-tok.is-active"));
      const lwHasUpcoming = Boolean(document.querySelector("#kinetic-word-stage .kinetic-tok.is-upcoming"));
      setStageLayout("classic");
      const lwKineticCleared = (document.getElementById("kinetic-word-stage")?.childElementCount || 0) === 0;
      assert("LwKineticPhraseChunksAndStage",
        lwChunks.length === 2 &&
        lwChunks[0].text === "now I wanna feel" &&
        lwChunks[1].text === "that kinetic pole" &&
        lwHasSung && lwHasActive && lwHasUpcoming && lwKineticCleared,
        "Studio v1.0.0 Kinetic chunks & stage must split 7-word phrase 4+3, highlight sung/active/upcoming tokens, and clear on exit");

      window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", code: "KeyK", ctrlKey: true, bubbles: true }));
      const lwPaletteOpened = Boolean(lwPaletteEl?.classList.contains("is-open"));
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true }));
      const lwPaletteClosed = !lwPaletteEl?.classList.contains("is-open");
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "v", code: "KeyV", bubbles: true }));
      const lwHudAfterV = lwHud?.textContent || "";
      const lwStageBeforeShiftG = container.getAttribute("data-stage-layout") || "";
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "G", code: "KeyG", shiftKey: true, bubbles: true }));
      const lwStageAfterShiftG = container.getAttribute("data-stage-layout") || "";
      assert("LwCommandPaletteAndHotkeys",
        lwPaletteOpened && lwPaletteClosed &&
        lwHudAfterV.includes("Vibe:") &&
        lwStageAfterShiftG !== lwStageBeforeShiftG,
        "Studio v1.0.0 Ctrl+K/Esc palette, V vibe toast, and Shift+G stage cycle must work");

      const lwSearchInput = document.getElementById("drawer-search-input");
      if (lwSearchInput) {
        lwSearchInput.value = "glow";
        lwSearchInput.dispatchEvent(new Event("input", { bubbles: true }));
      }
      const lwIsSearching = Boolean(drawer?.classList.contains("is-searching"));
      if (lwSearchInput) {
        lwSearchInput.value = "";
        lwSearchInput.dispatchEvent(new Event("input", { bubbles: true }));
      }
      assert("LwDrawerSearchFilter", lwIsSearching && !drawer?.classList.contains("is-searching"), "Studio drawer search input must toggle #settings-drawer.is-searching");
      extractArtworkTheme("");
      document.getElementById("btn-trigger-lockscreen")?.click();
      assert("LwLockscreenManualToggle", container.classList.contains("is-lockscreen-active"), "Lock Now must activate .is-lockscreen-active");
      document.getElementById("lockscreen-card")?.click();
      assert("LwLockscreenUnlock", !container.classList.contains("is-lockscreen-active"), "Clicking lockscreen backdrop must unlock");

      // Cross-window external settings sync, plainLyrics fallback, cache & Mini Overlay sync nudge
      const plainParsed = parsePlainLyrics("Line one\n[Chorus]\nLine two\nLine three", 60);
      assert("LwPlainLyricsFallback",
        Array.isArray(plainParsed) && plainParsed.length === 3 && plainParsed._isEstimated === true && plainParsed[0].words.join(" ") === "Line one" && plainParsed[2].end <= 60,
        "parsePlainLyrics must ignore [Chorus] header and distribute 3 lines across duration");
      const plainCacheKey = normalizeLrcCacheKey("cached song", "cached artist", 120);
      writeCachedLrcEntry(plainCacheKey, { lrc: "[00:01.00]Hello cache" });
      assert("LwLrcCacheRoundTrip", readCachedLrcEntry(plainCacheKey)?.lrc === "[00:01.00]Hello cache", "LRC LRU cache must round-trip entry");

      const syncBeforeMini = settings.syncOffsetMs;
      document.getElementById("mini-sync-back")?.click();
      assert("LwMiniOverlaySyncNudge", settings.syncOffsetMs === syncBeforeMini - 50, "Mini overlay -50ms button must nudge syncOffsetMs");
      nudgeSyncOffset(0, 0);

      localStorage.setItem("wp_theme", "dracula");
      window.syncFromExternalSettingsUpdate();
      assert("LwExternalSettingsSync",
        settings.theme === "dracula" && Boolean(document.querySelector('#group-theme button[data-theme="dracula"]')?.classList.contains("is-active")),
        "syncFromExternalSettingsUpdate must hydrate updated localStorage theme and active drawer button");
      document.body.classList.add("is-settings-window");
      const swRect = drawer.getBoundingClientRect();
      assert("LwStandaloneSettingsLayout",
        Math.round(swRect.width) === Math.round(window.innerWidth) &&
        Math.round(swRect.height) === Math.round(window.innerHeight) &&
        window.getComputedStyle(document.getElementById("stage-container")).display === "none",
        "body.is-settings-window must expand #settings-drawer to fill window and hide #stage-container");
      document.body.classList.remove("is-settings-window");

      // v1.3.0 Audio Reactive Spectrum, Custom Colors, Custom Vibes, Clock Styles & Per-Mode Layout
      const testBands = Array.from({ length: 32 }, (_, idx) => (idx < 4 ? 0.85 : 0.25));
      window.onDesktopAudioSpectrum(testBands, 0.85);
      const lwRealAudioActive = (performance.now() - lastRealAudioMs) < 1500 && spectrumTargets[0] > 0.5;
      assert("LwRealAudioSpectrum", lwRealAudioActive, "onDesktopAudioSpectrum must populate spectrumTargets & lastRealAudioMs");

      document.querySelector('#group-custom-colors-toggle button[data-customcolors="on"]')?.click();
      const kwInp = document.getElementById("color-kw");
      if (kwInp) {
        kwInp.value = "#00e5ff";
        kwInp.dispatchEvent(new Event("input", { bubbles: true }));
      }
      const lwCustomKwVar = document.documentElement.style.getPropertyValue("--tok-keyword").trim().toLowerCase();
      assert("LwCustomAccentColors", settings.customColorsEnabled === true && lwCustomKwVar === "#00e5ff", "Custom accent palette must override --tok-keyword, got " + lwCustomKwVar);

      const vibeNameInp = document.getElementById("input-custom-vibe-name");
      if (vibeNameInp) vibeNameInp.value = "Night Neon";
      document.getElementById("btn-save-custom-vibe")?.click();
      const savedVibeBtn = document.querySelector('#group-custom-vibes button[data-vibe^="custom:"]');
      assert("LwCustomVibesSaveRender", Boolean(savedVibeBtn) && savedVibeBtn.textContent.includes("Night Neon"), "Saving custom vibe must render in #group-custom-vibes");
      document.querySelector('#group-custom-vibes button[data-del-vibe]')?.click();
      document.querySelector('#group-custom-colors-toggle button[data-customcolors="off"]')?.click();

      document.querySelector('#group-clock-style button[data-clockstyle="pill"]')?.click();
      assert("LwClockStylePill", container.getAttribute("data-clock-style") === "pill", "Clock style pill must set data-clock-style=pill");

      applyDesktopAppModeUI("app");
      settings.clockOffsetX = 111;
      modeLayoutSet("wp_clock_offset_x", 111);
      applyDesktopAppModeUI("wallpaper");
      settings.clockOffsetX = 444;
      modeLayoutSet("wp_clock_offset_x", 444);
      applyDesktopAppModeUI("app");
      const appRestoredX = settings.clockOffsetX;
      applyDesktopAppModeUI("wallpaper");
      const wpRestoredX = settings.clockOffsetX;
      assert("LwPerModeLayoutMemory", appRestoredX === 111 && wpRestoredX === 444, `Per-mode layout must keep independent clockOffsetX per mode (got app=${appRestoredX}, wallpaper=${wpRestoredX})`);

      document.getElementById("btn-reset-all-settings")?.click();

      assert("ZeroRuntimeErrors", (window.__lwTestErrors || []).length === 0, "Unexpected runtime errors: " + JSON.stringify(window.__lwTestErrors));
    } catch (err) {
      results.push({ name: "SmokeException", pass: false, error: err && err.stack ? err.stack : String(err) });
    } finally {
      document.getElementById("lw-test-results").textContent = JSON.stringify(results);
    }
  }, 100);
});
</script>
'@

$LwTestHtml = $LwHtml -replace "(?i)<head>", ("<head>`n" + $LwHeadHook)
$LwTestHtml = $LwTestHtml -replace "(?i)</body>", ($LwBodySmoke + "`n</body>")

$LwTempHtml = Join-Path ([System.IO.Path]::GetTempPath()) ("lw_smoke_" + [System.Guid]::NewGuid().ToString() + ".html")
$LwTempOut = Join-Path ([System.IO.Path]::GetTempPath()) ("lw_out_" + [System.Guid]::NewGuid().ToString() + ".txt")
$LwTempProfile = Join-Path ([System.IO.Path]::GetTempPath()) ("edge_lw_" + [System.Guid]::NewGuid().ToString())
Set-Content -Path $LwTempHtml -Value $LwTestHtml -Encoding UTF8

try {
    $LwUrl = "file:///" + ($LwTempHtml -replace "\\", "/")
    & $EdgePath --headless --no-sandbox --disable-gpu "--user-data-dir=$LwTempProfile" --window-size=1366,768 --allow-file-access-from-files --virtual-time-budget=2000 --dump-dom "$LwUrl" | Out-File -FilePath $LwTempOut -Encoding utf8
    $lwDom = Get-Content -Raw $LwTempOut
    if ($lwDom -match '<div id="lw-test-results">(\[.*?\])</div>') {
        $lwJson = [System.Net.WebUtility]::HtmlDecode($matches[1])
        $lwResults = $lwJson | ConvertFrom-Json
        $lwFailures = 0
        foreach ($r in $lwResults) {
            if ($r.pass) {
                Write-Host "  [PASS] $($r.name)" -ForegroundColor Green
            } else {
                Write-Host "  [FAIL] $($r.name): $($r.error)" -ForegroundColor Red
                $lwFailures++
            }
        }
        if ($lwFailures -gt 0) {
            throw "$lwFailures live-wallpaper.html smoke assertion(s) failed!"
        }
    } else {
        throw "Could not parse live-wallpaper.html smoke test results from Headless Edge DOM!"
    }
} finally {
    Remove-Item $LwTempHtml, $LwTempOut -ErrorAction SilentlyContinue
    if (Test-Path $LwTempProfile) {
        Remove-Item -Recurse -Force $LwTempProfile -ErrorAction SilentlyContinue
    }
}
} else {
    Write-Host "  [SKIP] live-wallpaper.html not present in standalone Cider checkout" -ForegroundColor Yellow
}

Write-Host "`n[Check 7] Chaining Spicetify Verification & Installer -DryRun Smoke Check..." -ForegroundColor Cyan
$SpicetifyTestScript = Join-Path $ScriptDir "spicetify-ide-lyrics\test-spicetify.ps1"
if (Test-Path $SpicetifyTestScript) {
    & powershell -NoProfile -ExecutionPolicy Bypass -File $SpicetifyTestScript
    if ($LASTEXITCODE -ne 0) {
        throw "spicetify-ide-lyrics/test-spicetify.ps1 failed with exit code $LASTEXITCODE"
    }
    Write-Host "  [PASS] spicetify-ide-lyrics/test-spicetify.ps1 passed" -ForegroundColor Green
} else {
    Write-Host "  [SKIP] spicetify-ide-lyrics/test-spicetify.ps1 not present in standalone Cider checkout" -ForegroundColor Yellow
}

$InstallerScript = Join-Path $ScriptDir "install-windows.ps1"
& powershell -NoProfile -ExecutionPolicy Bypass -File $InstallerScript -DryRun
if ($LASTEXITCODE -ne 0) {
    throw "install-windows.ps1 -DryRun failed with exit code $LASTEXITCODE"
}
Write-Host "  [PASS] install-windows.ps1 -DryRun smoke check passed" -ForegroundColor Green

Write-Host "`nAll verification checks completed successfully." -ForegroundColor Green
