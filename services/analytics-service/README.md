# Analytics Service

A comprehensive analytics and reporting engine for the NileLink platform, providing business intelligence, real-time metrics, and automated reporting capabilities.

## Features

### 1. Sales Analytics

- **Revenue Metrics**: Daily, weekly, monthly revenue tracking
- **Order Analysis**: Order volume, average order value, growth rates
- **Product Performance**: Top-selling products, category analysis
- **Temporal Patterns**: Best-selling hours, daily/weekly trends
- **Geographic Analysis**: Sales by location/branch

### 2. Customer Analytics

- **Customer Metrics**: Total customers, new customers, retention rates
- **Segmentation**: VIP, Premium, Regular, Basic customer segments
- **Lifetime Value**: Customer lifetime value calculations
- **Cohort Analysis**: Customer retention over time
- **Churn Analysis**: Customer churn rates and trends

### 3. Inventory Analytics

- **Stock Levels**: Current stock, reserved stock, available stock
- **Turnover Rates**: Product turnover analysis
- **Alerts**: Low stock, out of stock, reorder suggestions
- **Waste Management**: Shrinkage and waste tracking
- **Forecasting**: Demand forecasting and accuracy metrics

### 4. Delivery Analytics

- **Performance Metrics**: On-time delivery rates, average delivery time
- **Driver Performance**: Individual driver metrics and rankings
- **Route Efficiency**: Route optimization and cost analysis
- **Customer Satisfaction**: Delivery ratings and feedback
- **Cost Analysis**: Delivery costs and profitability

### 5. Payment Analytics

- **Transaction Metrics**: Success rates, failure analysis
- **Payment Methods**: Revenue by payment method
- **Processing Time**: Average transaction processing times
- **Refund Analysis**: Refund rates and reasons
- **Revenue Tracking**: Total revenue and trends

### 6. Reports & Dashboards

- **Executive Dashboard**: High-level KPIs and trends
- **Operational Dashboard**: Real-time operational metrics
- **Financial Dashboard**: Revenue, costs, and profitability
- **Inventory Dashboard**: Stock levels and alerts
- **Delivery Dashboard**: Delivery performance and tracking

### 7. Real-Time Metrics

- **Live Sales**: Today's revenue, orders, and progress toward goals
- **Active Orders**: Current order status and priorities
- **Inventory Status**: Real-time stock levels and alerts
- **Driver Locations**: Live driver tracking and status
- **System Health**: Service status and performance metrics

### 8. Export & Scheduling

- **Export Formats**: PDF, CSV, Excel, JSON
- **Email Delivery**: Automated report delivery
- **Scheduling**: Daily, weekly, monthly automated reports
- **Custom Reports**: Flexible report generation
- **Data Retention**: Configurable data retention policies

## API Endpoints

### Analytics Endpoints

```
GET /api/v1/analytics/sales        - Sales metrics
GET /api/v1/analytics/customers    - Customer metrics
GET /api/v1/analytics/inventory    - Inventory metrics
GET /api/v1/analytics/delivery     - Delivery metrics
GET /api/v1/analytics/payment      - Payment metrics
GET /api/v1/analytics/realtime     - Real-time metrics
POST /api/v1/analytics/subscribe   - Subscribe to real-time updates
```

### Reports Endpoints

```
GET /api/v1/reports/daily          - Daily report
GET /api/v1/reports/weekly         - Weekly report
GET /api/v1/reports/monthly        - Monthly report
POST /api/v1/reports/generate      - Generate custom report
POST /api/v1/reports/schedule      - Schedule automated reports
GET /api/v1/reports/history        - Report history
```

### Dashboards Endpoints

```
GET /api/v1/dashboards/executive   - Executive dashboard
GET /api/v1/dashboards/operational - Operational dashboard
GET /api/v1/dashboards/financial   - Financial dashboard
GET /api/v1/dashboards/inventory   - Inventory dashboard
GET /api/v1/dashboards/delivery    - Delivery dashboard
POST /api/v1/dashboards/custom     - Create custom dashboard
```

### Exports Endpoints

```
POST /api/v1/exports/sales         - Export sales data
POST /api/v1/exports/customers     - Export customer data
POST /api/v1/exports/inventory     - Export inventory data
GET /api/v1/exports/download/:id   - Download export file
POST /api/v1/exports/schedule      - Schedule automated exports
```

## Data Architecture

### Real-Time Data (24 hours)

- Minute-level sales data
- Active order tracking
- Real-time inventory updates
- Live driver locations
- System performance metrics

### Daily Aggregates (2 years)

- Hourly sales summaries
- Daily revenue totals
- Customer acquisition metrics
- Inventory turnover rates
- Delivery performance summaries

### Monthly Aggregates (Forever)

- Monthly revenue trends
- Customer cohort analysis
- Long-term growth metrics
- Seasonal pattern analysis
- Annual performance summaries

### Raw Data (Configurable)

- Transaction details
- Customer interactions
- Inventory movements
- Delivery records
- Audit logs

## Performance Optimization

### Database Optimizations

- **Indexed Queries**: All analytics queries use optimized indexes
- **Materialized Views**: Pre-computed aggregations for fast reporting
- **Connection Pooling**: Efficient database connection management
- **Query Optimization**: Minimal data scanning with targeted queries

### Caching Strategy

