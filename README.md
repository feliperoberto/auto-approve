# Auto Approve

A Tampermonkey/Userscript that automatically handles permission prompts in Claude Code sessions, streamlining the development workflow by clicking "Always Allow" or "Allow" buttons automatically.

## Features

- Automatically clicks permission dialogs in Claude Code sessions
- Supports multiple permission button variations:
  - "Sempre permitir" (Portuguese: Always Allow)
  - "Permitir" (Portuguese: Allow)
  - "Permitir uma vez" (Portuguese: Allow Once)
- Non-intrusive monitoring with configurable timeouts
- Detailed console logging for debugging

## Installation

1. Install a userscript manager:
   - [Tampermonkey](https://www.tampermonkey.net/) (Chrome, Firefox, Safari)
   - [Greasemonkey](https://www.greaseyfork.org/) (Firefox)
   - [Violentmonkey](https://violentmonkey.github.io/) (Chrome, Firefox)

2. Copy the contents of `script.js` to create a new userscript in your manager

3. Set the script to run on: `https://claude.ai/code/session_*`

4. Visit Claude Code and the script will automatically handle permission prompts

## How It Works

The script:
1. Monitors the DOM for permission dialog buttons
2. Searches for buttons matching priority text ("Sempre permitir" > "Permitir" > "Permitir uma vez")
3. Validates button visibility and clickability
4. Automatically clicks the appropriate button
5. Logs all actions to the browser console with prefix `[Claude Auto Allow]`

## Browser Console

Open the browser console (F12 or Ctrl+Shift+J) to see detailed logs of the script's actions:

```
[Claude Auto Allow] Searching for button with text: "Sempre permitir"
[Claude Auto Allow] ✓ Button found for text: "Sempre permitir"
[Claude Auto Allow] Clicking button: Sempre permitir
```

## Project Structure

```
.
├── script.js       # Main userscript
├── index.html      # React CDN prototype (example)
├── README.md       # This file
└── recursive-dir/  # Additional resources
```

## License

MIT

## Author

Felipe Roberto (@feliperoberto)
