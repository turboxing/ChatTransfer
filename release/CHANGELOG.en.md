# Changelog

All notable changes to this project. Current version: **v3.4.1**

[中文](./CHANGELOG.md) | [English](./CHANGELOG.en.md) | [العربية](./CHANGELOG.ar.md)

---

## v3.4.1 (2026-12-13)

- Restricted viewing, opening, and changing the cache directory to the host device and hid the controls from other devices
- Removed server-local file paths from upload responses while keeping attachment download URLs

## v3.4.0 (2026-12-08)

- Kept the Public Transfer Hub first in the sidebar and gave it a distinct blue card
- Added room pinning and unpinning, with preferences saved in the current browser and unpinned rooms sorted by their latest messages

## v3.3.0 (2026-12-08)

- Added the chattransfer reset command to clear instance rooms, chat history, and verified attachments and restore default settings
- Reset supports previewing the cleanup, protects running instances, and clears stale chat cache when devices reconnect

## v3.2.0 (2026-11-22)

- Added attachment previews for text, source code, configuration files, PDFs, and common audio and video formats
- Added syntax highlighting and Markdown reading modes with search and source-text copying
- Added a fullscreen text message reader with opt-in rendering, original-text copying, and QR code generation
- Improved file messages with separate format and size labels, inline audio playback, and video playback dialogs
- Fixed dragged files such as LOG and CJS being mistaken for folders and preserved empty-file sizes

## v3.1.4 (2026-11-14)

- Added message-retention information to the Public Transfer Hub conversation item, including the retention period and automatic cleanup status

## v3.1.3 (2026-11-13)

- Fixed the send button remaining in a loading state and preventing further sends after pasting a file

## v3.1.2 (2026-11-13)

- Updated the app and website logos with the new device-transfer icon
- Fixed intermittent offline status when a device reconnects during the offline debounce window

## v3.1.1 (2026-11-12)

- Fixed copied file and image messages returning relative paths; complete URLs under the current service origin are now copied

## v3.1.0 (2026-11-11)

- Launch directly into the Public Transfer Hub, with the centered invitation dialog auto-opened on desktop and on demand on mobile
- Added larger QR codes, full-screen preview, toggleable device presence, and responsive device lists
- Unified invitation dialogs for the public hub and regular rooms, including room codes, invite links, and owner-only code regeneration
- Added per-room auto-cleanup policies with 7-day, 30-day, and permanent retention options
- Conversation ordering now changes only on received or successfully sent messages, with full Arabic UI and RTL support
- Added random room-name generation, clearer device labels, and expanded migration and regression coverage

## v3.0.2 (2026-11-09)

- Fixed a false “open failed” error on Windows when Explorer successfully opened the cache folder

## v3.0.1 (2026-11-08)

- Added anonymous usage metrics for installations, active hosts, users per host, and message-type distribution
- Enabled anonymous telemetry by default in official packages, with opt-out via --no-telemetry or CHATTRANSFER_TELEMETRY=off
- Improved startup logs to show runtime, listen address, data directory, cache directory, and retention policy
- Fixed an extra 5-second telemetry queue wait after the first batch and stabilized E2E test teardown

## v3.0.0 (2026-11-07)

- Added multi-room conversations with room creation, QR or room-code joining, seamless switching, and isolated messages, files, and presence
- Added the full room lifecycle: member leave, owner dissolution, automatic owner transfer, and cleanup after the last member leaves
- Upgraded the default room to the Public Lobby with a public badge and disabled rename, leave, and dissolve actions
- Added configurable idle-room deletion, enabled by default after 7 days and adjustable or disabled through CLI options or environment variables
- Added Public Lobby message and attachment retention, with server cleanup restricted to the instance administrator
- Improved room invitations, room-name synchronization, online counts, and batch-download isolation
- Fixed iOS room highlighting and mobile reconnects failing with stale room codes after screen unlock
- Added SQLite migration, room lifecycle, retention policy, and configuration regression tests

## v2.0.18 (2026-11-01)

- Added batch attachment downloads from Tools, with inline multi-select for image and file messages
- Added attachment previews, filtering, select all, and ZIP generation
- Fixed batch downloads for newly uploaded desktop files that used temporary message IDs, with compatibility for legacy IDs
- Fixed the changelog dialog failing to reopen after closing it and switching languages
- Copyright and version info now link to the GitHub repository, with a low-intrusion Star entry

