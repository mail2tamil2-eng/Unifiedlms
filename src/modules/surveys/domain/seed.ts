/**
 * Sample data copied unchanged from the sources. Survey Admin (admin.zip): SurveyManagementPage,
 * SurveyBuilderPage, SurveyDetailsPage. Survey User (SURVEY.zip): MySurveysPage, TakeSurveyPage,
 * SurveyResponsePage. Changes, all listed in D-28: builder fields added to surveys 1 and 3, and
 * questions attached to learner assignments.
 */
import type { AggregateData, Assignment, Learner, Question, RespondentResponse, Survey } from './types.ts';

/* ── Builder templates (SurveyBuilderPage `loadTemplateQuestions`) ─────── */

export const TNA_QUESTIONS: Question[] = [
  { id: 'q-1', type: 'open-ended', title: 'What is your current job role/designation?', required: true },
  { id: 'q-2', type: 'open-ended', title: 'Which department do you belong to?', required: true },
  {
    id: 'q-3', type: 'mcq-multiple', title: 'Which area do you feel you need the most training in?', required: true,
    options: [
      'Technical / Job-specific skills',
      'Soft skills (communication, leadership, teamwork)',
      'Compliance & regulatory knowledge',
      'Digital tools & technology',
      'Management & supervisory skills',
    ],
  },
  {
    id: 'q-4', type: 'mcq-single', title: 'In the past 12 months, have you faced a challenge at work due to lack of training or knowledge?', required: true,
    options: ['Yes, frequently', 'Yes, occasionally', 'Rarely', 'No'],
  },
  {
    id: 'q-5', type: 'mcq-multiple', title: 'What is your preferred training delivery format?', required: true,
    options: ['Classroom Training', 'Virtual Training', 'E Learning'],
  },
  { id: 'q-6', type: 'open-ended', title: 'What specific skills or knowledge do you feel are missing in your current role?', required: false },
  { id: 'q-7', type: 'open-ended', title: 'What training programs have you attended in the past, and how useful were they?', required: false },
  { id: 'q-8', type: 'open-ended', title: "Is there anything else you'd like to share regarding your training and development needs?", required: false },
];

export interface BuilderTemplate {
  id: 'default' | 'feedback' | 'skills';
  name: string;
  description: string;
  title: string;
  surveyDescription: string;
  questions: Question[];
}

export const BUILDER_TEMPLATES: BuilderTemplate[] = [
  {
    id: 'default',
    name: 'Default Template',
    description: 'Training Need Analysis with 8 questions',
    title: 'Training Need Analysis',
    surveyDescription: 'Assess training needs and skill gaps across the organization',
    questions: TNA_QUESTIONS,
  },
  {
    id: 'feedback',
    name: 'Feedback Template',
    description: 'Post-training feedback survey',
    title: 'Post-Training Feedback',
    surveyDescription: 'Gather feedback after training completion',
    questions: [
      { id: 'q-1', type: 'rating', title: 'How would you rate the overall quality of the training?', required: true, ratingScale: 5 },
      { id: 'q-2', type: 'rating', title: "How would you rate the instructor's knowledge and delivery?", required: true, ratingScale: 5 },
      { id: 'q-3', type: 'mcq-single', title: 'Was the training content relevant to your job?', required: true, options: ['Very relevant', 'Somewhat relevant', 'Not relevant'] },
      { id: 'q-4', type: 'open-ended', title: 'What did you like most about the training?', required: false },
      { id: 'q-5', type: 'open-ended', title: 'What could be improved?', required: false },
    ],
  },
  {
    id: 'skills',
    name: 'Skills Assessment',
    description: 'Technical skills evaluation',
    title: 'Technical Skills Assessment',
    surveyDescription: 'Assess technical skill gaps in development team',
    questions: [
      { id: 'q-1', type: 'mcq-multiple', title: 'Which programming languages are you proficient in?', required: true, options: ['JavaScript', 'Python', 'Java', 'C#', 'Go', 'Ruby', 'Other'] },
      { id: 'q-2', type: 'rating', title: 'Rate your experience with frontend development', required: true, ratingScale: 5 },
      { id: 'q-3', type: 'rating', title: 'Rate your experience with backend development', required: true, ratingScale: 5 },
      { id: 'q-4', type: 'open-ended', title: 'Describe a challenging technical problem you solved recently', required: false },
    ],
  },
];

