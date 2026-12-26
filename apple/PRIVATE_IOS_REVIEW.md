# Native iPhone private files (review, not deployed)
A separate SwiftUI modal, opened only by the installed iPhone app, implements pairing, Keychain session storage (ThisDeviceOnly), explicit refresh/list/import/export/logout. Only fixed HTTPS host, no redirects, no cookies or web token storage. The existing public catalogue is preserved; no private route/button or credentials in the public web UI. The web bridge only opens the native modal, never reads private content. Other platforms have no new private client yet and the private button is hidden there.
 
Use the server review branch and staging configuration from worker/PRIVATE_API_REVIEW.md. Before real private content, run:
- node --test worker/tests/private.test.mjs
- on Mac with Swift/Xcode available: swiftc -swift-version 5 -parse-as-library apple/PrivateAPI.swift apple/tests/PrivateAPIFixtures.swift -o /tmp/nico-private-test && /tmp/nico-private-test
- existing build and catalogue checks, then sign with owner's account/Sideloadly; install only test copy without deleting installed version.
- verify login rejects incorrect codes, no web route, app stores token in device-only keychain, import/download/export small harmless file, relaunch reads saved session, logout revokes; test expired session and network interruption. Backend must be configured and staging validated before real private files.
- The updated iPhone client sends and exports files from disk up to 90 MiB. It refreshes the shared catalogue on entry, on return to the foreground, after upload and on request. Installation and export are initiated by the user. Test the iOS file importer and export picker with a 32 MiB synthetic file and confirm the same record is visible to a second paired client.

The iPhone TEST build uses bundle identifier `be.nicolashub.ios.test` so it can be installed alongside the regular build. Physical-device testing with the staging service follows quota verification and approval to activate.
