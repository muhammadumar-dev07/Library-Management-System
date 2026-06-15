// =============================================
//  LIBRARY MANAGEMENT SYSTEM — script.js
//  Features:
//  1. Sidebar Mobile Menu
//  2. Topbar Date
//  3. Book CRUD (localStorage)
//  4. Student CRUD (localStorage)
//  5. Borrow & Return Logic
//  6. Dashboard Stats
//  7. Search & Filter
//  8. Security: Input Sanitization & Validation
// =============================================


// =============================================
//  SECURITY — INPUT SANITIZATION
//  Prevents XSS by escaping HTML characters
//  before inserting any user input into the DOM
// =============================================
function sanitize(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

// Validate that a string is not empty and has no dangerous patterns
function isValidText(str) {
  if (!str || str.trim() === '') return false;
  // Block script injection attempts
  const dangerous = /<script|javascript:|on\w+=/i;
  return !dangerous.test(str);
}

// Validate ID format — alphanumeric only, max 10 chars
function isValidID(id) {
  return /^[a-zA-Z0-9]{1,10}$/.test(id);
}

// Validate email format
function isValidEmail(email) {
  if (email === '') return true; // email is optional
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Validate phone — digits, dashes, plus only
function isValidPhone(phone) {
  if (phone === '') return true; // phone is optional
  return /^[\d\-\+]{7,15}$/.test(phone);
}


// =============================================
//  SECURITY — SAFE localStorage WRAPPER
//  Wraps get/set with try-catch to prevent
//  crashes if storage is full or disabled
// =============================================
function storageGet(key) {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : [];
  } catch (e) {
    console.warn('Storage read error:', e);
    return [];
  }
}

function storageSet(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.warn('Storage write error:', e);
    showAlert('storageError', 'Storage is full. Please delete some records.', 'danger');
  }
}


// =============================================
//  UTILITY — SHOW ALERT
// =============================================
function showAlert(alertId, message, type = 'success') {
  const alert = document.getElementById(alertId);
  const msgEl = document.getElementById(alertId + 'Msg');
  if (!alert) return;

  if (msgEl) msgEl.textContent = message;
  alert.className = 'alert alert-' + type + ' show';

  clearTimeout(alert._timer);
  alert._timer = setTimeout(function () {
    alert.classList.remove('show');
  }, 3000);
}


// =============================================
//  UTILITY — GENERATE UNIQUE ID
// =============================================
function generateID(prefix) {
  return prefix + Date.now().toString(36).toUpperCase();
}


// =============================================
//  UTILITY — FORMAT DATE
// =============================================
function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d)) return '—';
  return d.toLocaleDateString('en-PK', {
    day: '2-digit', month: 'short', year: 'numeric'
  });
}


// =============================================
//  UTILITY — CHECK OVERDUE
// =============================================
function isOverdue(returnDate, status) {
  if (status === 'returned') return false;
  if (!returnDate) return false;
  return new Date(returnDate) < new Date();
}


// =============================================
//  1. SIDEBAR — MOBILE MENU
// =============================================
document.addEventListener('DOMContentLoaded', function () {

  const sidebar        = document.getElementById('sidebar');
  const sidebarOverlay = document.getElementById('sidebarOverlay');
  const hamburgerBtn   = document.getElementById('hamburgerBtn');

  if (hamburgerBtn) {
    hamburgerBtn.addEventListener('click', function () {
      sidebar.classList.toggle('open');
      sidebarOverlay.classList.toggle('active');
      document.body.style.overflow =
        sidebar.classList.contains('open') ? 'hidden' : '';
    });
  }

  if (sidebarOverlay) {
    sidebarOverlay.addEventListener('click', function () {
      sidebar.classList.remove('open');
      sidebarOverlay.classList.remove('active');
      document.body.style.overflow = '';
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && sidebar && sidebar.classList.contains('open')) {
      sidebar.classList.remove('open');
      sidebarOverlay.classList.remove('active');
      document.body.style.overflow = '';
    }
  });


  // =============================================
  //  2. TOPBAR DATE
  // =============================================
  const dateEl = document.getElementById('topbarDate');
  if (dateEl) {
    const now = new Date();
    dateEl.textContent = now.toLocaleDateString('en-PK', {
      weekday: 'short', day: 'numeric', month: 'long', year: 'numeric'
    });
  }


  // =============================================
  //  PAGE DETECTION — run page-specific logic
  // =============================================
  const page = window.location.pathname.split('/').pop();

  if (page === 'index.html' || page === '' || page === '/') {
    initDashboard();
  } else if (page === 'books.html') {
    renderBooks();
  } else if (page === 'students.html') {
    renderStudents();
  } else if (page === 'borrow.html') {
    initBorrowPage();
  }

});


