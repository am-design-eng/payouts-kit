# Payouts kit

Components for showing marketplace sellers where their money is. Built with React, TypeScript and plain CSS. All data is sample data.

## Components

- **Payout status card:** the next payout in one of four states: scheduled, processing, paid, failed. The failed state explains what happened and offers a retry.
- **Payout timeline:** the money's journey from delivered order to bank account, with the current step marked.

## Decisions

- **One tone per state.** Each state changes a single CSS variable (`--tone`), so the badge, border and progress bar always agree.
- **Failed doesn't shout.** Red is limited to the border, badge and message. The amount stays black, because the money isn't lost.
- **Numbers don't jump.** Amounts and dates use tabular figures, so digits keep the same width when values change.
- **Accessible by default.** The state switcher is a real radio group (arrow keys work), status changes are announced to screen readers, and all motion turns off when the user asks for reduced motion.

## Run it

```bash
npm install
npm run dev
```

## How I built this

Built with Claude Code. I set the design direction, defined the states and reviewed every change. The colour tokens and motion timing are mine to tune by hand (see the to-do list below).

## To do (by hand)

- [ ] Pick the failed-state colours in `src/index.css` (`--failed`, `--failed-bg`). Keep contrast at 4.5:1 or more.
- [ ] Tune the motion speed (`--dur`) until a status change feels right.
- [ ] Next components: editable price table, AI price suggestion with undo.
