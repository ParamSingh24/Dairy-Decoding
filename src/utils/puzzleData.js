// Mock puzzle data for the Diary Decoding Competition
export const puzzles = [
  {
    id: 1,
    title: "The Hidden Message",
    imageUrl: "/assets/images/hello.png",
    answer: "hello world",
    hint: "Look at the text in the image",
    difficulty: "Easy"
  },
  {
    id: 2,
    title: "Caesar's Secret",
    imageUrl: "/assets/images/puzzle2.png",
    answer: "hello world",
    hint: "Caesar cipher with shift of 3",
    difficulty: "Medium"
  },
  {
    id: 3,
    title: "Binary Mystery",
    imageUrl: "/assets/images/puzzle3.png",
    answer: "hello",
    hint: "Convert binary to text",
    difficulty: "Medium"
  },
  {
    id: 4,
    title: "Morse Code Challenge",
    imageUrl: "/assets/images/puzzle4.png",
    answer: "hello",
    hint: "Dots and dashes reveal the message",
    difficulty: "Hard"
  },
  {
    id: 5,
    title: "Final Puzzle",
    imageUrl: "/assets/images/puzzle5.png",
    answer: "victory",
    hint: "What do you achieve when you solve all puzzles?",
    difficulty: "Easy"
  }
];

export const getPuzzleById = (id) => {
  return puzzles.find(puzzle => puzzle.id === id);
};

export const getTotalPuzzles = () => {
  return puzzles.length;
};