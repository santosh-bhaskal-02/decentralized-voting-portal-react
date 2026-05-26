# Decentralized Voting Portal (React Frontend)

The client-side dashboard for the Blockchain-Based Online Voting System, built using React, TypeScript, and Vite. It provides an intuitive, real-time user interface for voter registration, ballot submission, candidate profiles, and live-updating election result analytics.

---

## 🚀 Features

- **Voter Registration & Verification**: Connects with backend endpoints to register users and cross-verify with Aadhaar cards.
- **Constituency-based Ballots**: Displays custom candidate lists based on the registered voter's constituency.
- **Smart Contract Interactivity**: Communicates directly with deployed Ethereum smart contracts via `ethers` for on-chain ballot casting.
- **Real-Time Dashboards**: Receives live WebSocket alerts and election result changes using `socket.io-client`.
- **Elegant Modern UI**: Styled with TailwindCSS, Lucide icons, and Radix UI components, with complete support for dark mode.

---

## 🛠️ Tech Stack & Key Libraries

- **Build Tool & Framework**: Vite + React 19 (TypeScript)
- **State Management**: Redux Toolkit & React-Redux
- **Data Fetching**: TanStack React Query & Axios
- **Web3 Integration**: Ethers.js (v6)
- **Real-Time Client**: Socket.io-client
- **UI Components**: Radix UI (Dialog, Popover, Label, Alert Dialog)
- **Styling**: TailwindCSS (v4) & Vanilla CSS
- **Notifications**: Sonner toast alerts

---

## ⚙️ Configuration & Environment Variables

Create a `.env` file in the root directory to define the backend API URL:

```env
VITE_API_URL=http://localhost:5249/api
```

---

## 🏃 Run Locally

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
```bash
npm run dev
```
By default, the Vite client will start on `http://localhost:5173`.

### 3. Build for Production
```bash
npm run build
npm run preview
```
