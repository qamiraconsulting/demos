# Harbor CRM: sales CRM demo

A clickable demo of a sales CRM for a small business, in the Navy & Gold look. The sample workspace belongs to Northbeam Solar, a fictional solar installer. Every company, person and deal in it is made up.

## What it shows

- **Today:** tasks due, recent activity, and deals that need attention
- **Pipeline:** drag and drop deals between stages
- **Tasks, Contacts and Companies:** search, filters, notes and full history
- **Reports:** sales by month, forecast, lead sources and team activity
- **Automations:** rules that add tasks, send template emails and share out leads

It has no backend. No real emails are sent, and anything you change is saved only in your own browser. To start again with fresh sample data, clear this site's data in your browser, or open the demo in a private window.

## How to run it

**Online:** https://qamiraconsulting.github.io/demos/harbor-crm/ (works once this folder is on `main`)

**On your computer:** you need [Node.js](https://nodejs.org). From the top folder of this repo, run:

```bash
npx serve harbor-crm
```

Then open the address it prints, usually http://localhost:3000. Opening `index.html` by double-clicking won't work, because browsers block the app's scripts that way.

This folder holds the built files only, like the other demos in this repo.

Demo by Qamira Consulting.
