## 2025-05-18 - Unsafe external URL navigation in WindowManager
**Vulnerability:** `window.webContents.setWindowOpenHandler` and `will-navigate` in Electron window management passed raw URLs directly to `shell.openExternal()`, allowing renderer windows to launch arbitrary protocol handlers (such as `file://`, `javascript:`, or OS binary associations).
**Learning:** External link navigation in Electron main process handlers must explicitly validate URL schemes using an allowlist (`http:`, `https:`, etc.) before calling `shell.openExternal()`.
**Prevention:** Always filter URLs through a strict scheme validator (`isSafeExternalUrl`) before delegating to OS default handlers.
