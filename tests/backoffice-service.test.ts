/**
 * Test exhaustivo: Flujo completo de Fase 2
 * - Crear cliente
 * - Crear presupuesto con 3 partidas (descuentos, margen)
 * - Aceptar presupuesto → genera Proyecto automáticamente
 * - Crear Factura desde Proyecto
 * - Registrar Pago anticipo (idempotencia anti-duplicados)
 * - Verificar persistencia después de reinicio (simulado)
 */

import { describe, it, expect, beforeEach, afterEach } from "vitest";
import path from "node:path";
import { promises as fs } from "node:fs";
import {
  JsonCustomerRepository,
  JsonProjectRepository,
  JsonInvoiceRepository,
  JsonInvoiceLineItemRepository,
  JsonExpenseRepository,
  JsonEstimateRepository,
  JsonEstimateLineItemRepository,
  JsonPaymentRepository,
} from "@/core/infrastructure/persistence/backoffice-json-repositories";
import { JsonAuditLog } from "@/core/infrastructure/persistence/json-repositories";
import { BackofficeService } from "@/core/application/backoffice/backoffice-service";

describe("BackofficeService", () => {
  let testDataDir: string;
  let service: BackofficeService;
  const mockClock = { now: () => new Date("2025-01-15T10:00:00Z") };
  const mockIds = {
    next: ((counter) => (prefix: string) => `${prefix}_test_${++counter}`).call(null, 0),
  };
  const mockAudit = {
    append: async () => {},
  };

  beforeEach(async () => {
    // Crear directorio temporal para cada test
    testDataDir = path.join(process.cwd(), ".test-data-" + Date.now());
    await fs.mkdir(testDataDir, { recursive: true });

    // Instanciar repositorios JSON
    const customers = new JsonCustomerRepository(testDataDir);
    const projects = new JsonProjectRepository(testDataDir);
    const invoices = new JsonInvoiceRepository(testDataDir);
    const invoiceLineItems = new JsonInvoiceLineItemRepository(testDataDir);
    const expenses = new JsonExpenseRepository(testDataDir);
    const estimates = new JsonEstimateRepository(testDataDir);
    const estimateLineItems = new JsonEstimateLineItemRepository(testDataDir);
    const payments = new JsonPaymentRepository(testDataDir);

    // Instanciar servicio
    service = new BackofficeService(
      customers,
      projects,
      invoices,
      invoiceLineItems,
      expenses,
      estimates,
      estimateLineItems,
      payments,
      mockAudit as any,
      mockClock as any,
      mockIds as any,
    );
  });

  afterEach(async () => {
    // Limpiar directorio temporal
    try {
      await fs.rm(testDataDir, { recursive: true, force: true });
    } catch (e) {
      // Ignorar errores de limpieza
    }
  });

  it("Flujo completo: cliente -> presupuesto (3 items) -> proyecto -> anticipo -> persistencia", async () => {
    // ═══ PASO 1: Crear cliente ═══
    const customerData = {
      name: "Cliente Test SA",
      email: "cliente@example.com",
      phone: "+34612345678",
      address: "Calle Principal 123",
      city: "Madrid",
      postalCode: "28001",
      country: "ES",
      taxId: "ESA12345678",
      notes: "Cliente de prueba para Fase 2",
    };
    const customer = await service.createCustomer(customerData, "test-actor");
    expect(customer.id).toMatch(/^cus_/);
    expect(customer.name).toBe("Cliente Test SA");
    console.log("✓ Cliente creado:", customer.id);

    // ═══ PASO 2: Crear presupuesto con 3 partidas ═══
    const estimateData = {
      customerId: customer.id,
      estimateNumber: "EST-2025-001",
      subtotalAmount: "900",
      discountAmount: "90",
      discountPercent: "10",
      taxableAmount: "810",
      taxRate: "21",
      taxAmount: "170.10",
      totalAmount: "980.10",
      estimatedCost: "400",
      marginPercent: "59.19",
      marginAmount: "580.10",
      status: "draft" as const,
      validUntil: "2025-02-15T23:59:59Z",
      source: "admin_manual" as const,
      sourcePage: "backoffice/estimates",
      customNotes: "Presupuesto de prueba",
      internalNotes: "Para testing de Fase 2",
      projectId: null as any,
      createdAt: mockClock.now().toISOString(),
      updatedAt: mockClock.now().toISOString(),
    };

    const lineItemsData = [
      {
        productId: "prod_madera_pino",
        variantId: "var_32x50",
        concept: "Madera de pino aserrada 32x50mm",
        quantity: "100",
        unit: "m",
        unitPrice: "5",
        discountPercent: "0",
        discountAmount: "0",
        subtotalAmount: "500",
      },
      {
        productId: "prod_mano_obra",
        variantId: null,
        concept: "Mano de obra carpintería",
        quantity: "40",
        unit: "h",
        unitPrice: "10",
        discountPercent: "0",
        discountAmount: "0",
        subtotalAmount: "400",
      },
      {
        productId: null,
        variantId: null,
        concept: "Transporte y logística",
        quantity: "1",
        unit: "ud",
        unitPrice: "0",
        discountPercent: "100",
        discountAmount: "0",
        subtotalAmount: "0",
      },
    ];

    const estimate = await service.createEstimate(estimateData, lineItemsData, "test-actor");
    expect(estimate.id).toMatch(/^est_/);
    expect(estimate.estimateNumber).toBe("EST-2025-001");
    expect(estimate.totalAmount).toBe("980.10");
    console.log("✓ Presupuesto creado:", estimate.id, "con", lineItemsData.length, "partidas");

    // ═══ PASO 3: Aceptar presupuesto (auto-genera Proyecto) ═══
    const acceptedEstimate = await service.acceptEstimate(estimate.id, "test-actor");
    expect(acceptedEstimate.status).toBe("accepted");
    expect(acceptedEstimate.projectId).toBeTruthy();
    const projectId = acceptedEstimate.projectId!;
    console.log("✓ Presupuesto aceptado, Proyecto generado:", projectId);

    // Verificar que el Proyecto se creó
    const project = await service.getProject(projectId);
    expect(project.id).toBe(projectId);
    expect(project.customerId).toBe(customer.id);
    expect(project.budget).toBe("980.10");
    console.log("✓ Proyecto verificado:", project.id);

    // ═══ PASO 4: Crear Factura desde Proyecto ═══
    const invoiceData = {
      estimateId: estimate.id,
      customerId: customer.id,
      projectId: projectId,
      invoiceNumber: "INV-2025-001",
      subtotalAmount: "980.10",
      taxRate: "21",
      taxAmount: "205.82",
      totalAmount: "1185.92",
      status: "issued" as const,
      issuedAt: mockClock.now().toISOString(),
      dueDate: new Date("2025-02-15").toISOString(),
      notes: "Factura generada desde presupuesto aceptado",
      internalNotes: "Test Fase 2",
    };

    const invoiceLineItemsData = [
      {
        concept: "Madera de pino aserrada 32x50mm",
        quantity: "100",
        unit: "m",
        unitPrice: "5",
        discountPercent: "0",
        subtotalAmount: "500",
      },
      {
        concept: "Mano de obra carpintería",
        quantity: "40",
        unit: "h",
        unitPrice: "10",
        discountPercent: "0",
        subtotalAmount: "400",
      },
      {
        concept: "Descuento por volumen",
        quantity: "1",
        unit: "ud",
        unitPrice: "-90",
        discountPercent: "0",
        subtotalAmount: "-90",
      },
      {
        concept: "Transporte",
        quantity: "1",
        unit: "ud",
        unitPrice: "170.10",
        discountPercent: "0",
        subtotalAmount: "170.10",
      },
    ];

    const invoice = await service.createInvoice(invoiceData, invoiceLineItemsData, "test-actor");
    expect(invoice.id).toMatch(/^inv_/);
    expect(invoice.invoiceNumber).toBe("INV-2025-001");
    expect(invoice.totalAmount).toBe("1185.92");
    console.log("✓ Factura creada:", invoice.id, "Total:", invoice.totalAmount, "€");

    // ═══ PASO 5: Registrar Pago Anticipo (con idempotencia) ═══
    const paymentData = {
      estimateId: estimate.id,
      projectId: projectId,
      invoiceId: invoice.id,
      amount: "300",
      method: "transfer" as const,
      reference: "TRF-2025-00001",
      date: new Date("2025-01-15T12:00:00Z").toISOString(),
      notes: "Anticipo del 25%",
    };

    const payment1 = await service.recordPayment(paymentData, "test-actor");
    expect(payment1.id).toMatch(/^pay_/);
    expect(payment1.amount).toBe("300");
    expect(payment1.status).toBe("recorded");
    console.log("✓ Pago anticipo registrado:", payment1.id, "Cantidad:", payment1.amount, "€");

    // Verificar idempotencia: intentar registrar el mismo pago de nuevo
    const payment1Again = await service.recordPayment(paymentData, "test-actor");
    expect(payment1Again.id).toBe(payment1.id);
    expect(payment1Again.idempotencyKey).toBe(payment1.idempotencyKey);
    console.log("✓ Idempotencia verificada: mismo pago no duplicado");

    // ═══ PASO 6: Confirmar pago ═══
    const confirmedPayment = await service.confirmPayment(payment1.id, "test-actor");
    expect(confirmedPayment.status).toBe("confirmed");
    expect(confirmedPayment.confirmedBy).toBe("test-actor");
    console.log("✓ Pago confirmado");

    // ═══ PASO 7: Registrar Pago 2 ═══
    const payment2Data = {
      estimateId: estimate.id,
      projectId: projectId,
      invoiceId: invoice.id,
      amount: "400",
      method: "transfer" as const,
      reference: "TRF-2025-00002",
      date: new Date("2025-01-25T14:30:00Z").toISOString(),
      notes: "Pago intermedio",
    };

    const payment2 = await service.recordPayment(payment2Data, "test-actor");
    expect(payment2.id).not.toBe(payment1.id);
    expect(payment2.amount).toBe("400");
    console.log("✓ Segundo pago registrado:", payment2.id);

    // ═══ PASO 8: Verificar persistencia en archivos JSON ═══
    const customerFile = path.join(testDataDir, "customers.json");
    const estimateFile = path.join(testDataDir, "estimates.json");
    const estimateLineItemsFile = path.join(testDataDir, "estimate-line-items.json");
    const projectFile = path.join(testDataDir, "projects.json");
    const invoiceFile = path.join(testDataDir, "invoices.json");
    const invoiceLineItemsFile = path.join(testDataDir, "invoice-line-items.json");
    const paymentFile = path.join(testDataDir, "payments.json");

    const customerJson = JSON.parse(await fs.readFile(customerFile, "utf-8"));
    const estimateJson = JSON.parse(await fs.readFile(estimateFile, "utf-8"));
    const estimateLineItemsJson = JSON.parse(await fs.readFile(estimateLineItemsFile, "utf-8"));
    const projectJson = JSON.parse(await fs.readFile(projectFile, "utf-8"));
    const invoiceJson = JSON.parse(await fs.readFile(invoiceFile, "utf-8"));
    const invoiceLineItemsJson = JSON.parse(await fs.readFile(invoiceLineItemsFile, "utf-8"));
    const paymentJson = JSON.parse(await fs.readFile(paymentFile, "utf-8"));

    expect(customerJson).toHaveLength(1);
    expect(customerJson[0].name).toBe("Cliente Test SA");
    expect(estimateJson).toHaveLength(1);
    expect(estimateLineItemsJson).toHaveLength(3);
    expect(projectJson).toHaveLength(1);
    expect(invoiceJson).toHaveLength(1);
    expect(invoiceLineItemsJson).toHaveLength(4);
    expect(paymentJson).toHaveLength(2);
    console.log("✓ Todos los datos persisten en JSON");

    // ═══ PASO 9: Simular reinicio (crear nuevos repositorios, cargar datos) ═══
    const customers2 = new JsonCustomerRepository(testDataDir);
    const projects2 = new JsonProjectRepository(testDataDir);
    const invoices2 = new JsonInvoiceRepository(testDataDir);
    const invoiceLineItems2 = new JsonInvoiceLineItemRepository(testDataDir);
    const expenses2 = new JsonExpenseRepository(testDataDir);
    const estimates2 = new JsonEstimateRepository(testDataDir);
    const estimateLineItems2 = new JsonEstimateLineItemRepository(testDataDir);
    const payments2 = new JsonPaymentRepository(testDataDir);

    const service2 = new BackofficeService(
      customers2,
      projects2,
      invoices2,
      invoiceLineItems2,
      expenses2,
      estimates2,
      estimateLineItems2,
      payments2,
      mockAudit as any,
      mockClock as any,
      mockIds as any,
    );

    // ═══ PASO 10: Verificar que los datos se recuperan después del reinicio ═══
    const customer2 = await service2.getCustomer(customer.id);
    expect(customer2.id).toBe(customer.id);
    expect(customer2.name).toBe("Cliente Test SA");

    const estimate2 = await service2.getEstimate(estimate.id);
    expect(estimate2.id).toBe(estimate.id);
    expect(estimate2.totalAmount).toBe("980.10");
    expect(estimate2.projectId).toBe(projectId);

    const project2 = await service2.getProject(projectId);
    expect(project2.id).toBe(projectId);

    const invoice2 = await service2.getInvoice(invoice.id);
    expect(invoice2.id).toBe(invoice.id);
    expect(invoice2.totalAmount).toBe("1185.92");

    const paymentsRecovered = await service2.listPaymentsByEstimate(estimate.id);
    expect(paymentsRecovered).toHaveLength(2);
    expect(paymentsRecovered[0].amount).toBe("300");
    expect(paymentsRecovered[1].amount).toBe("400");

    const confirmedRecovered = paymentsRecovered.find((p) => p.id === payment1.id);
    expect(confirmedRecovered?.status).toBe("confirmed");

    console.log("✓ Todos los datos recuperados correctamente después del reinicio");

    // ═══ VERIFICACIÓN FINAL ═══
    const metrics = await service2.getDashboardMetrics();
    expect(metrics.totalRevenue).toBe("300.00"); // Solo pago confirmado (formateado con .toFixed(2))
    expect(metrics.outstandingPayments).toBe("1185.92"); // Factura no pagada
    expect(metrics.totalCustomers).toBe(1);
    expect(metrics.activeProjects).toBe(1);
    console.log("✓ Métricas del dashboard correctas");
    console.log("FLUJO COMPLETO VERIFICADO ✓");
  });

  it("Debe prevenir duplicación de pagos con idempotencyKey", async () => {
    const customer = await service.createCustomer(
      {
        name: "Test Customer",
        email: "test@example.com",
        phone: "+34600000000",
        address: "Test St",
        city: "Test City",
        postalCode: "00000",
        country: "ES",
        taxId: "ES00000000",
        notes: "",
      },
      "test",
    );

    const estimate = await service.createEstimate(
      {
        customerId: customer.id,
        estimateNumber: "TEST-001",
        subtotalAmount: "100",
        discountAmount: "0",
        discountPercent: "0",
        taxableAmount: "100",
        taxRate: "21",
        taxAmount: "21",
        totalAmount: "121",
        estimatedCost: "50",
        marginPercent: "58.68",
        marginAmount: "71",
        status: "draft",
        validUntil: null as any,
        source: "admin_manual",
        sourcePage: "",
        customNotes: "",
        internalNotes: "",
        projectId: null as any,
        createdAt: mockClock.now().toISOString(),
        updatedAt: mockClock.now().toISOString(),
      },
      [],
      "test",
    );

    const paymentData = {
      estimateId: estimate.id,
      projectId: null as any,
      invoiceId: null as any,
      amount: "50",
      method: "transfer" as const,
      reference: "REF-001",
      date: new Date("2025-01-15T10:00:00Z").toISOString(),
      notes: "Test payment",
    };

    // Registrar pago 3 veces con los mismos datos
    const p1 = await service.recordPayment(paymentData, "user1");
    const p2 = await service.recordPayment(paymentData, "user2");
    const p3 = await service.recordPayment(paymentData, "user3");

    // Todos deben tener el mismo ID (idempotencia)
    expect(p1.id).toBe(p2.id);
    expect(p2.id).toBe(p3.id);
    expect(p1.idempotencyKey).toBe(p2.idempotencyKey);
    expect(p2.idempotencyKey).toBe(p3.idempotencyKey);

    // Verificar que solo hay un pago en la lista
    const payments = await service.listPaymentsByEstimate(estimate.id);
    expect(payments).toHaveLength(1);

    console.log("✓ Anti-duplicación de pagos verificada");
  });

  it("Debe rechazar operaciones en estado inválido", async () => {
    const customer = await service.createCustomer(
      {
        name: "Test",
        email: "test@example.com",
        phone: "",
        address: "",
        city: "",
        postalCode: "",
        country: "ES",
        taxId: "",
        notes: "",
      },
      "test",
    );

    const estimate = await service.createEstimate(
      {
        customerId: customer.id,
        estimateNumber: "TEST-001",
        subtotalAmount: "100",
        discountAmount: "0",
        discountPercent: "0",
        taxableAmount: "100",
        taxRate: "21",
        taxAmount: "21",
        totalAmount: "121",
        estimatedCost: "50",
        marginPercent: "58.68",
        marginAmount: "71",
        status: "rejected",
        validUntil: null as any,
        source: "admin_manual",
        sourcePage: "",
        customNotes: "",
        internalNotes: "",
        projectId: null as any,
        createdAt: mockClock.now().toISOString(),
        updatedAt: mockClock.now().toISOString(),
      },
      [],
      "test",
    );

    // No se puede aceptar un presupuesto rechazado
    try {
      await service.acceptEstimate(estimate.id, "test");
      expect.fail("Debería haber lanzado un error");
    } catch (e: any) {
      expect(e.code).toBe("conflict");
    }

    console.log("✓ Validación de estado correcta");
  });
});
