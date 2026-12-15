# Source Desk accounts and reviewer access

## Why this changed

The previous hosted copy only accepted operator-provisioned editor accounts. A classmate could not create a login from the website. Jiyeon requested self-registration so a real reviewer could choose their own password without API keys, GitHub secrets or server access.

This is an AI-assisted change to Jiyeon's deployment of the existing team project, not a claim that she independently authored the original team backend. Source Desk's source import, vector retrieval, draft generation and versioned review workflow originate in the [team repository](https://github.com/BombayV/is373-group-project).

## How to use it

1. Open [Source Desk](https://jiyeonchoi.xyz/team/) and click **Sign in / Create account** or **Review desk**.
2. Choose **Create account**. Enter a username, a password of at least 12 characters and its confirmation. No email or API key is requested.
3. The new account starts as a **Draft author**. It can create and revise its own drafts, but cannot read other private drafts or make publishing decisions.
4. Jiyeon signs in as `jec87`, opens **Review desk**, and finds the registered username in **Reviewer access**. She clicks **Grant reviewer access** only for an actual person she trusts to check sources.
5. The reviewer refreshes their page and opens the shared guide. They inspect the original source passages, enter their own decision and reason, and approve or return it. A reviewer still cannot approve the revision they last edited.
6. The owner can remove reviewer access from the same panel. Existing sessions immediately lose that permission on their next request.

Public reading does not require an account. Usernames appear in draft and decision history. Readers and classmates do not need provider keys. Only the server uses the existing Jina and Gemini configuration.

## Storage and migration

`source-desk/app.py` adds PostgreSQL tables for registered accounts, role-change events and daily author quotas. Initialization is additive and repeatable. It does not delete or reset guides, events, sessions, source records or the existing owner's account. Registered accounts and reviewer roles persist in the existing database volume across deployments.

Passwords are salted and hashed using the existing PBKDF2 mechanism. They are never listed in account APIs. Invalid account form responses omit submitted password values. Sessions retain Secure, HttpOnly and SameSite Strict cookies. Registration cannot claim an existing operator username or grant itself reviewer or owner privileges. Usernames are unique without regard to case.

The original private environment accounts remain available. Only the exact provisioned `jec87` account is the site owner. Other provisioned editors retain their prior reviewer access. They are managed privately; the website approval panel manages registered accounts. The optional manual M-account setup is not required for classmates who register normally.

## Limits

- Password reset and email verification are not implemented. Users should keep their password in a password manager.
- Registration is limited to 10 attempts per client address per 15-minute window and 100 registered accounts total. Addresses may be shared behind a proxy or campus connection.
- Draft authors have five generation requests per UTC day, within the existing shared limit of 30. Failed provider requests also consume a request allowance.
- Granting reviewer access permits reading and revising the private review queue as well as reviewing other authors' drafts. Grant it only to an actual intended reviewer.
- Accounts and recorded actions identify a login, not a person's verified identity or understanding. A real peer trial and approval must still be recorded as actual events; tests are not peer evidence.

## Checks performed before delivery

All **29 Python tests passed** against an isolated PostgreSQL 17.12 database with pgvector 0.8.0. These include the inherited publishing tests and provider mocks, plus registration, case-insensitive collisions, concurrent signup, login/logout, password hashing and validation privacy, private draft isolation, owner-only role changes, reviewer revocation, self-approval prevention, daily quotas, and preservation of guides/accounts across repeated initialization.

DOM fixture checks passed for the create-account form, confirmation mismatch, automatic draft-author sign-in, owner reviewer promotion controls, reviewer decision controls and edit controls on public guides. These used synthetic API responses and are not a full browser or live-provider test. JavaScript syntax, repository ESLint and `git diff --check` passed. A full browser check was unavailable because the browser binary download failed.

The existing **Deploy my Source Desk** workflow runs all Python tests against its isolated PostgreSQL/pgvector service, then initializes the additive schema on the server. Production deployment and the real classmate signup/review/retest are pending until the delivered update is installed and that workflow succeeds. No new API keys or deployment secrets are needed for registration.

## Files and handoff

- Backend and permissions: `source-desk/app.py`.
- Sign-in, registration and reviewer approval UI: `source-desk/site/index.html`, `desk.js`, `style.css`.
- Isolated account tests: `source-desk/tests/test_accounts.py`.
- Existing deployment workflow: `.github/workflows/source-desk.yml`.

Next check: ask the real classmate to register, grant their account reviewer access, have them independently inspect the revised guide, and record the actual decision and public visibility result. Do not report that this peer check happened merely because the deployment or automated checks passed.
