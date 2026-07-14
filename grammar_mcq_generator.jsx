import React, { useState } from 'react';
import { RotateCcw, ChevronRight, BookOpen, Target, ChevronLeft } from 'lucide-react';

export default function GrammarMCQGenerator() {
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(false);
  const [difficulty, setDifficulty] = useState('medium');
  const [numQuestions, setNumQuestions] = useState(5);
  const [testStarted, setTestStarted] = useState(false);
  const [showTopicSelection, setShowTopicSelection] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState('mixed');
  const [customTopic, setCustomTopic] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);

  const topics = [
    { id: 'mixed', name: 'Mixed Topics', icon: '🎯' },
    { id: 'tenses', name: 'Tenses & Verb Forms', icon: '⏰' },
    { id: 'articles', name: 'Articles (A, An, The)', icon: '📝' },
    { id: 'pronouns', name: 'Pronouns & References', icon: '👤' },
    { id: 'subject_verb', name: 'Subject-Verb Agreement', icon: '🔗' },
    { id: 'prepositions', name: 'Prepositions', icon: '📍' },
    { id: 'conditional', name: 'Conditionals', icon: '❓' },
    { id: 'modals', name: 'Modals & Auxiliaries', icon: '⚙️' },
    { id: 'passive', name: 'Passive Voice', icon: '🔄' },
    { id: 'gerunds', name: 'Gerunds & Infinitives', icon: '🚀' },
    { id: 'adjectives', name: 'Adjectives & Adverbs', icon: '✨' },
    { id: 'clauses', name: 'Clauses & Conjunctions', icon: '🔀' },
  ];

  const generateQuestions = async () => {
    if (showCustomInput && !customTopic.trim()) {
      alert('Please enter a custom topic or select a predefined topic');
      return;
    }

    setLoading(true);
    try {
      let topicName = '';
      let topicPrompt = '';

      if (selectedTopic === 'custom') {
        topicName = customTopic;
        topicPrompt = `Focus ONLY on the following grammar topic: "${customTopic}". All questions must be specifically about this topic. Make the questions relevant and educational.`;
      } else {
        topicName = topics.find(t => t.id === selectedTopic)?.name || 'Mixed Topics';
        topicPrompt = selectedTopic === 'mixed' 
          ? 'Make questions varied across different grammar topics.'
          : `Focus ONLY on the topic: ${topicName}. All questions must be about this topic.`;
      }

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          messages: [
            {
              role: "user",
              content: `Generate exactly ${numQuestions} English grammar multiple choice questions with ${difficulty} difficulty. ${topicPrompt} Return ONLY a valid JSON array with no additional text. Each question object must have:
- "id": unique number
- "question": the question text
- "options": array of 4 options (A, B, C, D)
- "correctAnswer": correct option letter
- "explanation": brief explanation of the correct answer
- "topic": grammar topic

Format example:
[{"id": 1, "question": "...", "options": ["...", "...", "...", "..."], "correctAnswer": "A", "explanation": "...", "topic": "..."}]`
            }
          ]
        })
      });

      const data = await response.json();
      const textContent = data.content[0].text;
      const cleanedText = textContent.replace(/```json|```/g, '').trim();
      const parsedQuestions = JSON.parse(cleanedText);
      setQuestions(parsedQuestions);
      setTestStarted(true);
      setCurrentIndex(0);
      setSelectedAnswers({});
      setShowResults(false);
      setShowTopicSelection(false);
    } catch (error) {
      console.error('Error generating questions:', error);
      alert('Failed to generate questions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAnswer = (questionId, answer) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [questionId]: answer
    });
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleSubmitTest = () => {
    setShowResults(true);
  };

  const calculateScore = () => {
    let correct = 0;
    questions.forEach(q => {
      if (selectedAnswers[q.id] === q.correctAnswer) {
        correct++;
      }
    });
    return {
      correct,
      total: questions.length,
      percentage: Math.round((correct / questions.length) * 100)
    };
  };

  const resetTest = () => {
    setTestStarted(false);
    setQuestions([]);
    setCurrentIndex(0);
    setSelectedAnswers({});
    setShowResults(false);
    setShowTopicSelection(false);
    setSelectedTopic('mixed');
    setCustomTopic('');
    setShowCustomInput(false);
  };

  if (!testStarted && !showTopicSelection) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-6">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-16 mt-12">
            <div className="flex items-center justify-center gap-3 mb-4">
              <BookOpen size={40} className="text-blue-400" />
              <h1 className="text-5xl font-bold">Grammar MCQ Generator</h1>
            </div>
            <p className="text-gray-400 text-lg">Test and improve your English grammar skills with AI-generated questions</p>
          </div>

          {/* Configuration Card */}
          <div className="bg-slate-800/50 backdrop-blur border border-slate-700/50 rounded-xl p-8 mb-8">
            <div className="grid md:grid-cols-2 gap-8">
              {/* Difficulty Selection */}
              <div>
                <label className="block text-sm font-semibold text-blue-300 mb-4">
                  <Target size={18} className="inline mr-2" />
                  Select Difficulty
                </label>
                <div className="space-y-3">
                  {['beginner', 'medium', 'advanced'].map(level => (
                    <button
                      key={level}
                      onClick={() => setDifficulty(level)}
                      className={`w-full py-3 px-4 rounded-lg font-medium transition-all ${
                        difficulty === level
                          ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                          : 'bg-slate-700/50 text-gray-300 hover:bg-slate-700'
                      }`}
                    >
                      {level.charAt(0).toUpperCase() + level.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Number of Questions */}
              <div>
                <label className="block text-sm font-semibold text-blue-300 mb-4">
                  Number of Questions
                </label>
                <div className="space-y-3">
                  {[5, 10, 15].map(num => (
                    <button
                      key={num}
                      onClick={() => setNumQuestions(num)}
                      className={`w-full py-3 px-4 rounded-lg font-medium transition-all ${
                        numQuestions === num
                          ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                          : 'bg-slate-700/50 text-gray-300 hover:bg-slate-700'
                      }`}
                    >
                      {num} Questions
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Start Button */}
            <button
              onClick={() => setShowTopicSelection(true)}
              className="w-full mt-8 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold py-4 px-6 rounded-lg transition-all shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2"
            >
              Choose Topic
              <ChevronRight size={20} />
            </button>
          </div>

          {/* Info Cards */}
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { title: 'AI-Powered', desc: 'Generate unlimited unique questions' },
              { title: 'Instant Feedback', desc: 'Get explanations for every answer' },
              { title: 'Track Progress', desc: 'See your score and statistics' }
            ].map((item, i) => (
              <div key={i} className="bg-slate-800/30 border border-slate-700/30 rounded-lg p-4 text-center">
                <h3 className="font-semibold text-blue-300 mb-1">{item.title}</h3>
                <p className="text-sm text-gray-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (showTopicSelection) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-6">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-12">
            <button
              onClick={() => setShowTopicSelection(false)}
              className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
            >
              <ChevronLeft size={20} />
              Back
            </button>
            <h1 className="text-4xl font-bold mb-2">Select Grammar Topic</h1>
            <p className="text-gray-400">Choose a specific topic or mix them all</p>
          </div>

          {/* Topics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {topics.map(topic => (
              <button
                key={topic.id}
                onClick={() => {
                  setSelectedTopic(topic.id);
                  setShowCustomInput(false);
                }}
                className={`p-6 rounded-xl border-2 transition-all text-left ${
                  selectedTopic === topic.id && !showCustomInput
                    ? 'bg-blue-600/30 border-blue-500 shadow-lg shadow-blue-500/30'
                    : 'bg-slate-800/50 border-slate-700/50 hover:border-slate-600'
                }`}
              >
                <div className="text-3xl mb-3">{topic.icon}</div>
                <h3 className={`font-semibold text-lg ${
                  selectedTopic === topic.id && !showCustomInput ? 'text-blue-300' : 'text-white'
                }`}>
                  {topic.name}
                </h3>
              </button>
            ))}

            {/* Custom Topic Button */}
            <button
              onClick={() => {
                setShowCustomInput(!showCustomInput);
                setSelectedTopic('custom');
              }}
              className={`p-6 rounded-xl border-2 transition-all text-left ${
                showCustomInput
                  ? 'bg-purple-600/30 border-purple-500 shadow-lg shadow-purple-500/30'
                  : 'bg-slate-800/50 border-slate-700/50 hover:border-slate-600'
              }`}
            >
              <div className="text-3xl mb-3">✍️</div>
              <h3 className={`font-semibold text-lg ${
                showCustomInput ? 'text-purple-300' : 'text-white'
              }`}>
                Custom Topic
              </h3>
              <p className="text-xs text-gray-400 mt-1">Write your own</p>
            </button>
          </div>

          {/* Custom Topic Input */}
          {showCustomInput && (
            <div className="bg-purple-900/20 border-2 border-purple-500/50 rounded-xl p-6 mb-8">
              <label className="block text-sm font-semibold text-purple-300 mb-3">
                📝 Enter Your Grammar Topic
              </label>
              <input
                type="text"
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                placeholder="e.g., 'Sentence fragments', 'Comma splices', 'Word order', 'Compound nouns'..."
                className="w-full bg-slate-700/50 border border-purple-500/30 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/30 transition-all"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    generateQuestions();
                  }
                }}
              />
              <p className="text-xs text-gray-400 mt-2">
                💡 Tip: Be specific! Examples: "Run-on sentences", "Word order in English", "Phrasal verbs", "Double negatives"
              </p>
            </div>
          )}

          {/* Selection Summary */}
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6 mb-8">
            <h3 className="text-lg font-semibold mb-4">Test Configuration</h3>
            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <div className={`p-4 rounded-lg ${showCustomInput ? 'bg-purple-900/30' : 'bg-slate-700/30'}`}>
                <p className="text-sm text-gray-400 mb-1">Topic</p>
                <p className={`font-semibold ${showCustomInput ? 'text-purple-300' : 'text-white'}`}>
                  {showCustomInput ? customTopic || 'Enter topic...' : topics.find(t => t.id === selectedTopic)?.name}
                </p>
              </div>
              <div className="bg-slate-700/30 p-4 rounded-lg">
                <p className="text-sm text-gray-400 mb-1">Difficulty</p>
                <p className="text-white font-semibold capitalize">{difficulty}</p>
              </div>
              <div className="bg-slate-700/30 p-4 rounded-lg">
                <p className="text-sm text-gray-400 mb-1">Questions</p>
                <p className="text-white font-semibold">{numQuestions} Questions</p>
              </div>
            </div>

            {/* Start Button */}
            <button
              onClick={generateQuestions}
              disabled={loading}
              className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-gray-600 disabled:to-gray-700 text-white font-bold py-4 px-6 rounded-lg transition-all shadow-lg shadow-green-500/30 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                  Generating Questions...
                </>
              ) : (
                <>
                  Start Test
                  <ChevronRight size={20} />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (showResults) {
    const { correct, total, percentage } = calculateScore();
    const currentQuestion = questions[currentIndex];
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-6">
        <div className="max-w-4xl mx-auto">
          {/* Score Summary */}
          <div className="text-center mb-12">
            <div className="inline-block bg-slate-800/50 border border-slate-700/50 rounded-2xl p-12 mb-8">
              <p className="text-gray-400 text-sm mb-2">YOUR SCORE</p>
              <div className="text-7xl font-bold mb-4">
                <span className="text-blue-400">{percentage}</span>
                <span className="text-gray-500 text-5xl">%</span>
              </div>
              <p className="text-2xl text-gray-300">{correct} out of {total} correct</p>
            </div>

            {/* Performance Message */}
            <div className="text-lg mb-8">
              {percentage >= 80 && <p className="text-green-400">Excellent! Keep up the great work!</p>}
              {percentage >= 60 && percentage < 80 && <p className="text-blue-400">Good job! Review areas for improvement.</p>}
              {percentage >= 40 && percentage < 60 && <p className="text-yellow-400">Getting there! Practice more topics.</p>}
              {percentage < 40 && <p className="text-orange-400">Keep learning! Review grammar basics.</p>}
            </div>
          </div>

          {/* Review Answers */}
          <div className="bg-slate-800/50 backdrop-blur border border-slate-700/50 rounded-xl p-8 mb-8">
            <h2 className="text-2xl font-bold mb-6">Review Your Answers</h2>
            <div className="space-y-6">
              {questions.map((q, idx) => {
                const userAnswer = selectedAnswers[q.id];
                const isCorrect = userAnswer === q.correctAnswer;
                return (
                  <div key={q.id} className={`p-6 rounded-lg border ${
                    isCorrect
                      ? 'bg-green-900/20 border-green-700/50'
                      : 'bg-red-900/20 border-red-700/50'
                  }`}>
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="text-sm text-gray-400 mb-1">Question {idx + 1}</p>
                        <p className="text-blue-300 text-sm font-medium">{q.topic}</p>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        isCorrect ? 'bg-green-500/30 text-green-300' : 'bg-red-500/30 text-red-300'
                      }`}>
                        {isCorrect ? '✓ Correct' : '✗ Wrong'}
                      </div>
                    </div>
                    <p className="text-white mb-4 font-medium">{q.question}</p>
                    <div className="space-y-2 mb-4">
                      {q.options.map((opt, i) => {
                        const letter = String.fromCharCode(65 + i);
                        const isUserSelect = userAnswer === letter;
                        const isCorrectOpt = q.correctAnswer === letter;
                        return (
                          <div key={i} className={`p-3 rounded border ${
                            isCorrectOpt
                              ? 'bg-green-500/20 border-green-500'
                              : isUserSelect && !isCorrect
                              ? 'bg-red-500/20 border-red-500'
                              : 'bg-slate-700/30 border-slate-600/30'
                          }`}>
                            <span className={`font-semibold ${
                              isCorrectOpt ? 'text-green-300' : isUserSelect && !isCorrect ? 'text-red-300' : 'text-gray-400'
                            }`}>
                              {letter}.
                            </span>
                            <span className="ml-2 text-gray-300">{opt}</span>
                          </div>
                        );
                      })}
                    </div>
                    <div className="bg-slate-900/50 border-l-4 border-blue-500 p-4 rounded">
                      <p className="text-sm text-gray-400 mb-1">Explanation</p>
                      <p className="text-white">{q.explanation}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 justify-center">
            <button
              onClick={resetTest}
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold py-3 px-8 rounded-lg transition-all shadow-lg shadow-blue-500/30 flex items-center gap-2"
            >
              <RotateCcw size={20} />
              Take Another Test
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-6">
      <div className="max-w-3xl mx-auto">
        {/* Header with Progress */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-3xl font-bold">Grammar Test</h1>
              <p className="text-gray-400 text-sm mt-1">Question {currentIndex + 1} of {questions.length}</p>
            </div>
            <button
              onClick={resetTest}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <RotateCcw size={24} />
            </button>
          </div>
          
          {/* Progress Bar */}
          <div className="w-full bg-slate-700/30 rounded-full h-2 overflow-hidden border border-slate-600/30">
            <div
              className="bg-gradient-to-r from-blue-500 to-blue-600 h-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-slate-800/50 backdrop-blur border border-slate-700/50 rounded-xl p-8 mb-8">
          <div className="mb-6">
            <span className="inline-block bg-blue-500/30 text-blue-300 text-xs font-semibold px-3 py-1 rounded-full mb-4">
              {currentQuestion.topic}
            </span>
            <h2 className="text-2xl font-bold leading-relaxed">{currentQuestion.question}</h2>
          </div>

          {/* Options */}
          <div className="space-y-3 mb-8">
            {currentQuestion.options.map((option, idx) => {
              const letter = String.fromCharCode(65 + idx);
              const isSelected = selectedAnswers[currentQuestion.id] === letter;
              
              return (
                <button
                  key={idx}
                  onClick={() => handleSelectAnswer(currentQuestion.id, letter)}
                  className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                    isSelected
                      ? 'bg-blue-600/30 border-blue-500 text-white'
                      : 'bg-slate-700/30 border-slate-600/30 text-gray-300 hover:border-slate-500'
                  }`}
                >
                  <span className="font-bold text-blue-400 mr-3">{letter}.</span>
                  <span>{option}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex gap-4 justify-between">
          <button
            onClick={handlePrevious}
            disabled={currentIndex === 0}
            className="px-6 py-3 bg-slate-700/50 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-all"
          >
            ← Previous
          </button>

          {currentIndex === questions.length - 1 ? (
            <button
              onClick={handleSubmitTest}
              className="px-8 py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-lg font-bold transition-all shadow-lg shadow-green-500/30 flex items-center gap-2"
            >
              Submit Test
              <ChevronRight size={20} />
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg font-bold transition-all shadow-lg shadow-blue-500/30 flex items-center gap-2"
            >
              Next
              <ChevronRight size={20} />
            </button>
          )}
        </div>

        {/* Answer Summary at Bottom */}
        <div className="mt-8 pt-6 border-t border-slate-700/30">
          <p className="text-sm text-gray-400 mb-3">Progress: {Object.keys(selectedAnswers).length}/{questions.length} answered</p>
          <div className="flex flex-wrap gap-2">
            {questions.map((q, idx) => {
              const isAnswered = selectedAnswers[q.id];
              return (
                <button
                  key={q.id}
                  onClick={() => setCurrentIndex(idx)}
                  className={`w-10 h-10 rounded-lg font-semibold transition-all ${
                    currentIndex === idx
                      ? 'bg-blue-600 shadow-lg shadow-blue-500/50 scale-110'
                      : isAnswered
                      ? 'bg-green-500/30 border border-green-500/50 text-green-300'
                      : 'bg-slate-700/50 text-gray-400 hover:bg-slate-700'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
