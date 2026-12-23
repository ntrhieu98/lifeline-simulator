# Một Đời / Lifeline

Browser-only life simulation game covering a character's full lifespan, relationships, economy, and multi-generation family legacy.

## Language

### Age & Consent

**Real-Player Age Gate**:
Confirmation that the real human player is 18 or older before adult content is enabled in the game session. Distinct from the **Character Age Gate**.
_Avoid_: Age verification flag, adult lock

**Character Age Gate**:
Rule requiring both the player character and every involved NPC to be 18 or older before any 18+ romantic, sexual, or adult-demo action can occur.
_Avoid_: Age check, adult check

### Legacy & Continuity

**Heir**:
A living child or grandchild selected to continue the save after the previous playable character dies.
_Avoid_: Next character, respawn, clone

**Personal State**:
Attributes and life history belonging solely to one playable character (such as health conditions, criminal record, custody obligations, habits, marriage, pregnancy, and active personal events) that must not carry over to an **Heir**.
_Avoid_: Old flags, carried state

**Lineage State**:
Assets, history, and identity belonging to the family across generations (such as the family tree and the inherited cash share) that transfer from a finished life to an **Heir**.
_Avoid_: Global state, shared save

### Relationships

**Relationship End Reason**:
The specific reason a relationship with an NPC ended: breakup, divorce, or death. Replaces conflating all three under a single "ex" concept.
_Avoid_: Ex flag, inactive NPC

### Daily Life

**Routine**:
A recurring schedule the player sets for the character’s ordinary activities, such as working on weekdays or visiting family on Sundays.
_Avoid_: Daily quest, day plan

**Decision Point**:
A moment when the player must choose how to respond before the character’s life can advance.
_Avoid_: Notification, reminder

### Social Life

**NPC Memory**:
A recollection an NPC holds about an experience, a promise or a choice that affected them. Minor recollections fade, while significant ones may last a lifetime.
_Avoid_: Last interaction, relationship score

**Family Reputation**:
The standing of a family in the eyes of others across generations. It is part of **Lineage State** and can influence how others receive an **Heir**.
_Avoid_: Personal fame

### Work and Ownership

**Business Owner**:
A character who holds an ownership interest in a business and can retain it while pursuing a separate career or hiring a manager.
_Avoid_: Manager, business career

### Stories and Remembrance

**Story Arc**:
A connected sequence of events shaped by earlier choices that can branch, end early or continue across generations.
_Avoid_: Event queue

**Life Album**:
A chronological collection of illustrated milestones, people, places and choices from a character’s life. Family keepsakes in the album can be revisited by later generations.
_Avoid_: Activity log, NPC memory
