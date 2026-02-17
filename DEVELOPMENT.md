# DocFlow Development Guide

This guide provides detailed instructions for extending DocFlow, adding new features, and integrating AI capabilities.

## Project Architecture Overview

```
Code.gs (Entry Point)
  ├─ onOpen() → Menu setup
  └─ showSidebar() → Sidebar UI

Formatter.gs (Business Logic)
  ├─ formatSelectionAsHeading()
  ├─ formatLastParagraphAsHeading()
  ├─ formatEntireDocument()
  └─ clearHeadingFormatting()

Utils.gs (Helpers)
  ├─ getHeadingName() / getHeadingEnum()
  ├─ getDocumentStats()
  ├─ logMessage()
  └─ Various validators & safe accessors

sidebar.html (Frontend)
  ├─ HTML structure (sections, buttons, stats)
  ├─ CSS (styling, responsive design)
  └─ JavaScript (event handlers, google.script.run calls)

AIRules.gs (Future AI Integration)
  ├─ aiSuggestHeadings()
  ├─ aiLearnPatterns()
  └─ aiDetectDocumentType()
```

## Adding a New Formatting Feature

### Step 1: Create the Backend Function

Add your function to **Formatter.gs**:

```javascript
/**
 * Capitalizes the first letter of every sentence in selected text.
 * @returns {Object} Result object with success status and message
 */
function capitalizeSelectedSentences() {
  const doc = DocumentApp.getActiveDocument();
  const selection = doc.getSelection();

  if (!selection) {
    return {
      success: false,
      message: 'Please select some text first.'
    };
  }

  const rangeElements = selection.getRangeElements();
  let capitalized = 0;

  rangeElements.forEach(function(rangeElement) {
    let element = rangeElement.getElement();

    while (
      element &&
      element.getType() !== DocumentApp.ElementType.PARAGRAPH &&
      element.getType() !== DocumentApp.ElementType.LIST_ITEM
    ) {
      element = element.getParent();
    }

    if (element && element.getType() === DocumentApp.ElementType.PARAGRAPH) {
      const paragraph = element.asElement();
      let text = paragraph.getText();

      // Capitalize first letter of sentences
      text = text.replace(/([.!?]\s+)([a-z])/g, function(match, p1, p2) {
        return p1 + p2.toUpperCase();
      });

      // Capitalize start of paragraph
      if (text.length > 0) {
        text = text.charAt(0).toUpperCase() + text.slice(1);
      }

      paragraph.clear();
      paragraph.appendText(text);
      capitalized++;
    }
  });

  return {
    success: true,
    message: 'Capitalized ' + capitalized + ' paragraph(s).'
  };
}
```

### Step 2: Add to the Sidebar UI

Edit **sidebar.html**, add button to the appropriate section:

```html
<!-- Inside the "Actions" section -->
<button class="btn-secondary" id="capitalize">
  Capitalize Sentences
</button>
```

### Step 3: Wire Up the Event Handler

Add JavaScript event listener in **sidebar.html**, after other button handlers:

```javascript
/**
 * Handles "Capitalize Sentences" button click.
 */
document.getElementById('capitalize').addEventListener('click', function() {
  setLoading(true);

  google.script.run
    .withSuccessHandler(function(result) {
      setLoading(false);
      if (result.success) {
        showAlert(result.message, 'success', 3000);
        setTimeout(refreshStats, 500);
      } else {
        showAlert(result.message, 'error', 3000);
      }
    })
    .withFailureHandler(function(error) {
      setLoading(false);
      showAlert('Error: ' + error, 'error');
    })
    .capitalizeSelectedSentences();
});
```

### Step 4: Test

1. Save all changes in Apps Script editor
2. Return to your Google Doc
3. Select some text and click your new button
4. Verify the formatting applied correctly

## Adding a New Auto-Formatting Rule

Auto-formatting rules go in **Formatter.gs**, in the `formatEntireDocument()` function:

