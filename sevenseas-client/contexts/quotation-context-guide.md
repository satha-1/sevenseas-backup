# QuotationContext - Usage Guide

The QuotationContext automatically saves and restores quotation form data based on selected lot combinations. This allows users to start creating an agreement, close the form, and return later to continue exactly where they left off.

## How It Works

### Automatic Saving
- Form data is automatically saved to localStorage whenever any input field changes
- Uses a 500ms debounce to avoid excessive saves during rapid typing
- Creates a unique key based on selected lot IDs and site ID
- Only saves when there's meaningful data (not empty forms)

### Automatic Loading
- When opening the form with the same lot combination, saved data is automatically restored
- Merges with any `initialData` prop (initialData takes priority)
- Shows a blue indicator when draft quotation data is loaded

### Automatic Cleanup
- Quotation data is automatically cleared when an agreement is successfully created
- Old quotations (older than 7 days) are automatically cleaned up on app load
- Users can manually clear saved data using the "Clear Saved Data" button

## Integration

### 1. Wrap Your App with QuotationProvider

```tsx
// In your main layout or App component
import { QuotationProvider } from '@/contexts/quotation-context'

export default function RootLayout({ children }) {
  return (
    <QuotationProvider>
      {children}
    </QuotationProvider>
  )
}
```

### 2. Use the Enhanced AgreementForm

```tsx
// The AgreementForm automatically integrates with QuotationContext
import { AgreementForm } from '@/components/agreement-form'

function MyComponent() {
  return (
    <AgreementForm
      selectedLots={lots}
      siteId={siteId}
      projectName={projectName}
      teamId={teamId}
      onClose={handleClose}
      onSubmit={handleSubmit}
      // initialData is optional and will be merged with saved quotation data
      initialData={existingData}
    />
  )
}
```

## Context API

### useQuotation Hook

```tsx
import { useQuotation } from '@/contexts/quotation-context'

function MyComponent() {
  const {
    getQuotationData,      // Get data for specific lot combination
    saveQuotationData,     // Save data for specific lot combination
    clearQuotationData,    // Clear data for specific lot combination
    clearAllQuotations,    // Clear all saved quotations
    getAllQuotationKeys,   // Get all saved quotation keys
    hasQuotation          // Check if quotation exists
  } = useQuotation()
  
  // Example usage
  const lotIds = ['lot1', 'lot2']
  const siteId = 'site123'
  
  const quotationData = getQuotationData(lotIds, siteId)
  const exists = hasQuotation(lotIds, siteId)
  
  saveQuotationData(lotIds, siteId, {
    customerName: 'John Doe',
    advancePayment: 50000
  })
}
```

### useQuotationForLots Hook

```tsx
import { useQuotationForLots } from '@/contexts/quotation-context'

function MyComponent({ lots, siteId }) {
  const {
    quotationData,    // Current quotation data for these lots
    hasQuotation,     // Boolean: does quotation exist
    saveData,         // Function to save data
    clearData         // Function to clear data
  } = useQuotationForLots(lots, siteId)
  
  // Save some data
  saveData({
    customerName: 'Jane Doe',
    paymentType: 'plan'
  })
  
  // Clear data
  clearData()
}
```

## Data Structure

```typescript
interface QuotationData {
  // Customer Information
  customerName?: string
  selectedUser?: UserData | null
  saveUserDetails?: boolean
  userFormData?: UserFormData
  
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
  customPaymentPeriods?: CustomPeriod[]
  remainderMonths?: number
  
  // Pre-calculated installments
  installments?: Installment[]
  
  // Metadata
  lastUpdated: string
  siteId: string
}
```

## User Experience

### Visual Indicators
- **Blue notification bar**: Shows when draft quotation data is loaded
- **Clear Saved Data button**: Allows manual clearing of saved data
- **Automatic cleanup**: No action needed from users

### Behavior
1. **Start Agreement**: User selects lots and opens agreement form
2. **Fill Form**: User enters customer info, payment details, etc.
3. **Close Form**: User closes form (data is automatically saved)
4. **Reopen Form**: User selects same lots again
5. **Restored Data**: Form opens with all previously entered data
6. **Create Agreement**: When submitted, saved data is automatically cleared

### Edge Cases Handled
- **Different lot combinations**: Each combination has separate saved data
- **Multiple sites**: Data is separated by site ID
- **Date handling**: Dates are safely converted between strings and Date objects
- **Storage errors**: Graceful fallback if localStorage is unavailable
- **Data corruption**: Invalid data is ignored, form starts fresh

## Benefits

1. **Improved UX**: Users never lose their work
2. **Flexible Workflow**: Can interrupt and resume agreement creation
3. **Multiple Drafts**: Different lot combinations maintain separate drafts
4. **Automatic Cleanup**: No manual maintenance required
5. **Type Safety**: Full TypeScript support
6. **Performance**: Debounced saves prevent excessive operations

## Storage

- **Location**: Browser localStorage
- **Key Format**: `sevenseas-quotations`
- **Cleanup**: Automatic (7-day retention)
- **Size**: Minimal impact (only meaningful data saved)
- **Privacy**: Data stays in user's browser

## Migration

Existing AgreementForm components will work without changes. The QuotationContext integration is backwards compatible:

- Forms without `initialData` will use saved quotation data if available
- Forms with `initialData` will merge with saved data (initialData takes priority)
- All existing functionality remains unchanged