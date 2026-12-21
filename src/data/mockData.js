// Modular mock data layer — designed to be swapped with FastAPI endpoints later.

export const USER_PROFILE = {
  name: 'Aarav Sharma',
  email: 'aarav.sharma@university.edu',
  role: 'B.Tech Computer Science · Junior',
  initials: 'AS',
  timezone: 'IST (UTC+05:30)',
}

export const INITIAL_TASKS = [
  {
    id: 'task-1',
    title: 'Python Data Structures Assignment',
    description:
      'Implement AVL tree rotations and benchmark time complexity against Red-Black trees in Jupyter.',
    priority: 'High',
    dueDate: '2026-12-22',
    dueTime: '11:59 PM',
    completed: false,
    category: 'Academic',
    estimatedMinutes: 90,
  },
  {
    id: 'task-2',
    title: 'DBMS Normalization & Indexing Lab',
    description:
      'Review BCNF decomposition rules and practice B+ Tree indexing queries for Friday test.',
    priority: 'High',
    dueDate: '2026-12-25',
    dueTime: '09:00 AM',
    completed: false,
    category: 'Academic',
    estimatedMinutes: 120,
  },
  {
    id: 'task-3',
    title: 'Prepare Sprint Demo Slides',
    description:
      'Summarize API latency improvements and frontend prototype progress for internship sync.',
    priority: 'Medium',
    dueDate: '2026-12-21',
    dueTime: '04:00 PM',
    completed: false,
    category: 'Work',
    estimatedMinutes: 45,
  },
  {
    id: 'task-4',
    title: 'Operating Systems Deadlock Notes',
    description:
      'Condense Banker’s algorithm examples and resource allocation graphs into Notion.',
    priority: 'Medium',
    dueDate: '2026-12-23',
    dueTime: '06:00 PM',
    completed: true,
    category: 'Academic',
    estimatedMinutes: 60,
  },
  {
    id: 'task-5',
    title: 'Weekly Team Standup Follow-ups',
    description:
      'Send updated Figma component tokens and review PR #42 comments.',
    priority: 'Low',
    dueDate: '2026-12-21',
    dueTime: '05:30 PM',
    completed: true,
    category: 'Work',
    estimatedMinutes: 30,
  },
  {
    id: 'task-6',
    title: 'Evening 5K Run & Mobility',
    description: 'Light aerobic run around campus track + 15 min stretching.',
    priority: 'Low',
    dueDate: '2026-12-21',
    dueTime: '06:30 PM',
    completed: false,
    category: 'Personal',
    estimatedMinutes: 45,
  },
  {
    id: 'task-7',
    title: 'Software Engineering Case Study',
    description:
      'Draft microservices vs monolith trade-off matrix for group project submission.',
    priority: 'Medium',
    dueDate: '2026-12-24',
    dueTime: '08:00 PM',
    completed: false,
    category: 'Project',
    estimatedMinutes: 75,
  },
  {
    id: 'task-8',
    title: 'Update Resume & Portfolio Links',
    description: 'Add TaskFlow AI case study and verify GitHub live previews.',
    priority: 'Low',
    dueDate: '2026-12-26',
    dueTime: '09:00 PM',
    completed: true,
    category: 'Personal',
    estimatedMinutes: 40,
  },
]

