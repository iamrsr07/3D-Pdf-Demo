import React, { useRef, useEffect, useState } from 'react';
import HTMLFlipBook from 'react-pageflip';
import './App.css';

function HTMLBook({ bookRef }) {
  const [dimensions, setDimensions] = useState({ width: 400, height: 600 });

  useEffect(() => {
    const updateDimensions = () => {
      const maxWidth = Math.min(window.innerWidth * 0.8, 800); // 80% of viewport width, capped at 800px
      const maxHeight = Math.min(window.innerHeight * 0.8, 1200); // 80% of viewport height, capped at 1200px
      const aspectRatio = 2 / 3; // Maintain book's aspect ratio (width:height = 2:3)
      
      // Calculate dimensions to fit within viewport while preserving aspect ratio
      let newWidth = maxWidth;
      let newHeight = maxWidth / aspectRatio;
      if (newHeight > maxHeight) {
        newHeight = maxHeight;
        newWidth = maxHeight * aspectRatio;
      }

      setDimensions({ width: Math.round(newWidth), height: Math.round(newHeight) });
    };

    updateDimensions(); // Set initial dimensions
    window.addEventListener('resize', updateDimensions); // Update on window resize

    return () => window.removeEventListener('resize', updateDimensions); // Cleanup
  }, []);

  const nextPage = () => {
    bookRef.current.pageFlip().flipNext();
  };

  const prevPage = () => {
    bookRef.current.pageFlip().flipPrev();
  };

  return (
    <div className="book-container">
      <button className="nav-button prev-button" onClick={prevPage}>
        Previous
      </button>
      <HTMLFlipBook
        width={dimensions.width}
        height={dimensions.height}
        size="fixed"
        minWidth={300}
        maxWidth={800}
        minHeight={400}
        maxHeight={1200}
        showCover={true}
        flippingTime={1000}
        style={{ margin: '20px auto' }}
        ref={bookRef}
      >
        <div className="page" data-density="hard">
          <h2>Book Cover</h2>
          <p>Welcome to my book!</p>
        </div>
        {[...Array(15)].map((_, index) => (
          <div className="page" key={`page-${index + 1}`}>
            <h2>Page {index + 1}</h2>
            <p>This is page {index + 1} of content.</p>
          </div>
        ))}
        <div className="page" data-density="hard">
          <h2>Back Cover</h2>
          <p>Thank you for reading!</p>
        </div>
      </HTMLFlipBook>
      <button className="nav-button next-button" onClick={nextPage}>
        Next
      </button>
    </div>
  );
}

function App() {
  const htmlBookRef = useRef();

  return (
    <div className="App">
      <HTMLBook bookRef={htmlBookRef} />
    </div>
  );
}

export default App;