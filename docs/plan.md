1. Phase-by-Phase Breakdown

Phase 1: Infrastructure & Foundation (Week 1-2)

Goal: Establish the base architecture and deployment pipeline.
- Backend: Initialize NestJS project with TypeScript, set up a structured module system (Auth, Tasks, Organization, Notifications).
- Frontend: Initialize Next.js (App Router) with Tailwind CSS and TypeScript.
- Infrastructure:
  - Provision AWS RDS (PostgreSQL) and AWS ElastiCache (Redis).
  - Configure Auth0 tenant for OIDC integration (Email/Password, Google, Apple).
  - Set up AWS S3 buckets for task attachments.
- CI/CD: Configure GitHub Actions for automated linting, testing, and deployment to a dev environment.

Phase 2: Identity & Organization Core (Week 3-4)

Goal: Implement the multi-tenant hierarchy (Workspaces $\rightarrow$ Teams $\rightarrow$ Projects).
- Database Schema: Implement users, workspaces, workspace_members, teams, team_members, projects, and project_members.
- Auth Integration: Implement an AuthGuard in NestJS to validate Auth0 JWTs and extract the user's identity.
- Organization APIs:
  - Workspace and Project CRUD operations.
  - Membership management (inviting users, assigning roles).
- Frontend: Basic layout including the sidebar, header, and Auth flow (Login/Signup).

Phase 3: Task Core & Basic CRUD (Week 5-6) [Completed]

Goal: Enable the creation and management of tasks.
- Database Schema: Implement the tasks table (including workspace_id for RLS and nullable project_id for personal tasks) and tags/task_tags.
- Task API:
  - Full CRUD for tasks.
  - Implementation of sub-tasks via parent_task_id.
  - Basic filtering by status, project, and assignee.
- Frontend:
  - Task creation modal with natural language input (basic version).
  - Task detail drawer (right-side overlay) for attribute editing.
  - Basic List view.

Phase 4: Unified View & Specialized Views (Week 7-8)

Goal: Deliver the "Single Pane of Glass" core value.
- Unified View Implementation:
  - Develop the /api/v1/tasks?scope=me,teams endpoint to fetch combined personal and project tasks.
  - Optimize with composite indexes on (assignee_id, status, due_at).
- Focus Views: Implement "Today" and "This Week" views based on due_at filters.
- Kanban Board:
  - Develop a drag-and-drop interface.
  - Implement Fractional Indexing for the position column to ensure stable ordering without mass-updating rows.
- Frontend: Integrate the Home (Focus), My Tasks (Unified), and Project pages.

Phase 5: Collaboration & Notification System (Week 9-10)

Goal: Enable team interaction and real-time alerts.
- Collaboration:
  - Implement the comments table and API.
  - Add @mention parsing logic to trigger notifications.
- Notification Engine:
  - Use BullMQ (Redis) for asynchronous notification processing.
  - Implement a WebSocket Gateway for real-time in-app alerts.
  - Integrate AWS SES for email delivery.
- Frontend: Notification bell and dedicated Inbox screen.

Phase 6: Security, Permissions & RLS (Week 11-12)

Goal: Enforce strict data isolation and access control.
- PostgreSQL RLS:
  - Enable Row Level Security on all tables.
  - Define policies using workspace_id and current_setting('app.user_id').
- API Guards: Implement NestJS Guards to enforce roles (Workspace Admin, Project Admin, Member, Guest).
- Audit Logs: Create an interceptor to record all destructive changes in the audit_logs table.

Phase 7: MVP Polish & Onboarding (Week 13-14)

Goal: Finalize the user experience for public beta.
- Onboarding: Implement a 3-step guided tour (Create Project $\rightarrow$ First Task $\rightarrow$ Share).
- CSV Import: Build an asynchronous worker to handle bulk task imports via S3.
- QA & Tuning: Perform performance profiling (target < 150ms for primary operations), ARIA accessibility audits, and i18n (ja/en) setup.

---

2. Key Technical Challenges & Solutions

The "Unified View" (Single Pane of Glass)

Challenge: Efficiently aggregating tasks from multiple different projects and a personal list into one view while maintaining correct sorting.
Solution:
- Query Strategy: Use a query that filters for assignee_id = CURRENT_USER AND (project_id IS NULL OR project_id IN (user_projects_list)).
- Indexing: Use a partial composite index: CREATE INDEX idx_tasks_unified ON tasks (assignee_id, status, due_at) WHERE deleted_at IS NULL;.
- Frontend Logic: Implement a scope parameter in the API to allow users to toggle between "All My Tasks", "Team Tasks", and "Specific Project Tasks".

PostgreSQL Row Level Security (RLS)

Challenge: Preventing data leaks in a multi-tenant environment where users belong to multiple workspaces.
Solution:
- Session-Based RLS: Since NestJS uses connection pooling, we cannot use permanent session variables.
- Implementation: Create a database interceptor that wraps every request transaction with:
  SET LOCAL app.user_id = '...'; SET LOCAL app.workspace_id = '...';
- Policy: CREATE POLICY workspace_isolation ON tasks USING (workspace_id = current_setting('app.workspace_id')::uuid);.

---

3. Verification Steps

┌───────┬────────────────────┬────────────────────────────────────────────────────────────────────────────────────┐
│ Phase │   Verification     │                                  Success Criteria                                  │
│       │       Method       │                                                                                    │
├───────┼────────────────────┼────────────────────────────────────────────────────────────────────────────────────┤
│ 1     │ Smoke Test         │ API health check returns 200; Auth0 login redirects to Home.                       │
├───────┼────────────────────┼────────────────────────────────────────────────────────────────────────────────────┤
│ 2     │ Integration Test   │ User can create a Workspace $\rightarrow$ Team $\rightarrow$ Project hierarchy.    │
├───────┼────────────────────┼────────────────────────────────────────────────────────────────────────────────────┤
│ 3     │ CRUD Test          │ Task created in Project A is visible to Project A members but not to others.       │
├───────┼────────────────────┼────────────────────────────────────────────────────────────────────────────────────┤
│ 4     │ Perf Test          │ Unified View loads in < 200ms with 1,000+ tasks across 5 projects.                 │
├───────┼────────────────────┼────────────────────────────────────────────────────────────────────────────────────┤
│ 5     │ E2E Test           │ User A @mentions User B $\rightarrow$ User B receives a WebSocket notification     │
│       │                    │ instantly.                                                                         │
├───────┼────────────────────┼────────────────────────────────────────────────────────────────────────────────────┤
│ 6     │ Security Audit     │ API request for a Task ID from a different workspace returns 403 Forbidden via     │
│       │                    │ RLS.                                                                               │
├───────┼────────────────────┼────────────────────────────────────────────────────────────────────────────────────┤
│ 7     │ UAT                │ New user completes onboarding and creates their first task within 3 minutes.       │
└───────┴────────────────────┴────────────────────────────────────────────────────────────────────────────────────┘

Critical Files for Implementation

- src/tasks/tasks.service.ts (Unified View logic & Task CRUD)
- src/database/rls.interceptor.ts (RLS session management)
- src/app/my-tasks/page.tsx (Unified View UI)
- src/components/tasks/KanbanBoard.tsx (Fractional indexing UI)
- migrations/001_init_schema.sql (RLS policies and core tables)