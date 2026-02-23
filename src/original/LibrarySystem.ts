/**
 * ВИХІДНИЙ КОД З ПОРУШЕННЯМИ SOLID ПРИНЦИПІВ
 * 
 * Цей файл демонструє анти-SOLID паттерни, які будуть виправлені при рефакторингу:
 * - SRP порушення: клас робить занадто багато
 * - OCP порушення: потрібно змінювати клас, щоб додати нову функціональність
 * - LSP порушення: класи-нащадки не підтримують контракт базового класу
 * - ISP порушення: великі інтерфейси із непотрібними методами
 * - DIP порушення: прямі залежності від конкретних реалізацій
 */

//  ПОРУШЕННЯ SRP + OCP + DIP: Один клас робить усе
export class LibrarySystem {
  private books: Map<string, Book> = new Map();
  private users: Map<string, User> = new Map();
  private loans: Loan[] = [];

  // Додавання книги
  addBook(id: string, title: string, author: string, isbn: string): void {
    this.books.set(id, { id, title, author, isbn, available: true });
  }

  // Видалення книги
  removeBook(id: string): void {
    this.books.delete(id);
  }

  // Реєстрація користувача
  registerUser(id: string, name: string, email: string): void {
    this.users.set(id, { id, name, email });
  }

  // Видалення користувача
  removeUser(id: string): void {
    this.users.delete(id);
  }

  // Видача книги
  borrowBook(userId: string, bookId: string): void {
    const user = this.users.get(userId);
    const book = this.books.get(bookId);

    if (!user || !book || !book.available) {
      throw new Error('Неможливо видати книгу');
    }

    book.available = false;
    this.loans.push({
      userId,
      bookId,
      borrowDate: new Date(),
      returnDate: null,
    });
  }

  // Повернення книги
  returnBook(userId: string, bookId: string): void {
    const loan = this.loans.find(
      (l) => l.userId === userId && l.bookId === bookId && l.returnDate === null
    );

    if (!loan) {
      throw new Error('Видачі не знайдено');
    }

    loan.returnDate = new Date();
    const book = this.books.get(bookId);
    if (book) {
      book.available = true;
    }
  }

  //  ПОРУШЕННЯ ISP: HTML-специфічні методи в системі управління
  generateHtmlReport(): string {
    let html = '<html><table>';
    for (const loan of this.loans) {
      html += `<tr><td>${loan.userId}</td><td>${loan.bookId}</td></tr>`;
    }
    html += '</table></html>';
    return html;
  }

  // CSV-специфічні методи
  generateCsvReport(): string {
    let csv = 'userId,bookId\n';
    for (const loan of this.loans) {
      csv += `${loan.userId},${loan.bookId}\n`;
    }
    return csv;
  }

  // Відправка email
  sendEmailNotification(userId: string, message: string): void {
    console.log(`Надсилаю email користувачу ${userId}: ${message}`);
    // Реальна логіка відправки
  }

  // Логування
  logActivity(activity: string): void {
    console.log(`[${new Date().toISOString()}] ${activity}`);
  }

  // Збереження у файл
  saveToFile(filename: string): void {
    console.log(`Зберігаю дані до ${filename}`);
    // Реальна логіка збереження
  }

  // Отримання звіту
  getUnpaidFines(userId: string): number {
    //  ПОРУШЕННЯ DIP: Прямі залежності від деталей реалізації
    const user = this.users.get(userId);
    if (!user) return 0;

    let fines = 0;
    const now = new Date();

    for (const loan of this.loans) {
      if (loan.userId === userId && loan.returnDate === null) {
        const daysOverdue = (now.getTime() - loan.borrowDate.getTime()) / (1000 * 60 * 60 * 24);
        if (daysOverdue > 14) {
          fines += (daysOverdue - 14) * 10; // 10 грн за день затримання
        }
      }
    }

    return fines;
  }
}

//  ПОРУШЕННЯ LSP: Підклас не повністю замінює батьківський клас
export class PremiumLibrarySystem extends LibrarySystem {
  private premiumUsers: Set<string> = new Set();

  addPremiumUser(userId: string): void {
    this.premiumUsers.add(userId);
  }

  //  Розширює поведінку - порушує контракт LSP
  borrowBook(userId: string, bookId: string): void {
    if (!this.premiumUsers.has(userId)) {
      super.borrowBook(userId, bookId);
    } else {
      // Premium користувачі можуть брати більше книг без обмежень
      console.log('Premium користувач отримав книгу без перевірок');
    }
  }
}

// Ще одна неправильна розширення
export class AdminLibrarySystem extends LibrarySystem {
  //  Кидає помилку замість реалізації
  borrowBook(userId: string, bookId: string): void {
    throw new Error('Адміни не можуть брати книги');
  }
}

// Типи даних
export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  available: boolean;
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
