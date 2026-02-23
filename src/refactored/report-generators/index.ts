/**
 * ГЕНЕРАТОРИ ЗВІТІВ - OCP + ISP
 * 
 * Розширюється через нові класи, а не редагування існуючих (OCP)
 * Кожна реалізація має свій інтерфейс (ISP)
 */

import { IReportGenerator, Loan } from '../../interfaces/index';

// ========================================
// HTML ГЕНЕРАТОР
// ========================================

export class HtmlReportGenerator implements IReportGenerator {
  generate(loans: Loan[]): string {
    let html = '<html><table border="1"><tr><th>User ID</th><th>Book ID</th><th>Бorrow Date</th><th>Return Date</th></tr>';

    for (const loan of loans) {
      const returnDate = loan.returnDate ? loan.returnDate.toISOString() : 'Not returned';
      html += `<tr><td>${loan.userId}</td><td>${loan.bookId}</td><td>${loan.borrowDate.toISOString()}</td><td>${returnDate}</td></tr>`;
    }

    html += '</table></html>';
    return html;
  }
}

// ========================================
// CSV ГЕНЕРАТОР
// ========================================

export class CsvReportGenerator implements IReportGenerator {
  generate(loans: Loan[]): string {
    let csv = 'userId,bookId,borrowDate,returnDate\n';

    for (const loan of loans) {
      const returnDate = loan.returnDate ? loan.returnDate.toISOString() : 'Not returned';
      csv += `${loan.userId},${loan.bookId},${loan.borrowDate.toISOString()},${returnDate}\n`;
    }

    return csv;
  }
}

// ========================================
// JSON ГЕНЕРАТОР
// ========================================

export class JsonReportGenerator implements IReportGenerator {
  generate(loans: Loan[]): string {
    return JSON.stringify(loans, null, 2);
  }
}

// ========================================
// XML ГЕНЕРАТОР
// ========================================

export class XmlReportGenerator implements IReportGenerator {
  generate(loans: Loan[]): string {
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<loans>\n';

    for (const loan of loans) {
      xml += `  <loan>\n`;
      xml += `    <userId>${this.escapeXml(loan.userId)}</userId>\n`;
      xml += `    <bookId>${this.escapeXml(loan.bookId)}</bookId>\n`;
      xml += `    <borrowDate>${loan.borrowDate.toISOString()}</borrowDate>\n`;
      const returnDate = loan.returnDate ? loan.returnDate.toISOString() : '';
      xml += `    <returnDate>${returnDate}</returnDate>\n`;
      xml += `  </loan>\n`;
    }

    xml += '</loans>';
    return xml;
  }

  private escapeXml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }
}

// ========================================
// МОНІТОР ЗВІТІВ - Фасад для різних генераторів
// ========================================

export class ReportGenerator {
  private generators: Map<string, IReportGenerator> = new Map();

  constructor() {
    this.generators.set('html', new HtmlReportGenerator());
    this.generators.set('csv', new CsvReportGenerator());
    this.generators.set('json', new JsonReportGenerator());
    this.generators.set('xml', new XmlReportGenerator());
  }

  /**
   * Генерує звіт у вказаному форматі
   * Можна легко додати нові формати без зміни цього класу (OCP)
   */
  generate(format: string, loans: Loan[]): string {
    const generator = this.generators.get(format.toLowerCase());
    if (!generator) {
      throw new Error(`Невідомий формат: ${format}`);
    }
    return generator.generate(loans);
  }

  /**
   * Реєстрація нового генератора (розширення)
   */
  registerGenerator(format: string, generator: IReportGenerator): void {
    this.generators.set(format.toLowerCase(), generator);
  }

  /**
   * Отримання доступних форматів
   */
  getAvailableFormats(): string[] {
    return Array.from(this.generators.keys());
  }
}
