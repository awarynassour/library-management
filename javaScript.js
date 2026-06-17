// ============================================
// 📚 LIBRARY MANAGEMENT SYSTEM - WITH ROLES
// ============================================

// ---------- DATA ----------
let books = [];
let searchTerm = '';
let filterStatus = 'all';
let currentRole = 'guest';
const ADMIN_PASSWORD = 'admin123';

// ============================================
// 🔐 ROLE BASED ACCESS CONTROL
// ============================================

function loginAs(role) {
    if (role === 'student') {
        currentRole = 'student';
        document.getElementById('loginCard').style.display = 'none';
        showStudentView();
        updateRoleDisplay();
        console.log('👨‍🎓 Logged in as Student');
    } else if (role === 'admin') {
        let password = document.getElementById('adminPassword').value;
        if (password === ADMIN_PASSWORD) {
            currentRole = 'admin';
            document.getElementById('loginCard').style.display = 'none';
            showAdminView();
            updateRoleDisplay();
            console.log('👨‍💼 Logged in as Admin');
        } else {
            alert('❌ Wrong password! Try again.');
            document.getElementById('adminPassword').value = '';
            document.getElementById('adminPassword').focus();
        }
    }
}

function showAdminLogin() {
    document.getElementById('adminLoginDiv').style.display = 'block';
    document.getElementById('adminPassword').focus();
}

function cancelAdminLogin() {
    document.getElementById('adminLoginDiv').style.display = 'none';
    document.getElementById('adminPassword').value = '';
}

function updateRoleDisplay() {
    let display = document.getElementById('roleDisplay');
    let logoutBtn = document.getElementById('logoutBtn');
    
    if (currentRole === 'student') {
        display.textContent = '👨‍🎓 Student';
        display.className = 'role-badge role-student';
        logoutBtn.style.display = 'inline-block';
    } else if (currentRole === 'admin') {
        display.textContent = '👨‍💼 Admin';
        display.className = 'role-badge role-admin';
        logoutBtn.style.display = 'inline-block';
    } else {
        display.textContent = '👤 Guest';
        display.className = 'role-badge role-guest';
        logoutBtn.style.display = 'none';
    }
}

function showStudentView() {
    // Show all cards
    document.querySelectorAll('.card').forEach(card => {
        if (card.id !== 'loginCard') {
            card.style.display = 'block';
        }
    });
    
    // Hide Admin-only sections
    document.getElementById('addBookCard').style.display = 'none';
    
    alert('👨‍🎓 Welcome Student!\n\nYou can:\n✅ View available books\n✅ Borrow books\n✅ Check your borrowed books\n❌ Cannot add or delete books');
    
    renderBooks();
    updateStats();
    updateBorrowSelect();
}

function showAdminView() {
    // Show all cards
    document.querySelectorAll('.card').forEach(card => {
        if (card.id !== 'loginCard') {
            card.style.display = 'block';
        }
    });
    
    // Show Admin sections
    document.getElementById('addBookCard').style.display = 'block';
    
    alert('👨‍💼 Welcome Admin!\n\nYou can:\n✅ Add books\n✅ Delete books\n✅ Borrow books\n✅ Return books\n✅ Manage all library operations');
    
    renderBooks();
    updateStats();
    updateBorrowSelect();
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        currentRole = 'guest';
        location.reload();
    }
}

function checkAdminAccess() {
    if (currentRole !== 'admin') {
        alert('❌ Access denied! Only Admin can do this.');
        return false;
    }
    return true;
}

function checkStudentAccess() {
    if (currentRole === 'guest') {
        alert('❌ Please login first!');
        return false;
    }
    return true;
}

// ============================================
// 📚 ADD BOOK (Admin Only)
// ============================================
function addBook() {
    if (!checkAdminAccess()) return;
    
    let title = document.getElementById('bookTitle').value.trim();
    let author = document.getElementById('bookAuthor').value.trim();
    let genre = document.getElementById('bookGenre').value.trim() || 'Uncategorized';
    
    if (title === '' || author === '') {
        alert('❌ Please enter both Title and Author!');
        return;
    }
    
    let book = {
        id: Date.now(),
        title: title,
        author: author,
        genre: genre,
        status: 'available',
        borrowedBy: null,
        studentGender: null,
        borrowDate: null,
        dueDate: null,
        dueTimestamp: null
    };
    
    books.push(book);
    
    document.getElementById('bookTitle').value = '';
    document.getElementById('bookAuthor').value = '';
    document.getElementById('bookGenre').value = '';
    document.getElementById('bookTitle').focus();
    
    renderBooks();
    updateStats();
    updateBorrowSelect();
    saveToLocalStorage();
    
    console.log('📚 Book added:', book.title, 'by', book.author);
    alert(`✅ "${book.title}" added successfully!`);
}

