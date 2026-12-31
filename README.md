# International Business 3D — Business Tycoon

A 3D business strategy and property-trading board game built with **JavaScript and Three.js**. Compete against AI opponents or play locally with friends, acquire international properties, build business infrastructure, manage finances, and become the ultimate business tycoon.

## Overview

International Business 3D brings the classic property-trading board game experience into an interactive 3D environment. Players move around a 36-tile board, purchase properties, collect rent, develop buildings, manage loans, and make financial decisions while competing to become the last player standing.

The game combines 3D board rendering, animated dice and player movement, strategic AI opponents, and an interconnected economic system featuring cash, Visa credit, loans, mortgages, and changing market conditions.

## Features

### 1. Interactive 3D Board
- Fully rendered 3D board using Three.js.
- 36-tile board with dynamically arranged property locations.
- International properties featuring country flags and landmark-inspired artwork.
- 3D player pawns and animated dice.
- Central board display containing game-event and Fortune/Chance information.
- Camera controls for zooming and resetting the board view.
- Interactive board elements and animated player movement.

### 2. Multiple Game Modes
- **VS Computer:** Play against 1, 2, or 3 AI opponents.
- **VS Players:** Local pass-and-play mode for 2–4 players.
- Four player identities with individual colors and financial status.
- Turn-based gameplay and automatic turn progression.

### 3. International Property Trading
- Purchase properties representing countries and international business assets.
- Acquire utility properties such as Railways and Airways.
- Collect rent whenever opponents land on owned properties.
- Complete property color zones to receive a 2× rent bonus.
- Purchase properties using cash, Visa credit, or a combination of both.

### 4. Business Development
Develop owned properties to increase their rental value.

- Construct up to three Branch Office huts.
- Build a Red Tower hut.
- Purchase properties with buildings already included.
- Upgrade properties when landing on your own property.
- Manage building investments according to available funds and expected rental returns.

### 5. Central Reserve Banking System
A dedicated financial management system provides:

- Cash balance management.
- Visa credit management.
- Bank loans up to $12,000.
- Loan repayment.
- Visa credit refill.
- Property mortgages and unmortgages.
- Financial exposure monitoring.
- Automatic passport seizure when the exposure threshold is reached.

### 6. Dynamic Market System
The game includes two market conditions:

- **Bull Market:** Property rent increases by 25%.
- **Bear Market:** Property rent decreases by 25%.

Players can switch market conditions through the Central Reserve interface, affecting property income and financial strategy.

### 7. Fortune and Global Events
Special board tiles introduce financial rewards, penalties, and unexpected events.

**Fortune / Chance**
- National Lottery Prize
- Global Patent Award
- Global Franchise Collection
- Sovereign Jackpot
- Best Export Performance
- Stock Market Crash
- Transit Violation Fine
- Office Storm Damage
- Warehouse Fire Loss
- Regulatory Lockout
- Fleet Maintenance Fee

**Global Events / UNO**
- Networking Gala Bonus
- Innovation Contest
- Fiscal Tax Refund
- Corporate Anniversary
- Share Dividend Payout
- Mega Stock Sale
- Passport Seizure
- Regulatory Settlement
- Property Repair Expenses

Event outcomes are determined by the dice total and the game's odd/even event rules.

### 8. Detention and Passport Mechanics
- Players can be sent to Detention.
- Escape by rolling doubles, paying bail, or using the Passport escape option.
- Three consecutive doubles result in Detention.
- Passport seizure freezes a player's account.
- Reclaim a seized Passport by paying the required amount to the Central Reserve.

### 9. Financial Survival and Bankruptcy
When a player cannot afford a payment, the game provides financial recovery options:

- Take additional bank loans.
- Sell building upgrades at 50% of their cost.
- Mortgage eligible properties for 50% of their purchase price.
- Restructure assets to meet financial obligations.
- Declare bankruptcy when payment is no longer possible.

A bankrupt player's properties return to the Central Reserve. The final remaining active player wins the game.

### 10. Audio and Interface
- Synthesized sound effects using the Web Audio API.
- Sound effects toggle.
- Animated dice rolling and pawn movement.
- Player status dashboard.
- Interactive modal windows for purchases, payments, banking, and property management.
- Responsive layout for desktop and mobile screens.

## Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Game structure |
| CSS3 | Interface styling and responsive layout |
| JavaScript | Game logic and state management |
| Three.js | 3D rendering and scene management |
| OrbitControls | Camera interaction |
| Web Audio API | Sound effects |
| Firebase Hosting configuration | Web deployment setup |

## Gameplay

1. Select a game mode: VS Computer or VS Players.
2. Choose the number of players or AI opponents.
3. Start the match.
4. Roll two dice and move around the board.
5. Purchase available properties and develop your business assets.
6. Collect rent and manage your financial resources.
7. Use the Central Reserve to manage loans, Visa credit, and market conditions.
8. Survive financial challenges and eliminate competing players.
9. Become the last active player to claim the Supreme Tycoon victory.

## Controls

| Action | Control |
|---|---|
| Roll dice | Roll Dice button |
| Roll dice | Space key |
| Roll dice | Click the central 3D dice area |
| Zoom in | + button |
| Zoom out | − button |
| Reset camera | Reset button |
| Toggle sound | SFX button |
| Start a new match | New Game button |
| Rotate / inspect board | Mouse or touch camera interaction |

## Run Locally

**Requirements**
- A modern web browser.
- A local HTTP server.
- Internet access for the Three.js CDN scripts.

**Steps**

1. Clone the repository:

   ```bash
   git clone https://github.com/ishanmall/Bussiness-Tycoon.git
   ```

2. Open the project directory:

   ```bash
   cd Bussiness-Tycoon
   ```

3. Start a local HTTP server from the project root. For example:

   ```bash
   npx serve public
   ```

4. Open the local URL provided by the server in your browser.

## Project Structure

```text
Bussiness-Tycoon/
├── public/
│   ├── index.html
│   ├── game.js
│   └── style.css
├── dataconnect/
├── functions/
├── firebase.json
├── firestore.rules
├── firestore.indexes.json
└── .firebaserc
```

## Developer

**Ishan Mall**

Independent Software Developer

- GitHub: https://github.com/ishanmall
- Portfolio: https://portfolio-b1973.web.app/

---

*International Business 3D — Build your empire, manage your economy, and become the Supreme Tycoon.*
