# Robot UI (`robot-control`)

Web-based control interface and telemetry dashboard for the [myRobotArm](https://github.com/metehanbucan/myRobotArm) robotic arm project, built with **React 19**, **Vite**, **Tailwind CSS v4**, and **Recharts**.

## Features

- Send waypoint motion sequences (`x`, `y`, `z`, gripper state) to the Python WebSocket backend (`ws://localhost:8765`)
- Real-time visualization of computed joint torques ($\tau_1, \tau_2, \tau_3$) over time using **Recharts**
- Live execution progress tracking during physical robot movement

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4
- **Charts:** Recharts
- **Icons:** Lucide React
- **Backend:** [myRobotArm](https://github.com/metehanbucan/myRobotArm) (Python WebSocket server)

## Getting Started

```bash
# Clone the repository
git clone https://github.com/metehanbucan/robot_ui.git
cd robot_ui

# Install dependencies
npm install

# Start the development server
npm run dev
```

Make sure the [myRobotArm](https://github.com/metehanbucan/myRobotArm) WebSocket server (`python server.py`) is running on `localhost:8765` to control the robot and receive telemetry data.

### Build for Production

```bash
npm run build
npm run preview
```
