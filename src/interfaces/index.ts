/**
 * ІНТЕРФЕЙСИ ДЛЯ РЕФАКТОРИНГУ
 * 
 * Дрібні, специфічні інтерфейси, спроектовані згідно з ISP
 * Кожен інтерфейс має одну, чітко визначену відповідальність
 */

// ========================================
// МОДЕЛІ ДАНИХ
// ========================================

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  available?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Loan {
  userId: string;
  bookId: string;
  borrowDate: Date;
  returnDate: Date | null;
}

// ========================================
// ІНТЕРФЕЙСИ СХОВИЩ (Repositories) - DIP
// ========================================

/**
 * Інтерфейси для роботи з даними
 * Система залежить від абстракцій, а не від конкретних реалізацій
 */

export interface IRepository<T> {
  add(id: string, item: T): void;
  remove(id: string): boolean;
  get(id: string): T | undefined;
  getAll(): T[];
}

export interface IBookRepository extends IRepository<Book> {
  updateAvailability(bookId: string, available: boolean): void;
  getAvailableBooks(): Book[];
}

export interface IUserRepository extends IRepository<User> {}

export interface ILoanRepository {
  add(loan: Loan): void;
  getActiveLoan(userId: string, bookId: string): Loan | undefined;
  getUserLoans(userId: string): Loan[];
  getOverdueLoans(): Loan[];
}

// ========================================
// ІНТЕРФЕЙСИ ДЛЯ СЕРВІСІВ - SRP
// ========================================

/**
 * Кожен сервіс має одну відповідальність
 */

export interface IBookService {
  addBook(id: string, title: string, author: string, isbn: string): void;
  removeBook(id: string): void;
  getBook(id: string): Book | undefined;
  getAvailableBooks(): Book[];
}

export interface IUserService {
  registerUser(id: string, name: string, email: string): void;
  removeUser(id: string): void;
  getUser(id: string): User | undefined;
}

export interface ILoanService {
  borrowBook(userId: string, bookId: string): void;
  returnBook(userId: string, bookId: string): void;
  getActiveLoan(userId: string, bookId: string): Loan | undefined;
  getUserLoans(userId: string): Loan[];
}

// ========================================
// ІНТЕРФЕЙСИ ДЛЯ ЗВІТНОСТІ - ISP + OCP
// ========================================

/**
 * Малі, специфічні інтерфейси для різних потреб
 * Можна розширювати без змінення основного коду
 */

export interface IReportGenerator {
  generate(loans: Loan[]): string;
}

export interface IReporter {
  generateReport(): string;
}

// ========================================
// ІНТЕРФЕЙСИ ДЛЯ СПОВІЩЕНЬ
// ========================================

export interface INotificationService {
  notify(userId: string, message: string): void;
}

// ========================================
// ІНТЕРФЕЙСИ ДЛЯ ШТРАФІВ
// ========================================

export interface IFineCalculator {
  calculateFines(userId: string): number;
  calculateOverdueDays(loan: Loan): number;
}

export interface IFinePolicy {
  calculateFine(daysOverdue: number): number;
}

// ========================================
// ІНТЕРФЕЙС ДЛЯ ЛОГУВАННЯ
// ========================================

export interface ILogger {
  log(message: string): void;
  error(message: string): void;
  warn(message: string): void;
}

// ========================================
// ІНТЕРФЕЙС ДЛЯ ПЕРСИСТЕНТНОСТІ
// ========================================

export interface IPersistenceService {
  save(data: unknown, filename: string): void;
  load(filename: string): unknown;
}
