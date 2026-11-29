"""The rule that commit messages don't link to AI sessions or carry tool footers."""

import re

from gitlint.rules import CommitRule, RuleViolation

CHECKS = [
    (re.compile(r"^claude-session:", re.I), "Remove the Claude-Session trailer"),
    (re.compile(r"claude\.ai/(chat|code|share)/|chatgpt\.com/(g/[^/]+/)?(c|share)/", re.I), "Remove the link to an AI session"),
    (re.compile(r"^\W*generated with\b.*https?://", re.I), "Remove the 'Generated with' footer"),
]


class NoAiSession(CommitRule):
    """A commit message has no AI session links, Claude-Session trailers or 'Generated with' footers."""

    name = "no-ai-session"
    id = "UC2"

    def validate(self, commit):
        violations = []
        for n, line in enumerate([commit.message.title, *commit.message.body], 1):
            # Report each line once, with the first problem found
            message = next((message for pattern, message in CHECKS if pattern.search(line)), None)
            if message:
                violations.append(RuleViolation(self.id, message, line, n))
        return violations
