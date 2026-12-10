# SprintBoard – Test Report

**Module:** Issues, Backlog and Comments  
**Developer:** Panjala Arun Goud – Intern B  
**Date:** 10 December 2026

## 1. Testing Objective

To verify the functionality, database integration, authentication, authorization and reliability of the SprintBoard Issues, Backlog and Comments modules.

## 2. Testing Environment

- Frontend: Angular and TypeScript
- Backend: Node.js and Express.js
- Database: PostgreSQL
- ORM: Prisma
- Authentication: JWT
- Automated testing: Jest and Supertest
- API documentation: Postman
- Database verification: pgAdmin

## 3. Automated Backend Testing

| Test Suite | Total | Passed | Failed |
|---|---:|---:|---:|
| Health API | 1 | 1 | 0 |
| Authentication | 3 | 3 | 0 |
| Issues | 7 | 7 | 0 |
| Backlog | 4 | 4 | 0 |
| Comments | 5 | 5 | 0 |
| **Total** | **20** | **20** | **0** |

**Execution time:** 3.97 seconds  
**Pass percentage:** 100%

## 4. Frontend Functional Testing

| Test ID | Test Scenario | Result |
|---|---|---|
| FT-01 | Display all issues | Pass |
| FT-02 | Display active sprint issues | Pass |
| FT-03 | Display planned sprint issues | Pass |
| FT-04 | Display completed sprint issues | Pass |
| FT-05 | Display backlog issues | Pass |
| FT-06 | Search by title and issue key | Pass |
| FT-07 | Filter by priority | Pass |
| FT-08 | Filter by issue type | Pass |
| FT-09 | Filter by assignee | Pass |
| FT-10 | Reset filters | Pass |
| FT-11 | Create issue | Pass |
| FT-12 | View issue details | Pass |
| FT-13 | Edit issue | Pass |
| FT-14 | Delete issue with confirmation | Pass |
| FT-15 | Comments CRUD operations | Pass |
| FT-16 | Comment ownership authorization | Pass |
| FT-17 | Browser console error verification | Pass |

## 5. Database Testing

| Test Scenario | Result |
|---|---|
| PostgreSQL connection | Pass |
| Prisma ORM integration | Pass |
| Issue creation persistence | Pass |
| Issue update persistence | Pass |
| Issue deletion | Pass |
| Comment creation persistence | Pass |
| Comment update persistence | Pass |
| Comment deletion | Pass |

## 6. Security Testing

| Test Scenario | Result |
|---|---|
| JWT authentication | Pass |
| Reject requests without token | Pass |
| Restrict non-project members | Pass |
| Allow users to edit their own comments | Pass |
| Allow users to delete their own comments | Pass |
| Prevent modification of other users' comments | Pass |

## 7. API Documentation

A Postman collection containing 18 API requests has been created and imported successfully.

Collection folders:

- Health
- Authentication
- Issues
- Backlog
- Comments

## 8. Limitations and Pending Activities

- Postman Desktop Agent is unavailable.
- Postman collection variable configuration requires verification.
- Complete team integration testing is pending.

## 9. Conclusion

All 20 automated backend tests and 17 reported frontend functional tests passed successfully. Database persistence and comment ownership authorization were verified.

The individual Issues, Backlog and Comments module is ready for team integration and further system-level testing.