# MindMate – Your Calm Companion Through Every Exam Season

## Overview
MindMate is an AI-powered mental wellness companion specifically designed for Indian students preparing for high-stakes competitive exams such as JEE, NEET, CUET, CAT, GATE, and UPSC. It provides a supportive and empathetic platform to help students manage stress, track their emotional well-being, and gain insights into their mental health patterns. The application aims to foster a sense of calm and focus during intense study periods, acting as a caring senior who understands the unique pressures of exam preparation.

## Features

### Daily Mood Check-ins
*   **Expressive Mood Logging**: Users can log their daily mood from a selection of five states (Calm, Anxious, Overwhelmed, Sad, Focused) using an intuitive interactive mood wheel.
*   **Stress Trigger Identification**: Eight common stress triggers can be selected to help users identify patterns in their emotional responses.
*   **Quick Notes**: A facility to add brief personal notes alongside mood and trigger selections for deeper reflection.

### AI-Powered Insights & Companionship
*   **Personalized Encouragement**: After each mood log, MindMate provides a single, warm, non-clinical, and personalized sentence of encouragement or a micro-tip, tailored to the user's current mood, triggers, and exam context.
*   **Journal Reflection**: The AI analyzes journal entries to offer empathetic acknowledgements, reflections on key emotions, and gentle, actionable suggestions.
*   **Weekly Emotional & Trigger Analysis**: MindMate provides a weekly summary, identifying dominant emotions, recurring stress triggers, and insightful patterns, along with a personalized tip for the coming week.
*   **AI Companion Chat**: A dedicated chat interface where students can interact with MindMate, receiving supportive and empathetic responses designed to mimic a caring senior who has experienced similar exam stress. The chat is context-aware, referencing the student's exam preparation.

### Reflective Journaling
*   **Private Journal**: A content-editable journaling interface styled like ruled paper, allowing students to freely express their thoughts and feelings.
*   **AI-Assisted Analysis**: Integrates with AI features to provide reflections and pattern identification based on journal entries.

### Guided Breathing Exercises
*   **Stress Reduction Techniques**: Offers guided breathing sessions with three distinct techniques: Box Breathing, 4-7-8 Breathing, and Deep Calm.
*   **Customizable Sessions**: Users can choose session durations of 1, 3, or 5 minutes.
*   **Visual & Audio Guidance**: Provides full-screen animated guidance with inhale/hold/exhale timing to facilitate effective practice.

### Progress Tracking & Visualization
*   **Mood Trend Analysis**: Visualizes a 7-day mood trend to help users understand their emotional fluctuations.
*   **Trigger Frequency**: Displays a 30-day frequency count of identified stress triggers.
*   **Wellness Streaks**: Tracks daily mood check-in streaks and breathing exercise streaks.
*   **Weekly Overview**: An AI-generated summary card highlighting the strongest day, main stressor, and a personalized weekly tip.

### Micro-Wins Logging
*   **Celebrate Small Victories**: A feature to log and celebrate small achievements or 
micro-wins, reinforcing positive habits and boosting morale.

## Technology Stack

*   **Frontend**: React.js, Vite
*   **Styling**: Tailwind CSS
*   **Charting**: Recharts
*   **AI Integration**: OpenAI API (gpt-4o-mini)
*   **State Management & Persistence**: React Context API, Local Storage

## Installation and Setup

To run MindMate locally, follow these steps:

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/pa526/-mind-stresser.git
    cd -mind-stresser
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Environment Variables**: Create a `.env` file in the root directory and add your OpenAI API key:
    ```
    VITE_OPENAI_API_KEY=your_openai_api_key_here
    ```

4.  **Run the development server**:
    ```bash
    npm run dev
    ```

    The application will be accessible at `http://localhost:5173` (or another port if 5173 is in use).

## Project Structure

```
-mind-stresser/
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── App.css
│   ├── App.jsx
│   ├── assets/
│   │   ├── hero.png
│   │   ├── react.svg
│   │   └── vite.svg
│   ├── components/
│   │   ├── AICompanion/
│   │   │   └── index.jsx
│   │   ├── BreathingExercise/
│   │   │   └── index.jsx
│   │   ├── Dashboard/
│   │   │   └── index.jsx
│   │   ├── Header.jsx
│   │   ├── Insights/
│   │   │   └── index.jsx
│   │   ├── Journal/
│   │   │   └── index.jsx
│   │   ├── MoodCheck/
│   │   │   └── index.jsx
│   │   ├── Navigation.jsx
│   │   └── Onboarding.jsx
│   ├── context/
│   │   └── WellnessContext.jsx
│   ├── hooks/
│   │   ├── useAIChat.js
│   │   ├── useAIRequest.js
│   │   ├── useLocalStorage.js
│   │   └── useMoodHistory.js
│   ├── services/
│   │   └── claudeService.js
│   ├── index.css
│   └── main.jsx
├── .eslintrc.cjs
├── index.html
├── package-lock.json
├── package.json
├── postcss.config.js
├── tailwind.config.js
└── vite.config.js
```

## Contributing

Contributions are welcome! Please feel free to fork the repository, create a new branch, and submit a pull request with your improvements. For major changes, please open an issue first to discuss what you would like to change.

## License

This project is licensed under the MIT License. See the `LICENSE` file for details. (Note: A `LICENSE` file is not currently present in the repository, but it is good practice to include one.)

## Contact

For any questions or feedback, please open an issue on the GitHub repository.
