import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getAllBooksMetadata, getBookCover } from "../utils/indexedDB";

const Library = () => {
  const categories = [
    "All",
    "Fiction",
    "Non-Fiction",
    "Science",
    "Technology",
    "History",
    "Biography",
    "Self-Help",
    "Romance",
    "Mystery",
    "Fantasy",
  ];
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [books, setBooks] = useState([]);
  const [bookCovers, setBookCovers] = useState({});
  const [loading, setLoading] = useState(true);

  // Fetch books from IndexedDB
  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const booksData = await getAllBooksMetadata();
        setBooks(booksData);

        // Fetch covers for each book
        const covers = {};
        for (const book of booksData) {
          const cover = await getBookCover(book.id);
          if (cover) covers[book.id] = cover;
        }
        setBookCovers(covers);
      } catch (error) {
        console.error("Error fetching books:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, []);

  // Filter books by category and search query
  const filteredBooks = books.filter((book) => {
    const matchesCategory =
      selectedCategory === "All" || book.category === selectedCategory;
    const matchesSearch =
      book.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && (searchQuery === "" || matchesSearch);
  });

  return (
    <div className="min-h-screen animated-bg py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-white mb-2">Book Library</h1>
          <p className="text-white/60">Explore our collection of books</p>
        </div>

        {/* Search & Filters Row */}
        <div className="glass-card p-4 mb-8">
          <div className="flex flex-col lg:flex-row gap-4 items-center">
            {/* Search Box */}
            <div className="w-full lg:w-80">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search books..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/30 transition-all duration-300"
                />
              </div>
            </div>

            {/* Category Tabs */}
            <div className="flex flex-wrap gap-2 justify-center lg:justify-start">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
                    selectedCategory === category
                      ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg"
                      : "bg-white/10 text-white/70 hover:bg-white/20 hover:text-white border border-white/10"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-500 border-t-transparent"></div>
          </div>
        )}

        {/* Books Grid */}
        {!loading && filteredBooks.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredBooks.map((book) => (
              <Link
                to={`/reader/${book.id}`}
                key={book.id}
                className="glass-card p-5 hover:scale-105 transition-all duration-300 cursor-pointer group hover:border-purple-500/50"
              >
                <div className="aspect-[3/4] bg-gradient-to-br from-blue-600/20 to-purple-600/20 rounded-xl overflow-hidden mb-4 group-hover:from-blue-600/30 group-hover:to-purple-600/30 transition-all">
                  {bookCovers[book.id] ? (
                    <img
                      src={bookCovers[book.id]}
                      alt={book.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-4xl text-white/50 group-hover:scale-110 transition-transform duration-300">
                        PDF
                      </span>
                    </div>
                  )}
                </div>
                <h3 className="text-white font-semibold text-lg truncate mb-1">
                  {book.title}
                </h3>
                <p className="text-white/50 text-sm mb-3">{book.author}</p>
                <span className="inline-block px-3 py-1 bg-purple-500/20 text-purple-400 text-xs rounded-full font-medium">
                  {book.category}
                </span>
              </Link>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredBooks.length === 0 && (
          <div className="glass-card p-12 text-center">
            <h3 className="text-xl font-semibold text-white mb-2">
              No books found
            </h3>
            <p className="text-white/60 mb-6">
              {books.length === 0
                ? "The library is empty. Upload some books to get started!"
                : "Try adjusting your search or filters"}
            </p>
            {books.length === 0 && (
              <Link
                to="/admin/upload"
                className="inline-block px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:from-purple-700 hover:to-blue-700 transition-all"
              >
                Upload First Book
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Library;
