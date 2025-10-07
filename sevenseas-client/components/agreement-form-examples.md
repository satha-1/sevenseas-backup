# Agreement Form - Usage Examples

The `AgreementForm` component now supports an `initialData` prop that allows you to populate the form with existing data for editing scenarios or provide preset values for creating new agreements.

## Interface

```typescript
interface InitialData {
  // Customer Information
  customerName?: string
  selectedUser?: {
    _id: string
    fullName: string
    title: ClientTitle
    firstName: string
    lastName: string
    initials: string
    email: string
    mobile: string
    birthdate?: string
  } | null
  saveUserDetails?: boolean
  userFormData?: {
    title: ClientTitle
    firstName: string
    lastName: string
    initials: string
    email: string
    mobile: string
    birthdate: string
  }
  
  // Payment Information
  advancePayment?: number
  downPayment?: number
  paymentType?: "full" | "plan" | "custom"
  
  // Down Payment Installments
  showDownPaymentInstallments?: boolean
  downPaymentInstallments?: Installment[]
  
  // Payment Plan Configuration
  planStartDate?: Date | string
  planMonths?: number
  
  // Custom Payment Configuration
  customPaymentPeriods?: {
    amount: number
    months: number
    id: string
  }[]
  remainderMonths?: number
  
  // Pre-calculated installments (for editing existing agreements)
  installments?: Installment[]
}
```

## Usage Examples

### 1. Create New Agreement (Default Behavior)
```tsx
<AgreementForm 
  selectedLots={selectedLots}
  siteId={siteId}
  projectName={projectName}
  teamId={teamId}
  onClose={handleClose}
  onSubmit={handleSubmit}
  // No initialData prop - form starts empty
/>
```

### 2. Edit Existing Agreement
```tsx
<AgreementForm 
  selectedLots={selectedLots}
  siteId={siteId}
  projectName={projectName}
  teamId={teamId}
  initialData={{
    customerName: existingAgreement.buyerId.fullName,
    selectedUser: existingAgreement.buyerId,
    advancePayment: existingAgreement.advancedPayment,
    downPayment: existingAgreement.downPayment - existingAgreement.advancedPayment,
    paymentType: "plan",
    planStartDate: new Date(existingAgreement.installments[0].date),
    planMonths: existingAgreement.paymentTermMonths || 12,
    installments: existingAgreement.installments
  }}
  onClose={handleClose}
  onSubmit={handleSubmit}
/>
```

### 3. Create with Preselected Customer
```tsx
<AgreementForm 
  selectedLots={selectedLots}
  siteId={siteId}
  projectName={projectName}
  teamId={teamId}
  initialData={{
    selectedUser: preSelectedCustomer,
    advancePayment: 50000,
    paymentType: "plan",
    planMonths: 18
  }}
  onClose={handleClose}
  onSubmit={handleSubmit}
/>
```

### 4. Create with New Customer Details Pre-filled
```tsx
<AgreementForm 
  selectedLots={selectedLots}
  siteId={siteId}
  projectName={projectName}
  teamId={teamId}
  initialData={{
    saveUserDetails: true,
    userFormData: {
      title: "Mr",
      firstName: "John",
      lastName: "Smith",
      initials: "J.S.",
      email: "john.smith@example.com",
      mobile: "0771234567",
      birthdate: "1985-03-15"
    },
    advancePayment: 25000,
    paymentType: "full"
  }}
  onClose={handleClose}
  onSubmit={handleSubmit}
/>
```

### 5. Create with Custom Payment Plan
```tsx
<AgreementForm 
  selectedLots={selectedLots}
  siteId={siteId}
  projectName={projectName}
  teamId={teamId}
  initialData={{
    customerName: "Jane Doe",
    advancePayment: 100000,
    downPayment: 300000,
    paymentType: "custom",
    planStartDate: "2024-02-01",
    customPaymentPeriods: [
      { amount: 50000, months: 6, id: "period1" },
      { amount: 75000, months: 4, id: "period2" }
    ],
    remainderMonths: 12
  }}
  onClose={handleClose}
  onSubmit={handleSubmit}
/>
```

