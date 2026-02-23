/**
 * ДОПОМІЖНІ СЕРВІСИ - SRP + DIP
 * 
 * Кожен сервіс має одну відповідальність
 * Система залежить від інтерфейсів, а не від конкретних реалізацій
 */

import {
  IFineCalculator,
  IFinePolicy,
  INotificationService,
  ILogger,
  ILoanRepository,
  Loan,
} from '../../interfaces/index';

// ========================================
// ПОЛІТИКА ШТРАФІВ - Розширюємо без змін
// ========================================

export class StandardFinePolicy implements IFinePolicy {
  /**
   * Розраховує штраф для затримання на N днів
   * 10 гривень за день затримання
   */
  calculateFine(daysOverdue: number): number {
    if (daysOverdue <= 0) return 0;
    return daysOverdue * 10; // 10 грн за день
  }
}

export class PremiumFinePolicy implements IFinePolicy {
  /**
   * Premium користувачі платять 50% від звичайного штрафу
   */
  calculateFine(daysOverdue: number): number {
    if (daysOverdue <= 0) return 0;
    return (daysOverdue * 10 * 0.5); // 5 грн за день
  }
}

// ========================================
// КАЛЬКУЛЯТОР ШТРАФІВ - SRP
// ========================================

export class FineCalculator implements IFineCalculator {
  private readonly LOAN_DURATION_DAYS = 14;

  constructor(
    private loanRepository: ILoanRepository,
    private finePolicy: IFinePolicy,
    private logger: ILogger
  ) {}

  calculateFines(userId: string): number {
    const loans = this.loanRepository.getUserLoans(userId);
    let totalFines = 0;

    for (const loan of loans) {
      const daysOverdue = this.calculateOverdueDays(loan);
      if (daysOverdue > 0) {
        const fine = this.finePolicy.calculateFine(daysOverdue);
        totalFines += fine;
      }
    }

    this.logger.log(`Розраховані штрафи для користувача ${userId}: ${totalFines} грн`);
    return totalFines;
  }

  calculateOverdueDays(loan: Loan): number {
    // Якщо книга повернена, штрафу немає
    if (loan.returnDate !== null) {
      return 0;
    }

    const now = new Date();
    const daysElapsed =
      (now.getTime() - loan.borrowDate.getTime()) / (1000 * 60 * 60 * 24);
    const daysOverdue = daysElapsed - this.LOAN_DURATION_DAYS;

    return Math.max(0, Math.ceil(daysOverdue));
  }
}

// ========================================
// СЕРВІС СПОВІЩЕНЬ - ISP (Базовий)
// ========================================

export class ConsoleNotificationService implements INotificationService {
  notify(userId: string, message: string): void {
    console.log(`📧 Сповіщення для ${userId}: ${message}`);
  }
}

export class EmailNotificationService implements INotificationService {
  notify(userId: string, message: string): void {
    // У реальному коді: відправля email
    console.log(`📧 Email надіслано ${userId}: ${message}`);
  }
}

export class SmsNotificationService implements INotificationService {
  notify(userId: string, message: string): void {
    // У реальному коді: відправляє SMS
    console.log(`📱 SMS надіслано ${userId}: ${message}`);
  }
}

// ========================================
// СЕРВІС ЛОГУВАННЯ - SRP
// ========================================

export class ConsoleLogger implements ILogger {
  log(message: string): void {
    console.log(`[INFO] ${new Date().toISOString()}: ${message}`);
  }

  error(message: string): void {
    console.error(`[ERROR] ${new Date().toISOString()}: ${message}`);
  }

  warn(message: string): void {
    console.warn(`[WARN] ${new Date().toISOString()}: ${message}`);
  }
}

export class FileLogger implements ILogger {
  constructor(private filename: string = 'library.log') {}

  log(message: string): void {
    this.writeLog(`[INFO] ${new Date().toISOString()}: ${message}`);
  }

  error(message: string): void {
    this.writeLog(`[ERROR] ${new Date().toISOString()}: ${message}`);
  }

  warn(message: string): void {
    this.writeLog(`[WARN] ${new Date().toISOString()}: ${message}`);
  }

  private writeLog(message: string): void {
    // У реальному коді: запис у файл
    console.log(`[FILE LOGGER -> ${this.filename}] ${message}`);
  }
}

// ========================================
// МУЛЬТИПЛЕКСЕР ЛОГУВАНЬ
// ========================================

export class CompositeLogger implements ILogger {
  private loggers: ILogger[] = [];

  addLogger(logger: ILogger): void {
    this.loggers.push(logger);
  }

  log(message: string): void {
    this.loggers.forEach((logger) => logger.log(message));
  }

  error(message: string): void {
    this.loggers.forEach((logger) => logger.error(message));
  }

  warn(message: string): void {
    this.loggers.forEach((logger) => logger.warn(message));
  }
}
