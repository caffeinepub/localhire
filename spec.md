# LocalHire

## Current State
Project scaffolding exists (shadcn/ui components, main.tsx, index.css, tailwind config) but App.tsx and backend Motoko code are missing. The previous build attempt failed due to these missing files.

## Requested Changes (Diff)

### Add
- Motoko backend with full data models: Jobs, Employers, Students, Applications
- App.tsx with React Router-based navigation
- Landing page with hero section and featured job listings
- Browse Jobs page with filter tabs (All / Part-Time / Internship / Freelance) and keyword search
- Job Detail page with full info, verified employer badge, and apply modal
- Student Dashboard: profile management, application tracking with color-coded statuses (Pending/Accepted/Rejected)
- Employer Dashboard: post jobs, manage listings, update applicant statuses
- Admin Panel: employer verification controls, seed sample data button
- Role-based navigation for guests, students, employers, admins

### Modify
- Nothing (fresh build)

### Remove
- Nothing

## Implementation Plan
1. Generate Motoko backend with:
   - Job listings (CRUD): id, title, company, location, type (partTime/internship/freelance), description, salary, requirements, employerId, isActive, postedAt
   - Employer profiles: id, principal, companyName, description, isVerified, website, contactEmail
   - Student profiles: id, principal, name, email, skills, resume, university, graduationYear
   - Applications: id, jobId, studentId, status (pending/accepted/rejected), appliedAt, coverLetter
   - Role management: getRole, setRole
   - Admin seed data function
2. Build frontend App.tsx with routing (react-router-dom)
3. Landing page with hero, job type stats, featured listings
4. Jobs browse page with search and filter
5. Job detail page with apply modal
6. Student dashboard with profile form and application list
7. Employer dashboard with job post form and applicant management
8. Admin panel with employer verification and seed data
9. Role-based nav header
