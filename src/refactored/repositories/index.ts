/**
 * РЕПОЗИТОРІЇ - Абстракції для роботи з даними (DIP)
 * 
 * Це реалізації для зберігання у пам'яті
 * Легко замінити на DB, файл чи інший спосіб
 */

import {
  IBookRepository,
  IUserRepository,
  ILoanRepository,
  Book,
  User,
  Loan,
} from '../../interfaces/index';

// ========================================
// РЕПОЗИТОРІЙ ДЛЯ КНИГ
// ========================================

export class InMemoryBookRepository implements IBookRepository {
  private books: Map<string, Book> = new Map();

  add(id: string, book: Book): void {
    this.books.set(id, book);
  }

  remove(id: string): boolean {
    return this.books.delete(id);
  }

  get(id: string): Book | undefined {
    return this.books.get(id);
  }

  getAll(): Book[] {
    return Array.from(this.books.values());
  }

  updateAvailability(bookId: string, available: boolean): void {
    const book = this.books.get(bookId);
    if (book) {
      book.available = available;
    }
  }

  getAvailableBooks(): Book[] {
    return this.getAll().filter((book) => book.available);
  }
}

// ========================================
// РЕПОЗИТОРІЙ ДЛЯ КОРИСТУВАЧІВ
// ========================================

export class InMemoryUserRepository implements IUserRepository {
  private users: Map<string, User> = new Map();

  add(id: string, user: User): void {
    this.users.set(id, user);
  }

  remove(id: string): boolean {
    return this.users.delete(id);
  }

  get(id: string): User | undefined {
    return this.users.get(id);
  }

  getAll(): User[] {
    return Array.from(this.users.values());
  }
}

// ========================================
// РЕПОЗИТОРІЙ ДЛЯ ВИДАЧ
// ========================================

export class InMemoryLoanRepository implements ILoanRepository {
  private loans: Loan[] = [];

  add(loan: Loan): void {
    this.loans.push(loan);
  }

  getActiveLoan(userId: string, bookId: string): Loan | undefined {
    return this.loans.find(
      (loan) => loan.userId === userId && loan.bookId === bookId && loan.returnDate === null
    );
  }

  getUserLoans(userId: string): Loan[] {
    return this.loans.filter((loan) => loan.userId === userId);
  }

  getOverdueLoans(): Loan[] {
    const now = new Date();
    const twoWeeksMs = 14 * 24 * 60 * 60 * 1000;

    return this.loans.filter(
      (loan) =>
        loan.returnDate === null &&
        now.getTime() - loan.borrowDate.getTime() > twoWeeksMs
    );
  }

  getAll(): Loan[] {
    return this.loans;
  }
}

// ========================================
// РЕКОМЕНДАЦІЇ
// ========================================

/**
 * У реальному коді можна мати інші реалізації:
 * 
 * export class DatabaseBookRepository implements IBookRepository { 
 *   // Збереження у БД
 * }
 * 
 * export class FileSystemBookRepository implements IBookRepository {
 *   // Збереження у файли
 * }
 * 
 * Система буде працювати з будь-якою реалізацією завдяки DIP
 */


