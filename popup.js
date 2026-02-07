document.addEventListener('DOMContentLoaded', () => {
  const scriptNameInput = document.getElementById('scriptName');
  const domainRegexInput = document.getElementById('domainRegex');
  const jsCodeInput = document.getElementById('jsCode');
  const saveButton = document.getElementById('saveButton');
  const cancelButton = document.getElementById('cancelButton');
  const addNewButton = document.getElementById('addNewButton');
  const editorSection = document.getElementById('editorSection');
  const scriptsList = document.getElementById('scriptsList');

  let editingScriptId = null; // Track which script we're editing (null = new script)

  // Load and display all scripts
  function loadScripts() {
    chrome.storage.local.get(['scripts'], (result) => {
      const scripts = result.scripts || [];
      displayScripts(scripts);
    });
  }

  // Display scripts in the list
  function displayScripts(scripts) {
    if (scripts.length === 0) {
      scriptsList.innerHTML = '<div class="empty-state">No scripts yet. Click "Add New Script" to get started.</div>';
      return;
    }

    scriptsList.innerHTML = '';
    scripts.forEach((script, index) => {
      const scriptItem = document.createElement('div');
      scriptItem.className = 'script-item';
      
      const scriptName = script.name || `Script ${index + 1}`;
      const shortCode = script.code.length > 100 ? script.code.substring(0, 100) + '...' : script.code;

      scriptItem.innerHTML = `
        <h4>${escapeHtml(scriptName)}</h4>
        <strong>Regex:</strong> <code>${escapeHtml(script.regex)}</code>
        <pre>${escapeHtml(shortCode)}</pre>
        <button class="edit-btn" data-id="${script.id}">Edit</button>
        <button class="delete delete-btn" data-id="${script.id}">Delete</button>
      `;

      scriptsList.appendChild(scriptItem);
    });

    // Add event listeners to edit and delete buttons
    document.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const scriptId = e.target.getAttribute('data-id');
        editScript(scriptId);
      });
    });

    document.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const scriptId = e.target.getAttribute('data-id');
        deleteScript(scriptId);
      });
    });
  }

  // Show editor for new script
  addNewButton.addEventListener('click', () => {
    editingScriptId = null;
    scriptNameInput.value = '';
    domainRegexInput.value = '';
    jsCodeInput.value = '';
    
    // Get current tab URL and suggest a regex
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0] && tabs[0].url) {
        try {
          const url = new URL(tabs[0].url);
          // Create a regex pattern for the current domain
          const domain = url.hostname.replace(/\./g, '\\.');
          const suggestedRegex = `^${url.protocol}//${domain}.*`;
          domainRegexInput.value = suggestedRegex;
        } catch (e) {
          // Invalid URL, leave empty
        }
      }
    });
    
    editorSection.style.display = 'block';
    addNewButton.style.display = 'none';
  });

  // Cancel editing
  cancelButton.addEventListener('click', () => {
    editorSection.style.display = 'none';
    addNewButton.style.display = 'block';
    editingScriptId = null;
  });

  // Save script (new or edited)
  saveButton.addEventListener('click', () => {
    const name = scriptNameInput.value.trim();
    const regex = domainRegexInput.value.trim();
    const code = jsCodeInput.value.trim();

    if (!regex) {
      alert('Please enter a domain regex.');
      return;
    }

    if (!code) {
      alert('Please enter JavaScript code.');
      return;
    }

    // Test if regex is valid
    try {
      new RegExp(regex);
    } catch (e) {
      alert('Invalid regex pattern: ' + e.message);
      return;
    }

    chrome.storage.local.get(['scripts'], (result) => {
      let scripts = result.scripts || [];

      if (editingScriptId === null) {
        // Add new script
        const newScript = {
          id: Date.now().toString(),
          name: name,
          regex: regex,
          code: code
        };
        scripts.push(newScript);
      } else {
        // Update existing script
        const index = scripts.findIndex(s => s.id === editingScriptId);
        if (index !== -1) {
          scripts[index] = {
            id: editingScriptId,
            name: name,
            regex: regex,
            code: code
          };
        }
      }

      chrome.storage.local.set({ scripts: scripts }, () => {
        loadScripts();
        editorSection.style.display = 'none';
        addNewButton.style.display = 'block';
        editingScriptId = null;
        alert('Script saved! Reload pages to apply changes.');
      });
    });
  });

  // Edit existing script
  function editScript(scriptId) {
    chrome.storage.local.get(['scripts'], (result) => {
      const scripts = result.scripts || [];
      const script = scripts.find(s => s.id === scriptId);
      
      if (script) {
        editingScriptId = scriptId;
        scriptNameInput.value = script.name || '';
        domainRegexInput.value = script.regex;
        jsCodeInput.value = script.code;
        editorSection.style.display = 'block';
        addNewButton.style.display = 'none';
      }
    });
  }

  // Delete script
  function deleteScript(scriptId) {
    if (!confirm('Are you sure you want to delete this script?')) {
      return;
    }

    chrome.storage.local.get(['scripts'], (result) => {
      let scripts = result.scripts || [];
      scripts = scripts.filter(s => s.id !== scriptId);
      
      chrome.storage.local.set({ scripts: scripts }, () => {
        loadScripts();
        alert('Script deleted! Reload pages to apply changes.');
      });
    });
  }

  // Escape HTML to prevent XSS
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // Initial load
  loadScripts();
});
