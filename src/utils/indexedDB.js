// IndexedDB utility for storing large files like PDFs

const DB_NAME = "ELibraryDB";
const DB_VERSION = 1;
const BOOKS_STORE = "books";
const METADATA_STORE = "metadata";

// Open database connection
const openDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      // Store for book files (PDFs and covers)
      if (!db.objectStoreNames.contains(BOOKS_STORE)) {
        db.createObjectStore(BOOKS_STORE, { keyPath: "id" });
      }

      // Store for book metadata
      if (!db.objectStoreNames.contains(METADATA_STORE)) {
        const metaStore = db.createObjectStore(METADATA_STORE, {
          keyPath: "id",
        });
        metaStore.createIndex("createdAt", "createdAt", { unique: false });
      }
    };
  });
};

// Save a book (metadata + files)
export const saveBook = async (bookData) => {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(
      [BOOKS_STORE, METADATA_STORE],
      "readwrite",
    );

    // Save file data (PDF and cover as base64)
    const booksStore = transaction.objectStore(BOOKS_STORE);
    booksStore.put({
      id: bookData.id,
      fileURL: bookData.fileURL,
      coverImage: bookData.coverImage,
    });

    // Save metadata (without large file data)
    const metaStore = transaction.objectStore(METADATA_STORE);
    metaStore.put({
      id: bookData.id,
      title: bookData.title,
      author: bookData.author,
      category: bookData.category,
      description: bookData.description,
      uploadedBy: bookData.uploadedBy,
      createdAt: bookData.createdAt,
    });

    transaction.oncomplete = () => resolve(bookData.id);
    transaction.onerror = () => reject(transaction.error);
  });
};

// Get all books metadata (for library listing)
export const getAllBooksMetadata = async () => {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(METADATA_STORE, "readonly");
    const store = transaction.objectStore(METADATA_STORE);
    const request = store.getAll();

    request.onsuccess = () => {
      // Sort by createdAt descending
      const books = request.result.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
      );
      resolve(books);
    };
    request.onerror = () => reject(request.error);
  });
};

// Get book files (PDF and cover)
export const getBookFiles = async (bookId) => {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(BOOKS_STORE, "readonly");
    const store = transaction.objectStore(BOOKS_STORE);
    const request = store.get(bookId);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

// Get single book with all data
export const getBook = async (bookId) => {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(
      [BOOKS_STORE, METADATA_STORE],
      "readonly",
    );

    let metadata = null;
    let files = null;

    const metaStore = transaction.objectStore(METADATA_STORE);
    const metaRequest = metaStore.get(bookId);
    metaRequest.onsuccess = () => {
      metadata = metaRequest.result;
    };

    const booksStore = transaction.objectStore(BOOKS_STORE);
    const filesRequest = booksStore.get(bookId);
    filesRequest.onsuccess = () => {
      files = filesRequest.result;
    };

    transaction.oncomplete = () => {
      if (metadata && files) {
        resolve({ ...metadata, ...files });
      } else {
        resolve(null);
      }
    };
    transaction.onerror = () => reject(transaction.error);
  });
};

// Get book cover only (for library cards)
export const getBookCover = async (bookId) => {
  const files = await getBookFiles(bookId);
  return files?.coverImage || null;
};

// Delete a book
export const deleteBook = async (bookId) => {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(
      [BOOKS_STORE, METADATA_STORE],
      "readwrite",
    );

    transaction.objectStore(BOOKS_STORE).delete(bookId);
    transaction.objectStore(METADATA_STORE).delete(bookId);

    transaction.oncomplete = () => resolve(true);
    transaction.onerror = () => reject(transaction.error);
  });
};

export default {
  saveBook,
  getAllBooksMetadata,
  getBookFiles,
  getBook,
  getBookCover,
  deleteBook,
};