// =============================================
//  3. BOOKS
// =============================================

// Save book
function saveBook() {
  const id       = document.getElementById('bookId').value.trim();
  const title    = document.getElementById('bookTitle').value.trim();
  const author   = document.getElementById('bookAuthor').value.trim();
  const category = document.getElementById('bookCategory').value;
  const quantity = document.getElementById('bookQuantity').value.trim();
  const shelf    = document.getElementById('bookShelf').value.trim();

  // Validation
  if (!isValidID(id)) {
    showAlert('bookAlert', 'Book ID must be alphanumeric and max 10 characters.', 'danger');
    return;
  }
  if (!isValidText(title)) {
    showAlert('bookAlert', 'Please enter a valid book title.', 'danger');
    return;
  }
  if (!isValidText(author)) {
    showAlert('bookAlert', 'Please enter a valid author name.', 'danger');
    return;
  }
  if (!category) {
    showAlert('bookAlert', 'Please select a category.', 'danger');
    return;
  }
  if (!quantity || isNaN(quantity) || parseInt(quantity) < 1) {
    showAlert('bookAlert', 'Please enter a valid quantity (minimum 1).', 'danger');
    return;
  }

  const books = storageGet('lms_books');

  // Check duplicate ID
  if (books.find(function (b) { return b.id === id; })) {
    showAlert('bookAlert', 'A book with this ID already exists.', 'danger');
    return;
  }

  // Build book object with sanitized values
  const book = {
    id:        sanitize(id),
    title:     sanitize(title),
    author:    sanitize(author),
    category:  sanitize(category),
    quantity:  parseInt(quantity),
    available: parseInt(quantity),
    shelf:     sanitize(shelf) || '—',
    addedAt:   new Date().toISOString()
  };

  books.push(book);
  storageSet('lms_books', books);

  // Log activity
  logActivity('Book <strong>' + sanitize(title) + '</strong> added to library.', 'green');

  showAlert('bookAlert', 'Book "' + sanitize(title) + '" saved successfully!', 'success');
  clearBookForm();
  renderBooks();
}

// Clear book form
function clearBookForm() {
  ['bookId', 'bookTitle', 'bookAuthor', 'bookQuantity', 'bookShelf'].forEach(function (id) {
    document.getElementById(id).value = '';
  });
  document.getElementById('bookCategory').value = '';
}

// Render books table
function renderBooks(filter) {
  const tbody = document.getElementById('booksTable');
  if (!tbody) return;

  let books = storageGet('lms_books');

  if (filter) {
    const q = filter.toLowerCase();
    books = books.filter(function (b) {
      return b.title.toLowerCase().includes(q) ||
             b.author.toLowerCase().includes(q) ||
             b.id.toLowerCase().includes(q) ||
             b.category.toLowerCase().includes(q);
    });
  }

  if (books.length === 0) {
    tbody.innerHTML = '<tr><td colspan="9" class="table-empty"><i class="fa-solid fa-book-open"></i> No books found.</td></tr>';
    return;
  }

  tbody.innerHTML = books.map(function (book, i) {
    const status = book.available > 0
      ? '<span class="badge badge-success">Available</span>'
      : '<span class="badge badge-danger">Out of Stock</span>';

    return '<tr>' +
      '<td>' + (i + 1) + '</td>' +
      '<td><strong>' + book.id + '</strong></td>' +
      '<td>' + book.title + '</td>' +
      '<td>' + book.author + '</td>' +
      '<td>' + book.category + '</td>' +
      '<td>' + book.available + ' / ' + book.quantity + '</td>' +
      '<td>' + book.shelf + '</td>' +
      '<td>' + status + '</td>' +
      '<td>' +
        '<button class="btn btn-danger btn-sm" onclick="deleteBook(\'' + book.id + '\')">' +
          '<i class="fa-solid fa-trash"></i>' +
        '</button>' +
      '</td>' +
    '</tr>';
  }).join('');
}

