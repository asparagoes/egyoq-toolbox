# Hangman Quiz — Your Words & Questions

A team-based hangman quiz for any subject, with an optional built-in theology bank.

## Custom text-file banks

On the opening screen, upload a UTF-8 `.txt` file, then press **Begin**. Each non-empty line is one entry:

```text
MITOCHONDRIA | Which organelles produce most of a cell's ATP?
WATER | What compound has the formula H2O? | Name its three common states. | Chemistry
TEAMWORK
```

Use `ANSWER | Question or clue | Optional bonus question | Optional category`. Plain words or phrases are also accepted with a generic clue. Blank lines and lines starting with `#` are ignored. Do not include column headings or use `|` inside a field. See [sample-bank.txt](sample-bank.txt).

Answers support A–Z, spaces, numbers and basic punctuation (80 characters maximum, at least one letter). Numbers and punctuation are visible automatically; only letters need guessing. Use up to 500 entries and a file under 1 MB. Invalid files show line-numbered errors and leave the selected bank intact.

Files are read locally in the current tab and are not uploaded or saved. Refreshing restores the theology default. **Settings → Change question bank** returns to setup and clears the game after confirmation. Reset keeps the selected bank. Custom banks use rounds of five entries, preserve file order, and end in a draw if scores are tied; they never use the theology tie-breaker. The default bank retains its existing tie-breaker.

Run parser and game-flow checks from the repository root:

```text
node --test tool/hangman/tests/*.test.cjs
```

## Background music

In **Settings**, choose a local audio file and press **Play Music**. The song loops in this tab. You can change the track, adjust the volume or pause playback. Refreshing clears the selection. The built-in sound effects work independently of music.

## 🎮 How to Play

### Game Flow
1. **Opening Screen** - Click "Begin" to start
2. **Tutorial** - 6-step instruction modal
3. **Roulette Selection** - Randomly picks starting team for Question 1
4. **20 Questions** - Split into 4 rounds:
   - Round 1: Biblical Foundation (5 questions)
   - Round 2: Early Church Thinkers (5 questions)
   - Round 3: Medieval Thinkers (5 questions)
   - Round 4: Christian View of the Person (5 questions)
5. **Team Alternation** - After Q1, teams alternate naturally
6. **Tie-Breaker** - If scores are tied, roulette spins again for final question
7. **Winner Announcement** - Final scores displayed

### Scoring
- **Correct Letter**: +1 point per team member
- **Solve Complete Word**: +5 points
- **Bonus Question**: +3 points (optional, game master decides)

### Lives System
- 6 hearts total
- Each wrong guess removes one heart
- Wrong guess switches turn to other team (within same question)
- Game ends when all hearts are lost or word is revealed

## 🎨 UI Features

### Centered Display
- Main elements are centered on screen with proper spacing
- Non-scrollable layout (no overflow)
- Works perfectly in fullscreen mode
- Responsive design for various screen sizes

### Components
- **Stats Bar**: Round, question number, category, lives, settings
- **Score Strip**: Team scores with turn indicators
- **Main Game Area**: Hangman illustration (left) + clue/word/keyboard (right)
- **Modals**: Help, Bonus, Tie-Breaker, Winner screens
- **Roulette Wheel**: Fixed pointer with rotating wheel

## 🎯 Button Guide

| Button | Function |
|--------|----------|
| **Start** | Begins game flow |
| **Next** | Moves to next question |
| **Reveal** | Shows answer (skips bonus) |
| **Bonus** | Opens bonus question modal |
| **Fullscreen** | Toggles fullscreen mode |
| **How to Play** | Shows tutorial |
| **Reset** | Restarts entire game |

## ⌨️ Keyboard Shortcuts

- **A-Z**: Guess letters
- **Enter**: Proceed to next question (after solved)
- **Escape**: Close all modals
- **Music slider**: Adjust background music volume
- **SFX slider**: Adjust sound effects volume

## 🔧 Customization

### Adding Questions
Edit `js/game.js` and add to the `questions` array:
```javascript
{
  round: 1,
  category: "Your Category",
  answer: "ANSWER TEXT",
  clue: "This is the clue for players.",
  bonus: "Deeper question about the answer."
}
```

### Changing Colors
Edit `css/styles.css` in the `:root` variables:
```css
:root {
  --blue: #3151ff;      /* Primary color */
  --pink: #E9468E;      /* Left team */
  --orange: #F28C28;    /* Right team */
  --yellow: #f2cf4f;    /* Bonus/highlight */
  /* ... more colors ... */
}
```

## 🎵 Audio Features

### Sound Effects
- **Correct Letter**: Double beep
- **Wrong Guess**: Low buzz
- **Reveal Answer**: Sine wave tone
- **Win**: 5-note celebratory chord
- **Roulette**: Ascending pattern

All generated using Web Audio API.

## 📱 Responsive Design

- **Desktop**: Full horizontal layout
- **Tablet**: Stack main sections
- **Mobile**: Single column, compressed buttons
- **Fullscreen**: Optimized for classroom projection

## 🛠️ Technical Stack

- **HTML5**: Semantic markup
- **CSS3**: Responsive design with flexbox/grid
- **JavaScript**: Vanilla ES6+ (no frameworks)
- **Web Audio API**: Sound generation
- **Canvas API**: Hangman figure drawing
- **Google Fonts**: Cause (cursive) + Special Elite (serif)

## 📄 License

This project is designed for educational purposes in a Christian classroom setting.

## Publishing

GitHub Pages publishes the entire Toolbox from `main`, including [Hangman](https://asparagoes.github.io/egyoq-toolbox/tool/hangman/). Keep the game in `tool/hangman/` so the shared script in `assets/js/` resolves. No separate deployment branch or background music file is needed.

The **Toolbox and Hangman tests** workflow runs with read-only repository access. Run `node --test` at the repository root to check the site and game locally.
