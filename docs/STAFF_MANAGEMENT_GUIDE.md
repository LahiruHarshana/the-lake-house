# Staff management guide

## Access

- **Route:** `/admin/users`
- **Permission:** `users.read` / `users.write` (super administrator only)

## Creating staff

1. Open **Administration → Staff users**.
2. Enter email, display name, role, and a **12+ character** temporary password.
3. Share credentials securely; staff should change password under **My account**.

Roles available in the UI: Property Manager, Reservation Staff, Content Editor, Viewer. Super administrators are provisioned only via `pnpm admin:init`.

## Security rules enforced in software

- Non–super-admins cannot manage staff.
- The last active super administrator cannot be disabled or demoted.
- Super-admin promotion from the desk is blocked.
- Password resets revoke active sessions for that user.
- Sensitive actions are written to audit logs.

## Password migration (production owner)

If `INITIAL_ADMIN_PASSWORD` is shorter than 12 characters, UI login is blocked until the owner runs `RESET_ADMIN_PASSWORD=true` with a compliant password and `pnpm admin:init` on the business database.