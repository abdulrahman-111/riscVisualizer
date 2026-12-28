# Code signing policy

**Status** — Versions 1.0.0 and 1.0.1 are unsigned. The project is preparing to enroll in SignPath Foundation. No certificate or approval has been issued to this project. The intended attribution for future approved builds is “Free code signing provided by [SignPath.io](https://about.signpath.io/), certificate by [SignPath Foundation](https://signpath.org/).”

[Abdelrahman Gomaa](https://github.com/abdulrahman-111), the repository owner, is the designated committer, reviewer of external contributions and proposed release approver. The [team credits](../CREDITS.md) describe engineering contributions. Contributors do not automatically receive signing access. Team members must use MFA for repository and SignPath access. External changes, especially build scripts, dependencies and workflow changes, require maintainer review.

The [Windows workflow](../.github/workflows/windows.yml) rebuilds the C7 simulator from RTL and C++ for both viewers. It packages the app, simulator, lesson images and [runtime dependencies](../THIRD_PARTY.md). Once enrollment is complete, only the outer `riscVisualizer.exe` will be submitted for signing. Each request requires manual approval by a maintainer. Unsigned CI artifacts are for testing only.

## Privacy

The visualizer runs locally. It does not collect analytics, upload programs or transmit information to network services unless the user requests it. The documentation, credits and GitHub buttons open links in your browser, where [GitHub’s privacy policy](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement) applies. The standalone application uses a temporary directory during execution. To remove it, delete the downloaded executable. The sound preference can be removed separately by deleting `%LOCALAPPDATA%\C7PipelineLab\muted`.

## Verify a download

Run these commands in PowerShell in the download directory. Compare the hash with the checksum attached to the same release. For a signed release, check for a valid signature, a timestamp and the expected publisher. A checksum alone does not establish the publisher.

```powershell
Get-FileHash .\riscVisualizer.exe -Algorithm SHA256
Get-AuthenticodeSignature .\riscVisualizer.exe | Format-List Status, SignerCertificate, TimeStamperCertificate
```
