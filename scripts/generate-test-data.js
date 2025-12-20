#!/usr/bin/env node

/**
 * NileLink Test Data Generator
 * Generates realistic test data for development and testing
 * 
 * Usage:
 *   node scripts/generate-test-data.js [options]
 * 
 * Options:
 *   --users=10          Number of test users to generate
 *   --products=20       Number of test products to generate
 *   --orders=30         Number of test orders to generate
 *   --output=test-data  Output file path (without .json extension)
 */

const fs = require('fs');
const path = require('path');

// Parse command line arguments
const args = process.argv.slice(2).reduce((acc, arg) => {
  const [key, value] = arg.split('=');
  acc[key.replace('--', '')] = value || true;
  return acc;
}, {});

const config = {
  users: parseInt(args.users || 10),
  products: parseInt(args.products || 20),
  orders: parseInt(args.orders || 30),
  output: args.output || 'test-data'
};

console.log('\x1b[34m%s\x1b[0m', 'NileLink Test Data Generator');
console.log('============================\n');

// Generate UUIDs
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// Sample data arrays
const firstNames = [
  'Ahmed', 'Fatima', 'Mohamed', 'Aisha', 'Hassan',
  'Leila', 'Omar', 'Noor', 'Ibrahim', 'Hana'
];

const lastNames = [
  'Hassan', 'Ahmed', 'Mohamed', 'Ali', 'Ibrahim',
  'Saleh', 'Khalil', 'Samir', 'Karim', 'Nasser'
];

const domains = ['gmail.com', 'yahoo.com', 'outlook.com', 'example.com'];

const cities = [
  'Cairo', 'Giza', 'Alexandria', 'Aswan', 'Luxor',
  'Hurghada', 'Mansoura', 'Port Said', 'Ismailia', 'Suez'
];

const productNames = [
  'Wireless Headphones', 'Phone Case', 'USB-C Cable', 'Portable Speaker',
  'Screen Protector', 'Laptop Stand', 'USB Hub', 'Phone Mount',
  'Power Bank', 'Keyboard', 'Mouse', 'Monitor Stand', 'Webcam',
  'Microphone', 'Charging Dock', 'Cable Organizer', 'Phone Holder',
  'USB Adapter', 'HDMI Cable', 'Stylus Pen'
];

const categories = ['electronics', 'accessories', 'office', 'home', 'mobile'];

const statuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

