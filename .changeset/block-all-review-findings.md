---
"plugins": patch
---

Block every Codex review finding, including Medium and Low, before any publication PR can auto-merge. The review still posts its findings against the exact head commit, but a finding of any supported severity now fails the required check. This enforces Simon's explicit merge condition; no review or required check is bypassed.