/* ── Audience lists (SurveyBuilderPage) ────────────────────────────────── */

export const COHORTS = [
  { id: 'cohort-1', name: 'React Fundamentals - Batch 2026' },
  { id: 'cohort-2', name: 'Advanced TypeScript - Q2 2026' },
  { id: 'cohort-3', name: 'DevOps Engineering - Spring 2026' },
  { id: 'cohort-4', name: 'UI/UX Design Bootcamp' },
  { id: 'cohort-5', name: 'Data Science Essentials' },
];

export const DEPARTMENTS = [
  'Engineering', 'Design', 'Product Management', 'Sales',
  'Marketing', 'Human Resources', 'Finance', 'Operations',
];

export const DESIGNATIONS = [
  'Frontend Developer', 'Backend Developer', 'Full Stack Developer',
  'UI/UX Designer', 'DevOps Engineer', 'HR Manager', 'Talent Acquisition Specialist',
  'Financial Analyst', 'Accountant', 'Operations Manager', 'Business Analyst',
  'Project Manager', 'Sales Executive', 'Account Manager', 'Marketing Specialist',
];

export const LEARNERS: Learner[] = [
  { id: 'user-1', name: 'John Smith', email: 'john.smith@company.com', department: 'Engineering' },
  { id: 'user-2', name: 'Sarah Johnson', email: 'sarah.j@company.com', department: 'Design' },
  { id: 'user-3', name: 'Michael Chen', email: 'michael.chen@company.com', department: 'Engineering' },
  { id: 'user-4', name: 'Emily Davis', email: 'emily.davis@company.com', department: 'Product Management' },
  { id: 'user-5', name: 'Robert Williams', email: 'robert.w@company.com', department: 'Sales' },
  { id: 'user-6', name: 'Jessica Brown', email: 'jessica.brown@company.com', department: 'Marketing' },
  { id: 'user-7', name: 'David Lee', email: 'david.lee@company.com', department: 'Engineering' },
  { id: 'user-8', name: 'Amanda Martinez', email: 'amanda.m@company.com', department: 'Human Resources' },
];

/* ── Admin surveys (SurveyManagementPage) ──────────────────────────────── */

