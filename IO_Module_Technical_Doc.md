# IO Module Technical Documentation

## 1. Scope
The **IO (Insertion Orders) module** covers:
- IO listing
- Search/filter/sort/pagination
- Column visibility control
- Create/Edit IO modal
- IO preview modal
- Status actions (Activate/Pause/Delete)
- Navigation from IO to Campaign listing (scoped view)
- Advertiser-context behavior integration

## 2. Data Model (IO Row)
Each IO record includes:
- `id` (string)
- `name` (string)
- `advertiser` (string)
- `startDate` (date string)
- `endDate` (date string)
- `totalBudget` (number)
- `dailyBudget` (number)
- `spendToDate` (number)
- `status` (`Active | Paused | Delivering | Pending | Completed`)
- `linkedCampaigns` (number)
- `kpiGoals` (optional string)
- `attachments` (optional string[])

## 3. Listing Features

### 3.1 Default Visible Columns
By default:
- IO
- Advertiser
- Campaigns
- Budget
- Utilization
- Status
- View
- Action

Not selected by default:
- Dates
- Preview

### 3.2 Column Metrics Selector
- User can toggle optional columns from **Columns** dropdown.
- `View` and `Action` remain fixed at end.
- Outside click closes metrics popover.

### 3.3 Search & Filters
- Search: by IO name or ID.
- Advertiser filter:
  - enabled only when global advertiser is `All advertisers`
  - locked otherwise.
- Status filter: `All status`, `Active`, `Pause`, `Completed`.

### 3.4 Sort
Header sorting available for:
- IO
- Advertiser
- Campaigns
- Dates
- Budget
- Utilization
- Status

### 3.5 Pagination
- Page size: 5 / 10 / 20
- Prev / Next navigation
- Visible count label: `Showing x-y of z IOs`

## 4. Create/Edit IO Form

### 4.1 Mandatory Fields
- Name
- Advertiser
- Start Date
- End Date
- Total Budget
- Daily Budget

### 4.2 Validations
- Required checks on all mandatory fields.
- End date must be valid relative to start date (date consistency logic).
- Numeric fields (`totalBudget`, `dailyBudget`) must be valid positive numbers.
- Advertiser is locked in edit mode and also locked when global advertiser context is not `All advertisers`.
- KPI/Goals text supports up to 600 chars.
- File attachments support:
  - image/*
  - `.pdf`
  - `.txt`
  - `.docx`

### 4.3 Form Behavior
- Create mode button: `Save IO`
- Edit mode button: `Update IO`
- Edit opens with retained field values.
- Cancel closes modal without save.

## 5. Utilization Logic & Formulas

### 5.1 Utilization %
```
utilization = min(100, (spendToDate / max(1, totalBudget)) * 100)
```

### 5.2 Remaining Budget
```
remainingBudget = max(0, totalBudget - spendToDate)
```

### 5.3 Utilization Display
- Progress bar + percentage
- Text: `spendToDate of totalBudget`
- Hover tooltip: `Remaining Budget: $...`

### 5.4 Utilization Color Rules
- `0%` -> gray
- `< 80%` -> green
- `80% to <85%` -> orange
- `>= 85%` -> red

## 6. Status & Action Button Behavior

### 6.1 Action Buttons in Listing
- Edit (pencil)
- Pause/Activate (state-based toggle)
- Delete (trash)

### 6.2 Status Change Rules
- If status is `Active` or `Delivering`, action shows **Pause** button.
  - On confirm: status updates to `Paused`.
- Otherwise action shows **Activate** button.
  - On confirm: status updates to `Active`.

### 6.3 Delete Behavior
- Delete requires confirmation.
- On confirm, IO is removed from listing state.

### 6.4 Completed Status
- Records that are completed remain marked `Completed`.
- Utilization can reach 100%+ (capped visually at 100%).

## 7. View & Preview Features

### 7.1 View
`View` button:
- Navigates to Campaign module
- Applies advertiser filter to selected IO advertiser
- Applies IO campaign scoping (`campaignIoScopedIds`)
- Keeps context source as `insertionOrders`

### 7.2 Preview
Preview modal shows:
- IO name & ID
- Advertiser
- Campaign count
- Date range
- Total budget
- Daily budget
- Spend to date
- More Information (`kpiGoals`) if present
- Attachments if present
- Edit icon in modal header

## 8. Global Advertiser Context Integration
- IO list count and rows are advertiser-scoped.
- Creating/editing IO respects current advertiser context lock.
- Advertiser dropdown in IO listing auto-syncs with global selection rules.

## 9. UI/UX Notes Implemented
- Compact modal-style IO page spacing.
- Improved table alignment for Campaigns and Action columns.
- Distinct colors for View vs Preview controls.
- Responsive table with constrained width and preserved readability.
- Compact Create/Edit modal (reduced width/height and controlled scrolling).