// Delete book
function deleteBook(id) {
  if (!confirm('Are you sure you want to delete this book?')) return;

  // Check if book is currently borrowed
  const borrows = storageGet('lms_borrows');
  const active = borrows.find(function (b) {
    return b.bookId === id && b.status === 'borrowed';
  });
  if (active) {
    showAlert('bookAlert', 'Cannot delete — this book is currently borrowed by a student.', 'danger');
    return;
  }

  let books = storageGet('lms_books');
  books = books.filter(function (b) { return b.id !== id; });
  storageSet('lms_books', books);
  showAlert('bookAlert', 'Book deleted successfully.', 'success');
  renderBooks();
}

// Search books
function searchBooks() {
  const query = document.getElementById('bookSearch').value.trim();
  renderBooks(query);
}


// =============================================
//  4. STUDENTS
// =============================================

// Save student
function saveStudent() {
  const id         = document.getElementById('studentId').value.trim();
  const name       = document.getElementById('studentName').value.trim();
  const department = document.getElementById('studentDepartment').value;
  const semester   = document.getElementById('studentSemester').value;
  const contact    = document.getElementById('studentContact').value.trim();
  const email      = document.getElementById('studentEmail').value.trim();
  // Validation
  if (!isValidID(id)) {
    showAlert('studentAlert', 'Student ID must be alphanumeric and max 10 characters.', 'danger');
    return;
  }
  if (!isValidText(name)) {
    showAlert('studentAlert', 'Please enter a valid student name.', 'danger');
    return;
  }
  if (!department) {
    showAlert('studentAlert', 'Please select a department.', 'danger');
    return;
  }
  if (!semester) {
    showAlert('studentAlert', 'Please select a semester.', 'danger');
    return;
  }
  if (!isValidPhone(contact)) {
    showAlert('studentAlert', 'Please enter a valid contact number.', 'danger');
    return;
  }
  if (!isValidEmail(email)) {
    showAlert('studentAlert', 'Please enter a valid email address.', 'danger');
    return;
  }

  const students = storageGet('lms_students');

  // Check duplicate ID
  if (students.find(function (s) { return s.id === id; })) {
    showAlert('studentAlert', 'A student with this ID already exists.', 'danger');
    return;
  }

  // Build student object with sanitized values
  const student = {
    id:         sanitize(id),
    name:       sanitize(name),
    department: sanitize(department),
    semester:   sanitize(semester),
    contact:    sanitize(contact) || '—',
    email:      sanitize(email) || '—',
    addedAt:    new Date().toISOString()
  };

  students.push(student);
  storageSet('lms_students', students);

  logActivity('Student <strong>' + sanitize(name) + '</strong> registered.', 'blue');

  showAlert('studentAlert', 'Student "' + sanitize(name) + '" registered successfully!', 'success');
  clearStudentForm();
  renderStudents();
}

// Clear student form
function clearStudentForm() {
  ['studentId', 'studentName', 'studentContact', 'studentEmail'].forEach(function (id) {
    document.getElementById(id).value = '';
  });
  document.getElementById('studentDepartment').value = '';
  document.getElementById('studentSemester').value = '';
}

