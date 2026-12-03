/**
 * Test de integración: Rutas API de backoffice
 * Verifica que las rutas POST/GET funcionan correctamente con Prisma.
 */

import { describe, it, expect } from "vitest";
import { getContainer } from "@/core/infrastructure/container";

describe("Backoffice API Integration", () => {
  it("Debe permitir crear un cliente y recuperarlo", async () => {
    const container = await getContainer();
    
    // Crear cliente
    const customerData = {
      name: "Cliente de Test",
      email: "test@example.com",
      phone: "+34612345678",
      address: "Calle Test 123",
      city: "Madrid",
      postalCode: "28001",
      country: "ES",
      taxId: "ESA12345678",
      notes: "Test",
    };
    
    const customer = await container.backoffice.createCustomer(customerData, "test-actor");
    expect(customer.id).toBeTruthy();
    expect(customer.name).toBe("Cliente de Test");
    
    // Recuperar cliente
    const recovered = await container.backoffice.getCustomer(customer.id);
    expect(recovered.id).toBe(customer.id);
    expect(recovered.email).toBe("test@example.com");
  });

  it("Debe permitir crear un presupuesto con líneas", async () => {
    const container = await getContainer();
    
    // Crear cliente primero
    const customer = await container.backoffice.createCustomer({
      name: "Cliente Presupuesto",
      email: "presup@example.com",
      phone: "+34612345678",
      address: "Calle Test 123",
      city: "Madrid",
      postalCode: "28001",
      country: "ES",
      taxId: "ES12345678",
      notes: "",
    }, "test-actor");
    
    // Crear presupuesto con número único
    const estimateNumber = `EST-${Date.now()}`;
    const estimate = await container.backoffice.createEstimate({
      customerId: customer.id,
      estimateNumber,
      subtotalAmount: "1000",
      discountAmount: "100",
      discountPercent: "10",
      taxableAmount: "900",
      taxRate: "21",
      taxAmount: "189",
      totalAmount: "1089",
      estimatedCost: "500",
      marginPercent: "50",
      marginAmount: "589",
      status: "draft",
      validUntil: null,
      source: "manual",
      sourcePage: "backoffice",
      customNotes: "Test estimate",
      internalNotes: "Internal test",
      projectId: null,
    }, [
      {
        concept: "Producto test",
        quantity: "10",
        unit: "un",
        unitPrice: "100",
        discountPercent: "0",
        discountAmount: null,
        subtotalAmount: "1000",
        sequence: 1,
        productId: null,
        variantId: null,
      },
    ], "test-actor");
    
    expect(estimate.id).toBeTruthy();
    expect(estimate.estimateNumber).toBe(estimateNumber);
    expect(estimate.lineItems).toHaveLength(1);
  });

  it("Dashboard debe retornar métricas válidas", async () => {
    const container = await getContainer();
    const metrics = await container.backoffice.getDashboardMetrics();
    
    expect(metrics.totalRevenue).toBeDefined();
    expect(metrics.outstandingPayments).toBeDefined();
    expect(metrics.totalCustomers).toBeGreaterThanOrEqual(0);
    expect(metrics.activeProjects).toBeGreaterThanOrEqual(0);
  });
});
