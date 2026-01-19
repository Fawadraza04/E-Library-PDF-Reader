import React, { useState } from "react";
import { saveBook } from "../utils/indexedDB";

const AdminUpload = ({ user }) => {
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    author: "",
    category: "Fiction",
    description: "",
  });
  const [pdfFile, setPdfFile] = useState(null);
  const [coverImage, setCoverImage] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);

  const categories = [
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

  // Admin emails - add your admin emails here
  const adminEmails = ["admin@elibrary.com", user?.email]; // For testing, current user is admin

  const isAdmin = user && adminEmails.includes(user.email);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePdfChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type === "application/pdf") {
      setPdfFile(file);
      setError("");
    } else {
      setError("Please select a valid PDF file");
      setPdfFile(null);
    }
  };

  const handleCoverChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith("image/")) {
      setCoverImage(file);
      setCoverPreview(URL.createObjectURL(file));
      setError("");
    } else {
      setError("Please select a valid image file");
      setCoverImage(null);
      setCoverPreview(null);
    }
  };

  const uploadFile = (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onprogress = (e) => {
        if (e.lengthComputable) {
          const progress = (e.loaded / e.total) * 100;
          setUploadProgress(progress);
        }
      };
      reader.onload = (e) => {
        resolve(e.target.result);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Validation
    if (!formData.title || !formData.author || !formData.description) {
      setError("Please fill in all fields");
      return;
    }
    if (!pdfFile) {
      setError("Please upload a PDF file");
      return;
    }
    if (!coverImage) {
      setError("Please upload a cover image");
      return;
    }

    setLoading(true);

    try {
      // Upload PDF locally
      const pdfURL = await uploadFile(pdfFile);

      // Upload Cover Image locally
      const coverURL = await uploadFile(coverImage);

      // Create new book object
      const newBook = {
        id: `book_${Date.now()}`,
        title: formData.title,
        author: formData.author,
        category: formData.category,
        description: formData.description,
        fileURL: pdfURL,
        coverImage: coverURL,
        uploadedBy: user.uid,
        createdAt: new Date().toISOString(),
      };

      // Save to IndexedDB
      await saveBook(newBook);

      setSuccess("Book uploaded successfully!");
      setFormData({
        title: "",
        author: "",
        category: "Fiction",
        description: "",
      });
      setPdfFile(null);
      setCoverImage(null);
      setCoverPreview(null);
      setUploadProgress(0);

      // Reset file inputs
      document.getElementById("pdf-input").value = "";
      document.getElementById("cover-input").value = "";
    } catch (err) {
      console.error("Upload error:", err);
      setError("Failed to upload book. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen animated-bg flex items-center justify-center p-4">
        <div className="glass-card p-8 text-center max-w-md">
          <h2 className="text-2xl font-bold text-white mb-2">Login Required</h2>
          <p className="text-white/60">Please login to access this page.</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen animated-bg flex items-center justify-center p-4">
        <div className="glass-card p-8 text-center max-w-md">
          <h2 className="text-2xl font-bold text-white mb-2">Access Denied</h2>
          <p className="text-white/60">Only administrators can upload books.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen animated-bg py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Upload Book</h1>
          <p className="text-white/60">Add a new book to the library</p>
        </div>

        {/* Upload Form */}
        <div className="glass-card p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-4 bg-red-500/20 border border-red-500/50 rounded-xl text-red-400">
                {error}
              </div>
            )}
            {success && (
              <div className="p-4 bg-green-500/20 border border-green-500/50 rounded-xl text-green-400">
                {success}
              </div>
            )}

            {/* Title */}
            <div>
              <label className="block text-white/80 mb-2 font-medium">
                Book Title
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Enter book title"
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/30 transition-all"
              />
            </div>

            {/* Author */}
            <div>
              <label className="block text-white/80 mb-2 font-medium">
                Author
              </label>
              <input
                type="text"
                name="author"
                value={formData.author}
                onChange={handleInputChange}
                placeholder="Enter author name"
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/30 transition-all"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-white/80 mb-2 font-medium">
                Category
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/30 transition-all"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat} className="bg-gray-800">
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Description */}
            <div>
              <label className="block text-white/80 mb-2 font-medium">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Enter book description"
                rows={4}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/30 transition-all resize-none"
              />
            </div>

            {/* PDF Upload */}
            <div>
              <label className="block text-white/80 mb-2 font-medium">
                PDF File
              </label>
              <div className="relative">
                <input
                  id="pdf-input"
                  type="file"
                  accept=".pdf"
                  onChange={handlePdfChange}
                  className="hidden"
                />
                <label
                  htmlFor="pdf-input"
                  className="flex items-center justify-center gap-3 w-full px-4 py-6 bg-white/5 border-2 border-dashed border-white/20 rounded-xl text-white/60 cursor-pointer hover:bg-white/10 hover:border-purple-500/50 transition-all"
                >
                  <span>{pdfFile ? pdfFile.name : "Click to upload PDF"}</span>
                </label>
              </div>
            </div>

            {/* Cover Image Upload */}
            <div>
              <label className="block text-white/80 mb-2 font-medium">
                Cover Image
              </label>
              <div className="relative">
                <input
                  id="cover-input"
                  type="file"
                  accept="image/*"
                  onChange={handleCoverChange}
                  className="hidden"
                />
                <label
                  htmlFor="cover-input"
                  className="flex items-center justify-center gap-3 w-full px-4 py-6 bg-white/5 border-2 border-dashed border-white/20 rounded-xl text-white/60 cursor-pointer hover:bg-white/10 hover:border-purple-500/50 transition-all"
                >
                  {coverPreview ? (
                    <img
                      src={coverPreview}
                      alt="Cover Preview"
                      className="h-32 rounded-lg object-cover"
                    />
                  ) : (
                    <>
                      <span>Click to upload cover image</span>
                    </>
                  )}
                </label>
              </div>
            </div>

            {/* Progress Bar */}
            {loading && (
              <div className="space-y-2">
                <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <p className="text-white/60 text-sm text-center">
                  Uploading... {Math.round(uploadProgress)}%
                </p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-4 rounded-xl font-semibold text-white transition-all duration-300 ${
                loading
                  ? "bg-gray-600 cursor-not-allowed"
                  : "bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 hover:shadow-lg hover:shadow-purple-500/25"
              }`}
            >
              {loading ? "Uploading..." : "Upload Book"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminUpload;