export const SURVEYS: Survey[] = [
  {
    id: 1, title: 'Training Need Analysis - Q2 2026', description: 'Quarterly training needs assessment for all departments',
    status: 'active', targetAudience: 'All Learners', totalQuestions: 8, totalResponses: 145, targetResponses: 250,
    startDate: '2026-05-01', endDate: '2026-05-31', createdBy: 'Admin User', createdDate: '2026-04-28', isTemplate: false, reminderDays: 3,
    // Builder fields (D-28): the default template's 8 questions match the survey's count.
    questions: TNA_QUESTIONS, audience: { all: true, learners: [], cohorts: [], departments: [], designations: [] }, allowAnonymous: true,
  },
  {
    id: 2, title: 'Technical Skills Assessment', description: 'Assess technical skill gaps in development team',
    status: 'scheduled', targetAudience: 'Development Cohort', totalQuestions: 12, totalResponses: 0, targetResponses: 45,
    startDate: '2026-05-25', endDate: '2026-06-10', createdBy: 'Admin User', createdDate: '2026-05-18', isTemplate: false, reminderDays: 5,
  },
  {
    id: 3, title: 'Default Training Need Analysis Template', description: 'Standard template for training need analysis with 8 predefined questions',
    status: 'draft', targetAudience: 'Not Set', totalQuestions: 8, totalResponses: 0, targetResponses: 0,
    startDate: '', endDate: '', createdBy: 'System', createdDate: '2026-01-01', isTemplate: true,
    questions: TNA_QUESTIONS,
  },
  {
    id: 4, title: 'Post-Training Feedback', description: 'Gather feedback after training completion',
    status: 'closed', targetAudience: 'React Training Cohort', totalQuestions: 10, totalResponses: 42, targetResponses: 42,
    startDate: '2026-04-15', endDate: '2026-04-30', createdBy: 'Admin User', createdDate: '2026-04-10', isTemplate: false,
  },
  {
    id: 5, title: 'Leadership Development Survey', description: 'Identify leadership skill gaps across senior staff',
    status: 'draft', targetAudience: 'Leadership Cohort', totalQuestions: 6, totalResponses: 0, targetResponses: 30,
    startDate: '', endDate: '', createdBy: 'Admin User', createdDate: '2026-05-20', isTemplate: false, reminderDays: 2,
  },
  {
    id: 6, title: 'Onboarding Experience Survey', description: 'Feedback from new joiners on the onboarding process',
    status: 'active', targetAudience: 'New Joiners - May 2026', totalQuestions: 9, totalResponses: 18, targetResponses: 25,
    startDate: '2026-05-10', endDate: '2026-06-10', createdBy: 'Admin User', createdDate: '2026-05-08', isTemplate: false, reminderDays: 3,
  },
  {
    id: 7, title: 'Compliance & Regulatory Knowledge Check', description: 'Assess employee awareness of updated compliance policies',
    status: 'scheduled', targetAudience: 'All Learners', totalQuestions: 14, totalResponses: 0, targetResponses: 300,
    startDate: '2026-06-15', endDate: '2026-07-15', createdBy: 'Admin User', createdDate: '2026-05-30', isTemplate: false, reminderDays: 7,
  },
  {
    id: 8, title: 'Digital Tools Adoption Survey', description: 'Measure adoption and comfort level with new internal tools',
    status: 'closed', targetAudience: 'Engineering & Design', totalQuestions: 7, totalResponses: 61, targetResponses: 65,
    startDate: '2026-03-01', endDate: '2026-03-31', createdBy: 'Admin User', createdDate: '2026-02-25', isTemplate: false,
  },
  {
    id: 9, title: 'Sales Enablement Training Needs', description: 'Understand training requirements for the sales team',
    status: 'draft', targetAudience: 'Sales Department', totalQuestions: 11, totalResponses: 0, targetResponses: 40,
    startDate: '', endDate: '', createdBy: 'Admin User', createdDate: '2026-06-01', isTemplate: false, reminderDays: 4,
  },
];

/* ── Survey details sample (SurveyDetailsPage) ─────────────────────────── */

const answers = (role: string, dept: string, area: string, rating: string, format: string, frequency: string) => [
  { question: 'What is your current job role?', response: role },
  { question: 'Which department do you belong to?', response: dept },
  { question: 'Which area needs the most training?', response: area },
  { question: 'Rate your proficiency in current role', response: rating },
  { question: 'Preferred training format', response: format },
  { question: 'Training frequency preference', response: frequency },
];

export const RESPONDENTS: RespondentResponse[] = [
  { id: 'r1', respondentName: 'Sarah Johnson', anonymousId: 'ANON-0041', submittedAt: '2026-05-03T09:14:00', answers: answers('Senior Software Engineer', 'Engineering', 'Digital tools & technology, Technical skills', '4 / 5', 'Online self-paced', 'Monthly') },
  { id: 'r2', respondentName: null, anonymousId: 'ANON-0089', submittedAt: '2026-05-04T11:32:00', answers: answers('Product Manager', 'Product', 'Soft skills (communication, leadership)', '3 / 5', 'Instructor-led classroom', 'Quarterly') },
  { id: 'r3', respondentName: 'Michael Torres', anonymousId: 'ANON-0112', submittedAt: '2026-05-05T14:05:00', answers: answers('Data Analyst', 'Data & Analytics', 'Digital tools & technology', '5 / 5', 'Online self-paced', 'Weekly') },
  { id: 'r4', respondentName: null, anonymousId: 'ANON-0023', submittedAt: '2026-05-06T08:47:00', answers: answers('UX Designer', 'Design', 'Soft skills, Compliance & regulatory knowledge', '4 / 5', 'Blended learning', 'Monthly') },
  { id: 'r5', respondentName: 'Priya Kapoor', anonymousId: 'ANON-0067', submittedAt: '2026-05-07T10:20:00', answers: answers('HR Business Partner', 'Human Resources', 'Management & supervisory skills', '3 / 5', 'Instructor-led classroom', 'Quarterly') },
  { id: 'r6', respondentName: 'James Okafor', anonymousId: 'ANON-0055', submittedAt: '2026-05-08T09:00:00', answers: answers('DevOps Engineer', 'Engineering', 'Technical / Job-specific skills', '4 / 5', 'Online self-paced', 'Monthly') },
  { id: 'r7', respondentName: null, anonymousId: 'ANON-0078', submittedAt: '2026-05-09T13:45:00', answers: answers('QA Engineer', 'Engineering', 'Digital tools & technology', '3 / 5', 'Blended learning', 'Monthly') },
];

