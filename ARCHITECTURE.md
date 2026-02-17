# DocFlow Architecture Diagram

## System Overview

```
┌──────────────────────────────────────────────────────────────┐
│                      Google Docs Document                      │
│                                                                │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │ Document Body                                           │  │
│  │ ┌────────────────────────────────────────────────────┐  │  │
│  │ │ Paragraph 1: "Introduction"        [HEADING2] ← ┐  │  │
│  │ │ Paragraph 2: "Some text content"   [NORMAL]   │  │  │
│  │ │ Paragraph 3: "Conclusion:"         [HEADING3] ← Applied by DocFlow
│  │ │ List Item: "Point 1"               [NORMAL]   │  │  │
│  │ │ List Item: "Point 2"               [NORMAL] ← ┘  │  │
│  │ └────────────────────────────────────────────────────┘  │
│  └─────────────────────────────────────────────────────────┘
│                         ▲         ▲
│            User Select  │         │ Apps Script
│                         │         │ Formatting API
└─────────────────────────┼─────────┼──────────────────────────┘
                          │         │
                          │         │
        ┌─────────────────┘         └──────────────────┐
        │                                              │
        │                                              │
    ┌───▼────────────┐                        ┌───────▼──────────┐
    │  Google Docs   │                        │  Google Apps     │
    │      UI        │                        │     Script       │
    │                │                        │    Execution     │
    │  • Menu Bar    │                        │     Runtime      │
    │  • Selection   │                        │                  │
    │  • Document    │                        │  6-minute limit  │
    │                │                        │  API quota       │
    └────────────────┘                        └──────────────────┘
           ▲                                           ▲
           │                                           │
           └────────────────┬──────────────────────────┘
                            │
                    ┌───────▼────────┐
                    │  DocFlow Sidebar
                    │   (sidebar.html)
                    │
                    │ • Format buttons
                    │ • Heading selector
                    │ • Stats display
                    │ • Alert messages
                    └───────┬────────┘
                            │
                     google.script.run
                            │
                    ┌───────▼────────────────────────┐
                    │ Backend (Google Apps Script)   │
                    │                                │
                    │ ┌─────────────────────────┐   │
                    │ │ Code.gs                 │   │
                    │ │ • onOpen()              │   │
                    │ │ • showSidebar()         │   │
                    │ └─────────────────────────┘   │
                    │                                │
                    │ ┌─────────────────────────┐   │
                    │ │ Formatter.gs            │   │
                    │ │ • formatSelection...()  │   │
                    │ │ • formatLastPara...()   │   │
                    │ │ • formatEntireDoc...()  │   │
                    │ │ • clearHeading...()     │   │
                    │ └─────────────────────────┘   │
                    │                                │
                    │ ┌─────────────────────────┐   │
                    │ │ Utils.gs                │   │
                    │ │ • getHeadingName()      │   │
                    │ │ • getDocumentStats()    │   │
                    │ │ • logMessage()          │   │
                    │ │ • validators...         │   │
                    │ └─────────────────────────┘   │
                    │                                │
                    │ ┌─────────────────────────┐   │
                    │ │ AIRules.gs (Future)     │   │
                    │ │ • aiSuggestHeadings()   │   │
                    │ │ • aiLearnPatterns()     │   │
                    │ │ • aiDetectType()        │   │
                    │ └─────────────────────────┘   │
                    └────────────────────────────────┘
```

## Data Flow: Format Selection as Heading

```
1. User selects text in document
   └─> Google Docs UI captures selection

2. User clicks "Format Selection as Heading"
   └─> Sidebar button click event fires

3. JavaScript handler calls google.script.run
   └─> formatSelectionAsHeading(headingLevel)

4. Backend receives call
   └─> Formatter.gs function runs

5. Function logic:
   ├─> Get active document
   ├─> Get selection from DocumentApp
   ├─> Extract range elements
   ├─> Find paragraph ancestors via DOM traversal
   ├─> Deduplicate with Set
   ├─> Apply heading to each unique paragraph
   └─> Return { success: true, message: "..." }

6. Return value sent back to frontend
   └─> JavaScript success handler processes result

7. Show alert to user
   ├─> "Formatted 3 paragraph(s) as Heading 2" (success)
   └─> Refresh document stats

8. Document is updated
   └─> User sees formatted headings
```

