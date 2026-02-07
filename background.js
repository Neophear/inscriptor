// Track injected scripts to prevent duplicates
const injectedScripts = new Map(); // Map<tabId, Set<scriptId>>

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  // Only proceed if the tab has finished loading and has a URL
  if (changeInfo.status === 'complete' && tab.url) {
    chrome.storage.local.get(['scripts'], (result) => {
      const scripts = result.scripts || [];

      if (scripts.length === 0) {
        return; // No scripts to inject
      }

      // Initialize tracking for this tab if needed
      if (!injectedScripts.has(tabId)) {
        injectedScripts.set(tabId, new Set());
      }

      const injectedInTab = injectedScripts.get(tabId);

      // Check each script to see if it matches the current URL
      scripts.forEach((script) => {
        try {
          const regex = new RegExp(script.regex);

          // Test against the full URL
          if (regex.test(tab.url)) {
            // Create a unique key for this script on this URL
            const injectionKey = `${script.id}-${tab.url}`;
            
            // Skip if already injected
            if (injectedInTab.has(injectionKey)) {
              return;
            }

            // Mark as injected
            injectedInTab.add(injectionKey);

            // Inject the script by creating a script element in the page context
            // This bypasses CSP restrictions on eval()
            chrome.scripting.executeScript({
              target: { tabId: tabId },
              world: 'MAIN', // Execute in the main world (page context), not isolated world
              func: (codeToInject, scriptId) => {
                // Check if this script was already injected
                const marker = `inscriptor_${scriptId}`;
                if (window[marker]) {
                  return; // Already injected
                }
                window[marker] = true;

                // Create a script element and inject the code
                const script = document.createElement('script');
                script.textContent = codeToInject;
                (document.head || document.documentElement).appendChild(script);
                script.remove(); // Clean up after execution
              },
              args: [script.code, script.id]
            }).then(() => {
              console.log(`Script "${script.name || script.id}" injected into ${tab.url}`);
            }).catch(error => {
              console.error(`Failed to inject script into ${tab.url}:`, error);
            });
          }
        } catch (e) {
          console.error(`Invalid regex in script "${script.name || script.id}":`, e);
        }
      });
    });
  }
});

// Clean up tracking when tab is closed or navigates
chrome.tabs.onRemoved.addListener((tabId) => {
  injectedScripts.delete(tabId);
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  // Clear tracking on navigation
  if (changeInfo.url) {
    injectedScripts.delete(tabId);
  }
});