export const AGGREGATES: AggregateData[] = [
  {
    questionId: 'q3',
    questionText: 'Which area do you feel you need the most training in?',
    questionType: 'mcq-multiple',
    responses: {
      'Technical / Job-specific skills': 78,
      'Soft skills (communication, leadership, teamwork)': 56,
      'Compliance & regulatory knowledge': 34,
      'Digital tools & technology': 92,
      'Management & supervisory skills': 41,
    },
    totalResponses: 145,
  },
  {
    questionId: 'q4',
    questionText: 'How would you rate your proficiency in your current role?',
    questionType: 'rating',
    responses: { '1': 5, '2': 12, '3': 48, '4': 62, '5': 18 },
    totalResponses: 145,
  },
];

/* ── Learner side (Survey User) ────────────────────────────────────────── */

const FORMAT_OPTIONS = ['Live Virtual Sessions', 'Self-paced Online', 'In-person Workshop', 'Hybrid (Mix of online and in-person)', 'Mentorship Program'];
const DEPARTMENT_OPTIONS = ['Engineering', 'Product Management', 'Design', 'Sales', 'Marketing', 'Human Resources', 'Finance', 'Operations'];
const SKILL_OPTIONS = ['JavaScript/TypeScript', 'React', 'Node.js', 'Python', 'Data Analysis', 'Cloud Technologies', 'DevOps', 'UI/UX Design'];

/** TakeSurveyPage: the source shows these 8 questions for every survey. */
export const TAKE_QUESTIONS: Question[] = [
  { id: 'q1', type: 'mcq-single', title: 'What is your primary department?', description: 'Select the department you currently work in', required: true, options: DEPARTMENT_OPTIONS },
  { id: 'q2', type: 'mcq-multiple', title: 'Which technical skills would you like to develop?', description: 'Select all that apply', required: true, options: SKILL_OPTIONS },
  { id: 'q3', type: 'rating', title: 'How would you rate your current technical proficiency?', description: '1 = Beginner, 5 = Expert', required: true, ratingScale: 5 },
  { id: 'q4', type: 'dropdown', title: 'Preferred training format', description: 'Select your preferred learning method', required: true, options: FORMAT_OPTIONS },
  { id: 'q5', type: 'open-ended', title: 'What specific topics or technologies would you like training on?', description: 'Please provide detailed information', required: true },
  { id: 'q6', type: 'date', title: 'When would you prefer to start the training?', description: 'Select your preferred start date', required: false },
  { id: 'q7', type: 'time', title: 'What time of day works best for you?', description: 'Select your preferred training time', required: false },
  { id: 'q8', type: 'open-ended', title: 'Any additional comments or suggestions?', description: 'Share any other thoughts or concerns', required: false },
];

/** SurveyResponsePage: the source shows this submitted response for every completed survey. */
export const RESPONSE_QUESTIONS: Question[] = [
  { id: 'q1', type: 'mcq-single', title: 'What is your primary department?', description: 'Select the department you currently work in', required: true, options: DEPARTMENT_OPTIONS },
  { id: 'q2', type: 'mcq-multiple', title: 'Which technical skills would you like to develop?', description: 'Select all that apply', required: true, options: SKILL_OPTIONS },
  { id: 'q3', type: 'rating', title: 'How would you rate the overall training quality?', description: '1 = Poor, 5 = Excellent', required: true, ratingScale: 5 },
  { id: 'q4', type: 'dropdown', title: 'Preferred training format', description: 'Select your preferred learning method', required: true, options: FORMAT_OPTIONS },
  { id: 'q5', type: 'open-ended', title: 'What did you find most valuable about the training?', description: 'Please provide detailed feedback', required: true },
  { id: 'q6', type: 'rating', title: "How would you rate the trainer's effectiveness?", description: '1 = Poor, 5 = Excellent', required: true, ratingScale: 5 },
  { id: 'q7', type: 'mcq-single', title: 'Would you recommend this training to your colleagues?', required: true, options: ['Definitely Yes', 'Probably Yes', 'Not Sure', 'Probably No', 'Definitely No'] },
  { id: 'q8', type: 'date', title: 'When did you complete the training?', required: false },
  { id: 'q9', type: 'open-ended', title: 'What areas could be improved in future training sessions?', description: 'Share your suggestions', required: false },
  { id: 'q10', type: 'open-ended', title: 'Any additional comments or feedback?', required: false },
];

