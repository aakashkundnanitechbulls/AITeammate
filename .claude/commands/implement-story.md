# /implement-story

Usage: /implement-story "STORY-1.1"

1. Read story details from docs/ai-generated/USER-STORIES.md
2. Run planner agent to create implementation plan
3. Run implementer agent to write code
4. Run tester agent to write and run tests
5. Run reviewer agent to verify acceptance criteria
6. If all pass: commit and push
7. If fail: fix and retry (max 3 attempts)
