# DocFlow - Google Docs Formatting Automation

DocFlow is a productivity add-on for Google Docs that automates and enforces document formatting based on deterministic, rule-based logic. It provides a lightweight sidebar interface with powerful formatting capabilities while remaining extensible for future AI-driven features.

## Project Structure

```
/Users/hrishaan/Documents/DocFlow/
├── Code.gs              # Main entry point, menu setup, and sidebar launcher
├── Formatter.gs         # Core formatting logic and paragraph manipulation
├── Utils.gs             # Utility functions, type conversions, and helpers
├── sidebar.html         # Sidebar UI (HTML + CSS + vanilla JavaScript)
├── appsscript.json      # Google Apps Script project manifest
└── README.md            # This file
```

## Features

### Current Implementation

#### 1. **Format Selection as Heading**
- User selects text in the document
- DocFlow promotes all paragraphs touched by the selection to the chosen heading level
- Heading level is selectable (H1–H6 or Normal)
- Safe handling of text spanning multiple paragraphs

#### 2. **Format Last Paragraph as Heading**
- Formats the last non-empty paragraph in the document
- If text is selected, formats the first paragraph in the selection instead
- Fallback behavior: safely finds the last visible paragraph

#### 3. **Clear Heading Format**
- Removes heading formatting from selected text
- Converts headings back to normal paragraph text

#### 4. **Auto-Format Document**
- Applies rule-based formatting across the entire document
- **Current rules:**
  - Lines ending with a colon (`:`), less than 80 characters, become `HEADING3`
- Extensible framework for adding more rules (capitalization, punctuation, etc.)

#### 5. **Document Statistics**
- Live count of paragraphs, headings, and list items
- Refreshable stats panel in the sidebar
- Helps users understand document structure at a glance

### Architecture

#### Backend (Google Apps Script)

**Code.gs** – Entry point and UI orchestration
- `onOpen(e)` – Adds DocFlow menu to Google Docs
- `showSidebar()` – Opens the sidebar UI

**Formatter.gs** – Core formatting engine
- `formatSelectionAsHeading(headingLevel)` – Formats selected text
- `formatLastParagraphAsHeading(headingLevel)` – Formats last paragraph
- `formatEntireDocument()` – Applies auto-formatting rules
- `clearHeadingFormatting()` – Removes heading formatting

**Utils.gs** – Helper functions
- `getHeadingName(headingLevel)` – Converts enum to readable name
- `getHeadingEnum(headingName)` – Converts readable name to enum
- `getDocumentStats()` – Returns paragraph/heading counts
- `logMessage(message, level)` – Logs to Apps Script console
- `isValidHeadingLevel(headingLevel)` – Validates heading levels
- `getSafeText(element)` – Safely extracts text from elements
- `getAvailableHeadings()` – Returns available heading options for UI

#### Frontend (HTML/CSS/JavaScript)

**sidebar.html** – Complete sidebar interface
- Clean, modern design (Material Design inspired)
- Heading level selector (dropdown)
- Action buttons (format selection, format last, clear, auto-format)
- Document statistics panel
- Alert messages (success/error)
- Loading indicators
- Real-time stats refresh

## How to Use

### Installation

1. Open Google Docs and navigate to **Extensions > Apps Script**
2. Replace the default `Code.gs` with the provided `Code.gs`
3. Create new files:
   - `Formatter.gs` – Copy the formatter module
   - `Utils.gs` – Copy the utils module
   - `sidebar.html` – Copy the sidebar (right-click on file list → HTML)
4. Save and return to your document
5. Refresh the page; you should see the **DocFlow** menu

### Using DocFlow

#### From the Sidebar
1. Open the sidebar: **DocFlow > Open Sidebar**
2. Select a heading level from the dropdown (default: Heading 2)
3. Click an action:
   - **Format Selection as Heading** – Select text, then click
   - **Format Last Paragraph** – Formats the last paragraph or selected paragraph
   - **Clear Heading Format** – Removes heading formatting from selection
   - **Auto-Format Document** – Applies rules to the entire document

#### From the Menu
- **DocFlow > Format Selection as Heading** – Quick access (uses HEADING2)
- **DocFlow > Format Last Paragraph as Heading** – Quick access (uses HEADING2)
- **DocFlow > Auto-Format Document** – Quick access

#### Document Stats
- The **Document Stats** section shows live counts of paragraphs, headings, and list items
- Click **Refresh Stats** to update counts

## Design Principles

### Safety & Reliability
- **No silent failures** – Always alert the user if an action didn't succeed
- **Deterministic** – Same input always produces the same result
- **Validation** – Checks heading levels and selections before operating
- **Safe DOM traversal** – Walks up the element tree carefully to find paragraphs

### Google Apps Script Compatibility
- ES5-compatible (no arrow functions, `const`/`let` sparingly)
- Uses `DocumentApp` APIs (the only reliable way to access selections)
- Avoids undocumented or deprecated APIs
- Handles runtime limitations (6-minute timeout, quota limits)

### User Experience
- Clear button labels and tooltips
- Alerts guide users (e.g., "Please select some text first")
- Visual feedback (loading indicators, success/error messages)
- Responsive sidebar design
- Fast, non-blocking UI interactions

