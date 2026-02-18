function formatSelectionAsHeading(headingLevel) {
  headingLevel = headingLevel || DocumentApp.ParagraphHeading.HEADING2;
  const doc = DocumentApp.getActiveDocument();
  const selection = doc.getSelection();
  if (!selection) {
    DocumentApp.getUi().alert('Please select some text first.');
    return {success: false, message: 'No selection found'};
  }
  const rangeElements = selection.getRangeElements();
  const paragraphs = [];
  for (let idx = 0; idx < rangeElements.length; idx++) {
    const rangeElement = rangeElements[idx];
    let element = rangeElement.getElement();
    while (element && element.getType() !== DocumentApp.ElementType.PARAGRAPH && element.getType() !== DocumentApp.ElementType.LIST_ITEM) {
      element = element.getParent();
    }
    if (element) {
      paragraphs.push(element);
    }
  }
  if (paragraphs.length === 0) {
    DocumentApp.getUi().alert('No paragraphs found in selection.');
    return {success: false, message: 'No paragraphs found'};
  }
  let count = 0;
  for (let p = 0; p < paragraphs.length; p++) {
    paragraphs[p].setHeading(headingLevel);
    count++;
  }
  const message = 'Formatted ' + count + ' paragraph(s) as ' + getHeadingName(headingLevel);
  return {success: true, message: message};
}

function formatLastParagraphAsHeading(headingLevel) {
  headingLevel = headingLevel || DocumentApp.ParagraphHeading.HEADING2;
  const doc = DocumentApp.getActiveDocument();
  const selection = doc.getSelection();
  if (selection) {
    const rangeElements = selection.getRangeElements();
    if (rangeElements.length > 0) {
      let element = rangeElements[0].getElement();
      while (element && element.getType() !== DocumentApp.ElementType.PARAGRAPH && element.getType() !== DocumentApp.ElementType.LIST_ITEM) {
        element = element.getParent();
      }
      if (element) {
        element.setHeading(headingLevel);
        const message = 'Formatted paragraph as ' + getHeadingName(headingLevel);
        return {success: true, message: message};
      }
    }
  }
  const body = doc.getBody();
  for (let i = body.getNumChildren() - 1; i >= 0; i--) {
    const child = body.getChild(i);
    if (child.getType() === DocumentApp.ElementType.PARAGRAPH || child.getType() === DocumentApp.ElementType.LIST_ITEM) {
      if (child.asParagraph().getText().trim() !== '') {
        child.setHeading(headingLevel);
        const message = 'Formatted last paragraph as ' + getHeadingName(headingLevel);
        return {success: true, message: message};
      }
    }
  }
  DocumentApp.getUi().alert('No paragraph found to format.');
  return {success: false, message: 'No paragraph found'};
}

function formatEntireDocument() {
  const doc = DocumentApp.getActiveDocument();
  const body = doc.getBody();
  let formattedCount = 0;
  const rules = getFormattingRules();
  
  for (let i = 0; i < body.getNumChildren(); i++) {
    const child = body.getChild(i);
    if (child.getType() === DocumentApp.ElementType.PARAGRAPH || child.getType() === DocumentApp.ElementType.LIST_ITEM) {
      const paragraph = child.asParagraph();
      const text = paragraph.getText().trim();
      
      if (text === '') {
        continue;
      }
      
      for (let r = 0; r < rules.length; r++) {
        const rule = rules[r];
        if (text.charAt(text.length - 1) === rule.endsWith) {
          paragraph.setHeading(rule.headingLevel);
          formattedCount++;
          break;
        }
      }
    }
  }
  
  const message = 'Applied formatting rules to ' + formattedCount + ' paragraph(s)';
  return { success: true, message: message, count: formattedCount };
}

function clearHeadingFormatting() {
  const doc = DocumentApp.getActiveDocument();
  const selection = doc.getSelection();
  if (!selection) {
    DocumentApp.getUi().alert('Please select some text first.');
    return {success: false, message: 'No selection found'};
  }
  const rangeElements = selection.getRangeElements();
  const paragraphs = [];
  for (let idx = 0; idx < rangeElements.length; idx++) {
    const rangeElement = rangeElements[idx];
    let element = rangeElement.getElement();
    while (element && element.getType() !== DocumentApp.ElementType.PARAGRAPH && element.getType() !== DocumentApp.ElementType.LIST_ITEM) {
      element = element.getParent();
    }
    if (element) {
      paragraphs.push(element);
    }
  }
  let count = 0;
  for (let p = 0; p < paragraphs.length; p++) {
    paragraphs[p].setHeading(DocumentApp.ParagraphHeading.NORMAL);
    count++;
  }
  const message = 'Cleared heading formatting from ' + count + ' paragraph(s)';
  return {success: true, message: message};
}
