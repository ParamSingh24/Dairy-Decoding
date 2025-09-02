import { useState } from 'react';
import { puzzles } from '../utils/puzzleData';

const AdminPanel = ({ onClose }) => {
  const [selectedPuzzle, setSelectedPuzzle] = useState(null);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl p-6 max-w-6xl w-full max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold text-gray-800">🔧 Admin Panel - All Puzzles</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
          >
            ×
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-6 overflow-y-auto max-h-[70vh]">
          {/* Puzzle List */}
          <div className="space-y-4">
            <h3 className="text-xl font-semibold text-gray-700 mb-4">Select a Puzzle to Preview:</h3>
            {puzzles.map((puzzle) => (
              <div
                key={puzzle.id}
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  selectedPuzzle?.id === puzzle.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
                onClick={() => setSelectedPuzzle(puzzle)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-gray-800">
                      Puzzle {puzzle.id}: {puzzle.title}
                    </h4>
                    <p className="text-sm text-gray-600">
                      Answer: <span className="font-mono bg-gray-200 px-2 py-1 rounded">{puzzle.answer}</span>
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Difficulty: {puzzle.difficulty}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    puzzle.difficulty === 'Easy' ? 'bg-green-100 text-green-800' :
                    puzzle.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {puzzle.difficulty}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Puzzle Preview */}
          <div className="bg-gray-50 rounded-lg p-6">
            {selectedPuzzle ? (
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-gray-700">
                  Preview: {selectedPuzzle.title}
                </h3>
                
                <div className="bg-white rounded-lg p-4 shadow-sm">
                  <img
                    src={selectedPuzzle.imageUrl}
                    alt={`Puzzle ${selectedPuzzle.id}`}
                    className="w-full max-w-md mx-auto rounded-lg shadow-md"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/400x300/6B7280/FFFFFF?text=Image+Not+Found';
                    }}
                  />
                </div>

                <div className="space-y-3">
                  <div className="bg-white rounded-lg p-3">
                    <p className="text-sm font-medium text-gray-700">Answer:</p>
                    <p className="font-mono text-lg bg-green-100 text-green-800 px-3 py-2 rounded mt-1">
                      {selectedPuzzle.answer}
                    </p>
                  </div>

                  <div className="bg-white rounded-lg p-3">
                    <p className="text-sm font-medium text-gray-700">Hint:</p>
                    <p className="text-gray-600 mt-1">
                      {selectedPuzzle.hint}
                    </p>
                  </div>

                  <div className="bg-white rounded-lg p-3">
                    <p className="text-sm font-medium text-gray-700">Difficulty:</p>
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium mt-1 ${
                      selectedPuzzle.difficulty === 'Easy' ? 'bg-green-100 text-green-800' :
                      selectedPuzzle.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {selectedPuzzle.difficulty}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🧩</div>
                <p className="text-gray-500 text-lg">Select a puzzle from the left to preview</p>
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 text-center">
          <button
            onClick={onClose}
            className="bg-gray-600 hover:bg-gray-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
          >
            Close Admin Panel
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;