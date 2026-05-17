# Security Specification for Iron Vanguard

## Data Invariants
1. A user can only access their own profile and sub-collections (Assignments, Courses, Routines, History).
2. All documents must adhere to the schema defined in `firebase-blueprint.json`.
3. IDs must be valid (alphanumeric, max 128 chars).
4. Timestamps must be system-generated if added (though not currently in blueprint).
5. Usernames must be strings.

## The "Dirty Dozen" Payloads

1. **Identity Spoofing (Create)**: Attempt to create a user profile for a different UID.
   - Target: `/users/other_uid`
   - Payload: `{ "username": "Scammer", "study_goal_minutes": 100 }`
   - Result: PERMISSION_DENIED

2. **Poisoned ID (Create)**: Attempt to create a course with a 2MB string as ID.
   - Target: `/users/my_uid/courses/POISON_ID_...` (very long)
   - Result: PERMISSION_DENIED

3. **State Shortcutting (Update)**: Attempt to change an assignment status to "completed" without being the owner.
   - Result: PERMISSION_DENIED (Auth check)

4. **Resource Poisoning (Write)**: Attempt to inject a non-numeric value into `study_minutes`.
   - Payload: `{ "study_minutes": "INFINITY" }`
   - Result: PERMISSION_DENIED

5. **Cross-User Leak (List)**: Attempt to list assignments of another user.
   - Target: `/users/other_uid/assignments`
   - Result: PERMISSION_DENIED

6. **Shadow Field Injection (Update)**: Attempt to add an `isAdmin: true` field to a UserProfile.
   - Result: PERMISSION_DENIED (hasOnly check)

7. **Missing Required Fields (Create)**: Attempt to create a History record without `sleep_hours`.
   - Result: PERMISSION_DENIED

8. **Invalid Enum Value (Update)**: Attempt to set assignment status to "god_mode".
   - Result: PERMISSION_DENIED

9. **PII Blanket Read**: Attempt to read all users.
   - Target: `/users`
   - Result: PERMISSION_DENIED

10. **Orphaned Write**: Attempt to create a sub-collection document without the parent user document (if logic enforced, though not strictly required if path is secure).

11. **Update Immutable Field**: Attempt to change the `id` field inside a Course document.
    - Result: PERMISSION_DENIED (hasOnly check)

12. **Negative Goal Injection**: Attempt to set `hydration_goal_ml` to -1000.
    - Result: PERMISSION_DENIED (Boundary check)
