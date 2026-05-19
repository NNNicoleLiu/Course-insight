# CourseInsight

A full-stack platform that connects students with academic projects based on their learned courses and extracted skills — featuring intelligent match scoring, skills gap analysis, team formation, and role-based access for students, academic staff, and administrators.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [My Contribution](#my-contribution)

---

## Overview

CourseInsight solves a common problem in academic environments — students struggle to find projects that match their skill set, and academic staff struggle to identify the best-qualified applicants. The platform bridges this gap by extracting skills from a student's course history (via manual add or transcript upload), scoring their compatibility with available projects, and surfacing ranked recommendations.

The platform supports three user roles — student, academic, and admin — each with a distinct set of pages and permissions. Students discover and apply to projects, form teams, and track their application status. Academic users post and manage projects and evaluate applicants. Admins approve academic user applications and manage the platform.

This was a **team project**. The platform leverages Google Gemini (backend) to extract skills from academic transcripts and generate project match scores and team recommendations. My role was **frontend engineer + scrum master**, responsible for the Dashboard, Project, Project Detail, and Profile pages across all three user roles and building the frontend interfaces that surface this data to users across three distinct roles.

---

## Features

> 🔵 = my contribution as frontend engineer

### Dashboard 🔵
- Displays courses added by the user, project recommendations sorted by match score, and saved jobs in a unified overview
- Recommendations update as the user adds new courses and skills to their profile
- Admin users approve academic staff applications

### Course Page (student)
- Search and add completed courses to a personal profile
- Upload an academic transcript — the platform extracts skills from course names and descriptions automatically
- Extracted skills are added to the user's profile and used for all match scoring

### Project Page (Student) 🔵
- Five sections: Projects in Progress, Applied Projects, My Group, Recommended Projects, and All Projects in the Pool
- Click any project record to navigate to its detail page
- Recommendations are sorted by match score against the student's skill profile

### Project Page (Academic) 🔵
- Academic users can browse, add, and manage their own projects from the same page

### Project Detail Page (Student) 🔵
- Application status shown prominently (applied / not applied)
- Full project details including requirements and description
- **Match score** — personalised compatibility score between the student's skills and project requirements
- **Ranking** — student's rank among all applicants to this project
- **Skills match & gap analysis** — visual breakdown of matched skills and missing skills
- Apply to the project directly from the detail page
- **Team management** — create, join, or delete a team for projects that require group work
- **Team recommendations** — platform suggests potential teammates based on the student's skills gap

### Project Detail Page (Academic) 🔵
- View ranked list of all applicants and teams with match scores
- Approve or reject individual students or teams directly from this page

### Job Page
- Students can search and save jobs
- Academic users can add, edit, and delete job listings

### Profile Page 🔵
- Update profile image, name, email, and password
- Edit skills manually
- Apply to become an academic user — admin approval required

---

## Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| **React** | UI framework and component architecture |
| **JavaScript (ES6+)** | Primary language |
| **Create React App (CRA)** | Build tool and dev server |

### Backend (team-provided)
| Technology | Purpose |
|---|---|
| **Python** | Primary language |
| **Flask** | REST API framework |
| **MongoDB** | NoSQL database for persistent storage |
| **Google Gemini API** | AI-powered skills extraction from transcripts and project match recommendations |

---

## Architecture

```
Browser
    │
    ▼
React SPA (Create React App)
    │
    ├── Role-based routing
    │     ├── Student  routes → Dashboard, Courses, Projects, Jobs, Profile
    │     ├── Academic routes → Projects (manage), Jobs (manage), Profile
    │     └── Admin    routes → User approval, platform management
    │
    └── API layer
          └── REST calls to backend
```

### Key Frontend Architecture Decisions

**Role-based rendering** — rather than building separate apps for each role, a single React app renders different UI based on the authenticated user's role. Role is stored in context after login and read by route guards and individual components to conditionally show or hide controls (e.g. "Approve/Reject" buttons are only rendered for academic users).

**Shared project detail page** — the Project Detail page serves all three roles but renders different sections per role. Students see their match score, ranking, skills gap, and team controls. Academic users see the applicant ranking table and approval controls. This was implemented with a single route and role-conditional section rendering, keeping the URL structure clean and avoiding duplicated layout code.

**Skills gap visualisation** — match score and skills gap data from the backend are rendered as visual breakdowns — matched skills shown in one colour, missing skills in another. This data drives both the recommendation sorting on the dashboard and the team recommendation feature on the project detail page.

**Team management state** — team creation, joining, and deletion on the project detail page involves multiple API calls that must stay in sync with the UI. Local component state is used to reflect optimistic updates immediately, with error handling that rolls back the UI if the API call fails.

---

## My Contribution

As the **frontend engineer** for this project, I was solely responsible for designing and building:

| Page | Roles covered |
|---|---|
| **Dashboard** | Student, Academic, Admin |
| **Project page** | Student, Academic, Admin |
| **Project detail page** | Student, Academic, Admin |
| **Profile page** | Student, Academic, Admin |

This covered the majority of the application's core user journeys — from discovering and applying to projects, to team formation, skills gap analysis, and user role management.

---

