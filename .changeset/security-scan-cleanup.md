---
"plugins": patch
---

Remove private staged-diff temporary files after security scans, including scanner and Git failures, so accidentally staged credentials are not retained in scan artifacts. No secrets or credentials are bundled in this change.
