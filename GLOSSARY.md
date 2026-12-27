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

**Action Queue**:
The ordered list of activities the player has requested for the playable character, such as sitting down to eat and then going to bed.
_Avoid_: Event queue, activity log

**Daily Need**:
One of six changing conditions that motivate a character’s everyday choices, covering hunger, energy, hygiene, bladder, fun and social contact.

**Autonomy**:
A character’s ability to choose activities based on needs, personality, preferences and schedule. The player can switch it off for the playable character.

**Temporary Mood**:
A time-limited emotional response that affects choices and expressions. The event behind it may remain an **NPC Memory** after the feeling fades.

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

### Character Appearance

**Appearance Recipe**:
A reusable set of choices for a character’s face, body, hair, makeup, clothing and accessories.
_Avoid_: Portrait, character identity

**Inherited Features**:
Physical characteristics passed down through a character’s family, such as eye shape, jawline and natural hair color. Relatives can share recognizable features while retaining individual differences.
_Avoid_: Outfit, family reputation

### Housing

**Home Layout**:
The arrangement of rooms across floors and the placement of furnishings in a household’s home.
_Avoid_: Decoration list

**Furnishing**:
An individual item placed in a home, with its own position, orientation, appearance and condition. A character can use a furnishing for activities such as sleeping in a bed or working at a desk.
_Avoid_: Furniture category
