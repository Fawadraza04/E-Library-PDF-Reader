import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const MyBooks = ({ user }) => {
  const [userBooks, setUserBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserBooks = () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const userBooksData = JSON.parse(
          localStorage.getItem("userBooks") || "{}",
        );

        // Filter books for current user and convert to array
        const books = Object.values(userBooksData)
          .filter((book) => book.userId === user.uid)
          .sort((a, b) => {
            const dateA = new Date(a.lastReadAt || 0);
            const dateB = new Date(b.lastReadAt || 0);
            return dateB - dateA;
          });

        setUserBooks(books);
      } catch (error) {
        console.error("Error fetching user books:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserBooks();
  }, [user]);

  // Split books into in-progress and completed
  const inProgressBooks = userBooks.filter((book) => book.progress < 100);
  const completedBooks = userBooks.filter((book) => book.progress >= 100);

  if (!user) {
    return (
      <div className="min-h-screen animated-bg flex items-center justify-center p-4">
        <div className="glass-card p-8 text-center max-w-md">
          <h2 className="text-2xl font-bold text-white mb-2">Login Required</h2>
          <p className="text-white/60 mb-6">
            Please login to access your books.
          </p>
          <Link
            to="/login"
            className="inline-block px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:from-purple-700 hover:to-blue-700 transition-all"
          >
            Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen animated-bg py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-white mb-2">My Books</h1>
          <p className="text-white/60">Your reading history and progress</p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-500 border-t-transparent"></div>
          </div>
        )}

        {!loading && (
          <>
            {/* Continue Reading Section */}
            <div className="mb-10">
              <h2 className="text-2xl font-semibold text-white mb-6">
                Continue Reading
              </h2>

              {inProgressBooks.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {inProgressBooks.map((book) => (
                    <Link
                      to={`/reader/${book.bookId}`}
                      key={book.id}
                      className="glass-card p-5 hover:scale-105 transition-all duration-300 cursor-pointer group hover:border-purple-500/50"
                    >
                      <div className="aspect-[3/4] bg-gradient-to-br from-blue-600/20 to-purple-600/20 rounded-xl overflow-hidden mb-4">
                        {book.bookCover ? (
                          <img
                            src={book.bookCover}
                            alt={book.bookTitle}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <span className="text-4xl text-white/50">PDF</span>
                          </div>
                        )}
                      </div>
                      <h3 className="text-white font-semibold text-lg truncate mb-1">
                        {book.bookTitle}
                      </h3>
                      <p className="text-white/50 text-sm mb-3">
                        {book.bookAuthor}
                      </p>

                      {/* Progress Bar */}
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs">
                          <span className="text-white/50">Progress</span>
                          <span className="text-purple-400">
                            {book.progress}%
                          </span>
                        </div>
                        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-purple-500 to-blue-500"
                            style={{ width: `${book.progress}%` }}
                          />
                        </div>
                        <p className="text-white/40 text-xs">
                          Page {book.lastPage} of {book.totalPages}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="glass-card p-8 text-center">
                  <p className="text-white/60 mb-4">
                    No books in progress. Start reading from the library!
                  </p>
                  <Link
                    to="/library"
                    className="inline-block px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:from-purple-700 hover:to-blue-700 transition-all"
                  >
                    Browse Library
                  </Link>
                </div>
              )}
            </div>

            {/* Completed Books Section */}
            <div>
              <h2 className="text-2xl font-semibold text-white mb-6">
                Completed Books
              </h2>

              {completedBooks.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {completedBooks.map((book) => (
                    <Link
                      to={`/reader/${book.bookId}`}
                      key={book.id}
                      className="glass-card p-5 hover:scale-105 transition-all duration-300 cursor-pointer group hover:border-green-500/50"
                    >
                      <div className="relative aspect-[3/4] bg-gradient-to-br from-green-600/20 to-emerald-600/20 rounded-xl overflow-hidden mb-4">
                        {book.bookCover ? (
                          <img
                            src={book.bookCover}
                            alt={book.bookTitle}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <span className="text-4xl text-white/50">PDF</span>
                          </div>
                        )}
                        <div className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
                          Completed
                        </div>
                      </div>
                      <h3 className="text-white font-semibold text-lg truncate mb-1">
                        {book.bookTitle}
                      </h3>
                      <p className="text-white/50 text-sm">{book.bookAuthor}</p>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="glass-card p-8 text-center">
                  <p className="text-white/60">
                    No completed books yet. Keep reading!
                  </p>
                </div>
              )}
            </div>

            {/* Stats Summary */}
            {userBooks.length > 0 && (
              <div className="glass-card p-6 mt-10">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div>
                    <span className="text-3xl font-bold text-purple-400 block">
                      {userBooks.length}
                    </span>
                    <span className="text-white/50 text-sm">Total Books</span>
                  </div>
                  <div>
                    <span className="text-3xl font-bold text-blue-400 block">
                      {inProgressBooks.length}
                    </span>
                    <span className="text-white/50 text-sm">In Progress</span>
                  </div>
                  <div>
                    <span className="text-3xl font-bold text-green-400 block">
                      {completedBooks.length}
                    </span>
                    <span className="text-white/50 text-sm">Completed</span>
                  </div>
                  <div>
                    <span className="text-3xl font-bold text-yellow-400 block">
                      {userBooks.reduce(
                        (sum, book) => sum + (book.lastPage || 0),
                        0,
                      )}
                    </span>
                    <span className="text-white/50 text-sm">Pages Read</span>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default MyBooks;
