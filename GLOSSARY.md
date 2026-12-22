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
