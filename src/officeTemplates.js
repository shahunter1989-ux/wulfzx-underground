const lines = (count = 1) => Array(count).fill('>').join('\n')
const checks = (count) => Array(count).fill('[ ]').join('\n')
const table = (headings, rows) => [
  headings,
  ...rows,
].map((cells) => '| ' + cells.join(' | ') + ' |').join('\n')
const blankRows = (rows, columns) => Array.from({ length: rows }, () => Array(columns).fill(''))

function form(title, sections) {
  return [`# ${title}`, ...sections.map(([label, count]) => `## ${label}\n${lines(count)}`)].join('\n')
}

const jobs = 'Jobs & careers'
const business = 'Work & business'
const everyday = 'Home & everyday'
const school = 'School & learning'
const community = 'Events & community'
const money = 'Money & records'
const wellness = 'Health & routines'

const documentDesigns = {
  plain: { accent: '25344A', tint: 'E9EEF4', rule: 'A5B3C4', titleFont: 'Calibri' },
  correspondence: { accent: '233951', tint: 'E8EFF5', rule: '9AADC0', titleFont: 'Georgia' },
  editorial: { accent: '233B56', tint: 'E8EFF5', rule: '9EADC1', titleFont: 'Georgia' },
  ledger: { accent: '244568', tint: 'E7EFF9', rule: '9DB3CB', titleFont: 'Calibri' },
  planner: { accent: '285C50', tint: 'E7F1EA', rule: '9DBCAF', titleFont: 'Georgia' },
  worksheet: { accent: '524267', tint: 'EFEAF5', rule: 'BBADC9', titleFont: 'Calibri' },
}

export function getTemplateDesign(id) {
  const category = officeTemplates[id].category
  const family = ['letter', 'coverLetter', 'memo'].includes(id) ? 'correspondence'
    : category === jobs ? 'editorial'
      : [business, money].includes(category) ? 'ledger'
        : [everyday, wellness].includes(category) ? 'planner'
          : [school, community].includes(category) ? 'worksheet' : 'plain'
  return { family, ...documentDesigns[family], titleAlignment: id === 'invoice' ? 'right' : undefined }
}

