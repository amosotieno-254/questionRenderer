import { useState } from 'react';
import QuestionRenderer, { sampleQuestions } from './components/QuestionRenderer';
import './App.css';

function App() {
  const [submitted, setSubmitted] = useState(null);

  const handleSubmit = (answers) => {
    console.log('Form submitted:', answers);
    setSubmitted(answers);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Question Renderer Demo</h1>
        <p className="app-description">
          A reusable form renderer supporting multiple question types
        </p>
      </header>
      <main className="app-main">
        {!submitted ? (
          <QuestionRenderer
            questions={sampleQuestions}
            onSubmit={handleSubmit}
          />
        ) : (
          <div className="submission-success">
            <h2>Form Submitted Successfully!</h2>
            <div className="submitted-data">
              <h3>Submitted Answers:</h3>
              <pre>{JSON.stringify(submitted, null, 2)}</pre>
            </div>
            <button onClick={() => setSubmitted(null)} className="reset-button">
              Fill Form Again
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;