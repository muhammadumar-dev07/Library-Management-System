# Library Management System 📚

A multi-page web-based Library Management System built using HTML, CSS, and JavaScript. I built this project to practice CRUD operations, localStorage data handling, form validation, and dashboard-style UI design.

---

## 📸 Screenshots
## Responsive UI Pictures
![Laptop UI](assests/Laptop%20UI.png)
![Tablet UI](assests/Tablet%20UI.png)
![Phone UI](assests/Phone%20UI.png)


### Dashboard
![Dashboard UI](assests/Dashboard.png)

### Book Management
![Books Management UI](assests/Books.png)

### Student Management
![Student Management UI](assests/Students.png)

### Borrow & Return
![Borrow & Return Management UI](assests/Borrow&Return.png)

---

## 🚀 Features

- Dashboard with live stats — total books, students, borrowed and overdue counts
- Add, search and delete books with availability tracking
- Register, search and delete students with borrow count display
- Issue books to students and manage return records
- Overdue detection — automatically marks records as overdue past due date
- Student borrow limit of 3 books at a time
- Activity log showing recent actions with time stamps
- Live search and status filter on all tables
- Data saved in localStorage — persists after closing the browser
- Responsive sidebar navigation that works on mobile, tablet and desktop
- Input validation and XSS protection on all forms

---

## 🛠️ Technologies Used

- HTML5
- CSS3 (Flexbox, Grid, CSS Variables, Media Queries)
- JavaScript (DOM Manipulation, localStorage, Input Sanitization)
- Font Awesome (icons)

---

## 📁 Folder Structure

```
library-management/
├── assests            → UI Images
├── index.html        → Dashboard
├── books.html        → Book Management
├── students.html     → Student Management
├── borrow.html       → Borrow & Return
├── style.css         → Shared styles for all pages
├── script.js         → Shared logic for all pages
└── README.md
```

---

## ▶️ How to Run

1. Download or clone this repository
2. Open the `library-management` folder
3. Double click `index.html` to open the dashboard
4. No installation or setup needed

---

## 🔒 Security

I applied the following security practices in this project:

- All user inputs are sanitized before being inserted into the DOM to prevent XSS attacks
- Input validation blocks script injection patterns like `<script`, `javascript:` and inline event handlers
- localStorage read and write operations are wrapped in try/catch to handle storage errors
- Duplicate IDs are blocked for both books and students
- Books currently borrowed cannot be deleted
- Students with active borrows cannot be deleted

---

## 📱 Responsive Design

| Screen Size | Behavior |
|---|---|
| Desktop (900px+) | Full sidebar always visible |
| Tablet (900px) | Sidebar hidden, opens on hamburger click |
| Mobile (600px) | Compact layout, stacked forms |

---

## 🔮 Future Improvements

- Add a login system for admin access
- Connect to a real database instead of localStorage
- Add PDF export for borrow records
- Send email reminders for overdue books
- Add fine calculation for late returns

---

## 👨‍💻 Author

**Muhammad Umar**
BS Computer Science — Gomal University, D.I. Khan
