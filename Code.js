function onOpen(e) {
  DocumentApp.getUi()
    .createMenu('DocFlow')
    .addItem('Open Sidebar', 'showSidebar')
    .addToUi();
}

function showSidebar() {
  const html = HtmlService.createHtmlOutputFromFile('sidebar')
    .setTitle('DocFlow');

  DocumentApp.getUi().showSidebar(html);
}

function formatSelectionAsHeading() {
  const doc = DocumentApp.getActiveDocument();
  const selection = doc.getSelection();

  if (!selection) {
    DocumentApp.getUi().alert('Please select some text first.');
    return;
  }

  const rangeElements = selection.getRangeElements();
  const paragraphs = new Set();

  rangeElements.forEach((rangeElement) => {
    let element = rangeElement.getElement();

    // Walk up until we hit a Paragraph or ListItem
    while (
      element &&
      element.getType() !== DocumentApp.ElementType.PARAGRAPH &&
      element.getType() !== DocumentApp.ElementType.LIST_ITEM
    ) {
      element = element.getParent();
    }

    if (element) {
      paragraphs.add(element);
    }
  });

  paragraphs.forEach((paragraph) => {
    paragraph.setHeading(DocumentApp.ParagraphHeading.HEADING2);
  });
}