## User Interaction Flow

```
START
  │
  └─► User opens Google Doc
      │
      └─► DocFlow menu appears (onOpen triggered)
          │
          ├─► User clicks "Open Sidebar"
          │   └─► sidebar.html loads in right panel
          │
          ├─► User selects text
          │   │
          │   ├─► User clicks "Format Selection as Heading"
          │   │   └─► Backend: formatSelectionAsHeading()
          │   │       └─► Alert: "Formatted N paragraph(s)"
          │   │
          │   ├─► User clicks "Clear Heading Format"
          │   │   └─► Backend: clearHeadingFormatting()
          │   │       └─► Alert: "Cleared heading from N paragraph(s)"
          │   │
          │   └─► [DONE: Selection formatted]
          │
          ├─► User clicks "Format Last Paragraph"
          │   └─► Backend: formatLastParagraphAsHeading()
          │       └─► Alert: "Formatted last paragraph"
          │       └─► [DONE: Last paragraph formatted]
          │
          ├─► User clicks "Auto-Format Document"
          │   └─► Backend: formatEntireDocument()
          │       └─► Apply rules to all paragraphs
          │           └─► Rule 1: lines ending with ":" → H3
          │           └─► [Extensible for more rules]
          │       └─► Alert: "Applied rules to N paragraph(s)"
          │       └─► [DONE: Document auto-formatted]
          │
          ├─► User clicks "Refresh Stats"
          │   └─► Backend: getDocumentStats()
          │       └─► Count paragraphs, headings, list items
          │       └─► Update stats display
          │       └─► [DONE: Stats refreshed]
          │
          └─► User clicks "Change Heading Level" dropdown
              ├─► Select different level (H1, H2, etc.)
              └─► Use new level for next format action

END (repeat as needed)
```

## Component Interaction Diagram

```
┌─────────────────────────┐
│    sidebar.html         │
│  (Frontend / UI Layer)  │
│                         │
│  • HTML Structure       │
│  • CSS Styling          │
│  • JavaScript Events    │
│  • google.script.run    │
└────────────┬────────────┘
             │
      google.script.run (RPC)
             │
             ▼
┌─────────────────────────────────────────┐
│  Google Apps Script Backend             │
│                                         │
│  ┌──────────────────────────────────┐  │
│  │ Code.gs                          │  │
│  │ ─────────────────────────────    │  │
│  │ • Menu orchestration             │  │
│  │ • Sidebar launcher               │  │
│  │ • Entry point for all functions  │  │
│  └──────────────────────────────────┘  │
│             │                           │
│             ├─────────────────┬────────┤
│             │                 │        │
│    ┌────────▼──────────┐ ┌───▼────┐   │
│    │  Formatter.gs     │ │Utils.gs│   │
│    │ ────────────────  │ │─────── │   │
│    │ • Format logic    │ │• Type  │   │
│    │ • Safe DOM access │ │  conversion
│    │ • Rules engine    │ │• Stats │   │
│    │ • Validation      │ │• Logging   │
│    └────────────────────┘ │• Helpers  │
│             │             └─────────┘  │
│             │                 │        │
│             ├─────────────────┤        │
│             │                 │        │
│    ┌────────▼───────────────┐         │
│    │   AIRules.gs           │         │
│    │  (Future Extensibility)│         │
│    │ ──────────────────────│         │
│    │ • AI suggestions       │         │
│    │ • Pattern learning     │         │
│    │ • Type detection       │         │
│    └────────────────────────┘         │
│                                       │
│  All functions interact with:        │
│  • DocumentApp (Docs API)            │
│  • document.getSelection()           │
│  • document.getBody()                │
│  • document.getActiveDocument()      │
│                                       │
└─────────────────────────────────────┘
             │
             ▼
┌──────────────────────────┐
│  Google Docs Document    │
│  ────────────────────    │
│  • Paragraph elements    │
│  • List items            │
│  • Heading levels        │
│  • Text content          │
└──────────────────────────┘
```

## Auto-Formatting Rules Engine

