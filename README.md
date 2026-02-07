# InScriptor - Custom JavaScript Injector for Edge

A Microsoft Edge extension that allows you to inject custom JavaScript code into web pages based on URL regex patterns.

## Features

- **Multiple Scripts**: Create and manage multiple script/domain pairs
- **Regex Matching**: Use powerful regex patterns to match URLs
- **Easy Management**: Add, edit, and delete scripts through a simple interface
- **Persistent Storage**: All scripts are saved locally and persist across browser sessions

## Installation

1. Open Microsoft Edge
2. Navigate to `edge://extensions/`
3. Enable "Developer mode" (toggle in the bottom-left)
4. Click "Load unpacked"
5. Select the `inscriptor` folder
6. The extension icon should appear in your toolbar

## Usage

### Adding a New Script

1. Click the InScriptor extension icon in your toolbar
2. Click "+ Add New Script"
3. Fill in the fields:
   - **Script Name** (optional): A friendly name for your script
   - **Domain Regex**: A regex pattern to match URLs (e.g., `^https?://(www\.)?example\.com.*`)
   - **JavaScript Code**: The JavaScript code to inject
4. Click "Save Script"
5. Reload any matching pages to apply the script

### Regex Examples

- Match a specific domain: `^https?://(www\.)?example\.com`
- Match any subdomain: `^https?://.*\.example\.com`
- Match multiple domains: `^https?://(example|test)\.com`
- Match all HTTPS sites: `^https://.*`
- Match specific path: `^https?://example\.com/products/.*`

### Editing a Script

1. Click the InScriptor icon
2. Click "Edit" on the script you want to modify
3. Make your changes
4. Click "Save Script"
5. Reload matching pages to apply changes

### Deleting a Script

1. Click the InScriptor icon
2. Click "Delete" on the script you want to remove
3. Confirm the deletion
4. Reload matching pages to stop the script from running

## Example Scripts

### Auto-fill a form field
```javascript
document.querySelector('#username').value = 'myusername';
```

### Log page title to console
```javascript
console.log('Page title:', document.title);
```

### Remove annoying elements
```javascript
document.querySelectorAll('.advertisement').forEach(el => el.remove());
```

### Add custom CSS
```javascript
const style = document.createElement('style');
style.textContent = 'body { background-color: #f0f0f0; }';
document.head.appendChild(style);
```

## Notes

- Scripts are injected when a page finishes loading
- Regular expressions are tested against the entire URL
- Multiple scripts can match the same page (all matching scripts will be injected)
- Be careful with `eval()` - only use scripts you trust
- Some browser security policies may prevent scripts from running on certain pages (e.g., chrome://, edge://, etc.)

## Troubleshooting

- **Script not running**: Check that your regex pattern is correct and matches the full URL
- **Extension not loading**: Make sure developer mode is enabled in Edge
- **Changes not applying**: Try reloading the page or restarting the browser

## Security Warning

This extension uses `eval()` to execute custom JavaScript. Only use scripts from trusted sources and be aware of the security implications.
