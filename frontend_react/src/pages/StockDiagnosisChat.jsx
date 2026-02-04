import React, { useState, useRef, useEffect } from 'react';
import apiService from '../services/apiService';

const StockDiagnosisChat = () => {
  const [messages, setMessages] = useState([
    {
      id: 0,
      type: 'assistant',
      content: '👋 Welcome to the Stock AI Diagnosis Assistant! Please enter your question and I will provide analysis based on data in the vector database.',
      sources: []
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [symbol, setSymbol] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = {
      id: messages.length,
      type: 'user',
      content: input
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await apiService.stockDiagnosis(input, 5);

      const assistantMessage = {
        id: messages.length + 1,
        type: 'assistant',
        content: response.data.answer,
        sources: response.data.sources || []
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      const errorMessage = {
        id: messages.length + 1,
        type: 'assistant',
        content: `Error: ${error.message}`,
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="w-full bg-gray-950 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 pt-24 pb-8">
        <h1 className="text-4xl font-bold text-white mb-8">Stock AI Diagnosis Assistant</h1>

        <div className="bg-gray-900 rounded-lg shadow-md border-t-4 border-yellow-400 overflow-hidden h-[600px] flex flex-col">
        {/* Message Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.length === 0 ? (
              <div className="flex items-center justify-center h-full text-gray-400">
                <p>Start a conversation...</p>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      msg.type === 'user'
                        ? 'bg-yellow-500 text-gray-950'
                        : msg.isError
                        ? 'bg-red-900 text-red-200'
                        : 'bg-gray-800 text-white'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>

                    {/* Data Sources */}
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-700">
                        <p className="text-xs font-semibold mb-2 opacity-75">📚 Reference Materials:</p>
                        <div className="space-y-1">
                          {msg.sources.map((source, idx) => (
                            <div
                              key={idx}
                              className="text-xs opacity-75 bg-black bg-opacity-30 p-2 rounded"
                            >
                              <p className="truncate">{source.text.substring(0, 100)}</p>
                              <p className="text-xs opacity-50">Relevance: {(source.score * 100).toFixed(1)}%</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="border-t border-gray-700 p-4 bg-gray-800">
            <div className="flex gap-2">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Enter your question... (Shift+Enter for new line, Enter to send)"
                disabled={loading}
                className="flex-1 px-4 py-2 border border-gray-700 rounded-lg bg-gray-900 text-white resize-none focus:ring-2 focus:ring-yellow-400 disabled:opacity-50"
                rows="2"
              />
              <button
                onClick={handleSendMessage}
                disabled={loading || !input.trim()}
                className="px-6 py-2 bg-yellow-500 text-gray-950 font-bold rounded-lg hover:bg-yellow-400 disabled:opacity-50 h-fit"
              >
                {loading ? 'Analyzing...' : 'Send'}
              </button>
            </div>
          </div>
        </div>

        {/* Usage Tips */}
        <div className="mt-8 bg-gray-900 rounded-lg shadow-md p-6 border-t-4 border-yellow-400">
          <h2 className="text-xl font-bold text-white mb-4">💡 Usage Tips</h2>
          <ul className="space-y-2 text-gray-300 text-sm">
            <li>• You can ask questions about company financials, valuation, growth prospects, etc.</li>
            <li>• AI will retrieve relevant information from the vector database and provide professional analysis</li>
            <li>• Each answer shows reference materials and relevance scores</li>
            <li>• Supports multi-turn conversation, you can continue to ask follow-up questions</li>
          </ul>
        </div>

        {/* Recommended Questions */}
        <div className="mt-8 bg-gray-900 rounded-lg shadow-md p-6 border-t-4 border-yellow-400">
          <h2 className="text-xl font-bold text-white mb-4">🎯 Recommended Questions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              'What is the financial condition of this company?',
              'Does it have strong profitability?',
              'Is the debt level healthy?',
              'Is the cash flow sufficient?',
              'How does it compare to industry average?',
              'Do you think this is a good investment opportunity?'
            ].map((question, idx) => (
              <button
                key={idx}
                onClick={() => setInput(question)}
                className="p-3 bg-gray-800 border border-gray-700 rounded-lg text-left text-gray-300 hover:border-yellow-400 hover:bg-gray-700 transition"
              >
                {question}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StockDiagnosisChat;