### Extensibility
- Modular .gs files (Formatter, Utils, Code)
- Utility functions for common tasks
- Logging infrastructure for debugging
- Structured return objects (success flag + message)
- Easy to add new formatting rules to `formatEntireDocument()`

## Planned Extensions

### 1. **Advanced Auto-Formatting Rules**
```javascript
// Capitalize proper nouns and sentence starts
// Fix punctuation (missing periods, extra spaces)
// Infer headings from line length or ALL_CAPS
// Detect list items and apply consistent formatting
```

### 2. **Multiple Heading Levels with Smart Detection**
```javascript
// Automatically infer heading hierarchy from content
// Suggest H1 for document title, H2 for sections, etc.
// Option to auto-generate table of contents
```

### 3. **Full-Document Formatting Options**
```javascript
// Apply consistent spacing before/after headings
// Normalize font sizes and styles
// Apply custom style templates
```

### 4. **AI Integration (Future)**
```javascript
// Use Gemini API or similar to:
//   - Suggest heading locations automatically
//   - Detect document structure and infer headings
//   - Propose style improvements
//   - Learn user patterns and auto-apply rules

// Remain deterministic: AI only suggests, user approves
// All formatting still rule-based and user-controlled
```

### 5. **Custom Rules Engine**
```javascript
// User-defined rules: "If line ends with ':', make it H3"
// Regex-based pattern matching
// Conditional logic (AND/OR/NOT operators)
// Save rule sets per document or globally
```

### 6. **Formatting History & Undo**
```javascript
// Track changes made by DocFlow
// Undo/redo buttons in sidebar
// Revision history timeline
```

## Code Examples

### Adding a New Formatting Rule

Edit `Formatter.gs`, in the `formatEntireDocument()` function:

```javascript
// Rule: Lines in ALL_CAPS become Heading 1
if (text === text.toUpperCase() && text.length > 3) {
  paragraph.setHeading(DocumentApp.ParagraphHeading.HEADING1);
  formattedCount++;
}
```

### Adding a New Sidebar Button

Edit `sidebar.html`:

```html
<button class="btn-secondary" id="myNewButton">
  My New Action
</button>

<script>
document.getElementById('myNewButton').addEventListener('click', function() {
  setLoading(true);
  google.script.run
    .withSuccessHandler(function(result) {
      setLoading(false);
      showAlert(result.message, 'success', 3000);
      setTimeout(refreshStats, 500);
    })
    .withFailureHandler(function(error) {
      setLoading(false);
      showAlert('Error: ' + error, 'error');
    })
    .myNewBackendFunction();
});
</script>
```

### Adding a Backend Function

Add a new function in `Formatter.gs`:

```javascript
function myNewBackendFunction() {
  const doc = DocumentApp.getActiveDocument();
  // ... your logic ...
  return {
    success: true,
    message: 'Action completed successfully'
  };
}
```

## Troubleshooting

### "Please select some text first" error
- Make sure you have text selected in the document before clicking "Format Selection"
- Note: The sidebar cannot detect cursor-only positioning; you must have an active selection

### Headings not applying
- Verify the heading level is set correctly in the dropdown
- Check that you're selecting actual text (not just whitespace)
- Try the "Auto-Format Document" to see if rules are working

### Stats not updating
- Click the "Refresh Stats" button
- Stats are not updated automatically; refresh is manual to save API quota

### Changes not visible
- Google Docs sometimes requires a page refresh to display changes
- Try refreshing the document or closing/reopening the sidebar

## Technical Notes

### Why No Cursor-Only Formatting?
Google Apps Script's `DocumentApp` API cannot reliably detect cursor position from a sidebar context. All actions must rely on:
- **Selection** – Text explicitly selected by the user
- **Heuristics** – Finding last paragraph, first paragraph, etc.

This is a fundamental limitation of the Google Docs API.

### Google Apps Script Limitations
- **Runtime timeout** – 6 minutes max (rarely hit for formatting)
- **API quota** – Limited calls per user per day (format operations are cheap)
- **Memory** – No persistent storage (each session is independent)
- **ES6 support** – Limited; avoid destructuring, spread operators, arrow functions in some contexts

### Performance
- Formatting 10,000+ paragraphs may take a few seconds
- Document loading is not affected by DocFlow's presence
- Sidebar is lightweight (~50KB HTML/CSS/JS)

## Contributing & Extending

### For Developers
1. Follow the modular structure (Formatter, Utils, Code)
2. Add documentation comments for all functions
3. Return structured objects: `{ success: bool, message: string }`
4. Test with various document sizes and structures
5. Use the console (`logMessage()`) for debugging

### For AI/Future Integration
- Keep the core formatting logic deterministic
- Add an `AIRules.gs` module for AI-driven suggestions
- Keep AI as "advisory" (user must approve)
- Maintain backward compatibility with existing rules

## License

This project is provided as-is for use with Google Docs.

## Support & Feedback

For issues, feature requests, or questions, refer to the code comments or extend the functionality based on your needs.

---

**Happy formatting! 📄✨**
