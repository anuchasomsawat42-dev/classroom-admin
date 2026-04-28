## Move This Project To Another Account

### 1. Code

Use this archive:

- `C:\Users\tuy53\Documents\Codex\2026-04-22-react-next-js-tailwind-supabase-1-2\classroom-admin-github-upload.zip`

Upload it to a new GitHub repository from the new account.

Suggested repository name:

- `classroom-admin`

### 2. Google Sheet / Apps Script

These do not move with the zip automatically.

You should:

1. Open the Google Sheet used as the database.
2. Share it to the new Google account as `Editor`.
3. If needed, transfer ownership.
4. Open the bound Apps Script from that Sheet in the new account.
5. Re-deploy the Web App from the new account.

### 3. Environment Variables

If this project uses deploy-time settings, move them too:

1. Copy values from local env files.
2. Re-add them in the new hosting account, such as Vercel.

### 4. What Is Included In The Zip

- `src`
- `public`
- `scripts`
- `supabase`
- key project config files
- selected `google-apps-script` files

### 5. What Is Not Included

- `node_modules`
- `.next`
- `.vercel`
- local runtime logs

Install dependencies again after cloning or uploading:

```bash
npm install
```
