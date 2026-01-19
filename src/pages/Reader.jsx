import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Document, Page, pdfjs } from "react-pdf";
import { getBook } from "../utils/indexedDB";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// Set worker source from unpkg (more reliable)
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const Reader = ({ user }) => {
  const { bookId } = useParams();
  const navigate = useNavigate();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pdfError, setPdfError] = useState(null);
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.0);
  const [viewMode, setViewMode] = useState("scroll"); // scroll or paginated

  // Fetch book data and user progress from IndexedDB
  useEffect(() => {
    const fetchBookAndProgress = async () => {
      try {
        // Get book data from IndexedDB
        const foundBook = await getBook(bookId);

        if (foundBook) {
          setBook(foundBook);

          // Get user's reading progress
          if (user) {
            const userBooksData = JSON.parse(
              localStorage.getItem("userBooks") || "{}",
            );
            const progressKey = `${user.uid}_${bookId}`;
            if (userBooksData[progressKey]) {
              setPageNumber(userBooksData[progressKey].lastPage || 1);
            }
          }
        } else {
          navigate("/library");
        }
      } catch (error) {
        console.error("Error fetching book:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBookAndProgress();
  }, [bookId, user, navigate]);

  // Save reading progress to localStorage
  const saveProgress = (page) => {
    if (!user || !book) return;

    try {
      const userBooksData = JSON.parse(
        localStorage.getItem("userBooks") || "{}",
      );
      const progressKey = `${user.uid}_${bookId}`;

      userBooksData[progressKey] = {
        userId: user.uid,
        bookId: bookId,
        bookTitle: book.title,
        bookCover: book.coverImage,
        bookAuthor: book.author,
        lastPage: page,
        totalPages: numPages,
        lastReadAt: new Date().toISOString(),
        progress: Math.round((page / numPages) * 100),
      };

      localStorage.setItem("userBooks", JSON.stringify(userBooksData));
    } catch (error) {
      console.error("Error saving progress:", error);
    }
  };

  const onDocumentLoadSuccess = ({ numPages }) => {
    setNumPages(numPages);
    setPdfError(null);
  };

  const onDocumentLoadError = (error) => {
    console.error("PDF Load Error:", error);
    setPdfError(error.message);
  };

  // Convert base64 to blob for better compatibility
  const getPdfFile = () => {
    if (!book?.fileURL) return null;

    if (book.fileURL.startsWith("data:application/pdf;base64,")) {
      // Convert base64 to Uint8Array
      const base64 = book.fileURL.split(",")[1];
      const binaryString = atob(base64);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      return { data: bytes };
    }

    return book.fileURL;
  };

  const goToPage = (page) => {
    const newPage = Math.max(1, Math.min(page, numPages));
    setPageNumber(newPage);
    saveProgress(newPage);
  };

  const previousPage = () => goToPage(pageNumber - 1);
  const nextPage = () => goToPage(pageNumber + 1);

  const zoomIn = () => setScale((prev) => Math.min(prev + 0.25, 3));
  const zoomOut = () => setScale((prev) => Math.max(prev - 0.25, 0.5));
  const resetZoom = () => setScale(1.0);

  if (loading) {
    return (
      <div className="min-h-screen animated-bg flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-purple-500 border-t-transparent"></div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen animated-bg flex items-center justify-center p-4">
        <div className="glass-card p-8 text-center max-w-md">
          <h2 className="text-2xl font-bold text-white mb-2">Book Not Found</h2>
          <Link to="/library" className="btn-primary inline-block mt-4">
            Back to Library
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen animated-bg flex flex-col">
      {/* Top Toolbar */}
      <div className="glass-card m-2 p-3 flex flex-wrap items-center justify-between gap-3">
        {/* Left - Back & Title */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/library")}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-all"
          >
            ← Back
          </button>
          <div className="hidden sm:block">
            <h1 className="text-white font-semibold truncate max-w-xs">
              {book.title}
            </h1>
            <p className="text-white/50 text-sm">{book.author}</p>
          </div>
        </div>

        {/* Center - Page Navigation */}
        <div className="flex items-center gap-2">
          <button
            onClick={previousPage}
            disabled={pageNumber <= 1}
            className="p-2 bg-white/10 hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-all text-white"
          >
            Prev
          </button>
          <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2">
            <input
              type="number"
              min={1}
              max={numPages || 1}
              value={pageNumber}
              onChange={(e) => goToPage(parseInt(e.target.value) || 1)}
              className="w-16 bg-transparent text-white text-center focus:outline-none"
            />
            <span className="text-white/50">/ {numPages || "?"}</span>
          </div>
          <button
            onClick={nextPage}
            disabled={pageNumber >= numPages}
            className="p-2 bg-white/10 hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-all text-white"
          >
            Next
          </button>
        </div>

        {/* Right - Zoom Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={zoomOut}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-all text-white"
          >
            -
          </button>
          <button
            onClick={resetZoom}
            className="px-3 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-all text-white text-sm"
          >
            {Math.round(scale * 100)}%
          </button>
          <button
            onClick={zoomIn}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-all text-white"
          >
            +
          </button>
          <button
            onClick={() =>
              setViewMode(viewMode === "scroll" ? "paginated" : "scroll")
            }
            className={`p-2 rounded-lg transition-all text-white ${
              viewMode === "paginated"
                ? "bg-purple-600"
                : "bg-white/10 hover:bg-white/20"
            }`}
            title={
              viewMode === "scroll" ? "Switch to Paginated" : "Switch to Scroll"
            }
          >
            {viewMode === "scroll" ? "Page" : "Scroll"}
          </button>
        </div>
      </div>

      {/* PDF Viewer */}
      <div className="flex-1 overflow-auto p-4 flex justify-center">
        <div className="glass-card p-4 inline-block">
          <Document
            file={getPdfFile()}
            onLoadSuccess={onDocumentLoadSuccess}
            onLoadError={onDocumentLoadError}
            loading={
              <div className="flex items-center justify-center p-20">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-500 border-t-transparent"></div>
              </div>
            }
            error={
              <div className="text-center p-10">
                <p className="text-red-400">Failed to load PDF</p>
                {pdfError && (
                  <p className="text-red-300 text-sm mt-2">{pdfError}</p>
                )}
              </div>
            }
          >
            {viewMode === "scroll" ? (
              // Scroll View - Show all pages
              Array.from(new Array(numPages), (el, index) => (
                <Page
                  key={`page_${index + 1}`}
                  pageNumber={index + 1}
                  scale={scale}
                  className="mb-4 shadow-lg"
                  renderTextLayer={true}
                  renderAnnotationLayer={true}
                />
              ))
            ) : (
              // Paginated View - Show single page
              <Page
                pageNumber={pageNumber}
                scale={scale}
                className="shadow-lg"
                renderTextLayer={true}
                renderAnnotationLayer={true}
              />
            )}
          </Document>
        </div>
      </div>

      {/* Progress Bar at Bottom */}
      <div className="glass-card m-2 p-3">
        <div className="flex items-center gap-4">
          <span className="text-white/60 text-sm whitespace-nowrap">
            Progress
          </span>
          <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all duration-300"
              style={{
                width: `${numPages ? (pageNumber / numPages) * 100 : 0}%`,
              }}
            />
          </div>
          <span className="text-white/60 text-sm whitespace-nowrap">
            {numPages ? Math.round((pageNumber / numPages) * 100) : 0}%
          </span>
        </div>
      </div>
    </div>
  );
};

export default Reader;