- **Redis Caching**: Real-time metrics cached for 5 minutes
- **Database Views**: Pre-aggregated data for common queries
- **CDN Integration**: Static reports and charts served via CDN
- **Lazy Loading**: Data loaded on-demand for large datasets

### Scalability Features

- **Horizontal Scaling**: Stateless service design
- **Load Balancing**: Multiple service instances supported
- **Database Sharding**: Tenant-based data partitioning
- **Background Jobs**: Async data processing and aggregation

## Security & Compliance

### Data Security

- **Multi-Tenant Isolation**: Complete tenant data separation
- **Role-Based Access**: Granular permission system
- **Data Encryption**: Sensitive data encrypted at rest and in transit
- **Audit Logging**: Complete audit trail of all data access

### Privacy Compliance

- **GDPR Compliance**: Data retention and deletion policies
- **Data Minimization**: Only necessary data collected and stored
- **Right to Erasure**: Automated data deletion capabilities
- **Consent Management**: User consent tracking and enforcement

## Integration Examples

### Sales Analytics Integration

```typescript
const salesMetrics = await analyticsService.getSalesMetrics({
  tenantId: 'tenant-uuid',
  startDate: new Date('2024-01-01'),
  endDate: new Date('2024-01-31'),
  branchId: 'branch-uuid',
  groupBy: 'day',
});

console.log('Total Revenue:', salesMetrics.totalRevenue);
console.log('Growth Rate:', salesMetrics.revenueGrowth);
```

### Dashboard Integration

```typescript
const dashboard = await analyticsService.getDashboardData('executive', {
  branchId: 'branch-uuid',
  dateRange: {
    startDate: new Date('2024-01-01'),
    endDate: new Date('2024-01-31'),
  },
});
```

### Report Generation

```typescript
const report = await analyticsService.generateReport({
  type: 'monthly',
  startDate: new Date('2024-01-01'),
  endDate: new Date('2024-01-31'),
  format: 'pdf',
  sections: ['sales_summary', 'customer_summary', 'kpi_summary'],
  includeCharts: true,
  emailTo: ['manager@company.com'],
});
```

### Real-Time Subscription

```typescript
await analyticsService.subscribeToRealTimeData('tenant-uuid', (data) => {
  console.log('Real-time update:', data.todaySales);
  updateDashboard(data);
});
```

## Configuration

### Environment Variables

```bash
NODE_ENV=development
PORT=3007
POSTGRES_URL=postgresql://user:pass@localhost:5432/nilelink
REDIS_URL=redis://localhost:6379
ANALYTICS_CACHE_TTL=300
MAX_QUERY_TIMEOUT=30000
```

### Data Retention Policy

```typescript
const retentionPolicy: DataRetentionPolicy = {
  realTime: {
    retention: 24,
    unit: 'hours',
    aggregationLevel: 'hour',
  },
  daily: {
    retention: 24,
    unit: 'months',
  },
  monthly: {
    retention: 10,
    unit: 'years',
  },
  raw: {
    retention: 12,
    unit: 'months',
  },
};
```

## Deployment

### Docker Deployment

```bash
# Build the service
docker build -t analytics-service ./services/analytics-service

# Run with docker-compose
docker-compose up analytics-service
```

### Manual Deployment

```bash
# Install dependencies
pnpm install

# Build the service
pnpm build

# Start the service
pnpm start
```

### Health Check

```bash
curl http://localhost:3007/health
```

## Monitoring & Observability

### Metrics

- **Response Time**: API endpoint response times
- **Throughput**: Requests per second
- **Error Rate**: Failed request percentage
- **Database Performance**: Query execution times
- **Cache Hit Rate**: Redis cache efficiency

### Alerts

- **High Error Rate**: >5% error rate threshold
- **Slow Queries**: >10 second query execution
- **Database Connection**: Connection pool exhaustion
- **Memory Usage**: >80% memory utilization
- **Disk Space**: <10% available space

### Logging

- **Structured Logging**: JSON-formatted logs
- **Request Tracking**: Correlation IDs for request tracing
- **Error Logging**: Detailed error information
- **Performance Logging**: Query execution metrics

## Testing

### Unit Tests

```bash
pnpm test
```

### Integration Tests

```bash
pnpm test:integration
```

### Load Tests

```bash
pnpm test:load
```

## Support & Documentation

### API Documentation

- **Swagger UI**: Available at `/api/docs`
- **OpenAPI Spec**: Available at `/api/spec`
- **Postman Collection**: Available for download

### Troubleshooting

- **Common Issues**: Check troubleshooting guide
- **Performance Issues**: Review query optimization tips
- **Data Issues**: Verify data integrity checks
- **Integration Issues**: Review API compatibility

### Getting Help

- **Documentation**: Comprehensive guides and examples
- **GitHub Issues**: Bug reports and feature requests
- **Community Forum**: Community support and discussions
- **Enterprise Support**: Available for enterprise customers

## Contributing

### Development Setup

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

### Code Standards

- **TypeScript**: Strict type checking enabled
- **ESLint**: Code linting and formatting
- **Prettier**: Consistent code formatting
- **Testing**: Minimum 80% code coverage required

### Release Process

1. Version bump following semantic versioning
2. Update changelog
3. Create release candidate
4. Run full test suite
5. Deploy to staging environment
6. Deploy to production after approval
