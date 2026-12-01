# Frontend Security

## Threats and mitigations

| Threat                                                          | Mitigation                                                                                                             |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| XSS through user-entered case text (A05 Injection)              | React escapes text by default. `dangerouslySetInnerHTML` is not used. Sanitise with DOMPurify if HTML is ever rendered |
| Token theft (A07 Authentication Failures)                       | Do not store tokens in `localStorage` or `sessionStorage`. Prefer a server-set `httpOnly`, `Secure`, `SameSite` cookie |
| Injected or third-party scripts (A02 Security Misconfiguration) | Set a CSP header: `default-src 'self'`, `script-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`             |
| Client-side authorisation bypass (A01 Broken Access Control)    | UI checks are convenience only. The API enforces roles on every request                                                |
| Vulnerable dependencies (A03 Software Supply Chain Failures)    | Run `npm audit` before release and fix findings                                                                        |

## npm audit report :

- cross-spawn  7.0.0 - 7.0.6
- Severity: critical
- cross-spawn: Command injection on Windows when spawning batch files - https://github.com/advisories/GHSA-ghv9-86vm-4v8m
- fix available via `npm audit fix`
- node_modules/cross-spawn
- 1 critical severity vulnerability
- Fixed with `npm audit fix`
- After the fix: `found 0 vulnerabilities`