```javascript
function formatEntireDocument() {
  const doc = DocumentApp.getActiveDocument();
  const body = doc.getBody();
  let formattedCount = 0;

  for (let i = 0; i < body.getNumChildren(); i++) {
    const child = body.getChild(i);

    if (
      child.getType() === DocumentApp.ElementType.PARAGRAPH ||
      child.getType() === DocumentApp.ElementType.LIST_ITEM
    ) {
      const paragraph = child.asParagraph();
      const text = paragraph.getText().trim();

      if (text === '') {
        continue;
      }

      // EXISTING Rule 1: Lines ending with : become H3
      if (text.endsWith(':') && text.length < 80) {
        paragraph.setHeading(DocumentApp.ParagraphHeading.HEADING3);
        formattedCount++;
      }

      // NEW Rule 2: Lines in ALL_CAPS become H1
      if (text === text.toUpperCase() && text.length > 5) {
        paragraph.setHeading(DocumentApp.ParagraphHeading.HEADING1);
        formattedCount++;
      }

      // NEW Rule 3: Lines starting with ## become H2 (Markdown syntax)
      if (text.startsWith('## ')) {
        paragraph.setHeading(DocumentApp.ParagraphHeading.HEADING2);
        formattedCount++;
      }
    }
  }

  return {
    success: true,
    message: 'Applied ' + formattedCount + ' formatting rule(s).',
    count: formattedCount
  };
}
```

## Integrating AI Capabilities

### Design Pattern: AI Suggestions (Non-Destructive)

Always follow this pattern for AI features:

1. **AI analyzes** the document
2. **Suggests changes** to the user
3. **User reviews** the suggestions
4. **User approves** before any formatting applied
5. **Formatting applied** using deterministic rules

### Example: AI-Suggested Headings

#### Backend (Formatter.gs)

```javascript
/**
 * Gets AI-suggested headings for user review.
 * Calls AIRules.aiSuggestHeadings() and prepares suggestions.
 * @returns {Object} Suggestion result with paragraph info
 */
function getHeadingSuggestions() {
  const doc = DocumentApp.getActiveDocument();
  const body = doc.getBody();
  var suggestions = [];

  // This is where you'd call your AI API
  // For now, mock simple heuristics
  for (let i = 0; i < body.getNumChildren(); i++) {
    const child = body.getChild(i);
    
    if (child.getType() === DocumentApp.ElementType.PARAGRAPH) {
      const paragraph = child.asElement();
      const text = paragraph.getText().trim();
      
      if (text === '') continue;
      
      var suggestion = {
        paragraphIndex: i,
        text: text.substring(0, 50) + '...',
        currentHeading: getHeadingName(paragraph.getHeading()),
        suggestedHeading: 'HEADING2',
        confidence: 0.85
      };
      
      suggestions.push(suggestion);
    }
  }

  return {
    success: true,
    suggestions: suggestions
  };
}

/**
 * Applies user-approved heading suggestions.
 * @param {Array} approvedIndices - Array of paragraph indices to format
 * @param {string} headingLevel - The heading level to apply
 * @returns {Object} Result with count of formatted paragraphs
 */
function applyHeadingSuggestions(approvedIndices, headingLevel) {
  const doc = DocumentApp.getActiveDocument();
  const body = doc.getBody();
  const heading = getHeadingEnum(headingLevel);
  let count = 0;

  approvedIndices.forEach(function(index) {
    const child = body.getChild(index);
    if (child && child.getType() === DocumentApp.ElementType.PARAGRAPH) {
      child.asElement().setHeading(heading);
      count++;
    }
  });

  return {
    success: true,
    message: 'Applied suggestions to ' + count + ' paragraph(s).',
    count: count
  };
}
```

#### Frontend (sidebar.html)

