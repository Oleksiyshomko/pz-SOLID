/**
 * СЕРВІСИ - Бізнес-логіка, розділена згідно з SRP
 * 
 * Кожен сервіс має одну відповідальність
 */

import {
  IBookService,
  IUserService,
  ILoanService,
  IBookRepository,
  IUserRepository,
  ILoanRepository,
  ILogger,
  Book,
  User,
  Loan,
} from '../../interfaces/index';

// ========================================
// СЕРВІС ДЛЯ КНИГ - SRP
// ========================================

export class BookService implements IBookService {
  constructor(
    private bookRepository: IBookRepository,
    private logger: ILogger
  ) {}

  addBook(id: string, title: string, author: string, isbn: string): void {
    const book: Book = {
      id,
      title,
      author,
      isbn,
      available: true,
    };
    this.bookRepository.add(id, book);
    this.logger.log(`Книга додана: ${title}`);
  }

  removeBook(id: string): void {
    const removed = this.bookRepository.remove(id);
    if (removed) {
      this.logger.log(`Книга видалена з ID: ${id}`);
    } else {
      this.logger.warn(`Книга не знайдена з ID: ${id}`);
    }
  }

  getBook(id: string): Book | undefined {
    return this.bookRepository.get(id);
  }

  getAvailableBooks(): Book[] {
    return this.bookRepository.getAvailableBooks();
  }
}

// ========================================
// СЕРВІС ДЛЯ КОРИСТУВАЧІВ - SRP
// ========================================

export class UserService implements IUserService {
  constructor(
    private userRepository: IUserRepository,
    private logger: ILogger
  ) {}

  registerUser(id: string, name: string, email: string): void {
    const user: User = { id, name, email };
    this.userRepository.add(id, user);
    this.logger.log(`Користувач зареєстрований: ${name}`);
  }

  removeUser(id: string): void {
    const removed = this.userRepository.remove(id);
    if (removed) {
      this.logger.log(`Користувач видалений з ID: ${id}`);
    } else {
      this.logger.warn(`Користувач не знайдений з ID: ${id}`);
    }
  }

  getUser(id: string): User | undefined {
    return this.userRepository.get(id);
  }
}

// ========================================
// СЕРВІС ДЛЯ ВИДАЧІ КНИГ - SRP
// ========================================

export class LoanService implements ILoanService {
  constructor(
    private loanRepository: ILoanRepository,
    private bookRepository: IBookRepository,
    private userRepository: IUserRepository,
    private logger: ILogger
  ) {}

  borrowBook(userId: string, bookId: string): void {
    // Перевірка існування користувача
    const user = this.userRepository.get(userId);
    if (!user) {
      throw new Error(`Користувач ${userId} не знайдений`);
    }

    // Перевірка існування книги
    const book = this.bookRepository.get(bookId);
    if (!book) {
      throw new Error(`Книга ${bookId} не знайдена`);
    }

    // Перевірка доступності
    if (!book.available) {
      throw new Error(`Книга ${bookId} недоступна`);
    }

    // Перевірка активної видачі
    const activeLoan = this.loanRepository.getActiveLoan(userId, bookId);
    if (activeLoan) {
      throw new Error(`Користувач уже має цю книгу`);
    }

    // Створення видачі
    const loan: Loan = {
      userId,
      bookId,
      borrowDate: new Date(),
      returnDate: null,
    };

    this.loanRepository.add(loan);
    this.bookRepository.updateAvailability(bookId, false);
    this.logger.log(`Книга ${bookId} видана користувачу ${userId}`);
  }

  returnBook(userId: string, bookId: string): void {
    // Пошук активної видачі
    const loan = this.loanRepository.getActiveLoan(userId, bookId);
    if (!loan) {
      throw new Error(`Активна видача не знайдена`);
    }

    // Поновлення видачі
    loan.returnDate = new Date();
    this.bookRepository.updateAvailability(bookId, true);
    this.logger.log(`Книга ${bookId} повернена користувачем ${userId}`);
  }

  getActiveLoan(userId: string, bookId: string): Loan | undefined {
    return this.loanRepository.getActiveLoan(userId, bookId);
  }

  getUserLoans(userId: string): Loan[] {
    return this.loanRepository.getUserLoans(userId);
  }
}
