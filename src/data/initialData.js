export const initialProjects = [
  { id: 'studio', name: 'Studio refresh', color: '#b99cff', description: 'A calmer home for the studio.' },
  { id: 'research', name: 'Field notes', color: '#f0a76b', description: 'Ideas worth following up on.' },
  { id: 'personal', name: 'Personal', color: '#81b9a2', description: 'A little space for everything else.' },
]

export const initialNotes = [
  {
    id: 'kickoff',
    title: 'Website redesign kickoff',
    projectId: 'studio',
    favorite: true,
    updated: '2026-12-03T10:42:00.000Z',
    content: `# A softer first impression

The new site should feel **warm, useful, and unmistakably ours**. Less noise, more room for the work to speak.

## What we’re solving
- Make the portfolio easier to explore
- Tell the studio story in fewer, better words
- Give every project a little more breathing room

> Good design is as much about what you leave out.

## Next up
- [ ] Gather references from the team
- [ ] Map the new home page
- [ ] Share first directions on Friday`,
  },
  {
    id: 'ideas',
    title: 'Small ideas, big feeling',
    projectId: 'studio',
    favorite: true,
    updated: '2026-12-02T16:20:00.000Z',
    content: `# Small ideas, big feeling

A running list of the little details that make a product feel considered.

- A friendly empty state that still feels useful
- **One clear next step** on every screen
- A tiny moment of delight after a task is done

\`Less, but with more feeling.\``,
  },
  {
    id: 'interview',
    title: 'Interview notes — Maya',
    projectId: 'research',
    favorite: false,
    updated: '2026-12-01T11:05:00.000Z',
    content: `# Maya Chen · 01 Dec

### The best part
“I want to capture something quickly and trust that I’ll find it again.”

### Patterns to explore
- People organize around **projects**, not file types
- Search is where people go when their system gets fuzzy
- A preview makes Markdown feel much less intimidating

## Follow-up
- [ ] Send a thank-you note`,
  },
  {
    id: 'sunday',
    title: 'A slower Sunday',
    projectId: 'personal',
    favorite: false,
    updated: '2026-11-29T09:10:00.000Z',
    content: `# A slower Sunday

Leave a little white space in the week. Make soup. Take the long way home.

> Not every good idea needs to become a plan.`,
  },
]

export const initialTasks = [
  { id: 'task-1', projectId: 'studio', title: 'Gather visual references', done: true, due: 'Today' },
  { id: 'task-2', projectId: 'studio', title: 'Sketch the home page', done: false, due: 'Today' },
  { id: 'task-3', projectId: 'studio', title: 'Review with the team', done: false, due: 'Tomorrow' },
  { id: 'task-4', projectId: 'research', title: 'Send a thank-you note', done: false, due: 'Tomorrow' },
  { id: 'task-5', projectId: 'personal', title: 'Pick up fresh flowers', done: true, due: 'This week' },
]

export const PROJECT_COLORS = ['#b99cff', '#f0a76b', '#81b9a2', '#e58a9a', '#79a7cf', '#d4a574', '#7eb8c9']
