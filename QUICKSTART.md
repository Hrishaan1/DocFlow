# DocFlow Quick Start Guide

Get up and running with DocFlow in 5 minutes.

## Installation

### Step 1: Access Apps Script
1. Open a Google Doc
2. Click **Extensions > Apps Script**
3. This opens the Apps Script editor

### Step 2: Copy the Files

In the Apps Script editor:

#### Create/Replace `Code.gs`:
1. Click on the file dropdown next to "Code.gs"
2. Select all content (Ctrl+A / Cmd+A)
3. Paste the contents from the `Code.gs` file in this project

#### Create `Formatter.gs`:
1. Click the **+** button next to "Files"
2. Select **New file** > **Script**
3. Name it `Formatter.gs`
4. Paste the contents from the `Formatter.gs` file

#### Create `Utils.gs`:
1. Click the **+** button again
2. Name it `Utils.gs`
3. Paste the contents from the `Utils.gs` file

#### Update `sidebar.html`:
1. In the Files panel, right-click on `sidebar.html`
2. Replace all content with the `sidebar.html` file from this project

### Step 3: Save & Test
1. Click **Save**
2. Close the Apps Script editor
3. Refresh your Google Doc (Ctrl+R / Cmd+R)
4. You should see the **DocFlow** menu

## First Use

### Formatting Your First Selection

1. **Write or select some text** in your document
2. **Open DocFlow**: Click **DocFlow > Open Sidebar**
3. **The sidebar appears** on the right side
4. **Select heading level**: Choose "Heading 2" (default) from dropdown
5. **Click "Format Selection as Heading"**
6. ✅ Your text is now formatted as a heading!

### Try Other Features

1. **Format Last Paragraph**: Click the button without selecting anything
2. **Auto-Format Document**: See the auto-formatting rules in action
3. **View Stats**: Check "Document Stats" to see paragraph counts

## Common Tasks

### Task 1: Format Multiple Headings

```
1. Select first section heading
2. Click "Format Selection as Heading" (Heading 2)
3. Repeat for other sections
4. Done!
```

### Task 2: Auto-Format an Outline

```
1. Write outline with lines ending in colons:
   Introduction:
   Main Points:
   Conclusion:
2. Click "Auto-Format Document"
3. All lines with colons become Heading 3
```

### Task 3: Change Heading Levels

```
1. Select the heading text
2. Choose new level from dropdown (e.g., "Heading 1")
3. Click "Format Selection as Heading"
4. Heading is updated!
```

## Sidebar Overview

```
┌─────────────────────┐
│ D     DocFlow        │
├─────────────────────┤
│ Format Options      │
│ [Heading Level: ▼]  │
├─────────────────────┤
│ Actions             │
│ [Format Selection]  │
│ [Format Last Para.] │
│ [Clear Format]      │
├─────────────────────┤
│ Full Document       │
│ [Auto-Format Doc]   │
├─────────────────────┤
│ Document Stats      │
│ Paragraphs: 12      │
│ Headings: 3         │
│ List Items: 2       │
│ [Refresh Stats]     │
└─────────────────────┘
```

## Tips & Tricks

### Tip 1: Always Select for Selection-Based Actions
- The sidebar cannot detect cursor-only positioning
- **Always select text** before using "Format Selection"
- Use "Format Last Paragraph" when no selection available

### Tip 2: Use Auto-Format for Consistent Styling
- Write outline with colons: `Section Name:`
- Run "Auto-Format Document"
- All sections instantly become headings

### Tip 3: Keyboard Shortcuts
- Quickly access menu via **DocFlow > Format Selection as Heading**
- Great for repeated formatting tasks

### Tip 4: Keep Stats Refreshed
- Click "Refresh Stats" to see current document counts
- Stats help you understand document structure

## Troubleshooting

### Problem: "Please select some text first"
- **Solution**: Make sure you have text selected (not just cursor position)
- Try clicking and dragging to select a word

### Problem: Sidebar doesn't open
- **Solution**: 
  1. Refresh the document (Ctrl+R / Cmd+R)
  2. Try **DocFlow > Open Sidebar** again
  3. Check for errors in **Extensions > Apps Script > Executions**

### Problem: Heading didn't apply
- **Solution**:
  1. Check that you selected actual text (not whitespace)
  2. Verify heading level is set in dropdown
  3. Try again or refresh and retry

### Problem: Stats show 0 paragraphs
- **Solution**: Click "Refresh Stats" button in the stats panel

## What's Next?

### Explore Advanced Features
- See **README.md** for full feature documentation
- See **DEVELOPMENT.md** for extending DocFlow

### Customize Auto-Formatting Rules
- Edit `Formatter.gs` → `formatEntireDocument()` function
- Add your own rules (requires basic JavaScript knowledge)

### Enable AI Features (Coming Soon)
- Once configured, get AI-powered heading suggestions
- See **DEVELOPMENT.md** for setup instructions

## Getting Help

### Review the Full Documentation
- **README.md** – Feature overview and design principles
- **DEVELOPMENT.md** – Adding features and AI integration

### Check Apps Script Console
- **Extensions > Apps Script**
- Click **Executions** tab
- View error logs for debugging

### Example: Adding a Custom Rule

Want lines in UPPERCASE to become headings? Edit `Formatter.gs`:

```javascript
// In formatEntireDocument() function, add:
if (text === text.toUpperCase() && text.length > 5) {
  paragraph.setHeading(DocumentApp.ParagraphHeading.HEADING1);
  formattedCount++;
}
```

Save, refresh document, run "Auto-Format Document" → Done!

---

**You're all set! Start formatting your documents with DocFlow! 🎉**

Questions? Check the README or DEVELOPMENT guides, or dive into the code comments.
