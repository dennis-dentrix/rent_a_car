# Plan: a team page for rental companies

Status: built on 4 December 2026 with the recommended answers in section 2. The facts now live in `operator-console.md`. The authenticator app became each person's choice for every account the same day.

## 1. What exists today

- `profiles.operator_id` already allows several people per company. Row Level Security and the console API work by company, not by person, so a second member would see the same cars, bookings, and messages with no change.
- Only `register_operator` ever links a person to a company, so each company has one person.
- No column says who started the company, and there is no way to invite, list, or switch off a member.
- The admin Team page has the list, the side panel, "Invite not accepted", and "Resend invite" to reuse.
- Company emails go to the company's address, not to each person.

## 2. Questions for the owner

| #   | Question                                      | Recommendation                                                                                                                                                                          |
| --- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Who manages the team?                         | Only the person who started the company (the owner). One owner; moving ownership is done by Fika on request.                                                                             |
| 2   | What may a member not do?                     | Manage the team, sign the agreement wording, and change the legal details (business name, registration number, KRA PIN). Everything else is the same as the owner.                       |
| 3   | Can an email that already has an account join? | Not in the first version. Otherwise a company could pull any renter's account into its console without their agreement.                                                                  |
| 4   | What does removing a member do?               | Switch their access off, as for Fika staff. Past actions stay recorded against the company. The account cannot sign in at all, and its email cannot be reused until switched back on.    |
| 5   | Must members use an authenticator app?        | Optional, as for company accounts now. Members can open renter IDs and licences while a hire is live, so requiring it is the stricter choice.                                            |
| 6   | How many members?                             | At most 10, kept in `settings`, so one account cannot send invitations without limit.                                                                                                   |

Questions 2 and 5 touch who can see renter documents. The privacy page (`copy/privacy.js`) should say that a company's team members see them.

## 3. Build, in order

1. **Migration, with its database tests**
   - `operators.owner_user_id`, filled with each company's earliest person, and set by `register_operator` from then on. Companies cannot write it: their update rights are granted column by column.
   - `company_team()`: the caller's company members, each with `is_invite_pending`, in one query.
   - `add_company_member(owner, user)`: the service role only. Refuses unless the owner's company is approved and under the limit, and the user is a new, unaccepted invitation.
   - `set_company_member_access(user, active)`: the owner only, never on themselves, only in their own company.
   - If question 2 is agreed: the owner rule on the signature insert policy and on changes to the legal details, enforced in the database.
2. **API** (`/operator/team`)
   - `GET` the team, `POST` an invitation (name and email), `PATCH /{id}` (access on or off), `POST /{id}/invite` (send again).
   - An email that already has an account answers `CONFLICT`.
   - Move the invitation call out of `staff-accounts.js` so both teams use it.
3. **Web** (`/console/team`, under the business group of the navigation)
   - The admin page's list and side panel, shared. A company member has no role to choose or change.
   - Members see the list with no actions.
   - `is_owner` on `GET /me`, so owner-only controls are hidden from members.
4. **Invitation email:** it now says "Join the Fika team". A company invitation must name the company instead.
5. **Docs:** `operator-console.md`, `api-spec.md`, and a ruling in `docs/CLAUDE.md`.

## 4. Tests

In `operators-api.test.js`, one test for each rule:

- A member cannot invite or switch anyone off.
- The owner cannot touch another company's person, or themselves.
- An email with an account is refused.
- A switched-off member loses the console.
- A company that is not approved cannot invite.
- The limit holds.
- Each owner-only action in question 2 is refused to a member.

## 5. Risks and limits

- The invitation is two steps (the account, then the link to the company). If the second fails, the account exists unlinked; inviting the same email again must finish the job, not answer `CONFLICT`.
- `CONFLICT` tells a company that an email already has an account. A rate limit on the invitation route is needed in Cloudflare.
- Members accept no terms at sign-up, as with accounts made by staff.
- Members get no emails of their own.
- The invitation email files are being changed by other work; do step 4 after that lands.

## 6. Not included

Custom roles, per-person emails, moving ownership on screen, and one person in two companies.