```html
<!-- In the suggestions section -->
<div class="section">
  <div class="section-title">AI Suggestions</div>
  <div id="suggestionsContainer" style="display:none;">
    <div id="suggestionsList"></div>
    <button class="btn-primary" id="applySuggestions" style="margin-top: 8px;">
      Apply Selected Suggestions
    </button>
  </div>
  <button class="btn-secondary" id="getSuggestions">
    Get AI Suggestions
  </button>
</div>

<script>
document.getElementById('getSuggestions').addEventListener('click', function() {
  setLoading(true);
  
  google.script.run
    .withSuccessHandler(function(result) {
      setLoading(false);
      if (result.success && result.suggestions.length > 0) {
        displaySuggestions(result.suggestions);
        document.getElementById('suggestionsContainer').style.display = 'block';
      } else {
        showAlert('No suggestions found.', 'error', 3000);
      }
    })
    .withFailureHandler(function(error) {
      setLoading(false);
      showAlert('Error: ' + error, 'error');
    })
    .getHeadingSuggestions();
});

function displaySuggestions(suggestions) {
  const container = document.getElementById('suggestionsList');
  container.innerHTML = '';

  suggestions.forEach(function(sugg, idx) {
    const item = document.createElement('div');
    item.className = 'suggestion-item';
    item.style.marginBottom = '8px';
    item.style.padding = '8px';
    item.style.backgroundColor = '#f3f4f6';
    item.style.borderRadius = '4px';
    
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = true;
    checkbox.value = sugg.paragraphIndex;
    checkbox.style.marginRight = '8px';
    
    const label = document.createElement('label');
    label.style.fontSize = '11px';
    label.innerHTML = '"' + sugg.text + '" → ' + sugg.suggestedHeading +
                      ' (confidence: ' + (sugg.confidence * 100).toFixed(0) + '%)';
    
    item.appendChild(checkbox);
    item.appendChild(label);
    container.appendChild(item);
  });
}

document.getElementById('applySuggestions').addEventListener('click', function() {
  const checkboxes = document.querySelectorAll('.suggestion-item input:checked');
  const indices = [];
  
  checkboxes.forEach(function(cb) {
    indices.push(parseInt(cb.value));
  });

  if (indices.length === 0) {
    showAlert('Select at least one suggestion.', 'error', 3000);
    return;
  }

  setLoading(true);
  const headingLevel = document.getElementById('headingLevel').value;

  google.script.run
    .withSuccessHandler(function(result) {
      setLoading(false);
      showAlert(result.message, 'success', 3000);
      document.getElementById('suggestionsContainer').style.display = 'none';
      setTimeout(refreshStats, 500);
    })
    .withFailureHandler(function(error) {
      setLoading(false);
      showAlert('Error: ' + error, 'error');
    })
    .applyHeadingSuggestions(indices, headingLevel);
});
</script>
```

## Calling External APIs (Gemini, OpenAI)

### Setup: Google Apps Script OAuth

For calling Gemini API or other Google services:

```javascript
/**
 * Example: Call Gemini API for content analysis
 * Requires: Enable Google AI API in Apps Script manifest
 */
function analyzeWithGemini(documentText) {
  // Placeholder - requires API key management
  // In production, store API keys in Script Properties or Secret Manager
  
  var apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
  
  if (!apiKey) {
    logMessage('Gemini API key not configured', 'WARN');
    return null;
  }

  var url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';
  var payload = {
    contents: [{
      parts: [{
        text: 'Analyze this document and suggest 5 key headings:\n\n' + documentText
      }]
    }]
  };

  var options = {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  try {
    var response = UrlFetchApp.fetch(url + '?key=' + apiKey, options);
    var result = JSON.parse(response.getContentText());
    return result;
  } catch (e) {
    logMessage('Error calling Gemini API: ' + e.toString(), 'ERROR');
    return null;
  }
}
```

### Security Best Practices

1. **Never hardcode API keys** in source code
2. **Use Script Properties** for storing keys:
   ```javascript
   PropertiesService.getScriptProperties().setProperty('API_KEY', 'your-key');
   ```
3. **Enable Secret Manager** for production:
   ```javascript
   var secret = Secret Manager API calls here
   ```
4. **Rate limit** API calls to avoid quota exhaustion
5. **Graceful fallback** if API unavailable

## Testing & Debugging

### Using the Apps Script Console

```javascript
// In any .gs file, use logMessage()
function myTestFunction() {
  logMessage('Starting test...', 'INFO');
  
  const stats = getDocumentStats();
  logMessage('Document has ' + stats.paragraphs + ' paragraphs', 'INFO');
  
  logMessage('Test complete!', 'INFO');
}
```

View logs:
1. **Extensions > Apps Script**
2. **Executions** tab
3. View logs for each execution

### Testing the Sidebar

```javascript
// Add temporary logging in sidebar.html
function showAlert(message, type, duration) {
  console.log('[' + type + '] ' + message);
  // ... rest of function
}
```