// ============================================
// 📖 BORROW BOOK (Student & Admin)
// ============================================
function borrowBook() {
    if (!checkStudentAccess()) return;
    
    let bookId = parseInt(document.getElementById('borrowBookSelect').value);
    let studentName = document.getElementById('studentName').value.trim();
    let studentGender = document.getElementById('studentGender').value;
    let days = parseInt(document.getElementById('borrowDays').value) || 7;
    
    if (!bookId) {
        alert('❌ Please select a book from the list!');
        document.getElementById('borrowBookSelect').focus();
        return;
    }
    
    if (studentName === '') {
        alert('❌ Please enter student name!');
        document.getElementById('studentName').focus();
        return;
    }
    
    if (studentGender === '') {
        alert('❌ Please select gender!');
        document.getElementById('studentGender').focus();
        return;
    }
    
    let book = books.find(b => b.id === bookId);
    if (!book) {
        alert('❌ Book not found!');
        return;
    }
    
    if (book.status !== 'available') {
        alert('❌ This book is already borrowed!');
        return;
    }
    
    // Check if student already has this book
    let existing = books.find(b => 
        b.borrowedBy && 
        b.borrowedBy.toLowerCase() === studentName.toLowerCase() &&
        b.title.toLowerCase() === book.title.toLowerCase() &&
        b.status !== 'available'
    );
    
    if (existing) {
        alert(`⚠️ ${studentName} already borrowed "${book.title}"!`);
        return;
    }
    
    let now = new Date();
    let dueDate = new Date(now);
    dueDate.setDate(dueDate.getDate() + days);
    
    book.status = 'borrowed';
    book.borrowedBy = studentName;
    book.studentGender = studentGender;
    book.borrowDate = now.toLocaleDateString();
    book.dueDate = dueDate.toLocaleDateString();
    book.dueTimestamp = dueDate.getTime();
    
    document.getElementById('studentName').value = '';
    document.getElementById('studentGender').value = '';
    document.getElementById('borrowDays').value = '7';
    document.getElementById('borrowBookSelect').value = '';
    document.getElementById('bookPreview').style.display = 'none';
    
    renderBooks();
    updateStats();
    updateBorrowSelect();
    saveToLocalStorage();
    
    let genderEmoji = studentGender === 'Male' ? '👨' : studentGender === 'Female' ? '👩' : '🌈';
    alert(`✅ Success!\n\n📖 "${book.title}"\n👤 ${genderEmoji} ${studentName}\n📅 Due: ${book.dueDate}\n\nBook borrowed successfully!`);
    
    console.log(`📖 "${book.title}" borrowed by ${genderEmoji} ${studentName}. Due: ${book.dueDate}`);
}

// ============================================
// ↩️ RETURN BOOK (Admin Only)
// ============================================
function returnBook(id) {
    if (!checkAdminAccess()) return;
    
    let book = books.find(b => b.id === id);
    if (!book) return;
    
    if (book.status === 'available') {
        alert('📚 This book is already available!');
        return;
    }
    
    let genderEmoji = book.studentGender === 'Male' ? '👨' : book.studentGender === 'Female' ? '👩' : '🌈';
    let student = book.borrowedBy;
    
    if (confirm(`Return "${book.title}" borrowed by ${genderEmoji} ${student}?`)) {
        book.status = 'available';
        book.borrowedBy = null;
        book.studentGender = null;
        book.borrowDate = null;
        book.dueDate = null;
        book.dueTimestamp = null;
        
        renderBooks();
        updateStats();
        updateBorrowSelect();
        saveToLocalStorage();
        
        console.log(`✅ "${book.title}" returned by ${student}`);
        alert(`✅ "${book.title}" returned successfully!`);
    }
}

// ============================================
// 🗑️ DELETE BOOK (Admin Only)
// ============================================
function deleteBook(id) {
    if (!checkAdminAccess()) return;
    
    let book = books.find(b => b.id === id);
    if (!book) return;
    
    let msg = `Delete "${book.title}" by ${book.author}?`;
    if (book.status !== 'available') {
        let genderEmoji = book.studentGender === 'Male' ? '👨' : book.studentGender === 'Female' ? '👩' : '🌈';
        msg += `\n⚠️ This book is borrowed by ${genderEmoji} ${book.borrowedBy}!`;
    }
    
    if (confirm(msg)) {
        books = books.filter(b => b.id !== id);
        renderBooks();
        updateStats();
        updateBorrowSelect();
        saveToLocalStorage();
        console.log('🗑️ Book deleted:', book.title);
        alert(`🗑️ "${book.title}" deleted!`);
    }
}

