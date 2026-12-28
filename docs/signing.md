# Code signing policy

**Status** — v1.0.0 is unsigned. The project is preparing to enroll in SignPath Foundation. No certificate or approval has been issued to this project. The intended attribution for future approved builds is “Free code signing provided by [SignPath.io](https://about.signpath.io/), certificate by [SignPath Foundation](https://signpath.org/).”

[Abdelrahman Gomaa](https://github.com/abdulrahman-111), the repository owner, is the designated committer, reviewer of external contributions and proposed release approver. The [team credits](../CREDITS.md) describe engineering contributions. Contributors do not automatically receive signing access. Team members must use MFA for repository and SignPath access. External changes, especially build scripts, dependencies and workflow changes, require maintainer review.

The [Windows workflow](../.github/workflows/windows.yml) rebuilds the C7 simulator from RTL and C++ for both viewers. It packages the app, simulator, lesson images and [runtime dependencies](../THIRD_PARTY.md). Only the outer riscVisualizer.exe is submitted for signing. The submitter token cannot approve a release. Before approving in SignPath, the maintainer must check the repository, source commit, release tag, dependency changes, test results and submitted artifact. Unsigned CI artifacts are for testing only.

## Privacy

The visualizer runs locally. It does not collect analytics, upload programs or transmit information to network services unless the user requests it. The credits and GitHub buttons open links in your browser, where [GitHub’s privacy policy](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement) applies. The standalone application uses a temporary directory during execution. To remove it, delete the downloaded executable. The sound preference can be removed separately by deleting `%LOCALAPPDATA%\C7PipelineLab\muted`.

## Verify a download

Run these commands in PowerShell in the download directory. Compare the hash with the checksum attached to the same release. For a signed release, check for a valid signature, a timestamp and the expected publisher. A checksum alone does not establish the publisher.

```powershell
Get-FileHash .\riscVisualizer.exe -Algorithm SHA256
Get-AuthenticodeSignature .\riscVisualizer.exe | Format-List Status, SignerCertificate, TimeStamperCertificate
```

## Maintainer setup

1. Review the [Foundation terms](https://signpath.org/terms), confirm MFA and [apply](https://signpath.org/apply). After approval, replace the enrollment status above with the confirmed attribution. Keep v1.0.0 labeled unsigned.
2. Follow the [SignPath GitHub integration guide](https://docs.signpath.io/trusted-build-systems/github). Link the trusted GitHub.com build system to this repository and project. Grant the SignPath GitHub App access only to this repository if required. Require GitHub-hosted runners, the release workflow and reviewed release tags.
3. Set the default artifact configuration to a ZIP containing a single Windows PE file named `riscVisualizer.exe` at the root. Require product name `riscVisualizer` and a product version matching the numeric tag without the v prefix. Enable Authenticode timestamping. Confirm the issued certificate subject matches the workflow check before pushing a release tag.
4. Configure a release signing policy with manual approval. Use a submitter-only token dedicated to this project. In the GitHub [signpath environment](https://github.com/abdulrahman-111/riscVisualizer/settings/environments), restrict deployments to version tags. Set the following using the actual values from SignPath.

| GitHub environment setting | Type | Value |
| --- | --- | --- |
| SIGNPATH_API_TOKEN | Secret | Submitter token |
| SIGNPATH_ORGANIZATION_ID | Variable | Organization ID |
| SIGNPATH_PROJECT_SLUG | Variable | Project slug |
| SIGNPATH_SIGNING_POLICY_SLUG | Variable | Release signing policy slug |

## Publish a release

Pushes to main, pull requests and manual workflow runs build and test without signing. Check the Windows and RTL runs for the intended main commit before releasing. Protect release tags against unauthorized creation, updates and deletion.

Push a fresh tag matching `vMAJOR.MINOR.PATCH` on the reviewed main commit. For example, when ready for the next patch, use `git tag -a v1.0.1 -m "riscVisualizer 1.0.1" <reviewed-commit>` followed by `git push origin v1.0.1`. Approve the request in SignPath within one hour. Missing credentials, rejected requests, timeouts and invalid signatures stop publication. Inspect any draft left by an interrupted upload before retrying.

After approval the workflow verifies the signed executable, calculates its SHA-256 checksum and publishes both files through GitHub Releases. Check the public download and signature before announcing the release.