// Dates anchored around Mon Dec 21 – Sun Dec 27, 2026
export const INITIAL_EVENTS = [
  {
    id: 'evt-1',
    title: 'DBMS Lecture: Query Optimization',
    date: '2026-12-21',
    startTime: '09:00',
    endTime: '10:30',
    type: 'class',
    location: 'Room CS-204',
  },
  {
    id: 'evt-2',
    title: 'Deep Work: Python AVL Assignment',
    date: '2026-12-21',
    startTime: '11:00',
    endTime: '12:30',
    type: 'study',
    location: 'Central Library Quiet Zone',
  },
  {
    id: 'evt-3',
    title: 'Product Engineering Intern Sync',
    date: '2026-12-21',
    startTime: '14:00',
    endTime: '14:45',
    type: 'meeting',
    location: 'Google Meet',
  },
  {
    id: 'evt-4',
    title: 'Algorithms & Complexity Lab',
    date: '2026-12-22',
    startTime: '10:00',
    endTime: '12:00',
    type: 'class',
    location: 'Lab Block B',
  },
  {
    id: 'evt-5',
    title: 'Capstone Team Design Review',
    date: '2026-12-22',
    startTime: '15:30',
    endTime: '16:30',
    type: 'meeting',
    location: 'Zoom',
  },
  {
    id: 'evt-6',
    title: 'DBMS Mock Test & Revision',
    date: '2026-12-23',
    startTime: '09:30',
    endTime: '11:30',
    type: 'study',
    location: 'Study Pod 3',
  },
  {
    id: 'evt-7',
    title: 'Faculty Office Hours (Prof. Mehta)',
    date: '2026-12-23',
    startTime: '16:00',
    endTime: '16:30',
    type: 'meeting',
    location: 'Faculty Wing 108',
  },
  {
    id: 'evt-8',
    title: 'Operating Systems Seminar',
    date: '2026-12-24',
    startTime: '11:00',
    endTime: '12:30',
    type: 'class',
    location: 'Auditorium 2',
  },
  {
    id: 'evt-9',
    title: 'Focus Block: DBMS Final Prep',
    date: '2026-12-24',
    startTime: '17:00',
    endTime: '19:00',
    type: 'study',
    location: 'Home Desk',
  },
  {
    id: 'evt-10',
    title: 'DBMS Mid-Term Assessment',
    date: '2026-12-25',
    startTime: '09:00',
    endTime: '11:00',
    type: 'class',
    location: 'Exam Hall A',
  },
  {
    id: 'evt-11',
    title: 'Weekly Retrospective & Planning',
    date: '2026-12-26',
    startTime: '10:30',
    endTime: '11:30',
    type: 'study',
    location: 'Home Desk',
  },
]

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'Python Assignment due tomorrow',
    description: 'Scheduled a 90m deep-work block at 11:00 AM today.',
    time: '15m ago',
    read: false,
    type: 'deadline',
  },
  {
    id: 'notif-2',
    title: 'Intern Sync in 2 hours',
    description: 'Product Engineering Intern Sync at 2:00 PM on Google Meet.',
    time: '1h ago',
    read: false,
    type: 'meeting',
  },
  {
    id: 'notif-3',
    title: 'Weekly productivity summary ready',
    description: 'You completed 84% of planned focus blocks last week.',
    time: 'Yesterday',
    read: true,
    type: 'insight',
  },
]

export const WEEKLY_COMPLETION_DATA = [
  { day: 'Mon', completed: 5, pending: 2, studyHours: 3.5 },
  { day: 'Tue', completed: 6, pending: 1, studyHours: 4.2 },
  { day: 'Wed', completed: 4, pending: 3, studyHours: 2.8 },
  { day: 'Thu', completed: 7, pending: 1, studyHours: 5.0 },
  { day: 'Fri', completed: 5, pending: 2, studyHours: 3.8 },
  { day: 'Sat', completed: 3, pending: 1, studyHours: 2.5 },
  { day: 'Sun', completed: 4, pending: 1, studyHours: 3.0 },
]

export const PRODUCTIVITY_TREND_DATA = [
  { week: 'W1', score: 72, focusHours: 19 },
  { week: 'W2', score: 78, focusHours: 21.5 },
  { week: 'W3', score: 75, focusHours: 20 },
  { week: 'W4', score: 86, focusHours: 24.8 },
]

export const INITIAL_SETTINGS = {
  fullName: 'Aarav Sharma',
  email: 'aarav.sharma@university.edu',
  institution: 'Institute of Technology',
  major: 'B.Tech Computer Science',
  preferredStudyStart: '18:00',
  preferredStudyEnd: '22:00',
  dailyFocusGoalHours: 4,
  collegeStartTime: '09:00',
  collegeEndTime: '15:30',
  deadlineReminders: true,
  morningBriefing: true,
  smartRescheduling: true,
  emailDigest: false,
  googleCalendarConnected: false,
  gmailConnected: false,
}

