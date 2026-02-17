function onOpen() {
  const ui = DocumentApp.getUi();
  ui.createMenu('DocFlow')
    .addItem('Open Sidebar', 'showSidebar')
    .addSeparator()
    .addItem('Format Selection as Heading', 'formatSelectionAsHeading')
    .addItem('Format Last Paragraph as Heading', 'formatLastParagraphAsHeading')
    .addItem('Auto-Format Document', 'formatEntireDocument')
    .addToUi();
}

function showSidebar() {
  const html = HtmlService.createHtmlOutputFromFile('sidebar').setWidth(300);
  DocumentApp.getUi().showSidebar(html);
}