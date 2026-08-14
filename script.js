// ==UserScript==
// @name Claude Auto Allow
// @namespace local
// @version 1.0.0
// @description Automatically clicks permission CTA on Claude Code sessions
// @match https://claude.ai/code/session_*
// @run-at document-idle
// @grant none
// ==/UserScript==

(() => {
  "use strict";

  // @match https://claude.ai/code/session_*

  const BUTTON_TEXT_PRIORITY = [
    "Sempre permitir",
    "Permitir",
    "Permitir uma vez"
  ];

  const OBSERVER_TIMEOUT_MS = 6000_000;

  let completed = false;
  let observer = null;
  let timeoutId = null;

  /**
  
  Finds button by inner span text
  */
  function findButtonByText(text) {
    console.log(`[Claude Auto Allow] Searching for button with text: "${text}"`);
    
    // 1. Select all active buttons matching the first part of your XPath
    const buttons = document.querySelectorAll('button'); // :not([disabled])
    console.log(`[Claude Auto Allow] Found ${buttons.length} active button(s) in DOM`);

    // 2. Filter buttons by normalizing their child span text and return the target
    const targetButton = Array.from(buttons).find((button, index) => {
      const span = button.querySelector('span');
      if (!span) {
        // console.log(`[Claude Auto Allow]   Button #${index}: no span child found`);
        return false;
      }

      // Mimics normalize-space(.): strips leading/trailing spaces and collapses inner spaces
      const normalizedText = span.textContent.replace(/\s+/g, ' ').trim();
      const isMatch = normalizedText === text;
      // console.log(`[Claude Auto Allow]   Button #${index}: span text = "${normalizedText}" ${isMatch ? '✓ MATCH' : '✗'}`);
      return isMatch;
    });

    if (targetButton) {
      console.log(`[Claude Auto Allow] ✓ Button found for text: "${text}"`);
    } else {
      // console.log(`[Claude Auto Allow] ✗ No button found for text: "${text}"`);
    }
    return targetButton
  }

  /**
  
  Validates if element is visible and interactable
  */
  function isClickable(element) {
    if (!element) {
      console.log(`[Claude Auto Allow]   ✗ isClickable: element is null/undefined`);
      return false;
    }
    if (!(element instanceof HTMLElement)) {
      console.log(`[Claude Auto Allow]   ✗ isClickable: not an HTMLElement`);
      return false;
    }
    if (element.disabled) {
      console.log(`[Claude Auto Allow]   ✗ isClickable: element is disabled`);
      return false;
    }
    if (!element.isConnected) {
      console.log(`[Claude Auto Allow]   ✗ isClickable: element not connected to DOM`);
      return false;
    }
    const rect = element.getBoundingClientRect();
    const hasSize = rect.width > 0 && rect.height > 0;
    const hasVisibleParent = element.offsetParent !== null;
    
    if (!hasSize) {
      console.log(`[Claude Auto Allow]   ✗ isClickable: zero dimensions (width=${rect.width}, height=${rect.height})`);
      return false;
    }
    if (!hasVisibleParent) {
      console.log(`[Claude Auto Allow]   ✗ isClickable: hidden (offsetParent is null)`);
      return false;
    }
    
    console.log(`[Claude Auto Allow]   ✓ isClickable: element is visible and interactable`);
    return true;
  }

  /**
  
  Stops all observers and timers
  */
  function cleanup() {
    console.log(`[Claude Auto Allow] cleanup: disconnecting observer and timeout`);
    if (observer) {
      observer.disconnect();
      observer = null;
      console.log(`[Claude Auto Allow]   ✓ Observer disconnected`);
    }
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
      console.log(`[Claude Auto Allow]   ✓ Timeout cleared`);
    }
  }

  /**
  
  Attempts click following priority order
  */
  function attemptClick() {
    if (completed) {
      console.log(`[Claude Auto Allow] attemptClick: already completed, skipping`);
      return;
    }
    
    // console.log(`[Claude Auto Allow] attemptClick: starting search (${BUTTON_TEXT_PRIORITY.length} options to try)`);
    
    for (const text of BUTTON_TEXT_PRIORITY) {
      console.log(`[Claude Auto Allow] Trying priority option: "${text}"`);
      const button = findButtonByText(text);
      console.log('found button', button)

      if (!isClickable(button)) {
        // console.log(`[Claude Auto Allow] Button not clickable, continuing to next option...`);
        continue;
      }

      try {
        console.log(`[Claude Auto Allow] ✓ Attempting click on button: "${text}"`);
        
        // 2. Create the custom KeyboardEvent options
        const ctrlEnterEvent = new KeyboardEvent('keydown', {
          key: 'Enter',
          code: 'Enter',
          keyCode: 13,
          ctrlKey: true,      // Tells the browser that Ctrl is held down
          bubbles: true,      // Allows the event to bubble up the DOM
          cancelable: true    // Allows event.preventDefault() to work
        });
        
        // 3. Fire the event
        // button.dispatchEvent(ctrlEnterEvent);
        button.click();
        
        // completed = true;
        // cleanup();

        // console.info(`[Claude Auto Allow] ✓✓ Successfully clicked: "${text}" | Observer stopped`);
        return;
      } catch (error) {
        console.error(`[Claude Auto Allow] ✗ Click failed for "${text}":`, error);
      }
    }
    
    console.log(`[Claude Auto Allow] No clickable button found in priority list`);
  }

  /**
  
  Starts DOM observation
  */
  function startObserver() {
    console.log(`[Claude Auto Allow] startObserver: setting up MutationObserver (timeout: ${OBSERVER_TIMEOUT_MS}ms)`);
    
    observer = new MutationObserver((mutations) => {
      if (completed) {
        console.log(`[Claude Auto Allow] [Observer] Script already completed, ignoring mutation`);
        return;
      }

      console.log(`[Claude Auto Allow] [Observer] Detected ${mutations.length} mutation(s)`);
      
      const hasRelevantMutation = mutations.some(
        (mutation) => mutation.addedNodes.length > 0
      );

      if (!hasRelevantMutation) {
        console.log(`[Claude Auto Allow] [Observer]   No mutations with added nodes, skipping attemptClick`);
        return;
      }

      console.log(`[Claude Auto Allow] [Observer]   Relevant mutation detected, triggering attemptClick`);
      attemptClick();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
    
    console.log(`[Claude Auto Allow]   ✓ MutationObserver active, watching for DOM changes`);

    timeoutId = setTimeout(() => {
      console.log(`[Claude Auto Allow] ⏱ Timeout (${OBSERVER_TIMEOUT_MS}ms) reached, stopping observer`);
      cleanup();
      console.info(`[Claude Auto Allow] ⏱ Observer stopped after ${OBSERVER_TIMEOUT_MS}ms`);
    }, OBSERVER_TIMEOUT_MS);

  }

  /**
  
  Bootstrap
  */
  function init() {
    if (!document.body) {
      console.log(`[Claude Auto Allow] init: document.body not ready, waiting for DOMContentLoaded`);
      window.addEventListener("DOMContentLoaded", init, { once: true });
      return;
    }
    
    console.log("=".repeat(60));
    console.info(`[Claude Auto Allow] ★ Script initialized (v1.0.0)`);
    console.log(`[Claude Auto Allow] Configuration:`);
    console.log(`[Claude Auto Allow]   • Button priority: [${BUTTON_TEXT_PRIORITY.map(t => `"${t}"`).join(", ")}]`);
    console.log(`[Claude Auto Allow]   • Observer timeout: ${OBSERVER_TIMEOUT_MS}ms`);
    console.log("=".repeat(60));
    
    console.log(`[Claude Auto Allow] init: attempting initial click...`);
    attemptClick();
    
    if (!completed) {
      console.log(`[Claude Auto Allow] init: no button clicked yet, starting observer for DOM changes`);
      startObserver();
    } else {
      console.log(`[Claude Auto Allow] init: button already clicked, script complete`);
    }
  }

  init();
})();