### 6. Create with Down Payment Installments
```tsx
<AgreementForm 
  selectedLots={selectedLots}
  siteId={siteId}
  projectName={projectName}
  teamId={teamId}
  initialData={{
    customerName: "Mike Johnson",
    advancePayment: 25000,
    downPayment: 200000,
    showDownPaymentInstallments: true,
    downPaymentInstallments: [
      { 
        date: "2024-01-15", 
        amount: 100000, 
        paid: false, 
        type: "downpayment" 
      },
      { 
        date: "2024-02-15", 
        amount: 100000, 
        paid: false, 
        type: "downpayment" 
      }
    ],
    paymentType: "plan",
    planMonths: 24
  }}
  onClose={handleClose}
  onSubmit={handleSubmit}
/>
```

### 7. Template for Different Agreement Types
```tsx
// Full Payment Agreement
const fullPaymentTemplate = {
  advancePayment: 50000,
  paymentType: "full" as const
}

// Standard Payment Plan
const standardPlanTemplate = {
  advancePayment: 100000,
  downPayment: 400000,
  paymentType: "plan" as const,
  planMonths: 18,
  planStartDate: addDays(new Date(), 30)
}

// Flexible Payment Plan
const flexiblePlanTemplate = {
  advancePayment: 75000,
  downPayment: 250000,
  paymentType: "custom" as const,
  customPaymentPeriods: [
    { amount: 30000, months: 12, id: "year1" },
    { amount: 40000, months: 6, id: "year2" }
  ],
  remainderMonths: 6
}

<AgreementForm 
  selectedLots={selectedLots}
  siteId={siteId}
  projectName={projectName}
  teamId={teamId}
  initialData={standardPlanTemplate}
  onClose={handleClose}
  onSubmit={handleSubmit}
/>
```

## Key Features

1. **Flexible Date Handling**: Dates can be provided as Date objects or ISO strings
2. **Partial Data Support**: You can provide only the fields you want to initialize
3. **Customer Scenarios**: Supports existing users, new users, or just name input
4. **Payment Flexibility**: Supports all payment types with their specific configurations
5. **Installment Management**: Can handle pre-calculated installments or generate new ones
6. **Form Validation**: All validation rules still apply to initialized data
7. **Type Safety**: Full TypeScript support with comprehensive interfaces

## Notes

- When `installments` is provided in `initialData`, the form will use those instead of generating new ones
- Date strings are automatically converted to Date objects using safe parsing
- If both `selectedUser` and `customerName` are provided, `selectedUser` takes precedence
- The form maintains all existing functionality and validation when using `initialData`
- Form will generate installments automatically based on payment configuration if no `installments` are provided



<!-- /**
 * Usage Examples:
 * 
 * 1. Edit existing agreement:
 * <AgreementForm 
 *   initialData={{
 *     customerName: "John Doe",
 *     selectedUser: existingUser,
 *     advancePayment: 100000,
 *     downPayment: 500000,
 *     paymentType: "plan",
 *     planStartDate: "2024-01-15",
 *     planMonths: 24,
 *     installments: existingInstallments
 *   }}
 * />
 * 
 * 2. Create with preset customer:
 * <AgreementForm 
 *   initialData={{
 *     selectedUser: preSelectedUser,
 *     advancePayment: 50000,
 *     paymentType: "custom",
 *     customPaymentPeriods: [
 *       { amount: 25000, months: 6, id: "1" }
 *     ],
 *     remainderMonths: 12
 *   }}
 * />
 * 
 * 3. Create with new customer details:
 * <AgreementForm 
 *   initialData={{
 *     saveUserDetails: true,
 *     userFormData: {
 *       title: "Mr",
 *       firstName: "John",
 *       lastName: "Smith",
 *       initials: "J.S.",
 *       email: "john@example.com",
 *       mobile: "0771234567",
 *       birthdate: "1980-05-15"
 *     },
 *     paymentType: "full"
 *   }}
 * />
 * 
 * 4. Edit with down payment installments:
 * <AgreementForm 
 *   initialData={{
 *     customerName: "Jane Doe",
 *     advancePayment: 25000,
 *     downPayment: 200000,
 *     showDownPaymentInstallments: true,
 *     downPaymentInstallments: [
 *       { date: "2024-02-01", amount: 100000, paid: false, type: "downpayment" },
 *       { date: "2024-03-01", amount: 100000, paid: false, type: "downpayment" }
 *     ],
 *     paymentType: "plan",
 *     planMonths: 18
 *   }}
 * />
 */ -->