export const officeTemplates = {
  blank: { category: 'Basics', label: 'Blank page', title: 'Untitled document', body: '' },
  letter: {
    category: business, label: 'Work letter',
    body: '# Your name\nYour role · Organization · Email or phone\n\nDate\n>\nRecipient and organization\n>\n\nDear [Recipient name],\n\n[State the reason for your letter.]\n\n[Add supporting details and explain the next step.]\n\nSincerely,\n>',
  },
  resume: {
    category: jobs, label: 'Résumé',
    body: '# Your name\nProfessional title or area of focus\nCity · Phone · Email · Portfolio\n>\n## Summary\n[In two or three lines, describe your experience, strengths, and the work you’re targeting.]\n## Experience\n### Role · Organization\nLocation · Start–end dates\n- [Describe something you improved or delivered, and the result.]\n- [Show the scale of your work with a number or concrete outcome.]\n### Previous role · Organization\nLocation · Start–end dates\n- [Highlight a result relevant to the role you want.]\n## Education\n[Degree or certificate] · [School] · [Year]\n## Skills\n[Tools, techniques, languages, or certifications relevant to the role.]',
  },
  checklist: { category: everyday, label: 'Checklist', body: `# My checklist\n${checks(10)}` },
  coverLetter: {
    category: jobs, label: 'Cover letter',
    body: '# Your name\nCity · Email · Phone\n\nRole and organization\n>\n\nDear [Hiring manager],\n\n[Name the role and explain what draws you to the work.]\n\n[Connect one or two achievements to the job requirements. Describe what you did and the result.]\n\n[Thank the reader and indicate how to reach you.]\n\nSincerely,\n>',
  },
  references: {
    category: jobs, label: 'Reference list',
    body: `# Professional references\nName of applicant\n>\n${table(['Name', 'Role & relationship', 'Contact'], blankRows(5, 3))}`,
  },
  interviews: {
    category: jobs, label: 'Interview prep',
    body: form('Interview prep', [['Role and company'], ['Why this role?', 2], ['Examples to discuss', 3], ['Questions to ask', 3], ['Follow-up']]),
  },
  jobTracker: {
    category: jobs, label: 'Job search tracker',
    body: `# Job search tracker\n${table(['Company', 'Role', 'Applied', 'Status', 'Follow-up'], blankRows(8, 5))}`,
  },
  agenda: {
    category: business, label: 'Meeting agenda',
    body: `# Meeting agenda\n${table(['Meeting', 'Date and time', 'Facilitator'], blankRows(1, 3))}\n## Outcome\n[What should the group decide or leave with?]\n## Discussion\n${table(['Time', 'Topic', 'Lead'], blankRows(5, 3))}\n## Read ahead\n>`,
  },
  minutes: {
    category: business, label: 'Meeting minutes',
    body: `# Meeting minutes\nMeeting · Date · Attendees\n>\n## Discussion and decisions\n>\n>\n## Follow-up\n${table(['Action', 'Owner', 'Due'], blankRows(5, 3))}`,
  },
  memo: {
    category: business, label: 'Memo',
    body: form('Memo', [['To'], ['From'], ['Date and subject'], ['Why this matters', 2], ['Next steps', 2]]),
  },
  brief: {
    category: business, label: 'Project brief',
    body: form('Project brief', [['Project and owner'], ['Goal and audience', 2], ['Deliverables', 2], ['Timing and milestones', 2], ['Success criteria', 2]]),
  },
  report: {
    category: business, label: 'Status report',
    body: form('Status report', [['Project and reporting period'], ['Progress this period', 3], ['Risks and blockers', 2], ['Next milestones', 2]]),
  },
  invoice: {
    category: business, label: 'Service invoice',
    body: `# Service invoice\n${table(['Invoice no.', 'Issue date', 'Due date'], blankRows(1, 3))}\n\n${table(['From', 'Bill to'], blankRows(2, 2))}\n## Services\n${table(['Description', 'Qty', 'Rate', 'Amount'], blankRows(5, 4))}\n## Amount due\n${table(['Subtotal', 'Tax or fees', 'Total due'], blankRows(1, 3))}\n## Payment details\n>`,
  },
  workOrder: {
    category: business, label: 'Work order',
    body: form('Work order', [['Order number and requested date'], ['Customer and site'], ['Work requested', 3], ['Parts and materials', 2], ['Assigned to and due date'], ['Completion notes', 2]]),
  },
  daily: {
    category: everyday, label: 'Daily planner',
    body: `# Daily planner\n${table(['Date', 'Main focus'], blankRows(1, 2))}\n## Top priorities\n${checks(3)}\n## Schedule\n${table(['Time', 'Plan'], blankRows(5, 2))}\n## Carry forward\n>\n>`,
  },
  weekly: {
    category: everyday, label: 'Weekly planner',
    body: `# Weekly planner\nWeek of\n>\n${table(['Day', 'Plans and reminders'], ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => [day, '']))}\n## Next week\n>`,
  },
  shopping: {
    category: everyday, label: 'Shopping list',
    body: `# Shopping list\n## Produce\n${checks(4)}\n## Pantry and fridge\n${checks(6)}\n## Household and other\n${checks(4)}`,
  },
  meals: {
    category: everyday, label: 'Meal planner',
    body: `# Weekly meal planner\nWeek of\n>\n${table(['Day', 'Breakfast', 'Lunch', 'Dinner'], ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => [day, '', '', '']))}\n## Prep notes\n>\n>`,
  },
  recipe: {
    category: everyday, label: 'Recipe card',
    body: form('Recipe card', [['Recipe name'], ['Servings and prep time'], ['Ingredients', 5], ['Directions', 5], ['Notes']]),
  },
  travel: {
    category: everyday, label: 'Travel itinerary',
    body: `# Travel itinerary\nDestination · Dates\n>\n## Transport and lodging\n>\n>\n${table(['Date', 'Time', 'Plan or booking'], blankRows(6, 3))}\n## Reminders\n${checks(3)}`,
  },
  home: {
    category: everyday, label: 'Home maintenance',
    body: `# Home maintenance\nProperty · Month\n>\n## Tasks\n${checks(6)}\n## Supplies and follow-up\n>\n>\n>`,
  },
  notes: {
    category: school, label: 'Study notes',
    body: form('Study notes', [['Topic and date'], ['Key ideas', 5], ['Examples or practice', 4], ['What to review next', 3]]),
  },
  lesson: {
    category: school, label: 'Lesson plan',
    body: form('Lesson plan', [['Class, date and topic'], ['Learning goal', 2], ['Materials'], ['Introduction', 2], ['Activities and timing', 3], ['Check for understanding', 2]]),
  },
  assignment: {
    category: school, label: 'Assignment tracker',
    body: `# Assignment tracker\n${table(['Class', 'Assignment', 'Due', 'Status'], blankRows(10, 4))}`,
  },
  reading: {
    category: school, label: 'Reading log',
    body: `# Reading log\n${table(['Date', 'Book or article', 'Pages', 'What stood out'], blankRows(8, 4))}\n## Next read\n>`,
  },
  event: {
    category: community, label: 'Event plan',
    body: `# Event plan\nEvent · Date · Location\n>\n## Key contacts\n>\n## Run of show\n${table(['Time', 'Activity', 'Owner'], blankRows(6, 3))}\n## Day-of tasks\n${checks(4)}`,
  },
  signup: {
    category: community, label: 'Sign-up sheet',
    body: `# Sign-up sheet\nEvent · Date\n>\n${table(['Name', 'Contact', 'Time or role'], blankRows(12, 3))}`,
  },
  volunteer: {
    category: community, label: 'Volunteer roster',
    body: `# Volunteer roster\nEvent · Coordinator\n>\n${table(['Volunteer', 'Assignment', 'Shift', 'Check-in'], blankRows(10, 4))}`,
  },
  potluck: {
    category: community, label: 'Potluck planner',
    body: `# Potluck planner\nEvent · Date · Location\n>\n${table(['Name', 'Dish', 'Servings', 'Allergen notes'], blankRows(8, 4))}\n## Supplies\n${checks(3)}`,
  },
  budget: {
    category: money, label: 'Monthly budget',
    body: `# Monthly budget\nMonth · Available income\n>\n${table(['Category', 'Planned', 'Actual'], ['Housing', 'Utilities', 'Groceries', 'Transport', 'Savings', 'Other', 'Total'].map((name) => [name, '', '']))}\n## Notes for next month\n>\n>`,
  },
  expense: {
    category: money, label: 'Expense log',
    body: `# Expense log\nPeriod · Project\n>\n${table(['Date', 'Expense', 'Category', 'Amount'], blankRows(10, 4))}\nTotal\n>`,
  },
  inventory: {
    category: money, label: 'Home inventory',
    body: `# Home inventory\nRoom or location\n>\n${table(['Item', 'Qty', 'Condition', 'Receipt or notes'], blankRows(10, 4))}`,
  },
  habits: {
    category: wellness, label: 'Habit tracker',
    body: `# Weekly habit tracker\nWeek of\n>\n${table(['Habit', 'M', 'Tu', 'W', 'Th', 'F', 'Sa', 'Su'], blankRows(6, 8))}\n## What helped\n>\n>`,
  },
  exercise: {
    category: wellness, label: 'Exercise log',
    body: `# Exercise log\nWeek of\n>\n${table(['Date', 'Activity', 'Duration', 'Notes'], blankRows(8, 4))}`,
  },
  appointment: {
    category: wellness, label: 'Appointment notes',
    body: form('Appointment notes', [['Who, when and where'], ['Questions to ask', 4], ['Notes from the appointment', 4], ['Follow-up and dates', 3]]),
  },
  lined: { category: 'Basics', label: 'Lined notes', body: `# Notes\n${lines(16)}` },
}

