import React, { useState } from 'react';
import './ChatAssistant.css';

function ChatAssistant({ currentProject, simulation }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hello! I\'m your CircuitSmith AI assistant. Ask me anything about your circuit design, simulation results, or component selection.'
    }
  ]);
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);

    // Generate a simple response based on context
    let response = '';

    if (input.toLowerCase().includes('blink') || input.toLowerCase().includes('led')) {
      response = 'The LED blinking behavior is controlled by the RC time constant in your circuit. For a 555 timer, the frequency is approximately 1.44 / ((R1 + 2*R2) * C1). You can adjust the resistor and capacitor values to change the blink rate.';
    } else if (input.toLowerCase().includes('voltage') || input.toLowerCase().includes('divider')) {
      response = 'A voltage divider splits the input voltage based on the ratio of resistances. The output voltage Vout = Vin * (R2 / (R1 + R2)). Make sure your load resistance is much higher than R2 to avoid affecting the division ratio.';
    } else if (input.toLowerCase().includes('component') || input.toLowerCase().includes('part')) {
      response = 'The components in your BOM are selected based on standard values and common footprints. For production, verify that the voltage and current ratings meet your requirements. Consider using 10% or better tolerance parts for critical applications.';
    } else if (input.toLowerCase().includes('simulation')) {
      response = simulation
        ? `Based on the simulation results: ${simulation.summary?.notes || 'The circuit is operating as expected.'} You can run different simulation profiles to test various operating conditions.`
        : 'Run a simulation first to see how your circuit behaves. I can help you interpret the results and suggest improvements.';
    } else if (currentProject) {
      response = 'Your circuit looks good! The schematic has been generated and you can now simulate it to verify the behavior. Check the BOM for component sourcing, and export the files when you\'re ready.';
    } else {
      response = 'I can help you with circuit design questions, explain simulation results, or assist with component selection. What would you like to know?';
    }

    const assistantMessage = { role: 'assistant', content: response };
    setMessages(prev => [...prev, assistantMessage]);
    setInput('');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const quickQuestions = [
    'Why is the LED not blinking?',
    'How do I change the frequency?',
    'What are the component tolerances?',
    'Explain the simulation results'
  ];

  return (
    <div className="chat-assistant">
      <h2>💬 AI Assistant</h2>

      <div className="messages-container">
        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.role}`}>
            <div className="message-content">{msg.content}</div>
          </div>
        ))}
      </div>

      <div className="quick-questions">
        {quickQuestions.map((question, index) => (
          <button
            key={index}
            className="quick-question-btn"
            onClick={() => {
              setInput(question);
              setTimeout(() => handleSend(), 100);
            }}
          >
            {question}
          </button>
        ))}
      </div>

      <div className="input-container">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Ask a question..."
          rows={3}
          className="chat-input"
        />
        <button onClick={handleSend} className="send-btn" disabled={!input.trim()}>
          Send
        </button>
      </div>
    </div>
  );
}

export default ChatAssistant;