// Render students table
function renderStudents(filter) {
  const tbody = document.getElementById('studentsTable');
  if (!tbody) return;

  let students = storageGet('lms_students');
  const borrows  = storageGet('lms_borrows');

  if (filter) {
    const q = filter.toLowerCase();
    students = students.filter(function (s) {
      return s.name.toLowerCase().includes(q) ||
             s.id.toLowerCase().includes(q) ||
             s.department.toLowerCase().includes(q);
    });
  }

  if (students.length === 0) {
    tbody.innerHTML = '<tr><td colspan="9" class="table-empty"><i class="fa-solid fa-user-graduate"></i> No students found.</td></tr>';
    return;
  }

  tbody.innerHTML = students.map(function (student, i) {
    const borrowed = borrows.filter(function (b) {
      return b.studentId === student.id && b.status === 'borrowed';
    }).length;

    const badge = borrowed > 0
      ? '<span class="badge badge-warning">' + borrowed + ' Book(s)</span>'
      : '<span class="badge badge-success">None</span>';

    return '<tr>' +
      '<td>' + (i + 1) + '</td>' +
      '<td><strong>' + student.id + '</strong></td>' +
      '<td>' + student.name + '</td>' +
      '<td>' + student.department + '</td>' +
      '<td>' + student.semester + '</td>' +
      '<td>' + student.contact + '</td>' +
      '<td>' + student.email + '</td>' +
      '<td>' + badge + '</td>' +
      '<td>' +
        '<button class="btn btn-danger btn-sm" onclick="deleteStudent(\'' + student.id + '\')">' +
          '<i class="fa-solid fa-trash"></i>' +
        '</button>' +
      '</td>' +
    '</tr>';
  }).join('');
}

// Delete student
function deleteStudent(id) {
  if (!confirm('Are you sure you want to delete this student?')) return;

  // Check if student has active borrows
  const borrows = storageGet('lms_borrows');
  const active = borrows.find(function (b) {
    return b.studentId === id && b.status === 'borrowed';
  });
  if (active) {
    showAlert('studentAlert', 'Cannot delete — this student has books that are not returned yet.', 'danger');
    return;
  }

  let students = storageGet('lms_students');
  students = students.filter(function (s) { return s.id !== id; });
  storageSet('lms_students', students);
  showAlert('studentAlert', 'Student deleted successfully.', 'success');
  renderStudents();
}

// Search students
function searchStudents() {
  const query = document.getElementById('studentSearch').value.trim();
  renderStudents(query);
}


// =============================================
//  5. BORROW & RETURN
// =============================================

// Init borrow page — populate dropdowns
function initBorrowPage() {
  populateBorrowDropdowns();
  renderBorrows();

  // Set today as default borrow date
  const today = new Date().toISOString().split('T')[0];
  const borrowDateEl = document.getElementById('borrowDate');
  if (borrowDateEl) borrowDateEl.value = today;
}

// Populate student & book dropdowns
function populateBorrowDropdowns() {
  const students = storageGet('lms_students');
  const books    = storageGet('lms_books');

  // Borrow form dropdowns
  const borrowStudentEl = document.getElementById('borrowStudent');
  const borrowBookEl    = document.getElementById('borrowBook');

  // Return form dropdowns
  const returnStudentEl = document.getElementById('returnStudent');

  if (borrowStudentEl) {
    borrowStudentEl.innerHTML = '<option value="">-- Select Student --</option>' +
      students.map(function (s) {
        return '<option value="' + s.id + '">' + s.name + ' (' + s.id + ')</option>';
      }).join('');
  }

  if (borrowBookEl) {
    const available = books.filter(function (b) { return b.available > 0; });
    borrowBookEl.innerHTML = '<option value="">-- Select Book --</option>' +
      available.map(function (b) {
        return '<option value="' + b.id + '">' + b.title + ' (' + b.available + ' left)</option>';
      }).join('');
  }

  if (returnStudentEl) {
    returnStudentEl.innerHTML = '<option value="">-- Select Student --</option>' +
      students.map(function (s) {
        return '<option value="' + s.id + '">' + s.name + ' (' + s.id + ')</option>';
      }).join('');
  }
}

// Load borrow records for a specific student (return form)
function loadStudentBorrows() {
  const studentId = document.getElementById('returnStudent').value;
  const recordEl  = document.getElementById('returnRecord');
  if (!recordEl) return;

  const borrows = storageGet('lms_borrows').filter(function (b) {
    return b.studentId === studentId && b.status === 'borrowed';
  });

  if (borrows.length === 0) {
    recordEl.innerHTML = '<option value="">-- No active borrows --</option>';
    return;
  }

  recordEl.innerHTML = '<option value="">-- Select Record --</option>' +
    borrows.map(function (b) {
      return '<option value="' + b.borrowId + '">' + b.bookTitle + ' (Due: ' + formatDate(b.returnDate) + ')</option>';
    }).join('');
}