export const INITIAL_CHAT_MESSAGES = [
  {
    id: 'msg-1',
    role: 'assistant',
    timestamp: '09:00 AM',
    content:
      'Good morning, Aarav. I reviewed your upcoming deadlines and today’s classes. You have a 90-minute open window at 11:00 AM and another 2-hour block this evening.',
    suggestedSchedule: [
      { time: '11:00 – 12:30', title: 'Python AVL Tree Assignment', tag: 'Deep Work' },
      { time: '14:00 – 14:45', title: 'Product Engineering Intern Sync', tag: 'Meeting' },
      { time: '19:30 – 21:00', title: 'DBMS Normalization Review', tag: 'Exam Prep' },
    ],
    suggestedTasks: [
      {
        title: 'Run AVL tree unit tests & export PDF',
        category: 'Academic',
        priority: 'High',
        dueDate: '2026-12-22',
      },
    ],
  },
]

export const SAMPLE_PROMPTS = [
  'Plan my day. I have a Python assignment due tomorrow and a DBMS test on Friday.',
  'Find 2 hours of deep work tomorrow without overlapping my classes.',
  'Break down my DBMS test prep into manageable daily study blocks.',
  'Summarize my highest-priority tasks for this week.',
]

export function generateMockAIResponse(promptText) {
  const lower = promptText.toLowerCase()

  if (lower.includes('python') || lower.includes('dbms') || lower.includes('plan my day')) {
    return {
      content:
        'Here is an optimized plan that prioritizes your Python assignment due tomorrow while steadily building momentum for Friday’s DBMS test—leaving buffer time around your 2:00 PM Intern Sync.',
      suggestedSchedule: [
        { time: '11:00 – 12:30', title: 'Python Assignment: Core Implementation', tag: 'Deep Work' },
        { time: '14:00 – 14:45', title: 'Product Engineering Intern Sync', tag: 'Meeting' },
        { time: '16:00 – 17:00', title: 'Python Edge Cases & Documentation', tag: 'Academic' },
        { time: '19:30 – 21:00', title: 'DBMS: BCNF & B+ Tree Practice', tag: 'Exam Prep' },
      ],
      suggestedTasks: [
        {
          title: 'Finalize Python AVL benchmark plots',
          category: 'Academic',
          priority: 'High',
          dueDate: '2026-12-22',
        },
        {
          title: 'Solve 10 DBMS normalization past questions',
          category: 'Academic',
          priority: 'High',
          dueDate: '2026-12-24',
        },
      ],
    }
  }

  if (lower.includes('deep work') || lower.includes('tomorrow') || lower.includes('class')) {
    return {
      content:
        'Tomorrow you have Algorithms Lab from 10:00 AM to 12:00 PM and Design Review at 3:30 PM. Your cleanest uninterrupted 2-hour window is 1:00 PM – 3:00 PM.',
      suggestedSchedule: [
        { time: '13:00 – 15:00', title: 'Uninterrupted Deep Work Block', tag: 'Deep Work' },
        { time: '15:30 – 16:30', title: 'Capstone Team Design Review', tag: 'Meeting' },
      ],
      suggestedTasks: [
        {
          title: 'Draft Software Engineering case study outline',
          category: 'Project',
          priority: 'Medium',
          dueDate: '2026-12-24',
        },
      ],
    }
  }

  if (lower.includes('break down') || lower.includes('prep') || lower.includes('test')) {
    return {
      content:
        'I split your DBMS test preparation into three focused sessions spaced across the week to maximize retention before Friday morning.',
      suggestedSchedule: [
        { time: 'Wed 09:30 – 11:30', title: 'ER Modeling & Relational Algebra', tag: 'Exam Prep' },
        { time: 'Thu 17:00 – 19:00', title: 'Transactions, ACID & Concurrency', tag: 'Exam Prep' },
        { time: 'Fri 07:30 – 08:30', title: 'Quick Formula & Cheat-Sheet Review', tag: 'Review' },
      ],
      suggestedTasks: [
        {
          title: 'Review Two-Phase Locking & Serializability',
          category: 'Academic',
          priority: 'High',
          dueDate: '2026-12-24',
        },
      ],
    }
  }

  return {
    content:
      'I’ve analyzed your current workload: 2 high-priority academic deadlines and 1 work deliverable today. Tackle the Python assignment before 12:30 PM, wrap up your sprint slides before 4:00 PM, and keep the evening light.',
    suggestedSchedule: [
      { time: '11:00 – 12:30', title: 'High-Priority Focus Block', tag: 'Deep Work' },
      { time: '15:00 – 15:45', title: 'Sprint Demo Slides Polish', tag: 'Work' },
    ],
    suggestedTasks: [],
  }
}