export function paragraph(text, attrs) {
  return { type: 'paragraph', attrs, content: text ? [{ type: 'text', text }] : [] }
}

export function templateDocument(body) {
  const content = []
  for (const line of body.split('\n')) {
    const heading = /^(#{1,3}) (.+)$/.exec(line)
    if (heading) {
      content.push({ ...paragraph(heading[2]), type: 'heading', attrs: { level: heading[1].length } })
    } else if (line.startsWith('- ')) {
      if (content.at(-1)?.type !== 'bulletList') content.push({ type: 'bulletList', content: [] })
      content.at(-1).content.push({ type: 'listItem', content: [paragraph(line.slice(2))] })
    } else if (line === '[ ]') {
      if (content.at(-1)?.type !== 'taskList') content.push({ type: 'taskList', content: [] })
      content.at(-1).content.push({ type: 'taskItem', attrs: { checked: false }, content: [paragraph('', { writingLine: true })] })
    } else if (line.startsWith('| ')) {
      if (content.at(-1)?.type !== 'table') content.push({ type: 'table', content: [] })
      const rows = content.at(-1).content
      const type = rows.length ? 'tableCell' : 'tableHeader'
      const cells = line.split('|').slice(1, -1).map((cell) => ({ type, content: [paragraph(cell.trim())] }))
      rows.push({ type: 'tableRow', content: cells })
    } else {
      content.push(line === '>' ? paragraph('', { writingLine: true }) : paragraph(line))
    }
  }
  return { type: 'doc', content }
}