// Borrow a book
function borrowBook() {
  const studentId  = document.getElementById('borrowStudent').value;
  const bookId     = document.getElementById('borrowBook').value;
  const borrowDate = document.getElementById('borrowDate').value;
  const returnDate = document.getElementById('returnDate').value;

  // Validation
  if (!studentId) {
    showAlert('borrowAlert', 'Please select a student.', 'danger');
    return;
  }
  if (!bookId) {
    showAlert('borrowAlert', 'Please select a book.', 'danger');
    return;
  }
  if (!borrowDate) {
    showAlert('borrowAlert', 'Please select a borrow date.', 'danger');
    return;
  }
  if (!returnDate) {
    showAlert('borrowAlert', 'Please select a return date.', 'danger');
    return;
  }
  if (new Date(returnDate) <= new Date(borrowDate)) {
    showAlert('borrowAlert', 'Return date must be after borrow date.', 'danger');
    return;
  }

  // Check student borrow limit (max 3 books)
  const borrows = storageGet('lms_borrows');
  const activeBorrows = borrows.filter(function (b) {
    return b.studentId === studentId && b.status === 'borrowed';
  });
  if (activeBorrows.length >= 3) {
    showAlert('borrowAlert', 'Student has reached the maximum borrow limit of 3 books.', 'danger');
    return;
  }

  // Check if student already borrowed this book
  const alreadyBorrowed = borrows.find(function (b) {
    return b.studentId === studentId && b.bookId === bookId && b.status === 'borrowed';
  });
  if (alreadyBorrowed) {
    showAlert('borrowAlert', 'This student already has this book borrowed.', 'danger');
    return;
  }

  // Get student and book details
  const students = storageGet('lms_students');
  const books    = storageGet('lms_books');
  const student  = students.find(function (s) { return s.id === studentId; });
  const book     = books.find(function (b) { return b.id === bookId; });

  if (!student || !book) {
    showAlert('borrowAlert', 'Invalid student or book selection.', 'danger');
    return;
  }

  // Decrease available count
  book.available = Math.max(0, book.available - 1);
  storageSet('lms_books', books);

  // Create borrow record
  const record = {
    borrowId:     generateID('BR'),
    studentId:    student.id,
    studentName:  student.name,
    bookId:       book.id,
    bookTitle:    book.title,
    borrowDate:   borrowDate,
    returnDate:   returnDate,
    actualReturn: null,
    status:       'borrowed',
    createdAt:    new Date().toISOString()
  };

  borrows.push(record);
  storageSet('lms_borrows', borrows);

  logActivity(
    '<strong>' + sanitize(student.name) + '</strong> borrowed <strong>' + sanitize(book.title) + '</strong>.',
    'orange'
  );

  showAlert('borrowAlert', 'Book "' + sanitize(book.title) + '" issued to ' + sanitize(student.name) + '.', 'success');
  clearBorrowForm();
  populateBorrowDropdowns();
  renderBorrows();
}

// Return a book
function returnBook() {
  const studentId    = document.getElementById('returnStudent').value;
  const borrowId     = document.getElementById('returnRecord').value;
  const actualReturn = document.getElementById('actualReturnDate').value;

  if (!studentId) {
    showAlert('borrowAlert', 'Please select a student.', 'danger');
    return;
  }
  if (!borrowId) {
    showAlert('borrowAlert', 'Please select a borrow record.', 'danger');
    return;
  }
  if (!actualReturn) {
    showAlert('borrowAlert', 'Please enter the actual return date.', 'danger');
    return;
  }

  const borrows = storageGet('lms_borrows');
  const record  = borrows.find(function (b) { return b.borrowId === borrowId; });

  if (!record) {
    showAlert('borrowAlert', 'Borrow record not found.', 'danger');
    return;
  }

  // Update record
  record.status       = 'returned';
  record.actualReturn = actualReturn;
  storageSet('lms_borrows', borrows);

  // Increase available count
  const books = storageGet('lms_books');
  const book  = books.find(function (b) { return b.id === record.bookId; });
  if (book) {
    book.available = Math.min(book.quantity, book.available + 1);
    storageSet('lms_books', books);
  }

  logActivity(
    '<strong>' + sanitize(record.studentName) + '</strong> returned <strong>' + sanitize(record.bookTitle) + '</strong>.',
    'green'
  );

  showAlert('borrowAlert', 'Book "' + sanitize(record.bookTitle) + '" returned successfully.', 'success');
  clearReturnForm();
  populateBorrowDropdowns();
  renderBorrows();
}

