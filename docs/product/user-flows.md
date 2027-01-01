# User flows

## 1. First launch

1. The app boots and the map opens, framed on **Programming Fundamentals**. A few entry topics glow as *available*, among them What Programming Is, Client–Server and The Command Line. The other web lessons open after Arrays, because their exercises use code.
2. The learner clicks a glowing node, and the **topic panel** slides in. It shows the objectives, the activities, which ones are required, and the estimated time.
3. They choose **Start lesson**, and the lesson page opens. The map position is remembered for the session.

## 2. Learn → practise → prove

```
Lesson (read, step through diagram, read code)
   → Practice (code lab / terminal / drag-and-drop)
       fail → feedback explains why → hints (cost XP) → retry
       pass → XP (first time only)
   → Assessment (predict, read code, scenarios)
       fail → per-question explanations, wrong answers logged → retry
       pass → topic MASTERED → toast + "See what unlocked"
   → Map: dependent nodes play the unlock animation once
```

## 3. Stuck learner

1. The learner fails a code exercise. The tests show *which* behaviour is wrong, and the console and error line help locate it.
2. They reveal hints one at a time. The counter warns that each hint reduces XP.
3. After the third failed attempt, **Reveal the solution** unlocks behind a confirmation: XP drops to 25% and the topic will be reviewed early. The mastery is marked *assisted* and appears in **Weak spots**.

## 4. Returning learner

1. On launch, the map shows a **"N reviews due"** badge, and due nodes carry a small amber dot.
2. The learner opens **Journey**, which shows:
   - reviews due and coming up;
   - weak spots, with the reason for each;
   - the mistake journal, notes and achievements.
3. They re-take the topic's assessment. A pass schedules the next review further out (1 → 3 → 7 → 16 → 35 → 90 days). A fail resets the interval and marks a lapse.

## 5. Interrupted session

- **Code labs:** the editor contents are autosaved, and reopening shows "Your previous draft was restored."
- **Terminal missions:** the session is replayed, and the terminal shows "Session restored: replayed N commands."
- **Closing the window while a save is pending:** the app asks the user to confirm.

## 6. Backup and recovery

- **Back up:** Settings → **Export progress backup** downloads a dated JSON file.
- **Restore:** Settings → **Import backup…** validates the file, shows a summary (date, XP, mastered count), and asks before replacing. The current progress goes to the backup slot.
- **Corrupted data:** at startup the app restores from backup automatically and says so. The damaged data is kept.

## 7. Locked or invalid navigation

- **Locked topic:** opening one by URL shows "🔒 … is locked" with links to the missing prerequisites.
- **Unknown links:** an unknown topic, activity or route shows a clear message with a way back to the map.