```
formatEntireDocument()
│
└─► Iterate through all children in document body
    │
    ├─► For each element:
    │   │
    │   ├─► Is it a PARAGRAPH or LIST_ITEM?
    │   │   │
    │   │   ├─► YES
    │   │   │   │
    │   │   │   ├─► Get text content
    │   │   │   │
    │   │   │   ├─► Is text empty?
    │   │   │   │   ├─► YES: skip
    │   │   │   │   └─► NO: continue
    │   │   │   │
    │   │   │   └─► Apply rules:
    │   │   │       │
    │   │   │       ├─► Rule 1: Line ends with ":"?
    │   │   │       │   └─► Line < 80 chars?
    │   │   │       │       └─► Apply HEADING3
    │   │   │       │
    │   │   │       ├─► Rule 2: Line in ALL_CAPS?
    │   │   │       │   └─► [Future: Apply HEADING1]
    │   │   │       │
    │   │   │       ├─► Rule 3: Starts with "##"?
    │   │   │       │   └─► [Future: Apply HEADING2]
    │   │   │       │
    │   │   │       ├─► Rule N: Custom rule?
    │   │   │       │   └─► [Easy to add more]
    │   │   │       │
    │   │   │       └─► Count formatted
    │   │   │
    │   │   └─► NO: skip (not paragraph/list)
    │   │
    │   └─► Continue to next element
    │
    └─► Return { success, message, count }
```

## Error Handling Flow

```
User Action (e.g., "Format Selection")
│
└─► Sidebar JavaScript
    │
    └─► Call google.script.run
        │
        ├─► withSuccessHandler (result received)
        │   │
        │   └─► Check result.success
        │       │
        │       ├─► true: showAlert(message, 'success')
        │       │   └─► Refresh stats
        │       │
        │       └─► false: showAlert(message, 'error')
        │           └─► No document modification
        │
        └─► withFailureHandler (exception thrown)
            │
            └─► showAlert('Error: ' + error, 'error')
                │
                └─► Check Apps Script console for details
                    ├─► Extensions > Apps Script
                    └─► Executions tab
```

## File Dependencies

```
sidebar.html
  ├─► [loads on demand]
  └─► calls:
      ├─ formatSelectionAsHeading()
      ├─ formatLastParagraphAsHeading()
      ├─ clearHeadingFormatting()
      ├─ formatEntireDocument()
      └─ getDocumentStats()

Code.gs
  ├─► onOpen()
  │   └─► Creates menu
  │
  └─► showSidebar()
      └─► Loads sidebar.html

Formatter.gs
  ├─ imports: Utils.gs functions
  └─ exports:
      ├─ formatSelectionAsHeading()
      ├─ formatLastParagraphAsHeading()
      ├─ formatEntireDocument()
      └─ clearHeadingFormatting()

Utils.gs
  ├─ standalone utilities
  └─ exports:
      ├─ getHeadingName()
      ├─ getHeadingEnum()
      ├─ getDocumentStats()
      ├─ logMessage()
      ├─ isValidHeadingLevel()
      ├─ getSafeText()
      └─ getAvailableHeadings()

AIRules.gs (Future)
  ├─ imports: Utils.gs, possibly external APIs
  └─ exports:
      ├─ aiSuggestHeadings()
      ├─ aiLearnPatterns()
      └─ aiDetectDocumentType()
```

## Extensibility Points

```
Add New Feature
│
├─► Backend (Code.gs / Formatter.gs / Utils.gs)
│   │
│   ├─ Add new function with JSDoc comments
│   ├─ Return { success, message } object
│   ├─ Use existing Utils helpers
│   ├─ Add logging via logMessage()
│   └─ Test with sample documents
│
├─► Frontend (sidebar.html)
│   │
│   ├─ Add button to HTML section
│   ├─ Add CSS styling (use existing classes)
│   ├─ Add JavaScript event listener
│   ├─ Call google.script.run.functionName()
│   ├─ Handle success/failure callbacks
│   └─ Show alert to user
│
└─► Documentation
    │
    ├─ Update README.md (features section)
    ├─ Add code example to DEVELOPMENT.md
    └─ Update QUICKSTART.md (if user-facing)
```

---

## Quick Reference: Adding Features

**To add a new formatting feature:**

1. Define backend function (Formatter.gs)
2. Add sidebar button (sidebar.html HTML)
3. Wire event handler (sidebar.html JavaScript)
4. Test → Done!

**Time estimate:** 30 minutes per feature

**No architectural changes needed** – just add alongside existing code.

---

**DocFlow is designed for maximum clarity, safety, and extensibility.** 🎯