// Render borrow records table
function renderBorrows(filter, statusFilter) {
  const tbody = document.getElementById('borrowsTable');
  if (!tbody) return;

  let borrows = storageGet('lms_borrows');

  // Status filter
  if (statusFilter && statusFilter !== 'all') {
    if (statusFilter === 'overdue') {
      borrows = borrows.filter(function (b) {
        return b.status === 'borrowed' && isOverdue(b.returnDate, b.status);
      });
    } else {
      borrows = borrows.filter(function (b) { return b.status === statusFilter; });
    }
  }

  // Text search filter
  if (filter) {
    const q = filter.toLowerCase();
    borrows = borrows.filter(function (b) {
      return b.studentName.toLowerCase().includes(q) ||
             b.bookTitle.toLowerCase().includes(q) ||
             b.borrowId.toLowerCase().includes(q);
    });
  }

  if (borrows.length === 0) {
    tbody.innerHTML = '<tr><td colspan="9" class="table-empty"><i class="fa-solid fa-right-left"></i> No records found.</td></tr>';
    return;
  }

  tbody.innerHTML = borrows.map(function (b, i) {
    let statusBadge;
    if (b.status === 'returned') {
      statusBadge = '<span class="badge badge-success">Returned</span>';
    } else if (isOverdue(b.returnDate, b.status)) {
      statusBadge = '<span class="badge badge-danger">Overdue</span>';
    } else {
      statusBadge = '<span class="badge badge-warning">Borrowed</span>';
    }

    return '<tr>' +
      '<td>' + (i + 1) + '</td>' +
      '<td><strong>' + b.borrowId + '</strong></td>' +
      '<td>' + b.studentName + '</td>' +
      '<td>' + b.bookTitle + '</td>' +
      '<td>' + formatDate(b.borrowDate) + '</td>' +
      '<td>' + formatDate(b.returnDate) + '</td>' +
      '<td>' + (b.actualReturn ? formatDate(b.actualReturn) : '—') + '</td>' +
      '<td>' + statusBadge + '</td>' +
      '<td>' +
        '<button class="btn btn-danger btn-sm" onclick="deleteBorrow(\'' + b.borrowId + '\')">' +
          '<i class="fa-solid fa-trash"></i>' +
        '</button>' +
      '</td>' +
    '</tr>';
  }).join('');
}

// Delete borrow record
function deleteBorrow(borrowId) {
  if (!confirm('Are you sure you want to delete this record?')) return;

  let borrows = storageGet('lms_borrows');
  const record = borrows.find(function (b) { return b.borrowId === borrowId; });

  // If still borrowed, restore book count
  if (record && record.status === 'borrowed') {
    const books = storageGet('lms_books');
    const book  = books.find(function (b) { return b.id === record.bookId; });
    if (book) {
      book.available = Math.min(book.quantity, book.available + 1);
      storageSet('lms_books', books);
    }
  }

  borrows = borrows.filter(function (b) { return b.borrowId !== borrowId; });
  storageSet('lms_borrows', borrows);
  showAlert('borrowAlert', 'Record deleted successfully.', 'success');
  renderBorrows();
}

// Clear borrow form
function clearBorrowForm() {
  document.getElementById('borrowStudent').value = '';
  document.getElementById('borrowBook').value    = '';
  document.getElementById('borrowDate').value    = '';
  document.getElementById('returnDate').value    = '';
}

// Clear return form
function clearReturnForm() {
  document.getElementById('returnStudent').value  = '';
  document.getElementById('returnRecord').value   = '';
  document.getElementById('actualReturnDate').value = '';
}

// Search borrows
function searchBorrows() {
  const query        = document.getElementById('borrowSearch').value.trim();
  const statusFilter = document.getElementById('filterStatus').value;
  renderBorrows(query, statusFilter);
}

