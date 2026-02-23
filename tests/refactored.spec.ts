/// <reference types="jest" />

/**
 * ТЕСТУВАННЯ РЕФАКТОРИНГУ
 * 
 * Тести демонструють користь від дотримання SOLID принципів:
 * - Легко тестувати окремі компоненти
 * - Легко використовувати mock-об'єкти
 * - Тести залежать від інтерфейсів, а не від реалізацій
 */

import {
  BookService,
  UserService,
  LoanService,
} from '../src/refactored/services/index';

import {
  InMemoryBookRepository,
  InMemoryUserRepository,
  InMemoryLoanRepository,
} from '../src/refactored/repositories/index';

import {
  ConsoleLogger,
  FineCalculator,
  StandardFinePolicy,
  ConsoleNotificationService,
} from '../src/refactored/support-services/index';

import {
  HtmlReportGenerator,
  CsvReportGenerator,
  JsonReportGenerator,
  ReportGenerator,
} from '../src/refactored/report-generators/index';

import { LibrarySystemRefactored } from '../src/refactored/index';
import { ILogger } from '../src/interfaces/index';

// ========================================
// MOCK LOGGER ДЛЯ ТЕСТІВ
// ========================================

class MockLogger implements ILogger {
  logs: string[] = [];
  errors: string[] = [];
  warnings: string[] = [];

  log(message: string): void {
    this.logs.push(message);
  }

  error(message: string): void {
    this.errors.push(message);
  }

  warn(message: string): void {
    this.warnings.push(message);
  }
}

// ========================================
// ТЕСТИ
// ========================================

