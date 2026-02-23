/**
 * ОСНОВНА СИСТЕМА БІБЛІОТЕКИ - Рефакторена версія
 * 
 * - SRP: Система делегує кожну задачу спеціалізованому сервісу
 * - OCP: Легко розширювати через нові сервіси/генератори
 * - LSP: Немає проблемних підклассів
 * - ISP: Максимально малі, специфічні інтерфейси
 * - DIP: Залежності від інтерфейсів, а не від конкретних реалізацій
 */

import {
  IBookService,
  IUserService,
  ILoanService,
  ILogger,
  IFineCalculator,
  INotificationService,
  Loan,
  Book,
  User,
} from '../interfaces';
import { ReportGenerator } from './report-generators';

// ========================================
// ФАСАД СИСТЕМИ БІБЛІОТЕКИ - Поєднує всі частини
// ========================================

export class LibrarySystemRefactored {
  constructor(
    private bookService: IBookService,
    private userService: IUserService,
    private loanService: ILoanService,
    private fineCalculator: IFineCalculator,
    private notificationService: INotificationService,
    private logger: ILogger,
    private reportGenerator: ReportGenerator
  ) {
    this.logger.log('📚 Система бібліотеки ініціалізована');
  }

  // ========================================
  // ОПЕРАЦІЇ З КНИГАМИ
  // ========================================

  addBook(id: string, title: string, author: string, isbn: string): void {
    this.bookService.addBook(id, title, author, isbn);
  }

  removeBook(id: string): void {
    this.bookService.removeBook(id);
  }

  getBook(id: string): Book | undefined {
    return this.bookService.getBook(id);
  }

  getAvailableBooks(): Book[] {
    return this.bookService.getAvailableBooks();
  }

  // ========================================
  // ОПЕРАЦІЇ З КОРИСТУВАЧАМИ
  // ========================================

  registerUser(id: string, name: string, email: string): void {
    this.userService.registerUser(id, name, email);
  }

  removeUser(id: string): void {
    this.userService.removeUser(id);
  }

  getUser(id: string): User | undefined {
    return this.userService.getUser(id);
  }

  // ========================================
  // ОПЕРАЦІЇ З ВИДАЧЕЮ / ПОВЕРНЕННЯМ
  // ========================================

  borrowBook(userId: string, bookId: string): void {
    try {
      this.loanService.borrowBook(userId, bookId);
      this.notificationService.notify(
        userId,
        `Вам успішно видана книга ${bookId}`
      );
    } catch (error) {
      this.logger.error(
        `Помилка видачі: ${error instanceof Error ? error.message : String(error)}`
      );
      throw error;
    }
  }

  returnBook(userId: string, bookId: string): void {
    try {
      this.loanService.returnBook(userId, bookId);
      const fines = this.fineCalculator.calculateFines(userId);
      if (fines > 0) {
        this.notificationService.notify(
          userId,
          `Книга повернена. Ви маєте штраф: ${fines} грн`
        );
      } else {
        this.notificationService.notify(userId, 'Книга успішно повернена');
      }
    } catch (error) {
      this.logger.error(
        `Помилка повернення: ${error instanceof Error ? error.message : String(error)}`
      );
      throw error;
    }
  }

  getUserLoans(userId: string): Loan[] {
    return this.loanService.getUserLoans(userId);
  }

  // ========================================
  // ШТРАФИ
  // ========================================

  getUserFines(userId: string): number {
    return this.fineCalculator.calculateFines(userId);
  }

  // ========================================
  // ЗВІТИ - Генеруються в різних форматах
  // ========================================

  generateReport(format: string): string {
    const loans = this.loanService.getUserLoans(''); // Спрощено
    // В реальному коді: отримати всі видачі
    return this.reportGenerator.generate(format, []);
  }

  /**
   * Отримати всі активні видачі (для звіту)
   */
  getAllLoans(): Loan[] {
    // Спрощено - на практиці методу тут треба інший підхід
    const allUsers: { id: string }[] = []; // Отримати всіх користувачів
    return allUsers.flatMap((user) => this.getUserLoans(user.id));
  }

  getReportFormats(): string[] {
    return this.reportGenerator.getAvailableFormats();
  }
}

// ========================================
// РЕКОМЕНДАЦІЇ
// ========================================

/**
 * ПЕРЕВАГИ РЕФАКТОРИНГУ:
 * 
 * 1. SRP ✅
 *    - BookService тільки управляє книгами
 *    - UserService тільки управляє користувачами
 *    - LoanService тільки управляє видачею
 *    - FineCalculator розраховує штрафи
 *    - сервіс сповіщень тільки сповіщає
 * 
 * 2. OCP ✅
 *    - Легко додати новий генератор звітів
 *    - Легко додати нову політику штрафів
 *    - Можна розширювати без змін основного коду
 * 
 * 3. LSP ✅
 *    - Нема проблемних підклассів
 *    - Все повністю заміняється через інтерфейси
 * 
 * 4. ISP ✅
 *    - Кожен сервіс має чіткий, малий інтерфейс
 *    - Клієнти не залежать від непотрібних методів
 * 
 * 5. DIP ✅
 *    - Залежності від IBookService, IUserService, ILoanService
 *    - Легко тестувати з mock-об'єктами
 *    - Легко змінювати реалізацію (БД, файл, memory)
 */