// ============================================
// ⚠️ CHECK OVERDUE
// ============================================
function checkOverdue() {
    let today = new Date().getTime();
    let overdueFound = false;
    
    books.forEach(book => {
        if (book.status === 'borrowed' && book.dueTimestamp) {
            if (today > book.dueTimestamp) {
                book.status = 'overdue';
                overdueFound = true;
            }
        }
    });
    
    if (overdueFound) {
        renderBooks();
        updateStats();
        saveToLocalStorage();
        console.log('⚠️ Overdue books checked!');
    }
}

// ============================================
// 📋 RENDER BOOKS
// ============================================
function renderBooks() {
    let tbody = document.getElementById('bookTableBody');
    if (!tbody) return;
    
    checkOverdue();
    
    let filteredBooks = books;
    
    if (searchTerm !== '') {
        filteredBooks = filteredBooks.filter(book => 
            book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
            book.genre.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (book.borrowedBy && book.borrowedBy.toLowerCase().includes(searchTerm.toLowerCase()))
        );
    }
    
    if (filterStatus !== 'all') {
        filteredBooks = filteredBooks.filter(book => book.status === filterStatus);
    }
    
    if (filteredBooks.length === 0) {
        let message = books.length === 0 
            ? '📚 No books in your library. Add one above!' 
            : '🔍 No books match your search.';
        tbody.innerHTML = `<tr><td colspan="7" class="empty-message">${message}</td></tr>`;
        renderAvailableBooks();
        return;
    }
    
    let html = '';
    filteredBooks.forEach((book, index) => {
        let statusClass = '';
        let statusText = '';
        
        if (book.status === 'available') {
            statusClass = 'status-available';
            statusText = '✅ Available';
        } else if (book.status === 'borrowed') {
            statusClass = 'status-borrowed';
            statusText = '📖 Borrowed';
        } else if (book.status === 'overdue') {
            statusClass = 'status-overdue';
            statusText = '⚠️ OVERDUE!';
        }
        
        let borrowInfo = '';
        if (book.status === 'available') {
            borrowInfo = '<span class="borrow-info">📚 In library</span>';
        } else {
            let genderEmoji = book.studentGender === 'Male' ? '👨' : book.studentGender === 'Female' ? '👩' : '🌈';
            let overdueText = book.status === 'overdue' ? 
                '<span class="overdue-text">🔴 OVERDUE!</span>' : '';
            borrowInfo = `
                <div class="borrow-info">
                    <div class="student">${genderEmoji} ${escapeHtml(book.borrowedBy)}</div>
                    <div class="date">📅 Borrowed: ${book.borrowDate}</div>
                    <div class="date">⏰ Due: ${book.dueDate} ${overdueText}</div>
                </div>
            `;
        }
        
        let actions = '';
        if (book.status === 'available') {
            actions = `
                <button class="btn btn-info btn-sm" onclick="quickBorrow(${book.id})">
                    📖 Borrow
                </button>
            `;
        } else {
            actions = `
                <button class="btn btn-success btn-sm" onclick="returnBook(${book.id})">
                    ↩️ Return
                </button>
            `;
        }
        actions += `
            <button class="btn btn-danger btn-sm" onclick="deleteBook(${book.id})">
                🗑️ Delete
            </button>
        `;
        
        html += `
            <tr>
                <td>${index + 1}</td>
                <td><strong>${escapeHtml(book.title)}</strong></td>
                <td>${escapeHtml(book.author)}</td>
                <td>${escapeHtml(book.genre)}</td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                <td>${borrowInfo}</td>
                <td>
                    <div class="actions">
                        ${actions}
                    </div>
                </td>
            </tr>
        `;
    });
    
    tbody.innerHTML = html;
    renderAvailableBooks();
}

