# Kindness Points Tracker

## Current State
New project — no existing code.

## Requested Changes (Diff)

### Add
- Authorization system with two roles: `admin` and `user`
- Task management: user can add daily compliment/kindness tasks with a description
- Admin can view all tasks, add bonus points to each task, and write a short review/feedback
- Points progress view for the user (total points, per-task points)
- Pastel color design: lavender, peach, light pink, light red tones
- Mobile-friendly, playful, cute UI

### Modify
- N/A (new project)

### Remove
- N/A

## Implementation Plan
1. Use `authorization` component for role-based access (admin vs user)
2. Backend: tasks stored with fields: id, description, submittedBy, dateAdded, points (set by admin), review (set by admin), status
3. Backend APIs:
   - `addTask(description)` — user only
   - `getTasks()` — returns all tasks (filtered by role)
   - `updateTask(id, points, review)` — admin only
   - `deleteTask(id)` — admin only
   - `getMyTotalPoints()` — for user progress
4. Frontend pages:
   - Login/register screen
   - User dashboard: form to add a task, table of own tasks showing description, points, review, total points progress bar
   - Admin dashboard: full task table with editable points and review fields, ability to delete tasks
5. Playful pastel UI with lavender/peach/light pink palette, rounded cards, friendly typography