## v2.0.17 (2026-10-29)

- Fixed blank copyright text on the home page and Tools drawer
- Optimized version info loading to avoid duplicate requests

## v2.0.16 (2026-10-27)

- Fixed the SQLite native module failing to load on Linux distributions with older glibc versions
- Restored compatibility with older enterprise Linux distributions
- Pinned compatible SQLite and prebuild-install versions

## v2.0.15 (2026-10-27)

- Fixed file messages failing to display and open after a service restart
- Fixed user IDs changing in the same browser after a restart, which made sent messages appear as received
- Fixed the chat window scrolling to the bottom when pinning a message

## v2.0.14 (2026-10-21)

- Fixed npm installation failures on Node.js 22
- Upgraded the SQLite native module to 6.0.1 for compatible prebuilt binaries
- Updated the npm runtime requirement to Node.js 20.17 or later

## v2.0.13 (2026-10-20)

- Fixed a security issue that allowed the filesystem root to be used as the cache folder
- Cache path validation now rejects protected directories and their parents, and resolves symlink targets
- Static file serving is now restricted to the `files` subdirectory of the cache folder
- Cache folder write access is verified before saving the configuration
- The saved cache folder is validated at startup and falls back to the default folder when unsafe

## v2.0.12 (2026-10-19)

- Improved first-run onboarding by generating a default nickname automatically and entering chat without manual input
- Kept nickname editing in Tools, so users can still change and sync their nickname anytime

## v2.0.11 (2026-10-18)

- Fixed the CLI treating the default port as explicitly specified, restoring automatic incremental retry when the port is unavailable
- Changed the default port from 55555 to 55556 to avoid a macOS system-reserved port
- CLI startup failures now return a non-zero exit code for scripts and automation

## v2.0.10 (2026-10-18)

- Added npm distribution with `npx chattransfer` and `npm install -g chattransfer`
- Added CLI options: `--host`, `--port`, `--data-dir`, `--public-url`, `--no-browser`, `--version`, and `--help`
- Added an automated npm publication workflow that tests, builds the frontend, and verifies package contents before publishing
- Improved npm runtime data directories so configuration, uploads, and SQLite data are no longer written to the global package directory
- Fixed headless Linux startup compatibility and enabled `xdg-open` support for browsers and cache folders

## v2.0.9.3 (2026-10-11)

- Added server-side SQLite chat history: group and private messages are persisted, so new and offline devices can sync history after coming online
- Added cursor-based incremental history sync and message deduplication, and fixed blank text bubbles for restored messages
- Added "Clear my local history" and "Clear server conversation history"; the latter removes conversation messages and related files
- Improved release packaging: the SQLite native module is bundled and packages are built on native macOS/Windows runners

## v2.0.9.2 (2026-10-09)

- Open-source source repository with trilingual README, MIT License, contribution guide, and development docs
- Fix CI dependency installation order so frontend dependencies are installed before tests

## v2.0.9.1 (2026-08-25)

- Added custom cache folder: change the cache (uploads) folder in Settings, with optional file migration, applied after restart
- Cache path now shows a "(custom)" tag to distinguish custom paths from the default

## v2.0.9.0 (2026-08-08)

- Added custom nickname: enter a nickname at login, changeable anytime, synced across all clients in real time
- Added custom group name: any member can rename the group, synced across all clients in real time
- Added user IP display: each message shows the sender's LAN IP address below their nickname
- Added online count: the chat header shows the current number of online users
- Improved login flow: nickname is cached and auto-filled on next visit

## v2.0.8.9 (2026-06-16)

- Added feedback feature: new feedback entry at the bottom of home page and in the common features sidebar, click to jump directly to GitHub Issue page
- Optimized user feedback channel: convenient for users to submit issues and suggestions, helping to continuously improve the product

## v2.0.8.8 (2026-05-24)

- Added automatic port retry when the default port is in use (increment by 1, up to 3 attempts)
- Added Pin message feature to keep important messages at the top
- Added batch drag-and-drop file upload
- Optimized message bubble display
- Fixed known issues