// ============================================
// ✅ AVAILABLE BOOKS LIST
// ============================================
function renderAvailableBooks() {
    let container = document.getElementById('availableBooksList');
    if (!container) return;
    
    let availableBooks = books.filter(b => b.status === 'available');
    
    if (availableBooks.length === 0) {
        let totalBooks = books.length;
        let borrowedBooks = books.filter(b => b.status === 'borrowed' || b.status === 'overdue').length;
        
        let message = '';
        if (totalBooks === 0) {
            message = '📚 The library is empty. Add some books using the form above!';
        } else {
            message = `📚 All ${totalBooks} book${totalBooks > 1 ? 's' : ''} are currently borrowed. (${borrowedBooks} borrowed)`;
        }
        
        container.innerHTML = `
            <div style="text-align:center; padding:30px; background:#f8f9fa; border-radius:10px;">
                <div style="font-size:48px; margin-bottom:10px;">📚</div>
                <h3 style="color:#e53e3e;">No Books Available!</h3>
                <p style="color:#666; margin:10px 0;">${message}</p>
                <div style="margin-top:15px; padding:15px; background:#fff5f5; border-radius:8px; border:1px solid #fed7d7;">
                    <p style="color:#555; font-size:14px; margin:0;">
                        💡 <strong>What to do:</strong>
                    </p>
                    <ul style="color:#666; font-size:14px; margin-top:5px; list-style:none; padding:0;">
                        <li>📝 1. Add a new book using the "Add New Book" form above</li>
                        <li>⏳ 2. Wait for someone to return a book</li>
                        <li>📋 3. Check back later for new arrivals</li>
                    </ul>
                </div>
            </div>
        `;
        return;
    }
    
    let html = `
        <div style="margin-bottom:15px; background:#48bb78; color:white; padding:10px 15px; border-radius:8px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap;">
            <span>✅ <strong>${availableBooks.length}</strong> book${availableBooks.length > 1 ? 's' : ''} available</span>
            <span style="font-size:14px;">👆 Click a book to select it, or use the dropdown below</span>
        </div>
        <div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap:15px;">
    `;
    
    availableBooks.forEach(book => {
        html += `
            <div style="background:white; padding:15px; border-radius:10px; border:1px solid #e2e8f0; box-shadow:0 2px 4px rgba(0,0,0,0.05); transition: transform 0.2s; cursor:pointer;"
                 onmouseover="this.style.transform='scale(1.02)'" 
                 onmouseout="this.style.transform='scale(1)'"
                 onclick="selectBookFromList(${book.id})">
                <div style="display:flex; justify-content:space-between; align-items:start;">
                    <div style="flex:1;">
                        <div style="font-weight:bold; font-size:16px; color:#2d3748;">
                            📖 ${escapeHtml(book.title)}
                        </div>
                        <div style="color:#718096; font-size:14px; margin-top:3px;">
                            ✍️ ${escapeHtml(book.author)}
                        </div>
                        <div style="color:#a0aec0; font-size:12px; margin-top:3px;">
                            🏷️ ${escapeHtml(book.genre)}
                        </div>
                    </div>
                    <div style="margin-left:10px;">
                        <span style="background:#48bb78; color:white; padding:4px 12px; border-radius:20px; font-size:12px; font-weight:bold;">
                            ✅ Available
                        </span>
                    </div>
                </div>
                <div style="margin-top:10px;">
                    <button onclick="event.stopPropagation(); quickBorrow(${book.id})" 
                            style="width:100%; padding:8px; background:#4299e1; color:white; border:none; border-radius:6px; font-size:14px; cursor:pointer; font-weight:bold;">
                        📖 Borrow This Book
                    </button>
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    container.innerHTML = html;
}

// ============================================
// 🔍 SELECT BOOK FROM LIST
// ============================================
function selectBookFromList(bookId) {
    let select = document.getElementById('borrowBookSelect');
    select.value = bookId;
    showBookPreview(bookId);
    
    let borrowCard = document.querySelector('.card:has(#borrowBookSelect)');
    if (borrowCard) {
        borrowCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    
    select.style.borderColor = '#48bb78';
    select.style.background = '#f0fff4';
    setTimeout(() => {
        select.style.borderColor = '#ddd';
        select.style.background = 'white';
    }, 2000);
    
    document.getElementById('studentName').focus();
    console.log('📚 Book selected from list:', bookId);
}

// ============================================
// 🔍 SHOW BOOK PREVIEW
// ============================================
function showBookPreview(bookId) {
    let previewDiv = document.getElementById('bookPreview');
    
    if (!bookId || bookId === '') {
        previewDiv.style.display = 'none';
        return;
    }
    
    let book = books.find(b => b.id === parseInt(bookId));
    if (!book) {
        previewDiv.style.display = 'none';
        return;
    }
    
    let html = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap;">
            <div>
                <strong style="font-size:18px;">📖 ${escapeHtml(book.title)}</strong>
                <div style="color:#666; margin-top:5px;">
                    ✍️ ${escapeHtml(book.author)} &nbsp;|&nbsp; 🏷️ ${escapeHtml(book.genre)}
                </div>
            </div>
            <div>
                <span style="background:#48bb78; color:white; padding:4px 15px; border-radius:20px; font-weight:bold; font-size:14px;">
                    ✅ Available
                </span>
            </div>
        </div>
        <div style="margin-top:10px; color:#999; font-size:13px;">
            📅 Ready to borrow
        </div>
    `;
    
    previewDiv.innerHTML = html;
    previewDiv.style.display = 'block';
    previewDiv.style.borderLeft = '4px solid #48bb78';
}

// ============================================
// 📋 UPDATE BORROW SELECT
// ============================================
function updateBorrowSelect() {
    let select = document.getElementById('borrowBookSelect');
    if (!select) return;
    
    let availableBooks = books.filter(b => b.status === 'available');
    
    select.innerHTML = '';
    
    if (availableBooks.length === 0) {
        let totalBooks = books.length;
        let borrowedBooks = books.filter(b => b.status === 'borrowed' || b.status === 'overdue').length;
        
        let message = '📚 No books available';
        if (totalBooks === 0) {
            message = '📚 Library is empty. Add a book first!';
        } else {
            message = `📚 All ${totalBooks} book${totalBooks > 1 ? 's' : ''} are borrowed. (${borrowedBooks} borrowed)`;
        }
        
        let option = document.createElement('option');
        option.value = '';
        option.textContent = message;
        option.disabled = true;
        select.appendChild(option);
        
        let previewDiv = document.getElementById('bookPreview');
        if (previewDiv) {
            previewDiv.style.display = 'block';
            previewDiv.style.borderLeft = '4px solid #e53e3e';
            previewDiv.innerHTML = `
                <div style="color:#e53e3e; text-align:center; padding:10px;">
                    <div style="font-size:24px;">📚</div>
                    <strong>${message}</strong>
                    <div style="color:#999; font-size:13px; margin-top:5px;">
                        ${totalBooks === 0 ? 'Use the "Add New Book" form above.' : 'Please wait for someone to return a book.'}
                    </div>
                </div>
            `;
        }
        return;
    }
    
    let defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = `-- Select a book (${availableBooks.length} available) --`;
    select.appendChild(defaultOption);
    
    availableBooks.forEach(book => {
        let option = document.createElement('option');
        option.value = book.id;
        option.textContent = `${book.title} (${book.author}) - ${book.genre}`;
        select.appendChild(option);
    });
}

// ============================================
// 🚀 QUICK BORROW
// ============================================
function quickBorrow(id) {
    if (!checkStudentAccess()) return;
    
    let book = books.find(b => b.id === id);
    if (!book) return;
    
    let modal = document.createElement('div');
    modal.style.cssText = `
        position:fixed; top:0; left:0; width:100%; height:100%; 
        background:rgba(0,0,0,0.5); display:flex; align-items:center; justify-content:center;
        z-index:9999;
    `;
    
    let box = document.createElement('div');
    box.style.cssText = `
        background:white; padding:30px; border-radius:15px; 
        max-width:400px; width:90%;
        box-shadow:0 20px 60px rgba(0,0,0,0.3);
    `;
    
    box.innerHTML = `
        <h3>📖 Borrow: ${escapeHtml(book.title)}</h3>
        <p style="color:#666;">by ${escapeHtml(book.author)}</p>
        <hr>
        <div style="margin:15px 0;">
            <label style="font-weight:bold; display:block; margin-bottom:5px;">👤 Student Name:</label>
            <input id="quickStudentName" type="text" placeholder="Enter name..." 
                   style="width:100%; padding:10px; border:2px solid #ddd; border-radius:8px; font-size:16px;">
        </div>
        <div style="margin:15px 0;">
            <label style="font-weight:bold; display:block; margin-bottom:5px;">🚻 Gender:</label>
            <select id="quickStudentGender" style="width:100%; padding:10px; border:2px solid #ddd; border-radius:8px; font-size:16px;">
                <option value="">-- Select --</option>
                <option value="Male">👨 Male</option>
                <option value="Female">👩 Female</option>
                <option value="Other">🌈 Other</option>
            </select>
        </div>
        <div style="margin:15px 0;">
            <label style="font-weight:bold; display:block; margin-bottom:5px;">⏰ Days:</label>
            <input id="quickDays" type="number" value="7" min="1" max="30" 
                   style="width:100%; padding:10px; border:2px solid #ddd; border-radius:8px; font-size:16px;">
        </div>
        <div style="display:flex; gap:10px; margin-top:20px;">
            <button onclick="confirmQuickBorrow(${id})" 
                    style="flex:1; padding:12px; background:#48bb78; color:white; border:none; border-radius:8px; font-size:16px; font-weight:bold; cursor:pointer;">
                ✅ Borrow
            </button>
            <button onclick="this.closest('div[style]').parentElement.parentElement.remove()" 
                    style="flex:1; padding:12px; background:#fc8181; color:white; border:none; border-radius:8px; font-size:16px; cursor:pointer;">
                ❌ Cancel
            </button>
        </div>
    `;
    
    modal.appendChild(box);
    document.body.appendChild(modal);
    
    setTimeout(() => {
        document.getElementById('quickStudentName').focus();
    }, 100);
}

function confirmQuickBorrow(id) {
    let name = document.getElementById('quickStudentName').value.trim();
    let gender = document.getElementById('quickStudentGender').value;
    let days = parseInt(document.getElementById('quickDays').value) || 7;
    
    if (name === '') {
        alert('❌ Please enter student name!');
        document.getElementById('quickStudentName').focus();
        return;
    }
    
    if (gender === '') {
        alert('❌ Please select gender!');
        document.getElementById('quickStudentGender').focus();
        return;
    }
    
    document.getElementById('studentName').value = name;
    document.getElementById('studentGender').value = gender;
    document.getElementById('borrowDays').value = days;
    document.getElementById('borrowBookSelect').value = id;
    
    let modal = document.querySelector('div[style*="position:fixed"]');
    if (modal) modal.remove();
    
    borrowBook();
}

// ============================================
// 👨‍🎓 STUDENT PORTAL
// ============================================
function showStudentBooks() {
    if (!checkStudentAccess()) return;
    
    let name = document.getElementById('studentSearchName').value.trim();
    let gender = document.getElementById('studentSearchGender').value;
    let display = document.getElementById('studentBooksDisplay');
    
    if (name === '') {
        alert('❌ Please enter your name!');
        return;
    }
    
    if (gender === '') {
        alert('❌ Please select your gender!');
        return;
    }
    
    let studentBooks = books.filter(b => 
        b.borrowedBy && 
        b.borrowedBy.toLowerCase() === name.toLowerCase() &&
        b.studentGender === gender
    );
    
    display.style.display = 'block';
    
    if (studentBooks.length === 0) {
        let genderEmoji = gender === 'Male' ? '👨' : gender === 'Female' ? '👩' : '🌈';
        display.innerHTML = `
            <div style="background:#f8f9fa; padding:20px; border-radius:10px; text-align:center;">
                <h3>📚 No books borrowed</h3>
                <p style="color:#666;">${genderEmoji} ${escapeHtml(name)}, you haven't borrowed any books yet.</p>
            </div>
        `;
        return;
    }
    
    let genderEmoji = gender === 'Male' ? '👨' : gender === 'Female' ? '👩' : '🌈';
    let html = `
        <div style="background:#f8f9fa; padding:20px; border-radius:10px;">
            <h3>📚 Books borrowed by ${genderEmoji} ${escapeHtml(name)}</h3>
            <div style="overflow-x:auto; margin-top:15px;">
                <table style="width:100%; border-collapse:collapse;">
                    <thead style="background:#4299e1; color:white;">
                        <tr>
                            <th style="padding:10px; text-align:left;">Book</th>
                            <th style="padding:10px; text-align:left;">Author</th>
                            <th style="padding:10px; text-align:left;">Borrowed</th>
                            <th style="padding:10px; text-align:left;">Due Date</th>
                            <th style="padding:10px; text-align:left;">Status</th>
                        </tr>
                    </thead>
                    <tbody>
    `;
    
    let today = new Date().getTime();
    studentBooks.forEach(book => {
        let isOverdue = book.dueTimestamp && today > book.dueTimestamp;
        let statusColor = isOverdue ? '#e53e3e' : '#48bb78';
        let statusText = isOverdue ? '⚠️ OVERDUE!' : '✅ On Time';
        
        html += `
            <tr style="border-bottom:1px solid #eee;">
                <td style="padding:10px;"><strong>${escapeHtml(book.title)}</strong></td>
                <td style="padding:10px;">${escapeHtml(book.author)}</td>
                <td style="padding:10px;">${book.borrowDate || 'N/A'}</td>
                <td style="padding:10px;">${book.dueDate || 'N/A'}</td>
                <td style="padding:10px;">
                    <span style="background:${statusColor}; color:white; padding:4px 12px; border-radius:20px; font-size:12px; font-weight:bold;">
                        ${statusText}
                    </span>
                </td>
            </tr>
        `;
    });
    
    let total = studentBooks.length;
    let overdue = studentBooks.filter(b => b.dueTimestamp && new Date().getTime() > b.dueTimestamp).length;
    
    html += `
                    </tbody>
                </table>
            </div>
            <div style="margin-top:15px; display:flex; gap:20px; flex-wrap:wrap;">
                <div style="background:#ebf8ff; padding:10px 20px; border-radius:8px;">
                    📖 Total Books: <strong>${total}</strong>
                </div>
                <div style="background:#fed7d7; padding:10px 20px; border-radius:8px;">
                    ⚠️ Overdue: <strong style="color:#e53e3e;">${overdue}</strong>
                </div>
            </div>
            <div style="margin-top:15px; background:#fefcbf; padding:10px 20px; border-radius:8px; border-left:4px solid #ed8936;">
                💡 <strong>Reminder:</strong> Please return books on time!
                ${overdue > 0 ? ' 🔴 You have overdue books! Please return them ASAP!' : ''}
            </div>
        </div>
    `;
    
    display.innerHTML = html;
    console.log(`👨‍🎓 Student "${name}" (${gender}) has ${total} books`);
}

function clearStudentView() {
    document.getElementById('studentSearchName').value = '';
    document.getElementById('studentSearchGender').value = '';
    document.getElementById('studentBooksDisplay').style.display = 'none';
    document.getElementById('studentBooksDisplay').innerHTML = '';
}

// ============================================
// 📊 UPDATE STATS
// ============================================
function updateStats() {
    let total = books.length;
    let available = books.filter(b => b.status === 'available').length;
    let borrowed = books.filter(b => b.status === 'borrowed').length;
    let overdue = books.filter(b => b.status === 'overdue').length;
    
    document.getElementById('totalBooks').textContent = total;
    document.getElementById('availableBooks').textContent = available;
    document.getElementById('borrowedBooks').textContent = borrowed;
    document.getElementById('overdueBooks').textContent = overdue;
}

// ============================================
// 🔍 SEARCH BOOKS
// ============================================
function searchBooks() {
    let input = document.getElementById('searchInput');
    let filter = document.getElementById('filterStatus');
    
    searchTerm = input.value.trim();
    filterStatus = filter.value;
    
    renderBooks();
}

function clearSearch() {
    document.getElementById('searchInput').value = '';
    document.getElementById('filterStatus').value = 'all';
    searchTerm = '';
    filterStatus = 'all';
    renderBooks();
}

// ============================================
// 🛡️ ESCAPE HTML
// ============================================
function escapeHtml(text) {
    if (!text) return '';
    let div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============================================
// 💾 LOCAL STORAGE
// ============================================
function saveToLocalStorage() {
    localStorage.setItem('libraryBooks', JSON.stringify(books));
}

function loadFromLocalStorage() {
    let saved = localStorage.getItem('libraryBooks');
    if (saved) {
        try {
            books = JSON.parse(saved);
            renderBooks();
            updateStats();
            updateBorrowSelect();
            console.log('📚 Loaded', books.length, 'books from storage');
        } catch (e) {
            console.error('Error loading books:', e);
        }
    }
}

// ============================================
// 🌙 DARK MODE
// ============================================
function toggleDarkMode() {
    let body = document.body;
    let btn = event ? event.target : document.querySelector('.btn-primary');
    
    body.classList.toggle('dark-mode');
    
    if (btn) {
        btn.textContent = body.classList.contains('dark-mode') ? '☀️ Light Mode' : '🌙 Dark Mode';
    }
    
    localStorage.setItem('darkMode', body.classList.contains('dark-mode'));
}

function loadDarkMode() {
    let isDark = localStorage.getItem('darkMode') === 'true';
    if (isDark) {
        document.body.classList.add('dark-mode');
        let btn = document.querySelector('.btn-primary');
        if (btn) btn.textContent = '☀️ Light Mode';
    }
}

// ============================================
// 📱 QR CODE
// ============================================
function generateQRCode() {
    let url = window.location.href;
    
    let modal = document.createElement('div');
    modal.style.cssText = `
        position:fixed; top:0; left:0; width:100%; height:100%; 
        background:rgba(0,0,0,0.5); display:flex; align-items:center; justify-content:center;
        z-index:9999;
    `;
    modal.onclick = function(e) {
        if (e.target === modal) modal.remove();
    };
    
    let box = document.createElement('div');
    box.style.cssText = `
        background:white; padding:30px; border-radius:15px; 
        max-width:400px; width:90%; max-height:80vh; overflow-y:auto;
        box-shadow:0 20px 60px rgba(0,0,0,0.3);
        text-align:center;
    `;
    box.innerHTML = `
        <h3>📱 Scan to Access Library</h3>
        <p style="color:#666;">Students can scan this QR code to open the library on their phone</p>
        <div style="background:white; padding:20px; display:inline-block; border-radius:10px;">
            <img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(url)}" 
                 alt="QR Code" style="width:200px; height:200px;">
        </div>
        <p style="color:#666; font-size:12px; margin-top:10px; word-break:break-all;">
            URL: ${url}
        </p>
        <button class="btn btn-primary" onclick="copyURL()" style="margin:5px;">📋 Copy URL</button>
        <button onclick="this.closest('div[style]').parentElement.parentElement.remove()" 
                style="margin:5px; padding:10px 25px; border:none; background:#e53e3e; color:white; border-radius:8px; cursor:pointer; font-size:16px; font-weight:bold;">
            ✕ Close
        </button>
    `;
    
    modal.appendChild(box);
    document.body.appendChild(modal);
}

function copyURL() {
    let url = window.location.href;
    navigator.clipboard.writeText(url).then(function() {
        alert('📋 URL copied to clipboard!');
    }).catch(function() {
        prompt('📋 Copy this URL:', url);
    });
}

// ============================================
// 📚 SAMPLE BOOKS
// ============================================
function addSampleBooks() {
    if (books.length === 0) {
        let sampleBooks = [
            { 
                id: Date.now() + 1, 
                title: 'The Great Gatsby', 
                author: 'F. Scott Fitzgerald', 
                genre: 'Fiction', 
                status: 'available',
                borrowedBy: null,
                studentGender: null,
                borrowDate: null,
                dueDate: null,
                dueTimestamp: null
            },
            { 
                id: Date.now() + 2, 
                title: 'To Kill a Mockingbird', 
                author: 'Harper Lee', 
                genre: 'Fiction', 
                status: 'borrowed',
                borrowedBy: 'John Smith',
                studentGender: 'Male',
                borrowDate: new Date().toLocaleDateString(),
                dueDate: new Date(Date.now() + 7*24*60*60*1000).toLocaleDateString(),
                dueTimestamp: Date.now() + 7*24*60*60*1000
            },
            { 
                id: Date.now() + 3, 
                title: '1984', 
                author: 'George Orwell', 
                genre: 'Dystopian', 
                status: 'available',
                borrowedBy: null,
                studentGender: null,
                borrowDate: null,
                dueDate: null,
                dueTimestamp: null
            },
            { 
                id: Date.now() + 4, 
                title: 'Pride and Prejudice', 
                author: 'Jane Austen', 
                genre: 'Romance', 
                status: 'available',
                borrowedBy: null,
                studentGender: null,
                borrowDate: null,
                dueDate: null,
                dueTimestamp: null
            },
            { 
                id: Date.now() + 5, 
                title: 'The Catcher in the Rye', 
                author: 'J.D. Salinger', 
                genre: 'Fiction', 
                status: 'overdue',
                borrowedBy: 'Sarah Lee',
                studentGender: 'Female',
                borrowDate: new Date(Date.now() - 14*24*60*60*1000).toLocaleDateString(),
                dueDate: new Date(Date.now() - 7*24*60*60*1000).toLocaleDateString(),
                dueTimestamp: Date.now() - 7*24*60*60*1000
            }
        ];
        books = sampleBooks;
        renderBooks();
        updateStats();
        updateBorrowSelect();
        saveToLocalStorage();
        console.log('📚 Sample books added!');
    }
}

// ============================================
// ⏰ AUTO CHECK OVERDUE
// ============================================
setInterval(checkOverdue, 60000);

// ============================================
// ⌨️ KEYBOARD SHORTCUTS
// ============================================
document.addEventListener('keydown', function(event) {
    let active = document.activeElement;
    if (active && (active.id === 'studentName' || active.id === 'studentGender' || active.id === 'borrowDays')) {
        if (event.key === 'Enter') {
            borrowBook();
            event.preventDefault();
        }
    }
});

// ============================================
// 🚀 INITIALIZE
// ============================================
window.onload = function() {
    loadFromLocalStorage();
    loadDarkMode();
    addSampleBooks();
    updateBorrowSelect();
    
    console.log('========================================');
    console.log('📚 MY LIBRARY - WITH ROLE BASED ACCESS');
    console.log('========================================');
    console.log('🔐 Roles:');
    console.log('  👨‍🎓 Student - Can borrow and view books');
    console.log('  👨‍💼 Admin - Can add, delete, and manage books');
    console.log('  🔑 Admin Password: admin123');
    console.log('========================================');
};