// Generator functions
function generateUser(index) {
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  const domain = domains[Math.floor(Math.random() * domains.length)];
  
  return {
    id: `usr-${String(index + 1).padStart(5, '0')}`,
    email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${Math.random().toString().slice(2, 5)}@${domain}`,
    name: `${firstName} ${lastName}`,
    role: ['customer', 'supplier', 'driver'][Math.floor(Math.random() * 3)],
    phone: `+20${Math.floor(Math.random() * 1000000000).toString().padStart(9, '0')}`,
    city: cities[Math.floor(Math.random() * cities.length)],
    createdAt: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString()
  };
}

function generateProduct(index) {
  const price = parseFloat((Math.random() * 300 + 5).toFixed(2));
  const stock = Math.floor(Math.random() * 1000) + 1;
  
  return {
    id: `prd-${String(index + 1).padStart(5, '0')}`,
    name: productNames[Math.floor(Math.random() * productNames.length)],
    description: `High-quality product for your needs. Features: durable, reliable, and affordable.`,
    price: price,
    stock: stock,
    category: categories[Math.floor(Math.random() * categories.length)],
    supplierId: `usr-${String(Math.floor(Math.random() * (config.users * 0.2)) + 1).padStart(5, '0')}`,
    createdAt: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString()
  };
}

function generateOrder(index, products) {
  const status = statuses[Math.floor(Math.random() * statuses.length)];
  const itemCount = Math.floor(Math.random() * 5) + 1;
  const items = [];
  let totalAmount = 0;
  
  for (let i = 0; i < itemCount; i++) {
    const product = products[Math.floor(Math.random() * products.length)];
    const quantity = Math.floor(Math.random() * 5) + 1;
    const itemTotal = product.price * quantity;
    totalAmount += itemTotal;
    
    items.push({
      productId: product.id,
      quantity: quantity,
      unitPrice: product.price,
      subtotal: itemTotal
    });
  }
  
  const createdAt = new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000);
  
  return {
    id: `ord-${String(index + 1).padStart(5, '0')}`,
    userId: `usr-${String(Math.floor(Math.random() * (config.users * 0.8)) + 1).padStart(5, '0')}`,
    items: items,
    status: status,
    totalAmount: parseFloat(totalAmount.toFixed(2)),
    shippingAddress: `${Math.floor(Math.random() * 999) + 1} ${cities[Math.floor(Math.random() * cities.length)]} St`,
    createdAt: createdAt.toISOString(),
    updatedAt: new Date(createdAt.getTime() + Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString()
  };
}

// Generate data
console.log(`Generating ${config.users} test users...`);
const users = Array.from({ length: config.users }, (_, i) => generateUser(i));
console.log(`\x1b[32m✓\x1b[0m ${users.length} users generated`);

console.log(`Generating ${config.products} test products...`);
const products = Array.from({ length: config.products }, (_, i) => generateProduct(i));
console.log(`\x1b[32m✓\x1b[0m ${products.length} products generated`);

console.log(`Generating ${config.orders} test orders...`);
const orders = Array.from({ length: config.orders }, (_, i) => generateOrder(i, products));
console.log(`\x1b[32m✓\x1b[0m ${orders.length} orders generated`);

// Compile data
const testData = {
  metadata: {
    generated: new Date().toISOString(),
    count: {
      users: users.length,
      products: products.length,
      orders: orders.length,
      totalOrderItems: orders.reduce((sum, o) => sum + o.items.length, 0)
    }
  },
  users,
  products,
  orders
};

// Write to file
const outputPath = path.resolve(config.output + '.json');
fs.writeFileSync(outputPath, JSON.stringify(testData, null, 2));

console.log(`\n\x1b[32m============================`);
console.log(`Test data generated successfully!`);
console.log(`===========================\x1b[0m\n`);

console.log(`Output file: ${outputPath}`);
console.log(`File size: ${(fs.statSync(outputPath).size / 1024).toFixed(2)} KB`);
console.log(`\nData Summary:`);
console.log(`  - Users: ${users.length}`);
console.log(`  - Products: ${products.length}`);
console.log(`  - Orders: ${orders.length}`);
console.log(`  - Total order items: ${testData.metadata.count.totalOrderItems}`);
console.log(`\nUsage:`);
console.log(`  - Import this data into your database for testing`);
console.log(`  - Use test endpoints to load this data`);
console.log(`  - Reference in integration tests`);

// Generate usage instructions
const usageInstructions = `
# Test Data Usage

This test data file was generated with:
- ${users.length} test users (customers, suppliers, drivers)
- ${products.length} test products across multiple categories
- ${orders.length} test orders with various statuses

## Import via API

\`\`\`javascript
const testData = require('./${config.output}.json');

// POST /api/v1/test/import
fetch('http://localhost:4000/api/v1/test/import', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(testData)
});
\`\`\`

## Direct Database Import

\`\`\`bash
psql -h localhost -U postgres -d nilelink < import-test-data.sql
\`\`\`

## Use in Tests

\`\`\`javascript
import testData from '../${config.output}.json';

describe('Order Service', () => {
  let testUser, testProducts;
  
  before(() => {
    testUser = testData.users[0];
    testProducts = testData.products.slice(0, 5);
  });
  
  it('should create order with test data', async () => {
    const order = await createOrder(testUser.id, testProducts);
    expect(order).to.exist;
  });
});
\`\`\`
`;

fs.writeFileSync(path.resolve(config.output + '.md'), usageInstructions);
console.log(`\n✓ Usage instructions written to ${config.output}.md`);