View in browser console: **F12 > Console tab**

## Performance Optimization

### For Large Documents (10K+ paragraphs)

```javascript
/**
 * Batch formatting for performance
 */
function formatLargeBatch(predicate) {
  const doc = DocumentApp.getActiveDocument();
  const body = doc.getBody();
  let batchSize = 100;
  let processed = 0;

  for (let i = 0; i < body.getNumChildren(); i++) {
    const child = body.getChild(i);

    if (
      child.getType() === DocumentApp.ElementType.PARAGRAPH &&
      predicate(child)
    ) {
      child.asElement().setHeading(DocumentApp.ParagraphHeading.HEADING2);
      processed++;

      // Yield control every 100 items
      if (processed % batchSize === 0) {
        Utilities.sleep(100);
      }
    }
  }

  return processed;
}
```

### Caching Document Stats

```javascript
/**
 * Cache stats to avoid repeated traversals
 */
var STATS_CACHE = null;
var CACHE_TIMEOUT = 5000; // 5 seconds

function getCachedStats() {
  if (!STATS_CACHE || Date.now() - STATS_CACHE.timestamp > CACHE_TIMEOUT) {
    STATS_CACHE = {
      data: getDocumentStats(),
      timestamp: Date.now()
    };
  }
  return STATS_CACHE.data;
}
```

## Deployment Checklist

Before sharing DocFlow with others:

- [ ] All functions have JSDoc comments
- [ ] Error handling is comprehensive
- [ ] No hardcoded API keys or secrets
- [ ] Sidebar UI is responsive
- [ ] Auto-formatting rules are safe (won't corrupt docs)
- [ ] Logging is in place for debugging
- [ ] Code follows Google Apps Script best practices
- [ ] Tested with documents of various sizes
- [ ] README.md is up to date
- [ ] No lint errors in Code, Formatter, Utils

## Common Pitfalls & Solutions

### Pitfall 1: Selection Lost Between Calls
**Problem:** User selects text, but by the time backend function runs, selection is gone.
**Solution:** Don't rely on multiple selection checks. Get all selection data in one call:

```javascript
// WRONG
function badApproach() {
  const selection = doc.getSelection(); // Could be null on retry
  // ... process
}

// RIGHT
function goodApproach() {
  const selection = doc.getSelection();
  if (!selection) return { success: false };
  
  const rangeElements = selection.getRangeElements();
  // ... process with rangeElements (already captured)
}
```

### Pitfall 2: Modifying Paragraphs During Iteration
**Problem:** Removing or modifying elements during `forEach` iteration causes index shifts.
**Solution:** Collect elements first, then modify:

```javascript
// WRONG - modifies during iteration
body.getChildren().forEach(function(child) {
  if (someCondition(child)) {
    body.removeChild(child); // Index shifts!
  }
});

// RIGHT - collect, then modify
var toRemove = [];
for (let i = 0; i < body.getNumChildren(); i++) {
  if (someCondition(body.getChild(i))) {
    toRemove.push(i);
  }
}
// Remove in reverse order to maintain indices
for (let i = toRemove.length - 1; i >= 0; i--) {
  body.removeChild(body.getChild(toRemove[i]));
}
```

### Pitfall 3: Heading Inheritance Issues
**Problem:** Child elements inherit heading from parent; setHeading on child doesn't work as expected.
**Solution:** Always work at paragraph level; never try to format text runs:

```javascript
// WRONG - tries to format text run
const textRun = paragraph.editAsText().insertText(0, 'New text');
// setHeading doesn't work on text runs

// RIGHT - format at paragraph level
paragraph.clear();
paragraph.appendText('New text');
paragraph.setHeading(DocumentApp.ParagraphHeading.HEADING2);
```

## Contributing Improvements

To improve DocFlow:

1. **Create a feature branch**: `git checkout -b feature/my-feature`
2. **Make changes**, test thoroughly
3. **Update README.md** if needed
4. **Add comments** to complex logic
5. **Test edge cases**:
   - Empty documents
   - Single-paragraph documents
   - Documents with tables/images
   - Deeply nested elements
6. **Document new features** in DEVELOPMENT.md
7. **Submit PR** with clear description

---

**Happy hacking! 🚀**