// Filter borrows by status
function filterBorrows() {
  const query        = document.getElementById('borrowSearch').value.trim();
  const statusFilter = document.getElementById('filterStatus').value;
  renderBorrows(query, statusFilter);
}


// =============================================
//  6. DASHBOARD
// =============================================
function initDashboard() {
  const books   = storageGet('lms_books');
  const students = storageGet('lms_students');
  const borrows  = storageGet('lms_borrows');

  const totalBorrowed = borrows.filter(function (b) { return b.status === 'borrowed'; }).length;
  const totalOverdue  = borrows.filter(function (b) {
    return b.status === 'borrowed' && isOverdue(b.returnDate, b.status);
  }).length;

  // Animate stat numbers
  animateCount('totalBooks',    books.length);
  animateCount('totalStudents', students.length);
  animateCount('totalBorrowed', totalBorrowed);
  animateCount('totalOverdue',  totalOverdue);

  // Recent borrow records (last 5)
  renderRecentBorrows(borrows.slice(-5).reverse());

  // Activity list
  renderActivityList();
}

// Animate count numbers on dashboard
function animateCount(elId, target) {
  const el = document.getElementById(elId);
  if (!el) return;
  if (target === 0) { el.textContent = '0'; return; }

  let current  = 0;
  const steps  = 30;
  const inc    = target / steps;
  const timer  = setInterval(function () {
    current += inc;
    if (current >= target) {
      el.textContent = target;
      clearInterval(timer);
    } else {
      el.textContent = Math.floor(current);
    }
  }, 30);
}

// Render recent borrows on dashboard
function renderRecentBorrows(borrows) {
  const tbody = document.getElementById('recentBorrowsTable');
  if (!tbody) return;

  if (borrows.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="table-empty"><i class="fa-solid fa-inbox"></i> No borrow records yet.</td></tr>';
    return;
  }

  tbody.innerHTML = borrows.map(function (b, i) {
    let statusBadge;
    if (b.status === 'returned') {
      statusBadge = '<span class="badge badge-success">Returned</span>';
    } else if (isOverdue(b.returnDate, b.status)) {
      statusBadge = '<span class="badge badge-danger">Overdue</span>';
    } else {
      statusBadge = '<span class="badge badge-warning">Borrowed</span>';
    }

    return '<tr>' +
      '<td>' + (i + 1) + '</td>' +
      '<td>' + b.studentName + '</td>' +
      '<td>' + b.bookTitle + '</td>' +
      '<td>' + formatDate(b.borrowDate) + '</td>' +
      '<td>' + formatDate(b.returnDate) + '</td>' +
      '<td>' + statusBadge + '</td>' +
    '</tr>';
  }).join('');
}


// =============================================
//  7. ACTIVITY LOG
// =============================================
function logActivity(message, color) {
  const activities = storageGet('lms_activity');
  activities.unshift({
    message: message,
    color:   color,
    time:    new Date().toISOString()
  });
  // Keep only last 20 activities
  storageSet('lms_activity', activities.slice(0, 20));
}

function renderActivityList() {
  const el         = document.getElementById('activityList');
  if (!el) return;
  const activities = storageGet('lms_activity');

  if (activities.length === 0) {
    el.innerHTML = '<div class="table-empty"><i class="fa-solid fa-inbox"></i> No recent activity yet.</div>';
    return;
  }

  el.innerHTML = activities.slice(0, 6).map(function (a) {
    const timeAgo = timeSince(a.time);
    return '<div class="activity-item">' +
      '<div class="activity-dot ' + a.color + '"></div>' +
      '<div class="activity-info">' +
        '<p>' + a.message + '</p>' +
        '<span>' + timeAgo + '</span>' +
      '</div>' +
    '</div>';
  }).join('');
}

// Human readable time ago
function timeSince(isoString) {
  const seconds = Math.floor((new Date() - new Date(isoString)) / 1000);
  if (seconds < 60)  return 'Just now';
  if (seconds < 3600) return Math.floor(seconds / 60) + ' min ago';
  if (seconds < 86400) return Math.floor(seconds / 3600) + ' hr ago';
  return Math.floor(seconds / 86400) + ' day(s) ago';
}
