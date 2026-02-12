# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a **Baseball Rules Teaching Game** - an interactive web application that teaches baseball rules through visual scenarios on an SVG baseball field.

## Technology Stack

- **Frontend**: Pure HTML/CSS/JavaScript (no frameworks)
- **Graphics**: SVG for baseball field rendering
- **Architecture**: Single-page application with modular design
- **State Management**: Observer pattern implementation

## Development Commands

This is a static web application. No build process required.

- **Run locally**: Open `index.html` in a web browser
- **Test**: Open `index.html` and manually test all scenarios

## Project Structure

```
/
├── index.html                 # Main HTML file and entry point
├── css/
│   ├── main.css              # Base styles and layout
│   ├── field.css             # Baseball field SVG styles
│   └── responsive.css        # Responsive design for mobile
├── js/
│   ├── app.js                # Main application controller
│   ├── state-manager.js      # State management system (Observer pattern)
│   ├── field-renderer.js     # SVG baseball field renderer
│   ├── scenario-manager.js   # Scenario loading and management
│   └── ui-controller.js      # UI interaction controller
├── data/
│   ├── scenarios.json        # Game scenario data (5 scenarios)
│   └── field-config.json     # SVG field configuration
└── CLAUDE.md                 # This file
```

## Code Architecture

### Core Modules

1. **state-manager.js**: Observer pattern implementation providing single source of truth
   - Manages game state (current scenario, score, progress, answers)
   - Provides `getState()`, `setState()`, `subscribe()` APIs
   - Notifies all subscribers on state changes

2. **field-renderer.js**: SVG baseball field renderer
   - Creates and updates SVG elements
   - Renders runners, defense positions, and ball location
   - Manages 9 layers (background, outfield, infield, bases, lines, defense, runners, ball, labels)

3. **scenario-manager.js**: Scenario data management
   - Loads scenarios from JSON
   - Provides query and filtering functions
   - Validates scenario data integrity

4. **ui-controller.js**: User interface controller
   - Displays scenarios, questions, and choices
   - Handles user interactions
   - Shows feedback and rule explanations
   - Updates progress and score displays

5. **app.js**: Main application controller
   - Coordinates all modules
   - Manages game flow
   - Handles state change subscriptions

### Data Flow

1. User clicks "Start" → StateManager updates gameStatus → App shows game screen
2. App loads scenario → UI displays question → FieldRenderer updates field
3. User selects answer → StateManager validates → UI shows feedback + explanation
4. User clicks "Next" → StateManager advances → Process repeats
5. All scenarios complete → StateManager sets status to 'completed' → App shows completion screen

## Scenario Data Format

Each scenario in `data/scenarios.json` includes:
- **Basic info**: id, level (beginner/intermediate/advanced), title, description
- **Field state**: outs, inning, runners positions, defense positions, ball location
- **Question**: Question text and 4 choices (with correct answer and feedback)
- **Rule explanation**: Title, detailed content, official MLB rule reference, tags

## Adding New Scenarios

To add new scenarios, edit `data/scenarios.json`:

```json
{
  "id": 6,
  "level": "beginner",
  "title": "Your Scenario Title",
  "description": "Scenario description",
  "fieldState": {
    "outs": 0,
    "inning": "上半局",
    "runners": { "first": { "team": "away", "canTag": false } },
    "defense": ["pitcher", "catcher"],
    "ballLocation": { "position": "infield", "type": "groundBall" }
  },
  "question": "Your question?",
  "choices": [
    {
      "id": "a",
      "text": "Choice A",
      "correct": true,
      "feedback": "Feedback text"
    }
  ],
  "ruleExplanation": {
    "title": "Rule Title",
    "content": "Detailed explanation...",
    "officialRule": "MLB Rule X.XX",
    "tags": ["tag1", "tag2"]
  }
}
```

## Key Features

- **Educational**: Every answer includes detailed feedback and official rule explanations
- **Visual**: Interactive SVG baseball field shows game state
- **Progressive**: 5 scenarios covering different difficulty levels
- **Responsive**: Mobile-friendly design with touch optimization
- **Modular**: Easy to extend with new scenarios or features

## Browser Compatibility

Works in all modern browsers that support:
- ES6 JavaScript
- SVG 1.1
- CSS Grid and Flexbox
- Fetch API

## Notes for Developers

- All JavaScript modules use singleton patterns exposed to `window` object
- State changes trigger UI updates through observer subscriptions
- SVG field uses viewBox for responsive scaling
- No external dependencies - pure vanilla JavaScript