# Native iPhone private files (review, not deployed)
A separate SwiftUI modal, opened only by the installed iPhone app, implements pairing, Keychain session storage (ThisDeviceOnly), explicit refresh/list/import/export/logout. Only fixed HTTPS host, no redirects, no cookies or web token storage. The existing public catalogue is preserved; no private route/button or credentials in the public web UI. The web bridge only opens the native modal, never reads private content. Other platforms have no new private client yet and the private button is hidden there.
 
Use the server review branch and staging configuration from worker/PRIVATE_API_REVIEW.md. Before real private content, run:
- node --test worker/tests/private.test.mjs
- on Mac with Swift/Xcode available: swiftc -swift-version 5 -parse-as-library apple/PrivateAPI.swift apple/tests/PrivateAPIFixtures.swift -o /tmp/nico-private-test && /tmp/nico-private-test
- existing build and catalogue checks, then sign with owner's account/Sideloadly; install only test copy without deleting installed version.
- verify login rejects incorrect codes, no web route, app stores token in device-only keychain, import/download/export small harmless file, relaunch reads saved session, logout revokes; test expired session and network interruption. Backend must be configured and staging validated before real private files.
- Files limited to 5 MiB, 100 MiB total; no automatic deletion/replacement or background sync. Manual refresh on entering private view and after upload. Server caps still must be set by owner. No paid compilation, deployment, or real credential/storage access was performed.

Node VM tests with real catalogue verified private path hidden on public UI and available only for iOS bridge. Packaging Python syntax was checked. Native Swift fixture and physical-device tests are **not executed** in this environment, which lacks Swift/Xcode. No IPA exists for this review branch; 1.0.0 remains the previous compiled app. This must not be announced as completed production release.