describe('🧪 SOLID Принципи - Рефакторена система', () => {
  let bookRepository: InMemoryBookRepository;
  let userRepository: InMemoryUserRepository;
  let loanRepository: InMemoryLoanRepository;
  let logger: MockLogger;
  let bookService: BookService;
  let userService: UserService;
  let loanService: LoanService;
  let fineCalculator: FineCalculator;
  let library: LibrarySystemRefactored;

  beforeEach(() => {
    // Ініціалізація репозиторіїв
    bookRepository = new InMemoryBookRepository();
    userRepository = new InMemoryUserRepository();
    loanRepository = new InMemoryLoanRepository();
    logger = new MockLogger();

    // Ініціалізація сервісів
    bookService = new BookService(bookRepository, logger);
    userService = new UserService(userRepository, logger);
    loanService = new LoanService(
      loanRepository,
      bookRepository,
      userRepository,
      logger
    );

    // Ініціалізація котів
    const finePolicy = new StandardFinePolicy();
    fineCalculator = new FineCalculator(loanRepository, finePolicy, logger);

    // Ініціалізація системи
    const reportGen = new ReportGenerator();
    const notificationService = new ConsoleNotificationService();

    library = new LibrarySystemRefactored(
      bookService,
      userService,
      loanService,
      fineCalculator,
      notificationService,
      logger,
      reportGen
    );
  });

  // ========================================
  // ТЕСТИ SRP - Кожен сервіс має одну відповідальність
  // ========================================

  describe('✅ SRP (Single Responsibility)', () => {
    test('BookService повинен тільки управляти книгами', () => {
      library.addBook('1', 'Clean Code', 'Robert Martin', 'ISBN-001');
      const book = library.getBook('1');

      expect(book).toBeDefined();
      expect(book?.title).toBe('Clean Code');
    });

    test('UserService повинен тільки управляти користувачами', () => {
      library.registerUser('u1', 'Іван', 'ivan@mail.com');
      const user = library.getUser('u1');

      expect(user).toBeDefined();
      expect(user?.name).toBe('Іван');
    });

    test('LoanService повинен тільки управляти видачею', () => {
      library.addBook('1', 'Clean Code', 'Robert Martin', 'ISBN-001');
      library.registerUser('u1', 'Іван', 'ivan@mail.com');
      library.borrowBook('u1', '1');

      const loans = library.getUserLoans('u1');
      expect(loans).toHaveLength(1);
      expect(loans[0].bookId).toBe('1');
    });
  });

  // ========================================
  // ТЕСТИ OCP - Легко розширювати без змін
  // ========================================

  describe('✅ OCP (Open/Closed Principle)', () => {
    test('Легко додавати нові формати звітів без зміни основного коду', () => {
      const reportGen = new ReportGenerator();
      const formats = reportGen.getAvailableFormats();

      expect(formats).toContain('html');
      expect(formats).toContain('csv');
      expect(formats).toContain('json');
      expect(formats).toContain('xml');
    });

    test('HTML генератор працює коректно', () => {
      library.addBook('1', 'Clean Code', 'Robert Martin', 'ISBN-001');
      library.registerUser('u1', 'Іван', 'ivan@mail.com');
      library.borrowBook('u1', '1');

      const loans = library.getUserLoans('u1');
      const htmlGen = new HtmlReportGenerator();
      const report = htmlGen.generate(loans);

      expect(report).toContain('<table');
      expect(report).toContain('u1');
      expect(report).toContain('1');
    });

    test('CSV генератор працює коректно', () => {
      library.addBook('1', 'Clean Code', 'Robert Martin', 'ISBN-001');
      library.registerUser('u1', 'Іван', 'ivan@mail.com');
      library.borrowBook('u1', '1');

      const loans = library.getUserLoans('u1');
      const csvGen = new CsvReportGenerator();
      const report = csvGen.generate(loans);

      expect(report).toContain('userId');
      expect(report).toContain('u1');
    });
  });

  // ========================================
  // ТЕСТИ ISP - Малі, специфічні інтерфейси
  // ========================================

  describe('✅ ISP (Interface Segregation)', () => {
    test('BookService не має непотрібних методів для користувачів', () => {
      // BookService має тільки методи для книг
      const methods = Object.getOwnPropertyNames(
        Object.getPrototypeOf(bookService)
      );
      expect(methods).toContain('addBook');
      expect(methods).toContain('removeBook');
      expect(methods).not.toContain('registerUser');
      expect(methods).not.toContain('borrowBook');
    });

    test('UserService не має непотрібних методів для книг', () => {
      // UserService має тільки методи для користувачів
      const methods = Object.getOwnPropertyNames(
        Object.getPrototypeOf(userService)
      );
      expect(methods).toContain('registerUser');
      expect(methods).toContain('removeUser');
      expect(methods).not.toContain('addBook');
      expect(methods).not.toContain('borrowBook');
    });
  });

  // ========================================
  // ТЕСТИ DIP - Залежності від абстракцій
  // ========================================

  describe('✅ DIP (Dependency Inversion)', () => {
    test('Сервіси залежать від інтерфейсів, а не від реалізацій', () => {
      // Можемо замінити реалізацію без змін LoanService
      const newLoanRepo = new InMemoryLoanRepository();
      const loanSvc = new LoanService(
        newLoanRepo,
        bookRepository,
        userRepository,
        logger
      );

      library.addBook('1', 'Clean Code', 'Robert Martin', 'ISBN-001');
      library.registerUser('u1', 'Іван', 'ivan@mail.com');

      // Використовуємо новий сервіс з таким же інтерфейсом
      expect(() => loanSvc.borrowBook('u1', '1')).not.toThrow();
    });

    test('Легко тестувати з mock-об\'єктами', () => {
      // Mock logger збирає всі логи
      library.addBook('1', 'Clean Code', 'Robert Martin', 'ISBN-001');

      expect(logger.logs.length).toBeGreaterThan(0);
      expect(logger.logs[logger.logs.length - 1]).toContain('Clean Code');
    });
  });

  // ========================================
  // ІНТЕГРАЦІЙНІ ТЕСТИ
  // ========================================

  describe('🌐 Інтеграційні тести', () => {
    test('Повний цикл видачі та повернення книги', () => {
      library.addBook(
        'book-001',
        'Clean Code',
        'Robert Martin',
        'ISBN-001'
      );
      library.registerUser('user-001', 'Іван', 'ivan@mail.com');

      // Видача
      expect(() =>
        library.borrowBook('user-001', 'book-001')
      ).not.toThrow();
      expect(library.getUserLoans('user-001')).toHaveLength(1);

      // Повернення
      expect(() =>
        library.returnBook('user-001', 'book-001')
      ).not.toThrow();

      const loan = library.getUserLoans('user-001')[0];
      expect(loan.returnDate).not.toBeNull();
    });

    test('Помилка при видачі неіснуючої книги', () => {
      library.registerUser('user-001', 'Іван', 'ivan@mail.com');

      expect(() =>
        library.borrowBook('user-001', 'nonexistent')
      ).toThrow();
    });

    test('Помилка при видачі неіснуючому користувачу', () => {
      library.addBook('book-001', 'Clean Code', 'Robert Martin', 'ISBN-001');

      expect(() =>
        library.borrowBook('nonexistent', 'book-001')
      ).toThrow();
    });

    test('Генерування звітів у різних форматах', () => {
      library.addBook('book-001', 'Clean Code', 'Robert Martin', 'ISBN-001');
      library.registerUser('user-001', 'Іван', 'ivan@mail.com');
      library.borrowBook('user-001', 'book-001');

      const loans = library.getUserLoans('user-001');
      const reportGen = new ReportGenerator();

      const htmlReport = reportGen.generate('html', loans);
      expect(htmlReport.length).toBeGreaterThan(0);

      const csvReport = reportGen.generate('csv', loans);
      expect(csvReport.length).toBeGreaterThan(0);

      const jsonReport = reportGen.generate('json', loans);
      expect(jsonReport.length).toBeGreaterThan(0);
    });
  });
});
