function getHeadingName(headingLevel) {
  if (headingLevel === DocumentApp.ParagraphHeading.HEADING1) return 'Heading 1';
  if (headingLevel === DocumentApp.ParagraphHeading.HEADING2) return 'Heading 2';
  if (headingLevel === DocumentApp.ParagraphHeading.HEADING3) return 'Heading 3';
  if (headingLevel === DocumentApp.ParagraphHeading.HEADING4) return 'Heading 4';
  if (headingLevel === DocumentApp.ParagraphHeading.HEADING5) return 'Heading 5';
  if (headingLevel === DocumentApp.ParagraphHeading.HEADING6) return 'Heading 6';
  if (headingLevel === DocumentApp.ParagraphHeading.NORMAL) return 'Normal Text';
  return 'Unknown';
}

function getHeadingEnum(headingName) {
  if (headingName === 'HEADING1') return DocumentApp.ParagraphHeading.HEADING1;
  if (headingName === 'HEADING2') return DocumentApp.ParagraphHeading.HEADING2;
  if (headingName === 'HEADING3') return DocumentApp.ParagraphHeading.HEADING3;
  if (headingName === 'HEADING4') return DocumentApp.ParagraphHeading.HEADING4;
  if (headingName === 'HEADING5') return DocumentApp.ParagraphHeading.HEADING5;
  if (headingName === 'HEADING6') return DocumentApp.ParagraphHeading.HEADING6;
  if (headingName === 'NORMAL') return DocumentApp.ParagraphHeading.NORMAL;
  return DocumentApp.ParagraphHeading.NORMAL;
}

function getDocumentStats() {
  const doc = DocumentApp.getActiveDocument();
  const body = doc.getBody();
  let paragraphCount = 0;
  let headingCount = 0;
  let listItemCount = 0;
  let wordCount = 0;
  for (let i = 0; i < body.getNumChildren(); i++) {
    const child = body.getChild(i);
    if (child.getType() === DocumentApp.ElementType.PARAGRAPH) {
      paragraphCount++;
      const heading = child.getHeading();
      if (heading !== DocumentApp.ParagraphHeading.NORMAL) {
        headingCount++;
      }
      const text = child.getText().trim();
      if (text) {
        wordCount += text.split(/\s+/).length;
      }
    } else if (child.getType() === DocumentApp.ElementType.LIST_ITEM) {
      listItemCount++;
      const text = child.getText().trim();
      if (text) {
        wordCount += text.split(/\s+/).length;
      }
    }
  }
  return {
    paragraphs: paragraphCount,
    headings: headingCount,
    listItems: listItemCount,
    words: wordCount,
    total: paragraphCount + listItemCount
  };
}

function logMessage(message, level) {
  level = level || 'INFO';
  const timestamp = new Date().toISOString();
  console.log('[' + timestamp + '] [' + level + '] ' + message);
}

function isValidHeadingLevel(headingLevel) {
  const validHeadings = [
    DocumentApp.ParagraphHeading.HEADING1,
    DocumentApp.ParagraphHeading.HEADING2,
    DocumentApp.ParagraphHeading.HEADING3,
    DocumentApp.ParagraphHeading.HEADING4,
    DocumentApp.ParagraphHeading.HEADING5,
    DocumentApp.ParagraphHeading.HEADING6,
    DocumentApp.ParagraphHeading.NORMAL
  ];
  return validHeadings.indexOf(headingLevel) !== -1;
}

function getSafeText(element) {
  try {
    if (element && element.getType() === DocumentApp.ElementType.PARAGRAPH) {
      return element.asElement().getText().trim();
    } else if (element && element.getType() === DocumentApp.ElementType.LIST_ITEM) {
      return element.asElement().getText().trim();
    }
  } catch (e) {
    logMessage('Error extracting text from element: ' + e.toString(), 'WARN');
  }
  return '';
}

function getAvailableHeadings() {
  return [
    { name: 'Heading 1', value: 'HEADING1' },
    { name: 'Heading 2', value: 'HEADING2' },
    { name: 'Heading 3', value: 'HEADING3' },
    { name: 'Heading 4', value: 'HEADING4' },
    { name: 'Heading 5', value: 'HEADING5' },
    { name: 'Heading 6', value: 'HEADING6' },
    { name: 'Normal Text', value: 'NORMAL' }
  ];
}

function getFormattingRules() {
  const scriptProperties = PropertiesService.getDocumentProperties();
  const rulesJson = scriptProperties.getProperty('formattingRules') || '[]';
  try {
    return JSON.parse(rulesJson);
  } catch (e) {
    logMessage('Error parsing formatting rules: ' + e.toString(), 'WARN');
    return [];
  }
}

function setFormattingRules(rules) {
  const scriptProperties = PropertiesService.getDocumentProperties();
  scriptProperties.setProperty('formattingRules', JSON.stringify(rules));
  logMessage('Formatting rules updated: ' + rules.length + ' rule(s)', 'INFO');
  return { success: true, message: 'Rules saved!' };
}

function addFormattingRule(endsWith, headingLevel) {
  if (!endsWith || endsWith.length === 0) {
    return { success: false, message: 'Character cannot be empty' };
  }
  if (!isValidHeadingLevel(headingLevel)) {
    return { success: false, message: 'Invalid heading level' };
  }
  const rules = getFormattingRules();
  rules.push({
    endsWith: endsWith,
    headingLevel: headingLevel,
    createdAt: new Date().toISOString()
  });
  return setFormattingRules(rules);
}

function removeFormattingRule(index) {
  const rules = getFormattingRules();
  if (index < 0 || index >= rules.length) {
    return { success: false, message: 'Rule index out of range' };
  }
  rules.splice(index, 1);
  return setFormattingRules(rules);
}

function getPeriodicFormattingEnabled() {
  const scriptProperties = PropertiesService.getDocumentProperties();
  return scriptProperties.getProperty('periodicFormattingEnabled') === 'true';
}

function setPeriodicFormattingEnabled(enabled) {
  const scriptProperties = PropertiesService.getDocumentProperties();
  scriptProperties.setProperty('periodicFormattingEnabled', enabled ? 'true' : 'false');
  logMessage('Periodic formatting ' + (enabled ? 'enabled' : 'disabled'), 'INFO');
  return { success: true };
}