export const RESPONSE_ANSWERS = {
  q1: 'Engineering',
  q2: ['React', 'Node.js', 'Cloud Technologies'],
  q3: 4,
  q4: 'Live Virtual Sessions',
  q5: 'The hands-on projects were extremely helpful. Being able to apply concepts in real-time scenarios made the learning stick much better than just watching videos. The instructor was very knowledgeable and patient.',
  q6: 5,
  q7: 'Definitely Yes',
  q8: '2026-04-25',
  q9: 'More time for Q&A sessions would be great. Also, having pre-training materials available a week in advance would help attendees come better prepared.',
  q10: 'Overall a fantastic experience. Looking forward to more training sessions like this!',
};

/** MySurveysPage list, in source order. Questions attached per D-28. */
export const ASSIGNMENTS: Assignment[] = [
  {
    id: 6, title: 'Workplace Wellbeing Pulse', description: 'Short pulse check on employee wellbeing and engagement',
    status: 'yet_to_start', totalQuestions: 5, startDate: '2026-06-15', dueDate: '2026-07-05', assignedDate: '2026-06-01', isUrgent: false,
    questions: TAKE_QUESTIONS, answers: {}, allowAnonymous: true,
  },
  {
    id: 3, title: 'Leadership Development Survey', description: 'Identify leadership skill gaps and development opportunities',
    status: 'yet_to_start', totalQuestions: 9, startDate: '2026-06-10', dueDate: '2026-06-30', assignedDate: '2026-06-01', isUrgent: false,
    questions: TAKE_QUESTIONS, answers: {}, allowAnonymous: true,
  },
  {
    id: 1, title: 'Training Need Analysis - Q2 2026', description: 'Quarterly training needs assessment for all departments',
    intro: 'Quarterly training needs assessment for all departments. Please take a few minutes to share your training needs and preferences.',
    status: 'pending', totalQuestions: 8, startDate: '2026-05-01', dueDate: '2026-06-15', assignedDate: '2026-05-01', isUrgent: true,
    questions: TAKE_QUESTIONS, answers: {}, allowAnonymous: true,
  },
  {
    id: 2, title: 'Technical Skills Assessment', description: 'Assess technical skill gaps in development team',
    status: 'pending', totalQuestions: 8, startDate: '2026-05-31', dueDate: '2026-05-31', assignedDate: '2026-05-20', isUrgent: false,
    questions: TAKE_QUESTIONS, answers: {}, allowAnonymous: true,
  },
  {
    id: 4, title: 'Post-Training Feedback', description: 'Gather feedback after training completion',
    intro: 'Gather feedback after training completion. Your feedback helps us improve future training programs.',
    status: 'completed', totalQuestions: 10, startDate: '2026-04-15', dueDate: '2026-04-30', assignedDate: '2026-04-15', completedDate: '2026-04-28', isUrgent: false,
    questions: RESPONSE_QUESTIONS, answers: RESPONSE_ANSWERS, allowAnonymous: true, completedIn: '12 minutes',
  },
  {
    id: 5, title: 'Q1 Course Effectiveness Survey', description: 'Rate the effectiveness of courses taken in Q1',
    status: 'expired', totalQuestions: 6, startDate: '2026-04-01', dueDate: '2026-04-15', assignedDate: '2026-04-01', isUrgent: false,
    questions: [], answers: {}, allowAnonymous: true,
  },
];
